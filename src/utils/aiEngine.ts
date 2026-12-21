import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { GAMES, ResolutionOption, calculateGameFps } from '../data/games';
import { formatPrice, resolvePartPriceUsd } from '../data/currencies';
import { Cpu, Gpu, PcBuild, UserPreferences } from '../types/hardware';
import { BuildAnalysis, analyzeBuild, buildBudgetAwareRig } from './autoMatch';

export interface ResolutionBottleneck {
  res: ResolutionOption;
  pct: number;
  side: 'CPU' | 'GPU' | 'Balanced';
}

export interface LocalAiEstimate {
  llama8bTokSec: number;
  qwen32bTokSec: number;
  qwen32bFits: boolean;
  fluxImgSec: number;
  vramTierLabelRu: string;
  vramTierLabelEn: string;
}

export interface ThermalAcousticEstimate {
  cpuTempC: number;
  gpuTempC: number;
  noiseDba: number;
  transientPeakW: number;
  atx31Safe: boolean;
  noiseLabelRu: string;
  noiseLabelEn: string;
}

export interface UpgradeRecommendation {
  partKind: 'cpu' | 'gpu';
  targetId: string;
  targetName: string;
  deltaCostUsd: number;
  fpsGainPct: number;
  reasonRu: string;
  reasonEn: string;
}

export interface AiDiagnosticInsight {
  severity: 'good' | 'warn' | 'critical' | 'info';
  titleRu: string;
  titleEn: string;
  bodyRu: string;
  bodyEn: string;
}

export interface SmartDiagnostics {
  resBottlenecks: ResolutionBottleneck[];
  radarScores: { axisRu: string; axisEn: string; value: number }[];
  localAi: LocalAiEstimate;
  thermals: ThermalAcousticEstimate;
  topUpgrade: UpgradeRecommendation | null;
  insights: AiDiagnosticInsight[];
  avgGaming1440Fps: number;
  overallGrade: 'S+' | 'S' | 'A+' | 'A' | 'B+' | 'B' | 'C';
}

export function computeSmartDiagnostics(
  analysis: BuildAnalysis,
  prefs: UserPreferences
): SmartDiagnostics {
  const { cpu, gpu, motherboard, ram, psu, cooler, pcCase } = analysis.parts;

  // 1. Resolution-specific Bottleneck Matrix (1080p vs 1440p vs 4K)
  const calcResBn = (res: ResolutionOption): ResolutionBottleneck => {
    const cpuEff = cpu.gamingScore * (cpu.hasX3D ? 1.12 : 1.0);
    const gpuEff = gpu.rasterScore;
    // At 1080p CPU needs to match ~0.92x GPU; at 1440p ~0.72x; at 4K ~0.48x
    const reqRatio = res === '1080p' ? 0.92 : res === '1440p' ? 0.72 : 0.48;
    const expectedCpu = gpuEff * reqRatio;
    if (cpuEff < expectedCpu * 0.88) {
      const pct = Math.min(48, Math.round(((expectedCpu - cpuEff) / Math.max(100, expectedCpu)) * 100));
      return { res, pct, side: 'CPU' };
    }
    if (gpuEff < cpuEff * (res === '4K' ? 0.95 : res === '1440p' ? 0.70 : 0.48)) {
      const pct = Math.min(42, Math.round(((cpuEff * 0.72 - gpuEff) / Math.max(100, cpuEff)) * 70));
      return { res, pct: Math.max(5, pct), side: 'GPU' };
    }
    return { res, pct: Math.min(6, Math.round(Math.abs(cpuEff - expectedCpu) / 45)), side: 'Balanced' };
  };

  const resBottlenecks: ResolutionBottleneck[] = [calcResBn('1080p'), calcResBn('1440p'), calcResBn('4K')];

  // 2. Local AI / LLM & Image Generation Throughput (Physics-based memory bandwidth formula!)
  const bw = gpu.memoryBandwidthGBs || Math.round((gpu.busWidth / 8) * 16);
  const vram = gpu.vramGb;
  const brandAiFactor = gpu.brand === 'NVIDIA' ? 1.0 : gpu.brand === 'AMD' ? 0.78 : 0.68;
  // 8B Q4_K_M uses ~5.5 GB VRAM
  const llama8bFits = vram >= 6;
  const llama8bTokSec = llama8bFits
    ? Math.max(8, Math.round((bw / 5.6) * 0.72 * brandAiFactor))
    : Math.max(4, Math.round((cpu.cores * 0.9 + 6)));
  // 32B Q4_K_M uses ~19.5 GB VRAM
  const qwen32bFits = vram >= 20;
  const qwen32bTokSec = qwen32bFits
    ? Math.max(8, Math.round((bw / 19.5) * 0.68 * brandAiFactor))
    : vram >= 12
    ? Math.max(4, Math.round((bw / 45) * 0.45 * brandAiFactor + 3))
    : Math.max(1, Math.round(cpu.cores * 0.22 + 1));

  const fluxImgSec =
    gpu.aiTops >= 1500
      ? +(Math.max(1.8, 4200 / gpu.aiTops)).toFixed(1)
      : gpu.aiTops >= 300
      ? +(Math.max(4.5, 4800 / gpu.aiTops)).toFixed(1)
      : +(Math.max(14, 950 / Math.max(30, gpu.rasterScore))).toFixed(1);

  const localAi: LocalAiEstimate = {
    llama8bTokSec,
    qwen32bTokSec,
    qwen32bFits,
    fluxImgSec,
    vramTierLabelRu:
      vram >= 24 ? 'Pro AI (32B–70B Q4 в VRAM)' : vram >= 16 ? 'Отлично для 14B–24B & Flux' : vram >= 10 ? 'Комфортно для 8B–12B Q4' : 'Только малые модели (≤7B)',
    vramTierLabelEn:
      vram >= 24 ? 'Pro AI (32B–70B Q4 in VRAM)' : vram >= 16 ? 'Strong for 14B–24B & Flux' : vram >= 10 ? 'Smooth for 8B–12B Q4' : 'Entry AI only (≤7B)',
  };

  // 3. Thermal, Acoustic (dBA) & ATX 3.1 Transient Power Spike Model
  const ocMult = 1 + prefs.ocPct / 100;
  const cpuLoadRatio = (cpu.tdpW * ocMult) / Math.max(65, cooler.maxTdpW);
  const caseAirBonus = pcCase.airflow === 'Ultra Airflow' ? -4 : pcCase.airflow === 'High Airflow' ? -1 : 3;
  const cpuTempC = Math.min(96, Math.max(44, Math.round(48 + cpuLoadRatio * 34 + caseAirBonus)));
  const gpuTempC = Math.min(88, Math.max(52, Math.round(56 + (gpu.tdpW / 575) * 20 + caseAirBonus)));
  const noiseDba = Math.min(48, Math.max(24, Math.round(25 + cpuLoadRatio * 10 + (gpu.tdpW / 575) * 9 + (caseAirBonus > 0 ? 3 : 0))));
  const transientPeakW = Math.round(gpu.tdpW * 1.85 + cpu.tdpW * 1.25 + 85);
  const atx31Safe = psu.atx31 ? psu.wattage * 2 >= transientPeakW : psu.wattage * 1.15 >= transientPeakW;

  const thermals: ThermalAcousticEstimate = {
    cpuTempC,
    gpuTempC,
    noiseDba,
    transientPeakW,
    atx31Safe,
    noiseLabelRu: noiseDba <= 31 ? 'Шёпот (Тихая студия)' : noiseDba <= 37 ? 'Комфортный баланс' : 'Заметный шум под нагрузкой',
    noiseLabelEn: noiseDba <= 31 ? 'Whisper-Quiet Studio' : noiseDba <= 37 ? 'Balanced Acoustics' : 'Audible Under Load',
  };

  // 4. Average 1440p AAA FPS across 6 representative benchmark games
  const sampleIds = ['cyberpunk', 'cs2', 'stalker2', 'wukong', 'forza5', 'tarkov'];
  const sampleGames = sampleIds.map((id) => GAMES.find((x) => x.id === id) || GAMES[0]);
  const avgGaming1440Fps = Math.round(
    sampleGames.reduce(
      (sum, gm) =>
        sum +
        calculateGameFps(gm, gpu, cpu, '1440p', 'Ultra', 'Native', {
          ocPct: prefs.ocPct,
          moboPcieGen: motherboard.pcieGen,
          ramSpeedMhz: ram.speedMhz,
        }).avgFps,
      0
    ) / sampleGames.length
  );

  // 5. 6-Axis Radar Scores (0–100)
  const gamingAxis = Math.min(100, Math.round((gpu.rasterScore * 0.65 + cpu.gamingScore * 0.35) / 10));
  const rtAxis = Math.min(100, Math.round(gpu.rtScore / 10));
  const aiAxis = Math.min(100, Math.round(Math.min(100, (gpu.vramGb / 32) * 55 + Math.log10(Math.max(10, gpu.aiTops)) * 13)));
  const prodAxis = Math.min(100, Math.round((cpu.productivityScore * 0.62 + (gpu.blenderScore / 155) * 0.38) / 10));
  const effAxis = Math.min(100, Math.max(25, Math.round(100 - (analysis.estimatedWatts / Math.max(200, gpu.rasterScore + cpu.gamingScore)) * 145)));
  const perfPerDollar = ((gpu.rasterScore * 0.6 + cpu.gamingScore * 0.4) / Math.max(250, analysis.totalPriceUsd)) * 185;
  const valueAxis = Math.min(100, Math.max(18, Math.round(perfPerDollar)));

  const radarScores = [
    { axisRu: 'Игры', axisEn: 'Gaming', value: gamingAxis },
    { axisRu: 'Ray Tracing', axisEn: 'Ray Tracing', value: rtAxis },
    { axisRu: 'Лок. ИИ', axisEn: 'Local AI', value: aiAxis },
    { axisRu: 'Работа', axisEn: 'Workstation', value: prodAxis },
    { axisRu: 'КПД/Шум', axisEn: 'Efficiency', value: effAxis },
    { axisRu: 'Цена/Мощь', axisEn: 'Value', value: valueAxis },
  ];

  // 6. AI Smart Next-Upgrade Finder (max +FPS% per $ spent!)
  let topUpgrade: UpgradeRecommendation | null = null;
  let bestScore = 0;

  const bn1440 = resBottlenecks[1];
  const curGpuPrice = resolvePartPriceUsd(gpu, prefs);
  const curCpuPrice = resolvePartPriceUsd(cpu, prefs);

  if (bn1440.side === 'CPU' && bn1440.pct >= 12) {
    const sameSocketCpus = CPUS.filter(
      (cand) => cand.socket === cpu.socket && cand.gamingScore > cpu.gamingScore + 60
    );
    for (const cand of sameSocketCpus) {
      const delta = Math.max(30, resolvePartPriceUsd(cand, prefs) - curCpuPrice);
      const gainPct = Math.round(((cand.gamingScore - cpu.gamingScore) / Math.max(100, cpu.gamingScore)) * 62);
      const roi = gainPct / (delta / 100);
      if (roi > bestScore && gainPct >= 10) {
        bestScore = roi;
        topUpgrade = {
          partKind: 'cpu',
          targetId: cand.id,
          targetName: cand.name,
          deltaCostUsd: resolvePartPriceUsd(cand, prefs) - curCpuPrice,
          fpsGainPct: gainPct,
          reasonRu: `Убирает упор в CPU на сокете ${cpu.socket} без замены материнской платы.`,
          reasonEn: `Eliminates the ${cpu.socket} CPU bottleneck without changing your motherboard.`,
        };
      }
    }
  }

  // Also evaluate GPU upgrade candidates
  const gpuCandidates = GPUS.filter(
    (cand) => cand.rasterScore > gpu.rasterScore * 1.18 && cand.rasterScore <= gpu.rasterScore * 2.1
  ).slice(0, 12);
  for (const cand of gpuCandidates) {
    const delta = resolvePartPriceUsd(cand, prefs) - curGpuPrice;
    if (delta <= 0 || delta > 1200) continue;
    const gainPct = Math.round(((cand.rasterScore - gpu.rasterScore) / Math.max(80, gpu.rasterScore)) * 88);
    const roi = gainPct / (delta / 100);
    if (roi > bestScore && gainPct >= 16) {
      bestScore = roi;
      topUpgrade = {
        partKind: 'gpu',
        targetId: cand.id,
        targetName: cand.name,
        deltaCostUsd: delta,
        fpsGainPct: gainPct,
        reasonRu: `Максимальный прирост FPS (+${gainPct}%) и ${cand.vramGb} GB VRAM за минимальную доплату.`,
        reasonEn: `Highest FPS jump (+${gainPct}%) and ${cand.vramGb} GB VRAM per dollar added.`,
      };
    }
  }

  // 7. Actionable AI Engineering Insights
  const insights: AiDiagnosticInsight[] = [];

  if (cpu.hasX3D) {
    insights.push({
      severity: 'good',
      titleRu: 'Синергия 3D V-Cache активна',
      titleEn: '3D V-Cache Synergy Active',
      bodyRu: `${cpu.l3CacheMb} МБ L3-кэша дают +15–32% к 1% Low FPS в Escape from Tarkov, Rust, CS2, WoW и MSFS 2024.`,
      bodyEn: `${cpu.l3CacheMb} MB L3 cache delivers +15–32% higher 1% Low FPS in Tarkov, Rust, CS2, WoW & MSFS 2024.`,
    });
  }

  if (gpu.vramGb <= 8 && gpu.rasterScore >= 280) {
    insights.push({
      severity: 'warn',
      titleRu: 'Ограничение 8 GB VRAM в играх 2025–2026',
      titleEn: '8 GB VRAM Ceiling in 2025–2026 AAA',
      bodyRu: 'В Indiana Jones, S.T.A.L.K.E.R. 2 и Monster Hunter Wilds на Ultra 1440p возможен сброс текстур и просадка 1% Low. Рекомендуется 12–16 GB VRAM.',
      bodyEn: 'Titles like Indiana Jones, S.T.A.L.K.E.R. 2 & MH Wilds exceed 8 GB at 1440p Ultra, impacting 1% Lows. Consider 12–16 GB VRAM.',
    });
  }

  if (!atx31Safe) {
    insights.push({
      severity: 'critical',
      titleRu: `Риск пиковых скачков питания (${transientPeakW}W)`,
      titleEn: `Transient Power Excursion Risk (${transientPeakW}W)`,
      bodyRu: `БП ${psu.wattage}W без ATX 3.1 может срабатывать по защите OCP при миллисекундных скачках ${gpu.name}. Рекомендуется БП ATX 3.1.`,
      bodyEn: `Your ${psu.wattage}W non-ATX 3.1 PSU may trip OCP during millisecond spikes from ${gpu.name}. Upgrade to an ATX 3.1 PSU.`,
    });
  } else {
    insights.push({
      severity: 'good',
      titleRu: `Запас питания ATX 3.1 и акустика (${noiseDba} dBA)`,
      titleEn: `Clean Power Headroom & Acoustics (${noiseDba} dBA)`,
      bodyRu: `Пиковая нагрузка ${analysis.estimatedWatts}W (всплеск до ${transientPeakW}W) безопасно покрывается ${psu.name}.`,
      bodyEn: `${analysis.estimatedWatts}W sustained load (${transientPeakW}W transient) is comfortably handled by ${psu.name}.`,
    });
  }

  if (motherboard.pcieGen <= 3 && (gpu.pcie.includes('x8') || gpu.pcie.includes('x4'))) {
    insights.push({
      severity: 'warn',
      titleRu: 'Узкая шина PCIe на плате PCIe 3.0',
      titleEn: 'Narrow PCIe Lane Penalty on PCIe 3.0 Board',
      bodyRu: `${gpu.name} использует ${gpu.pcie} — на плате PCIe ${motherboard.pcieGen}.0 возможна потеря 6–18% FPS в тяжёлых сценах.`,
      bodyEn: `${gpu.name} uses ${gpu.pcie}; running on a PCIe ${motherboard.pcieGen}.0 board costs 6–18% bandwidth in VRAM-heavy games.`,
    });
  }

  const avgComposite = (gamingAxis * 0.45 + prodAxis * 0.2 + rtAxis * 0.15 + aiAxis * 0.1 + effAxis * 0.1);
  const overallGrade: SmartDiagnostics['overallGrade'] =
    avgComposite >= 90 ? 'S+' : avgComposite >= 80 ? 'S' : avgComposite >= 70 ? 'A+' : avgComposite >= 58 ? 'A' : avgComposite >= 46 ? 'B+' : avgComposite >= 34 ? 'B' : 'C';

  return {
    resBottlenecks,
    radarScores,
    localAi,
    thermals,
    topUpgrade,
    insights,
    avgGaming1440Fps,
    overallGrade,
  };
}

export interface AiArchitectResult {
  build: PcBuild;
  parsedBudgetUsd: number;
  detectedIntentRu: string;
  detectedIntentEn: string;
  reasoningRu: string;
  reasoningEn: string;
  estimatedAvgFps: number;
  targetRes: ResolutionOption;
  evaluatedPairs: number;
}

export interface AiChatReply {
  id: string;
  role: 'assistant';
  titleRu: string;
  titleEn: string;
  textRu: string;
  textEn: string;
  metrics?: { label: string; value: string }[];
  suggestedBuild?: PcBuild;
  suggestedBuildCostUsd?: number;
}

function normalizeToken(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, ' ').trim();
}

function findMentionedGpus(query: string): Gpu[] {
  const q = normalizeToken(query);
  const hits: { gpu: Gpu; score: number }[] = [];
  for (const gpu of GPUS) {
    const short = normalizeToken(
      gpu.name
        .replace(/nvidia geforce|amd radeon|intel|founders edition|limited edition|\d+gb|hbm2?/gi, '')
    );
    if (short.length >= 4 && q.includes(short)) {
      hits.push({ gpu, score: short.length });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  const unique: Gpu[] = [];
  for (const h of hits) {
    if (!unique.some((u) => u.id === h.gpu.id)) unique.push(h.gpu);
  }
  return unique.slice(0, 2);
}

function findMentionedCpus(query: string): Cpu[] {
  const q = normalizeToken(query);
  const hits: { cpu: Cpu; score: number }[] = [];
  for (const cpu of CPUS) {
    const short = normalizeToken(
      cpu.name
        .replace(/amd ryzen \d|intel core|intel|amd|\(\d+c.*?\)|black edition/gi, '')
    );
    if (short.length >= 4 && q.includes(short)) {
      hits.push({ cpu, score: short.length });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  const unique: Cpu[] = [];
  for (const h of hits) {
    if (!unique.some((u) => u.id === h.cpu.id)) unique.push(h.cpu);
  }
  return unique.slice(0, 2);
}

// Natural-language AI PC Architect: evaluates ALL compatible CPUs & GPUs with budget-aware component scaling!
export function aiNaturalLanguageArchitect(
  promptText: string,
  prefs: UserPreferences
): AiArchitectResult {
  const q = promptText.toLowerCase();

  // Extract budget (supports "$1200", "$1,200", "2000$", "2.5k$", "80 000 грн", "35000 uah", "1500€", "1500")
  let budgetUsd = 1600;
  const numPat = '(?:\\d{1,3}(?:[\\s,]\\d{3})+|\\d+(?:[.,]\\d+)?)';
  const uahMatch = q.match(new RegExp(`(${numPat})\\s*(k|к)?\\s*(?:грн|uah|₴)`, 'i'));
  const eurMatch = q.match(new RegExp(`(?:€|eur)\\s*(${numPat})(k|к)?|(${numPat})\\s*(k|к)?\\s*(?:€|eur|евро)`, 'i'));
  const usdMatch = q.match(new RegExp(`(?:\\$|usd)\\s*(${numPat})(k|к)?|(${numPat})\\s*(k|к)?\\s*(?:\\$|usd|бакс|долл)`, 'i'));
  const plainNum = q.match(/\b(\d{3,6})\b(?!p\b|hz\b|gb\b|tb\b|w\b)/i);

  const parseVal = (raw: string, hasK?: string) => {
    const cleaned = Number(raw.replace(/\s+/g, '').replace(',', '.'));
    return hasK ? Math.round(cleaned * 1000) : Math.round(cleaned);
  };

  if (uahMatch) {
    budgetUsd = Math.round(parseVal(uahMatch[1], uahMatch[2]) / 45.22);
  } else if (eurMatch) {
    const num = eurMatch[1] || eurMatch[3];
    const k = eurMatch[2] || eurMatch[4];
    budgetUsd = Math.round(parseVal(num, k) * 1.07);
  } else if (usdMatch) {
    const num = usdMatch[1] || usdMatch[3];
    const k = usdMatch[2] || usdMatch[4];
    budgetUsd = parseVal(num, k);
  } else if (plainNum) {
    const val = Number(plainNum[1]);
    budgetUsd = val > 12000 ? Math.round(val / 45.22) : val;
  } else if (/ультра|флагман|максим|без компромисс|no compromise|flagship|4k|8k/i.test(q)) {
    budgetUsd = 4800;
  } else if (/бюджет|дешев|недорог|xeon|зеон|athlon|budget|cheap/i.test(q)) {
    budgetUsd = 650;
  }
  budgetUsd = Math.max(350, Math.min(12000, budgetUsd));

  // Detect resolution & workload focus
  const targetRes: ResolutionOption =
    q.includes('8k')
      ? '8K'
      : q.includes('4k') || q.includes('2160')
      ? '4K'
      : q.includes('1080') || q.includes('fhd') || q.includes('cs2') || q.includes('valorant') || budgetUsd < 1000
      ? '1080p'
      : '1440p';

  const wantsAi = /llm|нейросет|ai\b|ии\b|stable diffusion|flux|обучен|cuda|blender|3d|рендер|монтаж|workstation|qwen|llama/i.test(q);
  const wantsEsports = /cs2|cs 2|valorant|tarkov|тарков|rust|раст|киберспорт|esport|dota|дота|fortnite|apex|240|360/i.test(q);
  const wantsXeon = /xeon|зеон|x99|антикриз/i.test(q) || budgetUsd <= 560;
  const preferNvidia = /nvidia|нвидиа|rtx|gtx|dlss|cuda|\bfe\b/i.test(q);
  const preferAmdGpu = /radeon|amd gpu|rx\s?\d|rdna/i.test(q);
  const preferIntelGpu = /intel arc|\bb580\b|\bb570\b|\barc\b/i.test(q);
  const preferIntelCpu = /intel cpu|core ultra|\bi[3579]\b|xeon/i.test(q);
  const preferAmdCpu = /ryzen|x3d|am5|am4|threadripper|athlon/i.test(q);

  // Full candidate pools — NEVER slice flagship-first! Filter strictly by affordability & brand preference.
  let cpuPool: Cpu[] = CPUS.filter((x) => {
    const p = resolvePartPriceUsd(x, prefs);
    if (p > budgetUsd * 0.48) return false;
    if (wantsXeon && !(x.family.includes('Xeon') || x.family.includes('Athlon') || p <= 140)) return false;
    if (preferIntelCpu && x.brand !== 'Intel') return false;
    if (preferAmdCpu && x.brand !== 'AMD') return false;
    return budgetUsd <= 750 ? true : x.year >= 2019 || Boolean(x.hasX3D);
  });
  if (cpuPool.length === 0) {
    cpuPool = CPUS.filter((x) => resolvePartPriceUsd(x, prefs) <= budgetUsd * 0.55);
  }
  if (cpuPool.length === 0) cpuPool = [CPUS[CPUS.length - 1]];

  let gpuPool: Gpu[] = GPUS.filter((x) => {
    const p = resolvePartPriceUsd(x, prefs);
    if (p > budgetUsd * 0.68) return false;
    if (preferNvidia && x.brand !== 'NVIDIA') return false;
    if (preferAmdGpu && x.brand !== 'AMD') return false;
    if (preferIntelGpu && x.brand !== 'Intel') return false;
    return budgetUsd <= 800 ? x.year >= 2016 : x.year >= 2020;
  });
  if (gpuPool.length === 0) {
    gpuPool = GPUS.filter((x) => resolvePartPriceUsd(x, prefs) <= budgetUsd * 0.72);
  }
  if (gpuPool.length === 0) gpuPool = [GPUS[GPUS.length - 1]];

  let bestBuild: PcBuild | null = null;
  let bestScore = -1e9;
  let evaluatedPairs = 0;

  for (const cpu of cpuPool) {
    const cpuP = resolvePartPriceUsd(cpu, prefs);
    for (const gpu of gpuPool) {
      const gpuP = resolvePartPriceUsd(gpu, prefs);
      if (cpuP + gpuP > budgetUsd * 0.86) continue;

      evaluatedPairs++;
      const b = buildBudgetAwareRig(cpu, gpu, budgetUsd, prefs, `AI Architect ${targetRes} ($${budgetUsd})`);
      const a = analyzeBuild(b, prefs);

      // Allow tight +8% tolerance, or fallback tracking if everything is slightly over
      if (a.totalPriceUsd > budgetUsd * 1.08) continue;

      let score = 0;
      if (wantsAi) {
        score =
          gpu.vramGb * 32 +
          gpu.aiTops * 0.24 +
          (gpu.brand === 'NVIDIA' ? 190 : 0) +
          cpu.productivityScore * 0.52 +
          (gpu.vramGb >= 24 ? 140 : gpu.vramGb >= 16 ? 70 : 0);
      } else if (wantsEsports) {
        score =
          cpu.gamingScore * 0.60 +
          (cpu.hasX3D ? 115 : 0) +
          gpu.rasterScore * 0.44 -
          a.bottleneckPct * 2.8;
      } else if (targetRes === '4K' || targetRes === '8K') {
        score =
          gpu.rasterScore * 0.74 +
          gpu.rtScore * 0.16 +
          cpu.gamingScore * 0.22 +
          (gpu.vramGb >= 16 ? 70 : -45) -
          a.bottleneckPct * 1.8;
      } else {
        score =
          gpu.rasterScore * 0.65 +
          gpu.rtScore * 0.14 +
          cpu.gamingScore * 0.30 +
          (gpu.vramGb >= 12 ? 38 : 0) +
          (gpu.vramGb >= 16 ? 24 : 0) -
          a.bottleneckPct * 2.4;
      }

      // Strongly encourage using 85%–102% of target budget so we don't under-spec
      const budgetRatio = a.totalPriceUsd / Math.max(300, budgetUsd);
      if (budgetRatio < 0.80) {
        score -= (0.80 - budgetRatio) * 320;
      }
      if (budgetRatio > 1.0) {
        score -= (budgetRatio - 1.0) * 400;
      }

      if (score > bestScore) {
        bestScore = score;
        bestBuild = b;
      }
    }
  }

  // Fallback if budget is ultra-tight: pick cheapest valid Xeon/AM4 combo near budget
  if (!bestBuild) {
    const cheapestCpu = [...cpuPool].sort((a, b) => resolvePartPriceUsd(a, prefs) - resolvePartPriceUsd(b, prefs))[0];
    const cheapestGpu = [...gpuPool].sort((a, b) => resolvePartPriceUsd(a, prefs) - resolvePartPriceUsd(b, prefs))[0];
    bestBuild = buildBudgetAwareRig(cheapestCpu, cheapestGpu, budgetUsd, prefs, `AI Architect ($${budgetUsd})`);
  }

  const finalAnalysis = analyzeBuild(bestBuild, prefs);
  const { cpu, gpu } = finalAnalysis.parts;
  const sampleGame = wantsEsports
    ? GAMES.find((g) => g.id === 'cs2') || GAMES[0]
    : GAMES.find((g) => g.id === 'cyberpunk') || GAMES[0];
  const estimatedAvgFps = calculateGameFps(sampleGame, gpu, cpu, targetRes, 'Ultra', 'Native').avgFps;

  const intentRu = wantsAi
    ? `Локальный ИИ / 3D / CUDA • Бюджет ${formatPrice(budgetUsd, prefs.currency)}`
    : wantsEsports
    ? `Киберспорт & 1% Low (${targetRes}) • Бюджет ${formatPrice(budgetUsd, prefs.currency)}`
    : wantsXeon
    ? `Максимальная выгода / Xeon & AM4 • ${formatPrice(budgetUsd, prefs.currency)}`
    : `Оптимальный гейминг ${targetRes} • ${formatPrice(budgetUsd, prefs.currency)}`;

  const intentEn = wantsAi
    ? `Local AI / 3D / CUDA Workstation • ${formatPrice(budgetUsd, prefs.currency)}`
    : wantsEsports
    ? `High-FPS Esports & 1% Low (${targetRes}) • ${formatPrice(budgetUsd, prefs.currency)}`
    : wantsXeon
    ? `Maximum Value Budget Rig • ${formatPrice(budgetUsd, prefs.currency)}`
    : `Balanced ${targetRes} Gaming Rig • ${formatPrice(budgetUsd, prefs.currency)}`;

  const reasoningRu = `ИИ просчитал ${Math.max(1, evaluatedPairs)} связок и масштабировал все 8 комплектующих под бюджет ${formatPrice(budgetUsd, prefs.currency)}. Итог: ${formatPrice(finalAnalysis.totalPriceUsd, prefs.currency)} — ${cpu.name} (${cpu.cores}C/${cpu.threads}T${cpu.hasX3D ? ', 3D V-Cache' : ''}) + ${gpu.name} (${gpu.vramGb} GB ${gpu.vramType}), баланс ${finalAnalysis.balanceScore}/100, нагрузка ${finalAnalysis.estimatedWatts}W.`;
  const reasoningEn = `Evaluated ${Math.max(1, evaluatedPairs)} CPU+GPU pairs and scaled all 8 parts to fit ${formatPrice(budgetUsd, prefs.currency)}. Final cost: ${formatPrice(finalAnalysis.totalPriceUsd, prefs.currency)} — ${cpu.name} (${cpu.cores}C/${cpu.threads}T${cpu.hasX3D ? ', 3D V-Cache' : ''}) + ${gpu.name} (${gpu.vramGb} GB ${gpu.vramType}), ${finalAnalysis.balanceScore}/100 balance at ${finalAnalysis.estimatedWatts}W.`;

  return {
    build: bestBuild,
    parsedBudgetUsd: budgetUsd,
    detectedIntentRu: intentRu,
    detectedIntentEn: intentEn,
    reasoningRu,
    reasoningEn,
    estimatedAvgFps,
    targetRes,
    evaluatedPairs: Math.max(1, evaluatedPairs),
  };
}

/**
 * Multi-turn Conversational AI Hardware Assistant:
 * Handles comparisons (GPU vs GPU, CPU vs CPU), live game FPS lookup,
 * active build audits (bottleneck / PSU / upgrades), AND budget build generation!
 */
export function answerAiHardwareChat(
  message: string,
  activeBuild: PcBuild,
  prefs: UserPreferences
): AiChatReply {
  const q = message.toLowerCase();
  const id = `ai-msg-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
  const activeAnalysis = analyzeBuild(activeBuild, prefs);
  const activeDiag = computeSmartDiagnostics(activeAnalysis, prefs);

  // 1. Detect Head-to-Head Comparison ("vs", "или", "лучше", "сравни", "compare")
  const isCompareIntent = /\bvs\b|против|сравни|compare|или лучше|что лучше|better than/i.test(q);
  const mentionedGpus = findMentionedGpus(message);
  const mentionedCpus = findMentionedCpus(message);

  if (isCompareIntent && mentionedGpus.length >= 2) {
    const [a, b] = mentionedGpus;
    const pA = resolvePartPriceUsd(a, prefs);
    const pB = resolvePartPriceUsd(b, prefs);
    const faster = a.rasterScore >= b.rasterScore ? a : b;
    const slower = faster.id === a.id ? b : a;
    const diffPct = Math.round(((faster.rasterScore / Math.max(1, slower.rasterScore)) - 1) * 100);
    const valWinner = a.rasterScore / Math.max(1, pA) >= b.rasterScore / Math.max(1, pB) ? a : b;

    return {
      id,
      role: 'assistant',
      titleRu: `Сравнение: ${a.name} vs ${b.name}`,
      titleEn: `Comparison: ${a.name} vs ${b.name}`,
      textRu: `${faster.name} быстрее в растеризации на +${diffPct}% (индекс ${faster.rasterScore} против ${slower.rasterScore}, RT: ${faster.rtScore} vs ${slower.rtScore}). По соотношению цена/мощность выигрывает ${valWinner.name}.`,
      textEn: `${faster.name} leads in rasterization by +${diffPct}% (score ${faster.rasterScore} vs ${slower.rasterScore}, RT: ${faster.rtScore} vs ${slower.rtScore}). Best performance-per-dollar winner: ${valWinner.name}.`,
      metrics: [
        { label: a.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', ''), value: `${a.rasterScore} pts • ${a.vramGb}GB • ${formatPrice(pA, prefs.currency)}` },
        { label: b.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', ''), value: `${b.rasterScore} pts • ${b.vramGb}GB • ${formatPrice(pB, prefs.currency)}` },
        { label: prefs.lang === 'ru' ? 'Лидер FPS' : 'Speed Winner', value: `+${diffPct}% (${faster.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')})` },
        { label: prefs.lang === 'ru' ? 'Выгоднее' : 'Value Winner', value: valWinner.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '') },
      ],
    };
  }

  if (isCompareIntent && mentionedCpus.length >= 2) {
    const [a, b] = mentionedCpus;
    const pA = resolvePartPriceUsd(a, prefs);
    const pB = resolvePartPriceUsd(b, prefs);
    const gameWin = a.gamingScore >= b.gamingScore ? a : b;
    const prodWin = a.productivityScore >= b.productivityScore ? a : b;
    const gameDiff = Math.round(((Math.max(a.gamingScore, b.gamingScore) / Math.max(1, Math.min(a.gamingScore, b.gamingScore))) - 1) * 100);
    const prodDiff = Math.round(((Math.max(a.productivityScore, b.productivityScore) / Math.max(1, Math.min(a.productivityScore, b.productivityScore))) - 1) * 100);

    return {
      id,
      role: 'assistant',
      titleRu: `Сравнение CPU: ${a.name} vs ${b.name}`,
      titleEn: `CPU Matchup: ${a.name} vs ${b.name}`,
      textRu: `В играх впереди ${gameWin.name} (+${gameDiff}%), а в многопоточных задачах и рендере — ${prodWin.name} (+${prodDiff}%). Обратите внимание на сокеты: ${a.socket} и ${b.socket}.`,
      textEn: `In gaming ${gameWin.name} leads by +${gameDiff}%, while ${prodWin.name} takes multi-core productivity by +${prodDiff}%. Sockets: ${a.socket} vs ${b.socket}.`,
      metrics: [
        { label: a.name, value: `Game ${a.gamingScore} • Work ${a.productivityScore} • ${formatPrice(pA, prefs.currency)}` },
        { label: b.name, value: `Game ${b.gamingScore} • Work ${b.productivityScore} • ${formatPrice(pB, prefs.currency)}` },
        { label: prefs.lang === 'ru' ? 'Для игр' : 'Gaming Leader', value: gameWin.name },
        { label: prefs.lang === 'ru' ? 'Для работы' : 'Work Leader', value: prodWin.name },
      ],
    };
  }

  // 2. Detect Game FPS Inquiry on Active Rig ("сколько fps", "потянет ли", "fps in ...")
  const isFpsIntent = /сколько fps|fps в|fps in|потянет|how many fps|performance in/i.test(q);
  if (isFpsIntent) {
    const matchedGames = GAMES.filter((gm) => {
      const n = gm.name.toLowerCase();
      return q.includes(gm.id) || q.includes(n) || (gm.id === 'tarkov' && /тарков|tarkov/i.test(q)) || (gm.id === 'cyberpunk' && /киберпанк|cyberpunk/i.test(q)) || (gm.id === 'stalker2' && /сталкер|stalker/i.test(q)) || (gm.id === 'cs2' && /кс|cs2|cs 2/i.test(q)) || (gm.id === 'gta6' && /гта|gta/i.test(q));
    });
    const targetGames = matchedGames.length > 0 ? matchedGames.slice(0, 3) : GAMES.slice(0, 4);
    const { cpu, gpu, motherboard, ram } = activeAnalysis.parts;
    const metrics = targetGames.map((gm) => {
      const r1440 = calculateGameFps(gm, gpu, cpu, '1440p', 'Ultra', 'Native', {
        ocPct: prefs.ocPct,
        moboPcieGen: motherboard.pcieGen,
        ramSpeedMhz: ram.speedMhz,
      });
      const r4k = calculateGameFps(gm, gpu, cpu, '4K', 'Ultra', 'Native', {
        ocPct: prefs.ocPct,
        moboPcieGen: motherboard.pcieGen,
        ramSpeedMhz: ram.speedMhz,
      });
      return {
        label: gm.name,
        value: `1440p: ${r1440.avgFps} FPS (1% ${r1440.low1Fps}) • 4K: ${r4k.avgFps} FPS`,
      };
    });

    return {
      id,
      role: 'assistant',
      titleRu: `Прогноз FPS для вашей сборки (${cpu.name} + ${gpu.name})`,
      titleEn: `Live FPS Forecast (${cpu.name} + ${gpu.name})`,
      textRu: `Расчёт выполнен на Ultra (Native) с учётом ${gpu.vramGb} GB VRAM, шины PCIe ${motherboard.pcieGen}.0 и ${cpu.hasX3D ? '3D V-Cache' : 'архитектуры CPU'}. С апскейлером (${gpu.upscaler}) можно получить ещё +35–75% FPS.`,
      textEn: `Calculated at Ultra Native factoring ${gpu.vramGb} GB VRAM, PCIe ${motherboard.pcieGen}.0 bandwidth, and ${cpu.hasX3D ? '3D V-Cache uplift' : 'CPU IPC'}. Enabling ${gpu.upscaler} adds +35–75% extra FPS.`,
      metrics,
    };
  }

  // 3. Detect Active Build Audit / Upgrade / Bottleneck / PSU Question
  const isAuditIntent = /проверь|моя сборка|мою сборку|апгрейд|upgrade|ботлнек|bottleneck|хватит ли бп|блок питания|psu|power|температур|шум|llm|нейросет/i.test(q) && !/собери|build me|за\s+\$?\d|\$\d|грн|uah|бюджет/i.test(q);
  if (isAuditIntent) {
    const { cpu, gpu, psu } = activeAnalysis.parts;
    const up = activeDiag.topUpgrade;
    const bn1440 = activeDiag.resBottlenecks[1];
    return {
      id,
      role: 'assistant',
      titleRu: `Инженерный аудит: Grade ${activeDiag.overallGrade}`,
      titleEn: `Build Audit: Grade ${activeDiag.overallGrade}`,
      textRu: `Ваша связка ${cpu.name} + ${gpu.name} оценивается на ${activeDiag.overallGrade} (баланс ${activeAnalysis.balanceScore}/100). В 1440p упор: ${bn1440.pct}% (${bn1440.side}). БП ${psu.wattage}W ${activeDiag.thermals.atx31Safe ? 'безопасно держит пики' : 'на пределе при всплесках'} до ${activeDiag.thermals.transientPeakW}W.${up ? ` Лучший следующий апгрейд: ${up.targetName} (+${up.fpsGainPct}% FPS).` : ''}`,
      textEn: `Your ${cpu.name} + ${gpu.name} rig scores Grade ${activeDiag.overallGrade} (${activeAnalysis.balanceScore}/100 balance). 1440p bottleneck: ${bn1440.pct}% (${bn1440.side}). Your ${psu.wattage}W PSU is ${activeDiag.thermals.atx31Safe ? 'safe for' : 'tight under'} ${activeDiag.thermals.transientPeakW}W transients.${up ? ` Best ROI upgrade: ${up.targetName} (+${up.fpsGainPct}% FPS).` : ''}`,
      metrics: [
        { label: '1440p Avg / Grade', value: `${activeDiag.avgGaming1440Fps} FPS • Grade ${activeDiag.overallGrade}` },
        { label: 'PSU & Spike', value: `${activeAnalysis.estimatedWatts}W avg / ${activeDiag.thermals.transientPeakW}W peak` },
        { label: 'Local AI (Llama 8B)', value: `${activeDiag.localAi.llama8bTokSec} tok/s • Flux ${activeDiag.localAi.fluxImgSec}s` },
        { label: prefs.lang === 'ru' ? 'Лучший апгрейд' : 'Top ROI Upgrade', value: up ? `${up.targetName} (+${up.fpsGainPct}%)` : 'Already near apex' },
      ],
    };
  }

  // 4. Default: Full Natural-Language Budget Build Generation!
  const result = aiNaturalLanguageArchitect(message, prefs);
  const resAnalysis = analyzeBuild(result.build, prefs);
  const resDiag = computeSmartDiagnostics(resAnalysis, prefs);

  return {
    id,
    role: 'assistant',
    titleRu: result.detectedIntentRu,
    titleEn: result.detectedIntentEn,
    textRu: result.reasoningRu,
    textEn: result.reasoningEn,
    metrics: [
      { label: 'CPU', value: resAnalysis.parts.cpu.name },
      { label: 'GPU', value: resAnalysis.parts.gpu.name },
      { label: '1440p Avg / Grade', value: `${resDiag.avgGaming1440Fps} FPS • Grade ${resDiag.overallGrade}` },
      { label: prefs.lang === 'ru' ? 'Итого' : 'Total Cost', value: `${formatPrice(resAnalysis.totalPriceUsd, prefs.currency)} (${resAnalysis.estimatedWatts}W)` },
    ],
    suggestedBuild: result.build,
    suggestedBuildCostUsd: resAnalysis.totalPriceUsd,
  };
}
