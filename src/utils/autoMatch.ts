import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { CASES, COOLERS, MOTHERBOARDS, PSUS, RAM_KITS, SSDS } from '../data/parts';
import { Cpu, Gpu, PcBuild } from '../types/hardware';

// Mirror URLs — updated once published to GitHub Releases
export const DESKTOP_MIRRORS = {
  version: '2.6.0',
  releaseDate: '2026-12-19',
  fileName: 'BuildSmart-Desktop-2026-Setup.exe',
  estimatedSizeMb: 84,
  sha256: '4f9c15619350ae07ec3c02e583396a975a7f1c2c2e9e4e3d8c3f5e6c76df761a',
  mirror1Url: 'https://github.com/buildsmart-pc/buildsmart/releases/latest/download/BuildSmart-Desktop-2026-Setup.exe',
  mirror2Url: 'https://github.com/buildsmart-pc/buildsmart/releases/latest',
};

export function getCpuById(id: string): Cpu {
  return CPUS.find((c) => c.id === id) || CPUS[1];
}

export function getGpuById(id: string): Gpu {
  return GPUS.find((g) => g.id === id) || GPUS[0];
}

export function autoMatchBuild(cpuId: string, gpuId: string, name = 'BuildSmart Custom 2026'): PcBuild {
  const cpu = getCpuById(cpuId);
  const gpu = getGpuById(gpuId);

  // 1. Match Motherboard by exact socket + tier alignment
  const compatibleMobos = MOTHERBOARDS.filter((m) => m.socket === cpu.socket);
  const wantTier =
    cpu.tier === 'Flagship' ? ['Flagship', 'High', 'Mid', 'Budget'] :
    cpu.tier === 'Enthusiast' || cpu.tier === 'High-End' ? ['High', 'Mid', 'Flagship', 'Budget'] :
    cpu.tier === 'Mid-Range' ? ['Mid', 'Budget', 'High'] :
    ['Budget', 'Mid'];

  let mobo = compatibleMobos[0] || MOTHERBOARDS[0];
  for (const tier of wantTier) {
    const found = compatibleMobos.find((m) => m.tier === tier);
    if (found) {
      mobo = found;
      break;
    }
  }

  // 2. Match RAM by exact memory type supported by motherboard/CPU
  const compatibleRam = RAM_KITS.filter((r) => r.memoryType === mobo.memoryType);
  const ram =
    (cpu.tier === 'Flagship' || gpu.tier === 'Flagship'
      ? compatibleRam.find((r) => r.capacityGb >= 64) || compatibleRam[0]
      : cpu.tier === 'Ultra-Budget'
      ? compatibleRam[compatibleRam.length - 1]
      : compatibleRam.find((r) => r.capacityGb === 32) || compatibleRam[0]) || RAM_KITS[0];

  // 3. Match PSU by total system TDP * 1.48 safety headroom + ATX 3.1 for RTX 50 / high-TDP GPUs
  const systemTdp = cpu.tdpW + gpu.tdpW + 95; // mobo + ram + fans + ssd
  const targetWatts = Math.ceil((systemTdp * 1.48) / 50) * 50;
  const needsAtx31 = gpu.series === 'RTX 50 Series' || gpu.tdpW >= 320;
  const sortedPsus = [...PSUS].sort((a, b) => a.wattage - b.wattage);
  const psu =
    sortedPsus.find((p) => p.wattage >= targetWatts && (!needsAtx31 || p.atx31)) ||
    sortedPsus.find((p) => p.wattage >= targetWatts) ||
    sortedPsus[sortedPsus.length - 1];

  // 4. Match Cooler by CPU TDP
  const sortedCoolers = [...COOLERS].sort((a, b) => a.maxTdpW - b.maxTdpW);
  const cooler =
    sortedCoolers.find((c) => c.maxTdpW >= cpu.tdpW * 1.3) ||
    sortedCoolers[sortedCoolers.length - 1];

  // 5. Match SSD by motherboard M.2 & PCIe gen + build budget tier
  let ssd = SSDS.find((s) => s.id === 'ssd-1tb-p4')!;
  if (mobo.m2Slots === 0) {
    ssd = SSDS.find((s) => s.interfaceType === 'SATA III')!;
  } else if (gpu.tier === 'Flagship' && mobo.pcieGen >= 5) {
    ssd = SSDS.find((s) => s.id === 'ssd-4tb-p5')!;
  } else if (gpu.tier === 'Enthusiast' || gpu.tier === 'High-End') {
    ssd = SSDS.find((s) => s.id === 'ssd-2tb-p4')!;
  } else if (cpu.tier === 'Ultra-Budget') {
    ssd = SSDS.find((s) => s.id === 'ssd-512-p3')!;
  }

  // 6. Match Case
  const pcCase =
    gpu.tier === 'Flagship' || mobo.formFactor === 'E-ATX'
      ? CASES[0]
      : gpu.tier === 'Enthusiast' || gpu.tier === 'High-End'
      ? CASES[1]
      : cpu.tier === 'Ultra-Budget'
      ? CASES[3]
      : CASES[2];

  return {
    id: `build-${Date.now()}`,
    name,
    cpuId: cpu.id,
    gpuId: gpu.id,
    motherboardId: mobo.id,
    ramId: ram.id,
    psuId: psu.id,
    coolerId: cooler.id,
    ssdId: ssd.id,
    caseId: pcCase.id,
    createdAt: new Date().toISOString(),
  };
}

export interface BuildAnalysis {
  totalPriceUsd: number;
  estimatedWatts: number;
  recommendedPsuW: number;
  psuHeadroomPct: number;
  yearlyElectricityUsd: number;
  bottleneckPct: number;
  bottleneckTarget: 'Balanced' | 'CPU' | 'GPU';
  balanceScore: number; // 0-100
  compatibilityIssues: { ru: string; en: string }[];
  parts: {
    cpu: Cpu;
    gpu: Gpu;
    motherboard: typeof MOTHERBOARDS[0];
    ram: typeof RAM_KITS[0];
    psu: typeof PSUS[0];
    cooler: typeof COOLERS[0];
    ssd: typeof SSDS[0];
    pcCase: typeof CASES[0];
  };
}

export function analyzeBuild(build: PcBuild): BuildAnalysis {
  const cpu = getCpuById(build.cpuId);
  const gpu = getGpuById(build.gpuId);
  const motherboard = MOTHERBOARDS.find((m) => m.id === build.motherboardId) || MOTHERBOARDS[0];
  const ram = RAM_KITS.find((r) => r.id === build.ramId) || RAM_KITS[0];
  const psu = PSUS.find((p) => p.id === build.psuId) || PSUS[2];
  const cooler = COOLERS.find((c) => c.id === build.coolerId) || COOLERS[2];
  const ssd = SSDS.find((s) => s.id === build.ssdId) || SSDS[2];
  const pcCase = CASES.find((c) => c.id === build.caseId) || CASES[1];

  const totalPriceUsd =
    cpu.priceUsd +
    gpu.priceUsd +
    motherboard.priceUsd +
    ram.priceUsd +
    psu.priceUsd +
    cooler.priceUsd +
    ssd.priceUsd +
    pcCase.priceUsd;

  const estimatedWatts = cpu.tdpW + gpu.tdpW + 90;
  const recommendedPsuW = Math.ceil((estimatedWatts * 1.45) / 50) * 50;
  const psuHeadroomPct = Math.round(((psu.wattage - estimatedWatts) / psu.wattage) * 100);

  // Avg load 65% of peak for 4 hours/day * 365 days * $0.11/kWh
  const kwhPerYear = ((estimatedWatts * 0.65) / 1000) * 4 * 365;
  const yearlyElectricityUsd = Math.round(kwhPerYear * 0.11);

  // Bottleneck score comparing normalized gaming scores
  const cpuNorm = cpu.gamingScore / 1000;
  const gpuNorm = gpu.rasterScore / 1000;
  const diff = gpuNorm - cpuNorm;
  const bottleneckPct = Math.min(80, Math.round(Math.abs(diff) * 75));
  const bottleneckTarget: 'Balanced' | 'CPU' | 'GPU' =
    bottleneckPct <= 14 ? 'Balanced' : diff > 0 ? 'CPU' : 'GPU';
  const balanceScore = Math.max(25, Math.min(100, Math.round(100 - bottleneckPct * 0.9)));

  const compatibilityIssues: { ru: string; en: string }[] = [];
  if (motherboard.socket !== cpu.socket) {
    compatibilityIssues.push({
      ru: `Несовпадение сокета: CPU (${cpu.socket}) ≠ Плата (${motherboard.socket})`,
      en: `Socket mismatch: CPU (${cpu.socket}) ≠ Board (${motherboard.socket})`,
    });
  }
  if (motherboard.memoryType !== ram.memoryType) {
    compatibilityIssues.push({
      ru: `Несовпадение памяти: Плата (${motherboard.memoryType}) ≠ ОЗУ (${ram.memoryType})`,
      en: `RAM mismatch: Board (${motherboard.memoryType}) ≠ RAM (${ram.memoryType})`,
    });
  }
  if (psu.wattage < estimatedWatts * 1.15) {
    compatibilityIssues.push({
      ru: `Слабый БП (${psu.wattage}W) для нагрузки ${estimatedWatts}W`,
      en: `PSU (${psu.wattage}W) is too weak for ${estimatedWatts}W peak load`,
    });
  }
  if (cooler.maxTdpW < cpu.tdpW) {
    compatibilityIssues.push({
      ru: `Кулер (${cooler.maxTdpW}W) слабее TDP процессора (${cpu.tdpW}W)`,
      en: `Cooler (${cooler.maxTdpW}W) is under-rated for CPU TDP (${cpu.tdpW}W)`,
    });
  }

  return {
    totalPriceUsd,
    estimatedWatts,
    recommendedPsuW,
    psuHeadroomPct,
    yearlyElectricityUsd,
    bottleneckPct,
    bottleneckTarget,
    balanceScore,
    compatibilityIssues,
    parts: { cpu, gpu, motherboard, ram, psu, cooler, ssd, pcCase },
  };
}

export type AdvisorGoal = 'gaming' | 'esports' | 'workstation' | 'budget-xeon';

export function recommendBuildByBudget(budgetUsd: number, goal: AdvisorGoal): PcBuild {
  const candidates: { build: PcBuild; score: number; price: number }[] = [];

  const cpuPool =
    goal === 'budget-xeon'
      ? CPUS.filter((c) => c.family.includes('Xeon') || c.family.includes('Athlon') || c.priceUsd <= 150)
      : CPUS;

  const gpuPool = GPUS;

  for (const cpu of cpuPool) {
    for (const gpu of gpuPool) {
      // Quick pre-filter
      if (cpu.priceUsd + gpu.priceUsd > budgetUsd * 0.92) continue;
      const b = autoMatchBuild(cpu.id, gpu.id, `AI Smart ${goal.toUpperCase()} ($${budgetUsd})`);
      const analysis = analyzeBuild(b);
      if (analysis.totalPriceUsd > budgetUsd * 1.05) continue;

      let perfScore = 0;
      if (goal === 'gaming') {
        perfScore = gpu.rasterScore * 0.68 + cpu.gamingScore * 0.32 - analysis.bottleneckPct * 2.5;
      } else if (goal === 'esports') {
        perfScore = cpu.gamingScore * 0.55 + gpu.rasterScore * 0.45 - analysis.bottleneckPct * 2;
      } else if (goal === 'workstation') {
        perfScore = cpu.productivityScore * 0.52 + gpu.blenderScore / 15.8 * 0.48;
      } else {
        perfScore = (gpu.rasterScore * 0.55 + cpu.gamingScore * 0.3 + cpu.productivityScore * 0.15) * (1000 / Math.max(300, analysis.totalPriceUsd));
      }

      candidates.push({ build: b, score: perfScore, price: analysis.totalPriceUsd });
    }
  }

  if (candidates.length === 0) {
    return autoMatchBuild('athlon-3000g', 'rx-570-4', 'Ultra-Budget Fallback');
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].build;
}

export function encodeBuildToHash(build: PcBuild): string {
  try {
    const payload = `${build.cpuId}|${build.gpuId}|${build.motherboardId}|${build.ramId}|${build.psuId}|${build.coolerId}|${build.ssdId}|${build.caseId}|${encodeURIComponent(build.name)}`;
    return `#bs=${btoa(unescape(encodeURIComponent(payload)))}`;
  } catch {
    return '';
  }
}

export function decodeBuildFromHash(hash: string): PcBuild | null {
  try {
    if (!hash.startsWith('#bs=')) return null;
    const raw = decodeURIComponent(escape(atob(hash.slice(4))));
    const [cpuId, gpuId, motherboardId, ramId, psuId, coolerId, ssdId, caseId, nameEnc] = raw.split('|');
    if (!cpuId || !gpuId) return null;
    return {
      id: `shared-${Date.now()}`,
      name: decodeURIComponent(nameEnc || 'Shared BuildSmart PC'),
      cpuId,
      gpuId,
      motherboardId,
      ramId,
      psuId,
      coolerId,
      ssdId,
      caseId,
    };
  } catch {
    return null;
  }
}
