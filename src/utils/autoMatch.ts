import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { CASES, COOLERS, MOTHERBOARDS, PSUS, RAM_KITS, SSDS } from '../data/parts';
import { resolvePartPriceUsd } from '../data/currencies';
import { Cpu, Gpu, PcBuild, UserPreferences } from '../types/hardware';

export const DEFAULT_PREFS: UserPreferences = {
  lang: 'en',
  currency: 'USD',
  priceMode: 'street2026',
  marketAdjustmentPct: 0,
  taxPct: 0,
  ocPct: 0,
  kwhCostUsd: 0.14,
  dailyHours: 4,
  xboxTheme: 'xbox-emerald',
  accentHex: '#22C55E',
  floatIntensity: 'ultra',
  tileScale: 1.0,
  customPricesUsd: {},
};

// Standalone Zero-Install Portable Windows .EXE (100% Browser-Independent Electron App with all 15 Blender GLB models offline!)
export const DESKTOP_MIRRORS = {
  version: '4.0.0',
  releaseDate: '2026-12-20',
  directInstallerName: 'BuildSmart-Portable-2026.exe',
  directInstallerUrl: 'https://github.com/V1per-Mods/buildsmart-pc/releases/latest/download/BuildSmart-Portable-2026.exe',
  directInstallerSizeKb: 92000,
  offlinePortableName: 'BuildSmart-Portable-2026.exe',
  offlinePortableUrl: 'https://github.com/V1per-Mods/buildsmart-pc/releases/latest',
  offlinePortableSizeMb: 92,
};

export function getCpuById(id: string, customCpus: Cpu[] = []): Cpu {
  return [...customCpus, ...CPUS].find((c) => c.id === id) || CPUS[0];
}

export function getGpuById(id: string, customGpus: Gpu[] = []): Gpu {
  return [...customGpus, ...GPUS].find((g) => g.id === id) || GPUS[0];
}

export function autoMatchBuild(
  cpuId: string,
  gpuId: string,
  name = 'BuildSmart Apex 2026',
  customCpus: Cpu[] = [],
  customGpus: Gpu[] = []
): PcBuild {
  const cpu = getCpuById(cpuId, customCpus);
  const gpu = getGpuById(gpuId, customGpus);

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

  const compatibleRam = RAM_KITS.filter((r) => r.memoryType === mobo.memoryType);
  const ram =
    (cpu.tier === 'Flagship' && gpu.tier === 'Flagship'
      ? compatibleRam.find((r) => r.capacityGb >= 64) || compatibleRam[0]
      : cpu.tier === 'Ultra-Budget'
      ? compatibleRam[compatibleRam.length - 1]
      : compatibleRam.find((r) => r.capacityGb === 32) || compatibleRam[0]) || RAM_KITS[0];

  const systemTdp = cpu.tdpW + gpu.tdpW + 95;
  const targetWatts = Math.ceil((systemTdp * 1.48) / 50) * 50;
  const needsAtx31 = gpu.series === 'RTX 50 Series' || gpu.tdpW >= 320;
  const sortedPsus = [...PSUS].sort((a, b) => a.wattage - b.wattage);
  const psu =
    sortedPsus.find((p) => p.wattage >= targetWatts && (!needsAtx31 || p.atx31)) ||
    sortedPsus.find((p) => p.wattage >= targetWatts) ||
    sortedPsus[sortedPsus.length - 1];

  const sortedCoolers = [...COOLERS].sort((a, b) => a.maxTdpW - b.maxTdpW);
  const cooler =
    sortedCoolers.find((c) => c.maxTdpW >= cpu.tdpW * 1.3) ||
    sortedCoolers[sortedCoolers.length - 1];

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
    ssdCount: 1,
    caseId: pcCase.id,
    createdAt: new Date().toISOString(),
  };
}

export interface BuildAnalysis {
  subtotalPriceUsd: number;
  taxAmountUsd: number;
  totalPriceUsd: number;
  msrpTotalUsd: number;
  estimatedWatts: number;
  recommendedPsuW: number;
  psuHeadroomPct: number;
  yearlyElectricityUsd: number;
  bottleneckPct: number;
  bottleneckTarget: 'Balanced' | 'CPU' | 'GPU';
  balanceScore: number;
  powerGamerscore: number; // Xbox Gamerscore-style Rig Power Rating!
  compatibilityIssues: { ru: string; en: string }[];
  partPrices: {
    cpu: number;
    gpu: number;
    motherboard: number;
    ram: number;
    psu: number;
    cooler: number;
    ssd: number;
    pcCase: number;
  };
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

export function analyzeBuild(
  build: PcBuild,
  prefs: UserPreferences = DEFAULT_PREFS,
  customCpus: Cpu[] = [],
  customGpus: Gpu[] = []
): BuildAnalysis {
  const cpu = getCpuById(build.cpuId, customCpus);
  const gpu = getGpuById(build.gpuId, customGpus);
  const motherboard = MOTHERBOARDS.find((m) => m.id === build.motherboardId) || MOTHERBOARDS[0];
  const ram = RAM_KITS.find((r) => r.id === build.ramId) || RAM_KITS[0];
  const psu = PSUS.find((p) => p.id === build.psuId) || PSUS[2];
  const cooler = COOLERS.find((c) => c.id === build.coolerId) || COOLERS[2];
  const ssd = SSDS.find((s) => s.id === build.ssdId) || SSDS[2];
  const pcCase = CASES.find((c) => c.id === build.caseId) || CASES[1];
  const ssdCount = Math.max(1, build.ssdCount || 1);

  const partPrices = {
    cpu: resolvePartPriceUsd(cpu, prefs),
    gpu: resolvePartPriceUsd(gpu, prefs),
    motherboard: resolvePartPriceUsd(motherboard, prefs),
    ram: resolvePartPriceUsd(ram, prefs),
    psu: resolvePartPriceUsd(psu, prefs),
    cooler: resolvePartPriceUsd(cooler, prefs),
    ssd: resolvePartPriceUsd(ssd, prefs) * ssdCount,
    pcCase: resolvePartPriceUsd(pcCase, prefs),
  };

  const subtotalPriceUsd =
    partPrices.cpu +
    partPrices.gpu +
    partPrices.motherboard +
    partPrices.ram +
    partPrices.psu +
    partPrices.cooler +
    partPrices.ssd +
    partPrices.pcCase;

  const taxAmountUsd = Math.round(subtotalPriceUsd * (prefs.taxPct / 100));
  const totalPriceUsd = subtotalPriceUsd + taxAmountUsd;

  const msrpTotalUsd =
    (cpu.msrpUsd ?? cpu.priceUsd) +
    (gpu.msrpUsd ?? gpu.priceUsd) +
    (motherboard.msrpUsd ?? motherboard.priceUsd) +
    (ram.msrpUsd ?? ram.priceUsd) +
    (psu.msrpUsd ?? psu.priceUsd) +
    (cooler.msrpUsd ?? cooler.priceUsd) +
    (ssd.msrpUsd ?? ssd.priceUsd) * ssdCount +
    (pcCase.msrpUsd ?? pcCase.priceUsd);

  // Overclock increases power draw non-linearly
  const ocWattMult = 1 + (prefs.ocPct > 0 ? prefs.ocPct * 0.016 : prefs.ocPct * 0.012);
  const estimatedWatts = Math.round((cpu.tdpW + gpu.tdpW) * ocWattMult + 90 + (ssdCount - 1) * 7);
  const recommendedPsuW = Math.ceil((estimatedWatts * 1.45) / 50) * 50;
  const psuHeadroomPct = Math.round(((psu.wattage - estimatedWatts) / psu.wattage) * 100);

  const kwhPerYear = ((estimatedWatts * 0.65) / 1000) * prefs.dailyHours * 365;
  const yearlyElectricityUsd = Math.round(kwhPerYear * prefs.kwhCostUsd);

  const cpuNorm = cpu.gamingScore / 1000;
  const gpuNorm = gpu.rasterScore / 1000;
  const diff = gpuNorm - cpuNorm;
  const bottleneckPct = Math.min(80, Math.round(Math.abs(diff) * 75));
  const bottleneckTarget: 'Balanced' | 'CPU' | 'GPU' =
    bottleneckPct <= 14 ? 'Balanced' : diff > 0 ? 'CPU' : 'GPU';
  const balanceScore = Math.max(25, Math.min(100, Math.round(100 - bottleneckPct * 0.9)));

  const powerGamerscore = Math.round(
    (gpu.rasterScore * 11 + cpu.gamingScore * 7 + cpu.productivityScore * 4 + gpu.rtScore * 3) *
      (1 + prefs.ocPct / 100)
  );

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
      ru: `Слабый БП (${psu.wattage}W) для пиковой нагрузки ${estimatedWatts}W`,
      en: `PSU (${psu.wattage}W) is under-rated for ${estimatedWatts}W peak load`,
    });
  }
  if (cooler.maxTdpW < cpu.tdpW * ocWattMult) {
    compatibilityIssues.push({
      ru: `Кулер (${cooler.maxTdpW}W) слабее теплопакета CPU`,
      en: `Cooler (${cooler.maxTdpW}W) is under-rated for CPU thermal load`,
    });
  }

  return {
    subtotalPriceUsd,
    taxAmountUsd,
    totalPriceUsd,
    msrpTotalUsd,
    estimatedWatts,
    recommendedPsuW,
    psuHeadroomPct,
    yearlyElectricityUsd,
    bottleneckPct,
    bottleneckTarget,
    balanceScore,
    powerGamerscore,
    compatibilityIssues,
    partPrices,
    parts: { cpu, gpu, motherboard, ram, psu, cooler, ssd, pcCase },
  };
}

export type AdvisorGoal = 'gaming' | 'esports' | 'workstation' | 'budget-xeon';

export function recommendBuildByBudget(
  budgetUsd: number,
  goal: AdvisorGoal,
  prefs: UserPreferences = DEFAULT_PREFS
): PcBuild {
  const candidates: { build: PcBuild; score: number }[] = [];

  const cpuPool =
    goal === 'budget-xeon'
      ? CPUS.filter((c) => c.family.includes('Xeon') || c.family.includes('Athlon') || c.priceUsd <= 160)
      : CPUS;

  for (const cpu of cpuPool) {
    for (const gpu of GPUS) {
      const cpuP = resolvePartPriceUsd(cpu, prefs);
      const gpuP = resolvePartPriceUsd(gpu, prefs);
      if (cpuP + gpuP > budgetUsd * 0.92) continue;
      const b = autoMatchBuild(cpu.id, gpu.id, `AI Smart ${goal.toUpperCase()} ($${budgetUsd})`);
      const analysis = analyzeBuild(b, prefs);
      if (analysis.totalPriceUsd > budgetUsd * 1.06) continue;

      let perfScore = 0;
      if (goal === 'gaming') {
        perfScore = gpu.rasterScore * 0.68 + cpu.gamingScore * 0.32 - analysis.bottleneckPct * 2.5;
      } else if (goal === 'esports') {
        perfScore = cpu.gamingScore * 0.55 + gpu.rasterScore * 0.45 - analysis.bottleneckPct * 2;
      } else if (goal === 'workstation') {
        perfScore = cpu.productivityScore * 0.52 + (gpu.blenderScore / 15.8) * 0.48;
      } else {
        perfScore =
          (gpu.rasterScore * 0.55 + cpu.gamingScore * 0.3 + cpu.productivityScore * 0.15) *
          (1000 / Math.max(300, analysis.totalPriceUsd));
      }

      candidates.push({ build: b, score: perfScore });
    }
  }

  if (candidates.length === 0) {
    return autoMatchBuild('athlon-3000g', 'rx-570-4', 'Ultra-Budget Starter');
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].build;
}

export function encodeBuildToHash(build: PcBuild): string {
  try {
    const payload = `${build.cpuId}|${build.gpuId}|${build.motherboardId}|${build.ramId}|${build.psuId}|${build.coolerId}|${build.ssdId}|${build.caseId}|${build.ssdCount || 1}|${encodeURIComponent(build.name)}`;
    return `#bs=${btoa(unescape(encodeURIComponent(payload)))}`;
  } catch {
    return '';
  }
}

export function decodeBuildFromHash(hash: string): PcBuild | null {
  try {
    if (!hash.startsWith('#bs=')) return null;
    const raw = decodeURIComponent(escape(atob(hash.slice(4))));
    const [cpuId, gpuId, motherboardId, ramId, psuId, coolerId, ssdId, caseId, ssdCountRaw, nameEnc] = raw.split('|');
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
      ssdCount: Number(ssdCountRaw) || 1,
      caseId,
    };
  } catch {
    return null;
  }
}

// Detect Desktop mode from either Electron preload OR native Windows Direct Installer launch token
export function detectDesktopMode(): {
  isDesktop: boolean;
  hostSpecs?: {
    hostname: string;
    platform: string;
    cpuModel: string;
    cpuCores: number;
    totalRamGb: number;
    freeRamGb: number;
    uptimeHours: number;
    appVersion: string;
  };
} {
  if (window.buildSmartDesktop?.isDesktop) {
    return { isDesktop: true };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('bs_desktop') === 'pro') {
    return {
      isDesktop: true,
      hostSpecs: {
        hostname: params.get('host') || 'WINDOWS-PC',
        platform: params.get('os') || 'Windows 11 x64',
        cpuModel: params.get('cpu') || 'Windows Desktop CPU',
        cpuCores: Number(params.get('cores')) || navigator.hardwareConcurrency || 8,
        totalRamGb: Number(params.get('ram')) || 16,
        freeRamGb: Number(params.get('free')) || 8,
        uptimeHours: 1.0,
        appVersion: '2.7.0',
      },
    };
  }
  return { isDesktop: false };
}
