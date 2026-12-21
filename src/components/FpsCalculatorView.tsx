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
  Search,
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
import {
  GAMES,
  QualityOption,
  ResolutionOption,
  UpscalerOption,
  calculateGameFps,
} from '../data/games';
import {
  Cpu as CpuType,
  GameCategory,
  GameTitle,
  Gpu as GpuType,
  UserPreferences,
} from '../types/hardware';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';

interface Props {
  cpu: CpuType;
  gpu: GpuType;
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
}

const ALL_RESOLUTIONS: ResolutionOption[] = [
  '720p',
  '1080p',
  '1440p',
  'UWQHD',
  '4K',
  '5K',
  '8K',
];

const ALL_QUALITIES: QualityOption[] = ['Low', 'Medium', 'High', 'Ultra', 'RT Ultra'];
const ALL_UPSCALERS: UpscalerOption[] = ['Native', 'Quality', 'Balanced', 'Performance', 'FrameGen'];

export const FpsCalculatorView: React.FC<Props> = ({ cpu, gpu, prefs, setPrefs }) => {
  const { lang } = prefs;
  const isRu = lang === 'ru';

  const [resolution, setResolution] = useState<ResolutionOption>('1440p');
  const [quality, setQuality] = useState<QualityOption>('Ultra');
  const [upscaler, setUpscaler] = useState<UpscalerOption>('Quality');
  const [renderScalePct, setRenderScalePct] = useState<number>(100);
  const [fpsCap, setFpsCap] = useState<number>(0);
  const [catFilter, setCatFilter] = useState<'ALL' | GameCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [customGames, setCustomGames] = useState<GameTitle[]>([]);
  const [newGameName, setNewGameName] = useState('');
  const [newGameDemand, setNewGameDemand] = useState<'esports' | 'aaa' | 'heavy-ue5'>('aaa');
  const [selectedGameId, setSelectedGameId] = useState<string>('cyberpunk');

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

  const visibleResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allResults.filter(({ game }) => {
      if (catFilter !== 'ALL' && game.category !== catFilter) return false;
      if (!q) return true;
      return (
        game.name.toLowerCase().includes(q) ||
        game.engine.toLowerCase().includes(q) ||
        game.genreEn.toLowerCase().includes(q) ||
        game.genreRu.toLowerCase().includes(q)
      );
    });
  }, [allResults, catFilter, searchQuery]);

  const activeEntry = allResults.find((e) => e.game.id === selectedGameId) || allResults[0];
  const { game: activeGame, result: activeFps } = activeEntry;

  const avgAcrossAll = useMemo(() => {
    if (!visibleResults.length) return 0;
    return Math.round(
      visibleResults.reduce((acc, r) => acc + r.result.avgFps, 0) / visibleResults.length
    );
  }, [visibleResults]);

  const frametimeSeries = useMemo(() => {
    const baseMs = activeFps.frametimeMs;
    const jitter = activeFps.vramExceeded ? 0.58 : activeFps.bottleneckSide === 'CPU' ? 0.22 : 0.10;
    return Array.from({ length: 24 }, (_, i) => {
      const wave = Math.sin(i * 1.15) * 0.4 + Math.cos(i * 2.3) * 0.3;
      const spike =
        i === 13 && activeFps.vramExceeded
          ? 1.9
          : i === 7 && activeFps.bottleneckSide === 'CPU'
          ? 1.32
          : 1;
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
      category: newGameDemand === 'esports' ? 'Esports' : 'AAA',
      engine: newGameDemand === 'heavy-ue5' ? 'Unreal Engine 5' : 'Custom Engine',
      year: 2026,
      baseFps1080Ultra: newGameDemand === 'esports' ? 540 : newGameDemand === 'aaa' ? 220 : 148,
      cpuWeight: newGameDemand === 'esports' ? 0.68 : 0.28,
      x3dBonusPct: newGameDemand === 'esports' ? 18 : 10,
      vram1080Gb: newGameDemand === 'esports' ? 4.2 : newGameDemand === 'aaa' ? 8.2 : 10.4,
      vram1440Gb: newGameDemand === 'esports' ? 5.6 : newGameDemand === 'aaa' ? 11.2 : 13.8,
      vram4kGb: newGameDemand === 'esports' ? 7.5 : newGameDemand === 'aaa' ? 14.8 : 18.2,
      supportsRT: newGameDemand !== 'esports',
      rtPenalty: 0.52,
      accent: '#10B981',
    };
    setCustomGames((prev) => [preset, ...prev]);
    setSelectedGameId(id);
    setNewGameName('');
  };

  const fpsColor = (fps: number) => {
    if (fps >= 144) return '#10B981';
    if (fps >= 90) return '#38BDF8';
    if (fps >= 60) return '#F59E0B';
    return '#F43F5E';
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
              MULTI-SITE CALIBRATED BENCHMARK ENGINE • {allGames.length} GAMES
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {t(lang, 'fpsTitle')}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              {isRu
                ? 'Учитывает зависимость CPU от разрешения, 3D V-Cache бонус в Tarkov/CS2/Rust/WoW, переполнение VRAM и реальные просадки 1% Low.'
                : 'Models resolution-aware CPU scaling, 3D V-Cache uplift in Tarkov/CS2/Rust/WoW, VRAM overflow stutters & 1% Low stability.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="px-3.5 py-2 rounded-2xl bg-black/45 border border-white/10 text-xs">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-400" /> GPU ({gpu.vramGb} GB)
              </div>
              <div className="font-semibold text-white">{gpu.name}</div>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-black/45 border border-white/10 text-xs">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" /> CPU {cpu.hasX3D ? '• 3D V-Cache' : ''}
              </div>
              <div className="font-semibold text-white">{cpu.name}</div>
            </div>
          </div>
        </div>

        {/* Resolution + Quality + Upscaler Controls */}
        <div className="grid lg:grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-emerald-400" />
              {t(lang, 'resolution')} (720p – 8K)
            </label>
            <div className="grid grid-cols-4 gap-1">
              {ALL_RESOLUTIONS.map((res) => (
                <button
                  key={res}
                  onClick={() => setResolution(res)}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-mono font-bold border transition cursor-pointer ${
                    resolution === res
                      ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              {t(lang, 'quality')}
            </label>
            <div className="grid grid-cols-5 gap-1">
              {ALL_QUALITIES.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-mono font-bold border transition cursor-pointer ${
                    quality === q
                      ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {q === 'RT Ultra' ? 'RT/PT' : q}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 mb-2 block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              {t(lang, 'upscaler')} ({gpu.upscaler})
            </label>
            <div className="grid grid-cols-5 gap-1">
              {ALL_UPSCALERS.map((u) => (
                <button
                  key={u}
                  onClick={() => setUpscaler(u)}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-mono font-bold border transition cursor-pointer ${
                    upscaler === u
                      ? 'bg-violet-500/20 border-violet-400/70 text-violet-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {u === 'Performance' ? 'Perf' : u === 'Balanced' ? 'Bal' : u === 'FrameGen' ? 'FG/MFG' : u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fine Sliders */}
        <div className="grid sm:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">{isRu ? 'Масштаб рендера' : 'Render Scale'}</span>
              <span className="font-mono text-emerald-300 font-bold">{renderScalePct}%</span>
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
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">{isRu ? 'Разгон / Андервольт' : 'OC / Undervolt'}</span>
              <span className="font-mono text-amber-300 font-bold">
                {prefs.ocPct > 0 ? `+${prefs.ocPct}%` : `${prefs.ocPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-25}
              max={25}
              step={1}
              value={prefs.ocPct}
              onChange={(e) => setPrefs((p) => ({ ...p, ocPct: Number(e.target.value) }))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">{isRu ? 'Лимит FPS (0 = без лимита)' : 'FPS Cap (0 = Unlocked)'}</span>
              <span className="font-mono text-cyan-300 font-bold">{fpsCap === 0 ? 'MAX' : `${fpsCap} FPS`}</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={30}
              value={fpsCap}
              onChange={(e) => setFpsCap(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>
      </motion.div>

      {/* Live Telemetry & Frametime Graph for Active Game */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-400">
                {activeGame.engine} • {activeGame.year}
              </div>
              <h2 className="font-display font-bold text-xl text-white mt-0.5">{activeGame.name}</h2>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border ${
                activeFps.bottleneckSide === 'Balanced'
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : activeFps.bottleneckSide === 'CPU'
                  ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                  : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
              }`}
            >
              {activeFps.bottleneckSide === 'Balanced'
                ? 'Balanced'
                : `${activeFps.bottleneckSide}-Bound`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-black/45 border border-white/10">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'avgFps')}</div>
              <div
                className="font-mono font-extrabold text-3xl mt-1"
                style={{ color: fpsColor(activeFps.avgFps) }}
              >
                <AnimatedNumber value={activeFps.avgFps} />
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-black/45 border border-white/10">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'low1Fps')}</div>
              <div className="font-mono font-bold text-2xl text-slate-200 mt-1">
                <AnimatedNumber value={activeFps.low1Fps} />
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-black/45 border border-white/10">
              <div className="text-[10px] font-mono text-slate-400">{t(lang, 'frametime')}</div>
              <div className="font-mono font-bold text-2xl text-white mt-1">
                {activeFps.frametimeMs}
                <span className="text-xs text-slate-400 ml-0.5">ms</span>
              </div>
            </div>
          </div>

          {/* VRAM & X3D Badges */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">{t(lang, 'vramUsage')}</span>
              <span
                className={`font-mono font-bold ${
                  activeFps.vramExceeded ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                {activeFps.vramUsedGb} / {gpu.vramGb} GB
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  activeFps.vramExceeded ? 'bg-rose-500' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.min(100, Math.round((activeFps.vramUsedGb / Math.max(1, gpu.vramGb)) * 100))}%` }}
              />
            </div>
            {activeFps.vramExceeded && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-[11px] text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                {isRu
                  ? 'Переполнение VRAM! Ожидаются статтеры и резкая просадка 1% Low — снизьте текстуры или включите апскейлер.'
                  : 'VRAM exceeded! Severe 1% Low stutters expected — lower texture quality or enable upscaling.'}
              </div>
            )}
            {activeFps.x3dAppliedPct > 0 && (
              <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/30 text-[11px] text-emerald-200 flex items-center gap-2">
                <Flame className="w-4 h-4 shrink-0 text-emerald-400" />
                {isRu
                  ? `Бонус 3D V-Cache: +${activeFps.x3dAppliedPct}% к скорости CPU в этой игре!`
                  : `3D V-Cache Uplift: +${activeFps.x3dAppliedPct}% CPU headroom in this title!`}
              </div>
            )}
          </div>

          {/* Live Frametime Chart */}
          <div className="pt-2">
            <div className="text-[11px] font-mono uppercase text-slate-400 mb-2 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              {isRu ? 'График стабильности фреймтайма (мс)' : 'Live Frametime Stability (ms)'}
            </div>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={frametimeSeries}>
                  <defs>
                    <linearGradient id="ftGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="t" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} width={32} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0E1117',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      fontSize: 11,
                    }}
                  />
                  <Area type="monotone" dataKey="ms" stroke="#10B981" strokeWidth={2} fill="url(#ftGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Searchable 52-Game Matrix */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <span className="font-display font-bold text-base text-white">
                {isRu ? `Каталог игр (${visibleResults.length})` : `Game Suite (${visibleResults.length})`}
              </span>
              <span className="text-xs font-mono text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                Avg {avgAcrossAll} FPS
              </span>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isRu ? 'Найти игру (Tarkov, GTA VI...)' : 'Filter games (Tarkov, GTA VI...)'}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/50 border border-white/10 focus:border-emerald-400 focus:outline-none text-xs text-white placeholder-slate-500"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'Esports', 'AAA', 'Ray Tracing', 'Sim & Strategy'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                  catFilter === cat
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? (isRu ? `Все (${allGames.length})` : `All (${allGames.length})`) : cat}
              </button>
            ))}
          </div>

          {/* Scrollable 52-Game Grid */}
          <div className="grid sm:grid-cols-2 gap-2.5 max-h-[430px] overflow-y-auto pr-1">
            {visibleResults.map(({ game, result }) => {
              const active = game.id === activeGame.id;
              return (
                <button
                  key={game.id}
                  onClick={() => setSelectedGameId(game.id)}
                  className={`text-left p-3 rounded-2xl border transition cursor-pointer ${
                    active
                      ? 'bg-white/[0.08] border-emerald-400/70'
                      : 'bg-black/30 border-white/[0.07] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs text-white truncate">{game.name}</span>
                    <span
                      className="font-mono font-extrabold text-sm shrink-0"
                      style={{ color: fpsColor(result.avgFps) }}
                    >
                      {result.avgFps} FPS
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span className="truncate">
                      {isRu ? game.genreRu : game.genreEn} • 1% {result.low1Fps}
                    </span>
                    <span className="font-mono shrink-0">
                      {result.vramExceeded ? (
                        <span className="text-rose-400">VRAM!</span>
                      ) : (
                        <span>{result.vramUsedGb}GB</span>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Add Custom Game */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
            <input
              type="text"
              value={newGameName}
              onChange={(e) => setNewGameName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCustomGame()}
              placeholder={isRu ? 'Добавить свою игру...' : 'Add any custom game...'}
              className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white placeholder-slate-500"
            />
            <select
              value={newGameDemand}
              onChange={(e) => setNewGameDemand(e.target.value as 'esports' | 'aaa' | 'heavy-ue5')}
              className="px-2.5 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200"
            >
              <option value="esports">Esports</option>
              <option value="aaa">AAA Standard</option>
              <option value="heavy-ue5">Heavy UE5 / PT</option>
            </select>
            <button
              onClick={addCustomGame}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {isRu ? 'Добавить' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
