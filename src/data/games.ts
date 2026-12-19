import { Cpu, GameTitle, Gpu } from '../types/hardware';

export const GAMES: GameTitle[] = [
  { id: 'cs2', name: 'Counter-Strike 2', genreRu: 'Киберспорт / Шутер', genreEn: 'Esports / FPS', year: 2023, baseFps1080Ultra: 610, cpuWeight: 0.65, vram1080Gb: 4, vram1440Gb: 5.5, vram4kGb: 7, supportsRT: false, rtPenalty: 1, accent: '#F59E0B' },
  { id: 'valorant', name: 'VALORANT', genreRu: 'Киберспорт / Шутер', genreEn: 'Esports / FPS', year: 2020, baseFps1080Ultra: 890, cpuWeight: 0.78, vram1080Gb: 3, vram1440Gb: 4, vram4kGb: 5, supportsRT: false, rtPenalty: 1, accent: '#FF4655' },
  { id: 'cyberpunk', name: 'Cyberpunk 2077: Phantom Liberty', genreRu: 'RPG / Открытый мир', genreEn: 'Open-World RPG', year: 2023, baseFps1080Ultra: 225, cpuWeight: 0.25, vram1080Gb: 7.5, vram1440Gb: 10, vram4kGb: 14.5, supportsRT: true, rtPenalty: 0.46, accent: '#FACC15' },
  { id: 'stalker2', name: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', genreRu: 'Выживание / UE5', genreEn: 'Survival / UE5', year: 2024, baseFps1080Ultra: 174, cpuWeight: 0.36, vram1080Gb: 8.5, vram1440Gb: 11.5, vram4kGb: 15.5, supportsRT: true, rtPenalty: 0.68, accent: '#22C55E' },
  { id: 'wukong', name: 'Black Myth: Wukong', genreRu: 'Экшен RPG / UE5', genreEn: 'Action RPG / UE5', year: 2024, baseFps1080Ultra: 178, cpuWeight: 0.18, vram1080Gb: 7.5, vram1440Gb: 10, vram4kGb: 14, supportsRT: true, rtPenalty: 0.52, accent: '#FB923C' },
  { id: 'gtav-enh', name: 'GTA V Enhanced (RT)', genreRu: 'Экшен / Открытый мир', genreEn: 'Open-World Action', year: 2025, baseFps1080Ultra: 295, cpuWeight: 0.35, vram1080Gb: 6, vram1440Gb: 8, vram4kGb: 11.5, supportsRT: true, rtPenalty: 0.64, accent: '#10B981' },
  { id: 'rdr2', name: 'Red Dead Redemption 2', genreRu: 'Приключение', genreEn: 'Adventure', year: 2019, baseFps1080Ultra: 235, cpuWeight: 0.22, vram1080Gb: 6.5, vram1440Gb: 8.5, vram4kGb: 11, supportsRT: false, rtPenalty: 1, accent: '#DC2626' },
  { id: 'alanwake2', name: 'Alan Wake 2', genreRu: 'Хоррор / Path Tracing', genreEn: 'Horror / Path Tracing', year: 2023, baseFps1080Ultra: 162, cpuWeight: 0.16, vram1080Gb: 9, vram1440Gb: 12, vram4kGb: 16, supportsRT: true, rtPenalty: 0.44, accent: '#818CF8' },
  { id: 'fortnite', name: 'Fortnite (UE5 Lumen)', genreRu: 'Королевская битва', genreEn: 'Battle Royale', year: 2024, baseFps1080Ultra: 315, cpuWeight: 0.48, vram1080Gb: 6, vram1440Gb: 8, vram4kGb: 10.5, supportsRT: true, rtPenalty: 0.62, accent: '#38BDF8' },
  { id: 'dota2', name: 'Dota 2', genreRu: 'MOBA', genreEn: 'MOBA', year: 2024, baseFps1080Ultra: 430, cpuWeight: 0.72, vram1080Gb: 3.5, vram1440Gb: 4.5, vram4kGb: 6, supportsRT: false, rtPenalty: 1, accent: '#EF4444' },
  { id: 'warzone', name: 'Call of Duty: Warzone (2026)', genreRu: 'Шутер / BR', genreEn: 'Shooter / BR', year: 2026, baseFps1080Ultra: 285, cpuWeight: 0.42, vram1080Gb: 8, vram1440Gb: 10.5, vram4kGb: 13.5, supportsRT: false, rtPenalty: 1, accent: '#84CC16' },
  { id: 'apex', name: 'Apex Legends', genreRu: 'Королевская битва', genreEn: 'Battle Royale', year: 2024, baseFps1080Ultra: 300, cpuWeight: 0.40, vram1080Gb: 5, vram1440Gb: 6.5, vram4kGb: 8.5, supportsRT: false, rtPenalty: 1, accent: '#F43F5E' },
  { id: 'eldenring', name: 'Elden Ring: Shadow of the Erdtree', genreRu: 'Souls-like RPG', genreEn: 'Souls-like RPG', year: 2024, baseFps1080Ultra: 190, cpuWeight: 0.30, vram1080Gb: 6, vram1440Gb: 7.5, vram4kGb: 10, supportsRT: true, rtPenalty: 0.65, accent: '#EAB308' },
  { id: 'forza5', name: 'Forza Horizon 5', genreRu: 'Гонки / Открытый мир', genreEn: 'Racing', year: 2021, baseFps1080Ultra: 320, cpuWeight: 0.24, vram1080Gb: 7.5, vram1440Gb: 10, vram4kGb: 13, supportsRT: true, rtPenalty: 0.78, accent: '#EC4899' },
];

export type Resolution =
  | '720p'
  | '1080p'
  | '2560x1080 UW'
  | '1440p'
  | '3440x1440 UW'
  | '5120x1440 SUW'
  | '4K'
  | '8K';

export type QualityPreset = 'Low' | 'Medium' | 'High' | 'Ultra' | 'RT Ultra';
export type UpscalerMode = 'Native' | 'Quality' | 'Balanced' | 'Performance' | 'FrameGen';

export interface FpsOptions {
  renderScalePct?: number; // 50 to 200 (default 100)
  ocPct?: number;          // -15 to +25 (default 0)
  fpsCap?: number;         // 0 = unlimited, or 60/120/144/165/240/360/540
}

export interface FpsResult {
  avgFps: number;
  low1Fps: number;
  frametimeMs: number;
  vramUsedGb: number;
  vramWarning: boolean;
  limitingFactor: 'GPU' | 'CPU' | 'Balanced' | 'Cap';
  bottleneckPct: number;
}

const RES_META: Record<Resolution, { gpuMult: number; cpuMult: number; vramTier: 'low' | 'mid' | 'high' | 'extreme' }> = {
  '720p': { gpuMult: 1.48, cpuMult: 1.04, vramTier: 'low' },
  '1080p': { gpuMult: 1.0, cpuMult: 1.0, vramTier: 'low' },
  '2560x1080 UW': { gpuMult: 0.84, cpuMult: 0.99, vramTier: 'mid' },
  '1440p': { gpuMult: 0.68, cpuMult: 0.97, vramTier: 'mid' },
  '3440x1440 UW': { gpuMult: 0.55, cpuMult: 0.96, vramTier: 'mid' },
  '5120x1440 SUW': { gpuMult: 0.43, cpuMult: 0.94, vramTier: 'high' },
  '4K': { gpuMult: 0.39, cpuMult: 0.93, vramTier: 'high' },
  '8K': { gpuMult: 0.14, cpuMult: 0.88, vramTier: 'extreme' },
};

export function calculateGameFps(
  game: GameTitle,
  gpu: Gpu,
  cpu: Cpu,
  resolution: Resolution,
  quality: QualityPreset,
  upscaler: UpscalerMode,
  options: FpsOptions = {}
): FpsResult {
  const res = RES_META[resolution] || RES_META['1440p'];
  const renderScale = Math.max(0.5, Math.min(2.0, (options.renderScalePct ?? 100) / 100));
  const scaleGpuMult = 1 / Math.pow(renderScale, 1.55);
  const ocMult = 1 + (options.ocPct ?? 0) / 100;

  const qualityMap: Record<QualityPreset, { gpu: number; cpu: number; vram: number; rt: boolean }> = {
    Low: { gpu: 1.72, cpu: 1.22, vram: 0.6, rt: false },
    Medium: { gpu: 1.38, cpu: 1.12, vram: 0.75, rt: false },
    High: { gpu: 1.15, cpu: 1.05, vram: 0.9, rt: false },
    Ultra: { gpu: 1.0, cpu: 1.0, vram: 1.0, rt: false },
    'RT Ultra': { gpu: 1.0, cpu: 0.92, vram: 1.18, rt: true },
  };
  const q = qualityMap[quality];

  let upscalerMult = 1.0;
  let fgMult = 1.0;
  if (upscaler === 'Quality') upscalerMult = 1.28;
  if (upscaler === 'Balanced') upscalerMult = 1.48;
  if (upscaler === 'Performance') upscalerMult = 1.72;
  if (upscaler === 'FrameGen') {
    upscalerMult = 1.28;
    if (gpu.series === 'RTX 50 Series') fgMult = 2.4;
    else if (gpu.series === 'RTX 40 Series' || gpu.series === 'RX 9000 Series' || gpu.series === 'RX 7000 Series') fgMult = 1.78;
    else fgMult = 1.45;
  }

  const effectiveGpuScore = (
    q.rt && game.supportsRT
      ? (gpu.rasterScore * 0.45 + gpu.rtScore * 0.55) / 1000
      : gpu.rasterScore / 1000
  ) * ocMult;

  const rtFactor = q.rt && game.supportsRT ? game.rtPenalty : 1.0;

  const baseVram =
    res.vramTier === 'low' ? game.vram1080Gb :
    res.vramTier === 'mid' ? game.vram1440Gb :
    res.vramTier === 'high' ? game.vram4kGb :
    game.vram4kGb * 1.65;

  const vramUsedGb = +(baseVram * q.vram * (0.75 + 0.25 * renderScale)).toFixed(1);
  let vramPenalty = 1.0;
  let vramWarning = false;
  if (vramUsedGb > gpu.vramGb) {
    vramWarning = true;
    const deficitRatio = (vramUsedGb - gpu.vramGb) / Math.max(1, vramUsedGb);
    vramPenalty = Math.max(0.3, 1 - deficitRatio * 1.35);
  }

  const gpuFpsCeiling =
    game.baseFps1080Ultra *
    effectiveGpuScore *
    res.gpuMult *
    scaleGpuMult *
    q.gpu *
    rtFactor *
    upscalerMult *
    vramPenalty;

  const x3dBonus = cpu.hasX3D ? 1.08 : 1.0;
  const cpuRatio = (cpu.gamingScore / 1000) * x3dBonus * (1 + (options.ocPct ?? 0) * 0.006);
  const cpuFpsCeiling =
    game.baseFps1080Ultra * (1.25 - game.cpuWeight * 0.35) * cpuRatio * res.cpuMult * q.cpu;

  const rawFps =
    Math.min(gpuFpsCeiling, cpuFpsCeiling) *
    (0.94 + 0.06 * (Math.min(gpuFpsCeiling, cpuFpsCeiling) / Math.max(gpuFpsCeiling, cpuFpsCeiling, 1)));

  let avgFps = Math.max(6, Math.round(rawFps * fgMult));
  let capped = false;
  if (options.fpsCap && options.fpsCap > 0 && avgFps > options.fpsCap) {
    avgFps = options.fpsCap;
    capped = true;
  }

  const lowRatio = vramWarning ? 0.52 : cpuFpsCeiling < gpuFpsCeiling ? 0.67 : 0.76;
  const low1Fps = Math.max(4, Math.min(avgFps, Math.round(avgFps * lowRatio * (fgMult > 1 ? 0.86 : 1))));
  const frametimeMs = +(1000 / Math.max(1, avgFps)).toFixed(1);

  const ratioDiff = Math.abs(gpuFpsCeiling - cpuFpsCeiling) / Math.max(gpuFpsCeiling, cpuFpsCeiling, 1);
  const bottleneckPct = Math.min(85, Math.round(ratioDiff * 100));
  const limitingFactor: 'GPU' | 'CPU' | 'Balanced' | 'Cap' = capped
    ? 'Cap'
    : bottleneckPct < 14
    ? 'Balanced'
    : cpuFpsCeiling < gpuFpsCeiling
    ? 'CPU'
    : 'GPU';

  return {
    avgFps,
    low1Fps,
    frametimeMs,
    vramUsedGb,
    vramWarning,
    limitingFactor,
    bottleneckPct,
  };
}
