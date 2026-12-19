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
  Plus,
  Sliders,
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
import { Cpu as CpuType, GameTitle, Gpu as GpuType, UserPreferences } from '../types/hardware';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';

interface Props {
  cpu: CpuType;
  gpu: GpuType;
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
}

const ALL_RESOLUTIONS: Resolution[] = [
  '720p',
  '1080p',
  '2560x1080 UW',
  '1440p',
  '3440x1440 UW',
  '5120x1440 SUW',
  '4K',
  '8K',
];

export const FpsCalculatorView: React.FC<Props> = ({ cpu, gpu, prefs, setPrefs }) => {
  const { lang } = prefs;
  const isRu = lang === 'ru';

  const [resolution, setResolution] = useState<Resolution>('1440p');
  const [quality, setQuality] = useState<QualityPreset>('Ultra');
  const [upscaler, setUpscaler] = useState<UpscalerMode>('Quality');
  const [renderScalePct, setRenderScalePct] = useState<number>(100);
  const [fpsCap, setFpsCap] = useState<number>(0); // 0 = unlimited
  const [customGames, setCustomGames] = useState<GameTitle[]>([]);
  const [newGameName, setNewGameName] = useState('');
  const [newGameDemand, setNewGameDemand] = useState<'esports' | 'aaa' | 'heavy-ue5'>('aaa');
  const [selectedGameId, setSelectedGameId] = useState<string>('cs2');

  const allGames = useMemo(() => [...customGames, ...GAMES], [customGames]);

  const allResults = useMemo(() => {
    return allGames.map((game) => ({
      game,
      result: calculateGameFps(game, gpu, cpu, resolution, quality, upscaler, {
        renderScalePct,
        ocPct: prefs.ocPct,
        fpsCap,
      }),
    }));
  }, [allGames, gpu, cpu, resolution, quality, upscaler, renderScalePct, prefs.ocPct, fpsCap]);

  const activeEntry = allResults.find((e) => e.game.id === selectedGameId) || allResults[0];
  const { game: activeGame, result: activeFps } = activeEntry;

  const frametimeSeries = useMemo(() => {
    const baseMs = activeFps.frametimeMs;
    const jitter = activeFps.vramWarning ? 0.55 : activeFps.limitingFactor === 'CPU' ? 0.22 : 0.11;
    return Array.from({ length: 24 }, (_, i) => {
      const wave = Math.sin(i * 1.15) * 0.4 + Math.cos(i * 2.3) * 0.3;
      const spike = i === 13 && activeFps.vramWarning ? 1.85 : i === 7 && activeFps.limitingFactor === 'CPU' ? 1.32 : 1;
      const ms = +(baseMs * (1 + wave * jitter) * spike).toFixed(1);
      return {
        t: `${i + 1}s`,
        ms,
        fps: Math.max(5, Math.round(1000 / Math.max(1, ms))),
      };
    });
  }, [activeFps]);

  const addCustomGame = () => {
    const name = newGameName.trim();
    if (!name) return;
    const id = `custom-game-${Date.now()}`;
    const preset: GameTitle = {
      id,
      name,
      genreRu: 'Своя игра',
      genreEn: 'Custom Title',
      year: 2026,
      baseFps1080Ultra: newGameDemand === 'esports' ? 540 : newGameDemand === 'aaa' ? 230 : 155,
      cpuWeight: newGameDemand === 'esports' ? 0.68 : 0.25,
      vram1080Gb: newGameDemand === 'esports' ? 4 : newGameDemand === 'aaa' ? 7.5 : 9.5,
      vram1440Gb: newGameDemand === 'esports' ? 5.5 : newGameDemand === 'aaa' ? 10.5 : 13,
      vram4kGb: newGameDemand === 'esports' ? 7.5 : newGameDemand === 'aaa' ? 14.5 : 18,
      supportsRT: newGameDemand !== 'esports',
      rtPenalty: 0.52,
      accent: '#22C55E',
    };
    setCustomGames((prev) => [preset, ...prev]);
    setSelectedGameId(id);
    setNewGameName('');
  };

  const fpsColor = (fps: number) => {
    if (fps >= 144) return '#22C55E';
    if (fps >= 90) return '#00E5FF';
    if (fps >= 60) return '#FACC15';
    return '#FB7185';
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-3xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
              <Gamepad2 className="w-4 h-4" />
              UNRESTRICTED FPS ARENA • DEC 2026
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {t(lang, 'fpsTitle')}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">{t(lang, 'fpsDesc')}</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="px-3.5 py-2 rounded-2xl bg-black/50 border border-white/10 text-xs">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-400" /> GPU
              </div>
              <div className="font-semibold text-white">{gpu.name}</div>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-black/50 border border-white/10 text-xs">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" /> CPU
              </div>
              <div className="font-semibold text-white">{cpu.name}</div>
            </div>
          </div>
        </div>

        {/* Unrestricted Resolution + Quality + Upscaler Controls */}
        <div className="grid lg:grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-emerald-400" />
              {t(lang, 'resolution')} (Standard / Ultrawide / 8K)
            </label>
            <div className="grid grid-cols-4 gap-1">
              {ALL_RESOLUTIONS.map((res) => (
                <button
                  key={res}
                  onClick={() => setResolution(res)}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-mono font-bold border transition cursor-pointer ${
                    resolution === res
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-black/35 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {res.replace('2560x1080 UW', 'UW 1080').replace('3440x1440 UW', 'UW 1440').replace('5120x1440 SUW', 'SUW 32:9')}
                </button>
              ))}
            </div>
          </div>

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
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-black/35 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {q === 'RT Ultra' ? 'RT' : q}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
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
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-black/35 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Extra Freedom Tuning Row: Render Scale, Overclock, FPS Cap */}
        <div className="grid md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                {isRu ? 'Масштаб рендера' : 'Render Resolution Scale'}
              </span>
              <span className="font-mono font-bold text-emerald-300">{renderScalePct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={200}
              step={5}
              value={renderScalePct}
              onChange={(e) => setRenderScalePct(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">
                {isRu ? 'Разгон / Андервольт' : 'Live OC / Undervolt'}
              </span>
              <span className="font-mono font-bold text-orange-300">
                {prefs.ocPct > 0 ? `+${prefs.ocPct}%` : `${prefs.ocPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-15}
              max={25}
              step={1}
              value={prefs.ocPct}
              onChange={(e) => setPrefs((p) => ({ ...p, ocPct: Number(e.target.value) }))}
              className="w-full accent-orange-400 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">{isRu ? 'Лимит FPS (Hz)' : 'Monitor FPS Cap (Hz)'}</span>
              <span className="font-mono font-bold text-cyan-300">
                {fpsCap === 0 ? (isRu ? 'Без лимита' : 'Unlimited') : `${fpsCap} FPS`}
              </span>
            </div>
            <div className="flex gap-1">
              {[0, 60, 120, 144, 240, 360, 540].map((cap) => (
                <button
                  key={cap}
                  onClick={() => setFpsCap(cap)}
                  className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer ${
                    fpsCap === cap ? 'bg-cyan-400 text-black' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  {cap === 0 ? '∞' : cap}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Spotlight Gauge + Frametime Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span
                className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: `${activeGame.accent}22`, color: activeGame.accent }}
              >
                {isRu ? activeGame.genreRu : activeGame.genreEn}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {resolution} • {renderScalePct}% • {quality}
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl text-white mt-2">{activeGame.name}</h2>
          </div>

          <div className="flex items-center justify-center py-2">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
                <circle cx="90" cy="90" r="76" stroke="rgba(255,255,255,0.1)" strokeWidth="12" fill="none" />
                <motion.circle
                  cx="90"
                  cy="90"
                  r="76"
                  stroke={fpsColor(activeFps.avgFps)}
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 76}
                  animate={{ strokeDashoffset: 2 * Math.PI * 76 * (1 - Math.min(1, activeFps.avgFps / 360)) }}
                  transition={{ type: 'spring', stiffness: 90, damping: 18 }}
                  style={{ filter: `drop-shadow(0 0 12px ${fpsColor(activeFps.avgFps)}88)` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                  {t(lang, 'avgFps')}
                </span>
                <div className="font-mono font-extrabold text-5xl leading-none mt-1" style={{ color: fpsColor(activeFps.avgFps) }}>
                  <AnimatedNumber value={activeFps.avgFps} />
                </div>
                <span className="text-xs font-mono text-slate-300 mt-1">FPS</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-black/45 border border-white/10 text-center">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'low1Fps')}</div>
              <div className="font-mono font-bold text-lg text-white mt-0.5">
                <AnimatedNumber value={activeFps.low1Fps} />
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-black/45 border border-white/10 text-center">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'frametime')}</div>
              <div className="font-mono font-bold text-lg text-cyan-300 mt-0.5">{activeFps.frametimeMs} ms</div>
            </div>
            <div className="p-3 rounded-2xl bg-black/45 border border-white/10 text-center">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'vramUsage')}</div>
              <div className={`font-mono font-bold text-lg mt-0.5 ${activeFps.vramWarning ? 'text-rose-400' : 'text-emerald-300'}`}>
                {activeFps.vramUsedGb}/{gpu.vramGb}G
              </div>
            </div>
          </div>

          {activeFps.vramWarning && (
            <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                {isRu
                  ? `Нехватка VRAM! Нужно ~${activeFps.vramUsedGb} ГБ, доступно ${gpu.vramGb} ГБ.`
                  : `VRAM Overflow! Needs ~${activeFps.vramUsedGb}GB, GPU has ${gpu.vramGb}GB.`}
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                {isRu ? `График FPS — ${activeGame.name}` : `Live FPS & Pacing — ${activeGame.name}`}
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-black/45 border border-white/15 text-emerald-300">
              {activeFps.limitingFactor === 'Cap' ? 'FPS CAPPED' : `${activeFps.limitingFactor.toUpperCase()} BOUND`}
            </span>
          </div>

          <div className="h-[280px] w-full">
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
                  contentStyle={{ backgroundColor: '#0B0D10', border: '1px solid rgba(34,197,94,0.4)', borderRadius: '14px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="fps" stroke={fpsColor(activeFps.avgFps)} strokeWidth={2.5} fill="url(#fpsAreaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* All Games + Add Custom Game */}
      <div className="glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Gauge className="w-5 h-5 text-emerald-400" />
            {isRu ? `Игры (${allResults.length})` : `Games Benchmark Grid (${allResults.length})`}
          </h3>

          {/* Add Any Custom Game */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newGameName}
              onChange={(e) => setNewGameName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCustomGame()}
              placeholder={isRu ? 'Добавить свою игру (GTA VI...)' : 'Add custom game (GTA VI...)'}
              className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white placeholder-slate-500"
            />
            <select
              value={newGameDemand}
              onChange={(e) => setNewGameDemand(e.target.value as 'esports' | 'aaa' | 'heavy-ue5')}
              className="px-2.5 py-1.5 rounded-xl bg-black border border-white/15 text-xs text-slate-200"
            >
              <option value="esports">Esports (CPU)</option>
              <option value="aaa">AAA Balanced</option>
              <option value="heavy-ue5">Heavy UE5 / PT</option>
            </select>
            <button
              onClick={addCustomGame}
              className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {isRu ? 'Добавить' : 'Add'}
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {allResults.map(({ game, result }) => {
            const selected = game.id === activeGame.id;
            const color = fpsColor(result.avgFps);
            const pct = Math.min(100, (result.avgFps / 350) * 100);
            return (
              <motion.button
                key={game.id}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedGameId(game.id)}
                className={`text-left p-3.5 rounded-2xl xbox-tile cursor-pointer ${
                  selected ? 'xbox-tile-focused' : ''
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
                    {result.vramUsedGb}GB VRAM
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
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
