import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { GAMES, ResolutionOption, calculateGameFps } from '../data/games';
import { resolvePartPriceUsd } from '../data/currencies';
import { Cpu, Gpu, PcBuild, UserPreferences } from '../types/hardware';
import { BuildAnalysis, analyzeBuild, autoMatchBuild } from './autoMatch';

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
}

// Natural-language AI PC Architect: parses Russian & English prompts and optimizes across all 80+ CPUs & 90+ GPUs!
export function aiNaturalLanguageArchitect(
  promptText: string,
  prefs: UserPreferences
): AiArchitectResult {
  const q = promptText.toLowerCase();

  // Extract budget (supports "$2000", "2000$", "2000 usd", "80000 грн", "80000 uah", "1500€", "1500")
  let budgetUsd = 1800;
  const uahMatch = q.match(/(\d[\d\s.,]{2,})\s*(грн|uah|₴)/i);
  const eurMatch = q.match(/(\d[\d\s.,]{2,})\s*(€|eur|евро)/i);
  const usdMatch = q.match(/(?:\$|usd)\s*(\d[\d\s.,]{2,})|(\d[\d\s.,]{2,})\s*(?:\$|usd|бакс|долл)/i);
  const plainNum = q.match(/\b(\d{3,6})\b/);

  if (uahMatch) {
    budgetUsd = Math.round(Number(uahMatch[1].replace(/[\s,]/g, '')) / 45.22);
  } else if (eurMatch) {
    budgetUsd = Math.round(Number(eurMatch[1].replace(/[\s,]/g, '')) * 1.07);
  } else if (usdMatch) {
    budgetUsd = Math.round(Number((usdMatch[1] || usdMatch[2]).replace(/[\s,]/g, '')));
  } else if (plainNum) {
    const val = Number(plainNum[1]);
    budgetUsd = val > 12000 ? Math.round(val / 45.22) : val;
  }
  budgetUsd = Math.max(320, Math.min(12000, budgetUsd));

  // Detect resolution & workload focus
  const targetRes: ResolutionOption =
    q.includes('8k') ? '8K' : q.includes('4k') || q.includes('2160') ? '4K' : q.includes('1080') || q.includes('fhd') || q.includes('cs2') || q.includes('valorant') ? '1080p' : '1440p';

  const wantsAi = /llm|нейросет|ai|ии|stable diffusion|flux|обучен|cuda|blender|3d|рендер/i.test(q);
  const wantsEsports = /cs2|cs 2|valorant|tarkov|тарков|rust|раст|киберспорт|esport|dota|дота|fps/i.test(q);
  const wantsXeon = /xeon|зеон|дешев|бюджет|антикриз|экономи/i.test(q) || budgetUsd <= 650;
  const preferNvidia = /nvidia|нвидиа|rtx|dlss|cuda|fe\b/i.test(q);
  const preferAmd = /radeon|amd gpu|rx\s?\d/i.test(q);
  const preferIntelGpu = /intel arc|b580|arc/i.test(q);

  const cpuPool: Cpu[] = wantsXeon
    ? CPUS.filter((x) => x.priceUsd <= 160)
    : CPUS.filter((x) => x.year >= 2020 || x.hasX3D || x.isBudgetLegend);

  const gpuPool: Gpu[] = GPUS.filter((x) => {
    if (preferNvidia && x.brand !== 'NVIDIA') return false;
    if (preferAmd && x.brand !== 'AMD') return false;
    if (preferIntelGpu && x.brand !== 'Intel') return false;
    return x.year >= (budgetUsd <= 600 ? 2016 : 2022);
  });

  let bestBuild = autoMatchBuild('r7-9800x3d', 'rx-9070-xt', `AI Architect ($${budgetUsd})`);
  let bestScore = -1e9;

  // Evaluate balanced top candidates quickly
  const topCpus = cpuPool.filter((x) => resolvePartPriceUsd(x, prefs) < budgetUsd * 0.48).slice(0, 22);
  const topGpus = gpuPool.filter((x) => resolvePartPriceUsd(x, prefs) < budgetUsd * 0.68).slice(0, 26);

  for (const cpu of topCpus) {
    for (const gpu of topGpus) {
      if (resolvePartPriceUsd(cpu, prefs) + resolvePartPriceUsd(gpu, prefs) > budgetUsd * 0.90) continue;
      const b = autoMatchBuild(cpu.id, gpu.id, `AI Architect ${targetRes} ($${budgetUsd})`);
      const a = analyzeBuild(b, prefs);
      if (a.totalPriceUsd > budgetUsd * 1.07) continue;

      let score = 0;
      if (wantsAi) {
        score = gpu.vramGb * 28 + gpu.aiTops * 0.25 + (gpu.brand === 'NVIDIA' ? 180 : 0) + cpu.productivityScore * 0.55;
      } else if (wantsEsports) {
        score = cpu.gamingScore * 0.60 + (cpu.hasX3D ? 110 : 0) + gpu.rasterScore * 0.45 - a.bottleneckPct * 3;
      } else {
        score = gpu.rasterScore * 0.66 + gpu.rtScore * 0.14 + cpu.gamingScore * 0.28 + (gpu.vramGb >= 16 ? 45 : 0) - a.bottleneckPct * 2.5;
      }
      // Reward utilizing the budget effectively without overspending
      score -= Math.abs(budgetUsd - a.totalPriceUsd) * 0.12;

      if (score > bestScore) {
        bestScore = score;
        bestBuild = b;
      }
    }
  }

  const finalAnalysis = analyzeBuild(bestBuild, prefs);
  const { cpu, gpu } = finalAnalysis.parts;
  const sampleGame = wantsEsports ? GAMES[0] : GAMES.find((g) => g.id === 'cyberpunk') || GAMES[0];
  const estimatedAvgFps = calculateGameFps(sampleGame, gpu, cpu, targetRes, 'Ultra', 'Native').avgFps;

  const intentRu = wantsAi
    ? `Локальный ИИ / 3D / CUDA • Бюджет ~$${budgetUsd}`
    : wantsEsports
    ? `Киберспорт / Высокий 1% Low (${targetRes}) • Бюджет ~$${budgetUsd}`
    : wantsXeon
    ? `Ультра-выгодная бюджетная сборка • ~$${budgetUsd}`
    : `Оптимальный гейминг ${targetRes} • Бюджет ~$${budgetUsd}`;

  const intentEn = wantsAi
    ? `Local AI / 3D / CUDA Workstation • ~$${budgetUsd}`
    : wantsEsports
    ? `High-FPS Esports & 1% Low (${targetRes}) • ~$${budgetUsd}`
    : wantsXeon
    ? `Maximum Value Budget Rig • ~$${budgetUsd}`
    : `Balanced ${targetRes} Gaming Rig • ~$${budgetUsd}`;

  const reasoningRu = `ИИ проанализировал ${topCpus.length * topGpus.length} комбинаций в бюджете ~$${budgetUsd}. Выбрана связка ${cpu.name} (${cpu.cores}C/${cpu.threads}T${cpu.hasX3D ? ', 3D V-Cache' : ''}) + ${gpu.name} (${gpu.vramGb} GB ${gpu.vramType}): баланс системы ${finalAnalysis.balanceScore}/100, ожидаемая нагрузка ${finalAnalysis.estimatedWatts}W.`;
  const reasoningEn = `AI evaluated ${topCpus.length * topGpus.length} combinations within ~$${budgetUsd}. Selected ${cpu.name} (${cpu.cores}C/${cpu.threads}T${cpu.hasX3D ? ', 3D V-Cache' : ''}) paired with ${gpu.name} (${gpu.vramGb} GB ${gpu.vramType}) — ${finalAnalysis.balanceScore}/100 balance score at ${finalAnalysis.estimatedWatts}W load.`;

  return {
    build: bestBuild,
    parsedBudgetUsd: budgetUsd,
    detectedIntentRu: intentRu,
    detectedIntentEn: intentEn,
    reasoningRu,
    reasoningEn,
    estimatedAvgFps,
    targetRes,
  };
}
