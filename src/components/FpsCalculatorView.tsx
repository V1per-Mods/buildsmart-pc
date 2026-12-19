import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Flame,
  Gamepad2,
  Gauge,
  Layers,
  Monitor,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GAMES, QualityPreset, Resolution, UpscalerMode, calculateGameFps } from '../data/games';
import { Cpu as CpuType, Gpu as GpuType, Language } from '../types/hardware';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';

interface Props {
  cpu: CpuType;
  gpu: GpuType;
  lang: Language;
}

export const FpsCalculatorView: React.FC<Props> = ({ cpu, gpu, lang }) => {
  const [resolution, setResolution] = useState<Resolution>('1440p');
  const [quality, setQuality] = useState<QualityPreset>('Ultra');
  const [upscaler, setUpscaler] = useState<UpscalerMode>('Quality');
  const [selectedGameId, setSelectedGameId] = useState<string>('cs2');

  const allResults = useMemo(() => {
    return GAMES.map((game) => ({
      game,
      result: calculateGameFps(game, gpu, cpu, resolution, quality, upscaler),
    }));
  }, [gpu, cpu, resolution, quality, upscaler]);

  const activeEntry = allResults.find((e) => e.game.id === selectedGameId) || allResults[0];
  const { game: activeGame, result: activeFps } = activeEntry;

  // Generate realistic simulated frametime waveform for the selected game
  const frametimeSeries = useMemo(() => {
    const baseMs = activeFps.frametimeMs;
    const jitter = activeFps.vramWarning ? 0.55 : activeFps.limitingFactor === 'CPU' ? 0.24 : 0.12;
    return Array.from({ length: 24 }, (_, i) => {
      const wave = Math.sin(i * 1.15) * 0.4 + Math.cos(i * 2.3) * 0.3;
      const spike = i === 13 && activeFps.vramWarning ? 1.85 : i === 7 && activeFps.limitingFactor === 'CPU' ? 1.35 : 1;
      const ms = +(baseMs * (1 + wave * jitter) * spike).toFixed(1);
      return {
        t: `${i + 1}s`,
        ms,
        fps: Math.max(5, Math.round(1000 / Math.max(1, ms))),
      };
    });
  }, [activeFps]);

  const fpsColor = (fps: number) => {
    if (fps >= 144) return '#00FFA3';
    if (fps >= 90) return '#00E5FF';
    if (fps >= 60) return '#FACC15';
    return '#FB7185';
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
              <Gamepad2 className="w-4 h-4" />
              FPS BENCHMARK ENGINE • DEC 2026
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {t(lang, 'fpsTitle')}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">{t(lang, 'fpsDesc')}</p>
          </div>

          {/* Active Rig Pill */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-400" /> GPU
              </div>
              <div className="font-semibold text-white">{gpu.name}</div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" /> CPU
              </div>
              <div className="font-semibold text-white">{cpu.name}</div>
            </div>
          </div>
        </div>

        {/* Settings Bar */}
        <div className="grid md:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
          {/* Resolution */}
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-cyan-400" />
              {t(lang, 'resolution')}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['1080p', '1440p', '4K'] as Resolution[]).map((res) => (
                <button
                  key={res}
                  onClick={() => setResolution(res)}
                  className={`py-2 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                    resolution === res
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>

          {/* Quality */}
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              {t(lang, 'quality')}
            </label>
            <div className="grid grid-cols-5 gap-1">
              {(['Low', 'Medium', 'High', 'Ultra', 'RT Ultra'] as QualityPreset[]).map((q) => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                    quality === q
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {q === 'RT Ultra' ? 'RT' : q}
                </button>
              ))}
            </div>
          </div>

          {/* Upscaler */}
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              {t(lang, 'upscaler')} ({gpu.upscaler})
            </label>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: 'Native', label: 'Off' },
                  { id: 'Quality', label: 'Qual' },
                  { id: 'Balanced', label: 'Bal' },
                  { id: 'Performance', label: 'Perf' },
                  { id: 'FrameGen', label: 'FG+' },
                ] as { id: UpscalerMode; label: string }[]
              ).map((u) => (
                <button
                  key={u.id}
                  onClick={() => setUpscaler(u.id)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                    upscaler === u.id
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Spotlight Game Telemetry + Live Frametime Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span
                className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${activeGame.accent}20`,
                  color: activeGame.accent,
                  border: `1px solid ${activeGame.accent}50`,
                }}
              >
                {lang === 'ru' ? activeGame.genreRu : activeGame.genreEn}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {resolution} • {quality} • {upscaler}
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl text-white mt-2">{activeGame.name}</h2>
          </div>

          {/* Animated Radial Gauge */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
                <circle
                  cx="90"
                  cy="90"
                  r="76"
                  stroke="rgba(148,163,184,0.14)"
                  strokeWidth="12"
                  fill="none"
                />
                <motion.circle
                  cx="90"
                  cy="90"
                  r="76"
                  stroke={fpsColor(activeFps.avgFps)}
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 76}
                  animate={{
                    strokeDashoffset:
                      2 * Math.PI * 76 * (1 - Math.min(1, activeFps.avgFps / 360)),
                  }}
                  transition={{ type: 'spring', stiffness: 90, damping: 18 }}
                  style={{ filter: `drop-shadow(0 0 10px ${fpsColor(activeFps.avgFps)}88)` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                  {t(lang, 'avgFps')}
                </span>
                <div
                  className="font-mono font-extrabold text-5xl leading-none mt-1"
                  style={{ color: fpsColor(activeFps.avgFps) }}
                >
                  <AnimatedNumber value={activeFps.avgFps} />
                </div>
                <span className="text-xs font-mono text-slate-300 mt-1">FPS</span>
              </div>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'low1Fps')}</div>
              <div className="font-mono font-bold text-lg text-white mt-0.5">
                <AnimatedNumber value={activeFps.low1Fps} />
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'frametime')}</div>
              <div className="font-mono font-bold text-lg text-cyan-300 mt-0.5">
                {activeFps.frametimeMs} ms
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'vramUsage')}</div>
              <div
                className={`font-mono font-bold text-lg mt-0.5 ${
                  activeFps.vramWarning ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                {activeFps.vramUsedGb}/{gpu.vramGb}G
              </div>
            </div>
          </div>

          {activeFps.vramWarning && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                {lang === 'ru'
                  ? `Нехватка видеопамяти! Игре нужно ~${activeFps.vramUsedGb} ГБ, а у ${gpu.name} только ${gpu.vramGb} ГБ. Возможны статтеры.`
                  : `VRAM Overflow! Game requests ~${activeFps.vramUsedGb}GB while ${gpu.name} has ${gpu.vramGb}GB. Expect stuttering.`}
              </span>
            </div>
          )}
        </div>

        {/* Right 7 Cols: Live Frametime Stability Chart */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                {lang === 'ru'
                  ? `График стабильности FPS и фреймтайма — ${activeGame.name}`
                  : `FPS & Frametime Stability Telemetry — ${activeGame.name}`}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeFps.limitingFactor === 'Balanced'
                  ? (lang === 'ru' ? 'Идеальная синхронная загрузка GPU и CPU' : 'Balanced GPU & CPU frame pacing')
                  : activeFps.limitingFactor === 'CPU'
                  ? (lang === 'ru' ? `Ограничение со стороны процессора (~${activeFps.bottleneckPct}%)` : `CPU-Limited frame pacing (~${activeFps.bottleneckPct}%)`)
                  : (lang === 'ru' ? 'Упор в видеокарту (оптимально для плавного фреймтайма)' : 'GPU-Bound (ideal smooth frame pacing)')}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-slate-900 border border-slate-700 text-cyan-300">
              {activeFps.limitingFactor === 'Balanced'
                ? 'BALANCED'
                : `${activeFps.limitingFactor} BOUND`}
            </span>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={frametimeSeries}>
                <defs>
                  <linearGradient id="fpsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={fpsColor(activeFps.avgFps)} stopOpacity={0.45} />
                    <stop offset="95%" stopColor={fpsColor(activeFps.avgFps)} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} unit=" fps" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1120',
                    border: '1px solid rgba(0,229,255,0.3)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="fps"
                  stroke={fpsColor(activeFps.avgFps)}
                  strokeWidth={2.5}
                  fill="url(#fpsAreaGrad)"
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* All 14 Games Benchmark Grid */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Gauge className="w-5 h-5 text-emerald-400" />
            {lang === 'ru'
              ? `Результаты во всех 14 играх (${resolution} • ${quality})`
              : `Performance Across All 14 Games (${resolution} • ${quality})`}
          </h3>
          <span className="text-xs text-slate-400">
            {lang === 'ru' ? 'Нажмите на любую игру для детального графика' : 'Click any game to inspect telemetry'}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {allResults.map(({ game, result }) => {
            const selected = game.id === activeGame.id;
            const color = fpsColor(result.avgFps);
            const pct = Math.min(100, (result.avgFps / 350) * 100);
            return (
              <motion.button
                key={game.id}
                whileHover={{ y: -2 }}
                onClick={() => setSelectedGameId(game.id)}
                className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                  selected
                    ? 'bg-cyan-500/15 border-cyan-400/60 shadow-[0_0_20px_-8px_rgba(0,229,255,0.4)]'
                    : 'bg-slate-900/65 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-white truncate">{game.name}</span>
                  <span className="font-mono font-extrabold text-base shrink-0" style={{ color }}>
                    {result.avgFps}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>1% Low: {result.low1Fps} FPS</span>
                  <span className={result.vramWarning ? 'text-rose-400 font-semibold' : ''}>
                    {result.vramUsedGb} GB VRAM
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.45 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
