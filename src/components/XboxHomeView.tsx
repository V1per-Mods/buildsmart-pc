import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Box,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gamepad2,
  Play,
  Scale,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { BUILD_PRESETS } from '../data/parts';
import { GAMES, calculateGameFps } from '../data/games';
import { GPUS } from '../data/gpus';
import { CPUS } from '../data/cpus';
import { formatPrice, resolvePartPriceUsd } from '../data/currencies';
import { SKETCHFAB_CATALOG, getCpuVisual, getGpuVisual } from '../utils/hardwareVisuals';
import { PcBuild, UserPreferences } from '../types/hardware';
import { analyzeBuild, autoMatchBuild } from '../utils/autoMatch';
import { computeSmartDiagnostics } from '../utils/aiEngine';
import { AnimatedNumber } from './AnimatedNumber';

export type XboxTabId = 'home' | 'builder' | 'fps' | 'compare' | 'lab3d' | 'advisor' | 'garage';

interface Props {
  build: PcBuild;
  prefs: UserPreferences;
  onNavigate: (tab: XboxTabId) => void;
  onApplyPreset: (cpuId: string, gpuId: string, name: string) => void;
  onOpenGuide: () => void;
  onSpotAccentChange: (hex: string) => void;
}

interface HomeTile {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  accent: string;
  wide?: boolean;
  renderUrl?: string;
  priceText?: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  onActivate: () => void;
}

export const XboxHomeView: React.FC<Props> = ({
  build,
  prefs,
  onNavigate,
  onApplyPreset,
  onOpenGuide,
  onSpotAccentChange,
}) => {
  const isRu = prefs.lang === 'ru';
  const analysis = useMemo(() => analyzeBuild(build, prefs), [build, prefs]);
  const diagnostics = useMemo(() => computeSmartDiagnostics(analysis, prefs), [analysis, prefs]);
  const { cpu, gpu } = analysis.parts;
  const gpuVis = getGpuVisual(gpu);

  const cs2Fps = useMemo(
    () => calculateGameFps(GAMES[0], gpu, cpu, '1440p', 'Ultra', 'Native', { ocPct: prefs.ocPct }),
    [gpu, cpu, prefs.ocPct]
  );

  const tiles: HomeTile[] = useMemo(() => {
    const coreTiles: HomeTile[] = [
      {
        id: 'active-rig',
        title: build.name || 'Active Custom Rig',
        subtitle: `${cpu.name} • ${gpu.name}`,
        tag: isRu ? `АКТИВНАЯ СБОРКА • GRADE ${diagnostics.overallGrade}` : `ACTIVE RIG • GRADE ${diagnostics.overallGrade}`,
        accent: prefs.accentHex,
        wide: true,
        renderUrl: gpuVis.renderUrl,
        priceText: formatPrice(analysis.totalPriceUsd, prefs.currency),
        badge: diagnostics.overallGrade,
        icon: Cpu,
        onActivate: () => onNavigate('builder'),
      },
      {
        id: 'tile-3d',
        title: isRu ? '3D Галерея Sketchfab' : '3D Sketchfab Showcase',
        subtitle: isRu
          ? '360° осмотр NVIDIA FE, AMD Radeon, Intel Arc и всех CPU'
          : '360° orbit viewer for NVIDIA FE, AMD Radeon, Intel Arc & CPUs',
        tag: 'SKETCHFAB 360°',
        accent: '#10B981',
        renderUrl: SKETCHFAB_CATALOG.nv_rtx50_fe.thumb,
        badge: '360°',
        icon: Box,
        onActivate: () => onNavigate('lab3d'),
      },
      {
        id: 'tile-advisor',
        title: isRu ? 'ИИ-Архитектор ПК' : 'AI PC Architect',
        subtitle: isRu ? 'Подбор по тексту, LLM расчёт и ROI апгрейды' : 'Natural-language AI builder, LLM speed & ROI upgrades',
        tag: 'AI ENGINE',
        accent: '#38BDF8',
        renderUrl: SKETCHFAB_CATALOG.cpu_am5.thumb,
        badge: 'AI',
        icon: Bot,
        onActivate: () => onNavigate('advisor'),
      },
      {
        id: 'tile-fps',
        title: isRu ? `FPS Арена (${GAMES.length} игр)` : `FPS Arena (${GAMES.length} Games)`,
        subtitle: isRu ? 'X3D V-Cache, VRAM переполнение, 720p–8K' : 'X3D V-Cache uplift, VRAM spillover & 720p–8K',
        tag: `1440P AVG: ${diagnostics.avgGaming1440Fps} FPS`,
        accent: '#06B6D4',
        icon: Gamepad2,
        onActivate: () => onNavigate('fps'),
      },
      {
        id: 'tile-compare',
        title: isRu ? 'Сравнение VS' : 'Compare VS',
        subtitle: isRu ? `${GPUS.length} видеокарт и ${CPUS.length} процессоров` : `${GPUS.length} GPUs & ${CPUS.length} CPUs head-to-head`,
        tag: 'BENCHMARKS',
        accent: '#A855F7',
        renderUrl: SKETCHFAB_CATALOG.amd_rx9000.thumb,
        icon: Scale,
        onActivate: () => onNavigate('compare'),
      },
    ];

    const presetTiles: HomeTile[] = BUILD_PRESETS.map((p) => {
      const pGpu = GPUS.find((g) => g.id === p.gpuId) || GPUS[0];
      const est = analyzeBuild(autoMatchBuild(p.cpuId, p.gpuId), prefs).totalPriceUsd;
      return {
        id: p.id,
        title: isRu ? p.nameRu : p.nameEn,
        subtitle: isRu ? p.descriptionRu : p.descriptionEn,
        tag: isRu ? p.tagRu : p.tagEn,
        accent: p.accent,
        renderUrl: getGpuVisual(pGpu).renderUrl,
        priceText: formatPrice(est, prefs.currency),
        icon: Sparkles,
        onActivate: () => {
          onApplyPreset(p.cpuId, p.gpuId, isRu ? p.nameRu : p.nameEn);
          onNavigate('builder');
        },
      };
    });

    return [...coreTiles, ...presetTiles];
  }, [build, cpu, gpu, gpuVis, analysis, diagnostics, prefs, isRu]);

  const [focusedIdx, setFocusedIdx] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const activeTile = tiles[focusedIdx] || tiles[0];

  useEffect(() => {
    onSpotAccentChange(activeTile.accent);
  }, [activeTile.accent, onSpotAccentChange]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedIdx((i) => Math.min(tiles.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter') {
        tiles[focusedIdx]?.onActivate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tiles, focusedIdx]);

  const scrollCarousel = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const marketPulse = useMemo(() => {
    const rtx5090 = GPUS.find((g) => g.id === 'rtx-5090')!;
    const rtx5070ti = GPUS.find((g) => g.id === 'rtx-5070-ti')!;
    const rx9070xt = GPUS.find((g) => g.id === 'rx-9070-xt')!;
    const arcB580 = GPUS.find((g) => g.id === 'arc-b580')!;
    const r9800 = CPUS.find((c) => c.id === 'r7-9800x3d')!;
    return [
      {
        label: 'RTX 5090 Founders Edition',
        sub: '32GB GDDR7 • 1792 GB/s',
        price: resolvePartPriceUsd(rtx5090, prefs),
        render: getGpuVisual(rtx5090).renderUrl,
        action: () => {
          onApplyPreset('r7-9850x3d', 'rtx-5090', 'RTX 5090 FE Flagship');
          onNavigate('builder');
        },
      },
      {
        label: 'RTX 5070 Ti Founders Edition',
        sub: '16GB GDDR7 • DLSS 4.5',
        price: resolvePartPriceUsd(rtx5070ti, prefs),
        render: getGpuVisual(rtx5070ti).renderUrl,
        action: () => {
          onApplyPreset('ultra-7-265k', 'rtx-5070-ti', 'RTX 5070 Ti FE Studio');
          onNavigate('builder');
        },
      },
      {
        label: 'AMD Radeon RX 9070 XT',
        sub: '16GB GDDR6 • RDNA 4',
        price: resolvePartPriceUsd(rx9070xt, prefs),
        render: getGpuVisual(rx9070xt).renderUrl,
        action: () => {
          onApplyPreset('r7-9800x3d', 'rx-9070-xt', 'Radeon RX 9070 XT Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'Intel Arc B580 Limited',
        sub: '12GB GDDR6 • XeSS 2',
        price: resolvePartPriceUsd(arcB580, prefs),
        render: getGpuVisual(arcB580).renderUrl,
        action: () => {
          onApplyPreset('r5-7500f', 'arc-b580', 'Intel Arc B580 Value Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'AMD Ryzen 7 9800X3D',
        sub: '8C/16T • 96MB 3D V-Cache',
        price: resolvePartPriceUsd(r9800, prefs),
        render: getCpuVisual(r9800).renderUrl,
        action: () => {
          onApplyPreset('r7-9800x3d', build.gpuId, 'Ryzen 9800X3D Studio Rig');
          onNavigate('builder');
        },
      },
    ];
  }, [prefs, build.gpuId]);

  return (
    <div className="space-y-8 pb-8">
      {/* ==================== MATURE EDITORIAL HERO COMMAND CENTER ==================== */}
      <motion.section
        key={activeTile.id}
        initial={{ opacity: 0.78, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="relative rounded-3xl glass-panel-glow p-6 sm:p-9 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-7"
      >
        <div
          className="absolute inset-0 opacity-15 pointer-events-none transition-all duration-500"
          style={{
            background: `radial-gradient(ellipse at 85% 30%, ${activeTile.accent}, transparent 60%)`,
          }}
        />

        <div className="relative space-y-3.5 max-w-xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeTile.accent }} />
            <span>{activeTile.tag}</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">
              {GPUS.length} GPUs • {CPUS.length} CPUs • {GAMES.length} Games
            </span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-5xl text-white tracking-tight leading-[1.05]">
            {activeTile.title}
          </h1>
          <p className="text-sm text-slate-300/90 leading-relaxed">{activeTile.subtitle}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={activeTile.onActivate}
              className="px-6 py-2.5 rounded-xl font-display font-bold text-sm text-black flex items-center gap-2 shadow-lg transition cursor-pointer"
              style={{ backgroundColor: activeTile.accent }}
            >
              <Play className="w-4 h-4 fill-current" />
              {isRu ? 'Открыть модуль' : 'Open Workspace'}
            </motion.button>

            <button
              onClick={() => onNavigate('advisor')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              {isRu ? 'ИИ-Архитектор' : 'AI Architect'}
            </button>

            <button
              onClick={onOpenGuide}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              {isRu ? 'Настройки (G)' : 'Settings (G)'}
            </button>
          </div>
        </div>

        {/* Visual Preview + Live AI Telemetry Card */}
        <div className="relative flex items-center gap-5 shrink-0">
          {activeTile.renderUrl && (
            <motion.div
              key={activeTile.renderUrl}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="hidden sm:block w-56 h-36 rounded-2xl overflow-hidden border border-white/12 bg-black/50 shadow-2xl"
            >
              <img
                src={activeTile.renderUrl}
                alt={activeTile.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          )}

          <div className="p-4 rounded-2xl bg-black/50 border border-white/10 min-w-[195px] space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400">
              <span>{isRu ? 'Активная сборка' : 'Active Rig'}</span>
              <span className="text-emerald-300 font-bold">Grade {diagnostics.overallGrade}</span>
            </div>
            <div className="font-mono font-bold text-2xl text-white">
              <AnimatedNumber
                value={analysis.totalPriceUsd}
                formatter={(v) => formatPrice(v, prefs.currency)}
              />
            </div>
            <div className="text-[11px] font-mono text-slate-400 space-y-0.5 pt-1 border-t border-white/8">
              <div className="flex justify-between">
                <span>CS2 1440p:</span>
                <span className="text-emerald-300">{cs2Fps.avgFps} FPS</span>
              </div>
              <div className="flex justify-between">
                <span>Llama 8B:</span>
                <span className="text-cyan-300">{diagnostics.localAi.llama8bTokSec} tok/s</span>
              </div>
              <div className="flex justify-between">
                <span>Load / Noise:</span>
                <span className="text-slate-200">{analysis.estimatedWatts}W • {diagnostics.thermals.noiseDba} dBA</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ==================== WORKSPACE MODULES & PRESETS CAROUSEL ==================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
            {isRu ? 'Рабочие модули и готовые конфигурации' : 'Workspaces & Reference Configurations'}
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => scrollCarousel(-1)} className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 text-white cursor-pointer transition">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => scrollCarousel(1)} className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 text-white cursor-pointer transition">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={carouselRef} className="flex items-stretch gap-3.5 overflow-x-auto pt-2 pb-3 px-1 snap-x">
          {tiles.map((tile, idx) => {
            const Icon = tile.icon;
            const isFocused = idx === focusedIdx;
            const widthClass = tile.wide ? 'w-[300px] sm:w-[320px] h-[182px]' : 'w-[205px] sm:w-[218px] h-[182px]';

            return (
              <motion.button
                key={tile.id}
                onMouseEnter={() => setFocusedIdx(idx)}
                onFocus={() => setFocusedIdx(idx)}
                onClick={tile.onActivate}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className={`snap-start shrink-0 ${widthClass} rounded-2xl xbox-tile p-4 text-left flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                  isFocused ? 'xbox-tile-focused' : ''
                }`}
              >
                <div className="relative flex items-start justify-between gap-2">
                  {tile.renderUrl ? (
                    <div className="h-14 w-24 rounded-xl overflow-hidden border border-white/10 bg-black/50">
                      <img
                        src={tile.renderUrl}
                        alt={tile.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10"
                      style={{ backgroundColor: `${tile.accent}18`, color: tile.accent }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  )}

                  {tile.badge && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border"
                      style={{
                        backgroundColor: `${tile.accent}18`,
                        borderColor: `${tile.accent}44`,
                        color: tile.accent,
                      }}
                    >
                      {tile.badge}
                    </span>
                  )}
                </div>

                <div className="relative space-y-0.5">
                  <div className="font-display font-bold text-sm text-white leading-tight truncate">
                    {tile.title}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {tile.priceText || tile.subtitle}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ==================== MARKET PULSE (FOUNDERS EDITION & FLAGSHIPS) ==================== */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-400">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            {isRu ? 'Актуальные модели • Декабрь 2026' : 'Featured Hardware • Dec 2026'}
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            DDR5 32GB: {formatPrice(663, prefs.currency)} • 2TB NVMe: {formatPrice(531, prefs.currency)}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {marketPulse.map((card) => (
            <motion.button
              key={card.label}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={card.action}
              className="xbox-tile rounded-2xl p-3.5 text-left flex flex-col justify-between space-y-2.5 cursor-pointer"
            >
              <div className="h-24 w-full rounded-xl bg-black/50 border border-white/[0.07] overflow-hidden">
                <img
                  src={card.render}
                  alt={card.label}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <div className="font-display font-semibold text-xs text-white truncate">{card.label}</div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-base text-emerald-300">
                    {formatPrice(card.price, prefs.currency)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="text-[10px] font-mono text-slate-500 mt-0.5">{card.sub}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
};
