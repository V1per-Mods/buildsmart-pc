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
import { getCpuVisual, getGpuVisual } from '../utils/hardwareVisuals';
import { PcBuild, UserPreferences } from '../types/hardware';
import { analyzeBuild, autoMatchBuild } from '../utils/autoMatch';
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
        subtitle: `${cpu.name.replace('AMD ', '').replace('Intel ', '')} • ${gpu.name}`,
        tag: isRu ? 'АКТИВНАЯ СБОРКА' : 'ACTIVE RIG',
        accent: prefs.accentHex,
        wide: true,
        renderUrl: gpuVis.renderUrl,
        priceText: formatPrice(analysis.totalPriceUsd, prefs.currency),
        badge: `G ${analysis.powerGamerscore.toLocaleString()}`,
        icon: Cpu,
        onActivate: () => onNavigate('builder'),
      },
      {
        id: 'tile-3d',
        title: isRu ? '3D Разборка (Blender)' : '3D Hardware Lab',
        subtitle: isRu
          ? 'Все 85+ GPU (ASUS, MSI, Sapphire), CPU, MB, RAM, SSD, БП и корпус'
          : 'All 85+ GPUs (ASUS, MSI, Sapphire), CPUs, MB, RAM, SSD, PSU & Case',
        tag: isRu ? '3D ДОСТУПНО НА САЙТЕ' : 'LIVE WEB 3D',
        accent: '#22C55E',
        renderUrl: './renders/gpu_rog_astral.png',
        badge: '3D',
        icon: Box,
        onActivate: () => onNavigate('lab3d'),
      },
      {
        id: 'tile-fps',
        title: isRu ? 'FPS Арена' : 'FPS Arena',
        subtitle: isRu ? '14+ игр • 720p–8K & Ultrawide' : '14+ Games • 720p–8K & Ultrawide',
        tag: `CS2: ${cs2Fps.avgFps} FPS`,
        accent: '#00E5FF',
        icon: Gamepad2,
        onActivate: () => onNavigate('fps'),
      },
      {
        id: 'tile-compare',
        title: isRu ? 'Сравнение VS' : 'Compare VS',
        subtitle: isRu ? 'GPU/CPU + 2D рендеры и бенчмарки' : 'GPU/CPU + 2D Renders & Benchmarks',
        tag: 'TIER LIST',
        accent: '#A855F7',
        renderUrl: './renders/gpu_msi_gaming_x.png',
        icon: Scale,
        onActivate: () => onNavigate('compare'),
      },
      {
        id: 'tile-advisor',
        title: isRu ? 'AI Подбор' : 'AI Advisor',
        subtitle: isRu ? 'Оптимальная сборка под любой бюджет' : 'Best Rig for Any Budget',
        tag: 'SMART AI',
        accent: '#38BDF8',
        icon: Bot,
        onActivate: () => onNavigate('advisor'),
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
  }, [build, cpu, gpu, gpuVis, analysis, prefs, cs2Fps, isRu]);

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

  // Market Pulse Showcase with Blender 2D Renders
  const marketPulse = useMemo(() => {
    const rtx5090 = GPUS.find((g) => g.id === 'rtx-5090')!;
    const rtx5070ti = GPUS.find((g) => g.id === 'rtx-5070-ti')!;
    const rx9070xt = GPUS.find((g) => g.id === 'rx-9070-xt')!;
    const gtx1080ti = GPUS.find((g) => g.id === 'gtx-1080-ti')!;
    const r9850 = CPUS.find((c) => c.id === 'r7-9850x3d')!;
    return [
      {
        label: 'ROG Astral RTX 5090',
        sub: '32GB GDDR7 • Quad-Fan',
        price: resolvePartPriceUsd(rtx5090, prefs),
        render: getGpuVisual(rtx5090).renderUrl,
        color: '#14F1D9',
        action: () => {
          onApplyPreset('r7-9850x3d', 'rtx-5090', 'ROG Astral 5090 Apex');
          onNavigate('builder');
        },
      },
      {
        label: 'ROG Strix RTX 5070 Ti',
        sub: '16GB GDDR7 • OC Edition',
        price: resolvePartPriceUsd(rtx5070ti, prefs),
        render: getGpuVisual(rtx5070ti).renderUrl,
        color: '#F43F5E',
        action: () => {
          onApplyPreset('r7-9800x3d', 'rtx-5070-ti', 'ROG Strix 5070 Ti Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'ASUS PRIME RX 9070 XT',
        sub: '16GB GDDR6 • RDNA 4',
        price: resolvePartPriceUsd(rx9070xt, prefs),
        render: getGpuVisual(rx9070xt).renderUrl,
        color: '#EF4444',
        action: () => {
          onApplyPreset('r7-9800x3d', 'rx-9070-xt', 'ASUS PRIME 9070 XT Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'MSI Gaming X GTX 1080 Ti',
        sub: '11GB GDDR5X • Twin Frozr VI',
        price: resolvePartPriceUsd(gtx1080ti, prefs),
        render: getGpuVisual(gtx1080ti).renderUrl,
        color: '#E11D48',
        action: () => {
          onApplyPreset('xeon-e5-2680v4', 'gtx-1080-ti', 'Classic MSI 1080 Ti Legend');
          onNavigate('builder');
        },
      },
      {
        label: 'Ryzen 7 9850X3D',
        sub: '8C/16T • 96MB 3D V-Cache',
        price: resolvePartPriceUsd(r9850, prefs),
        render: getCpuVisual(r9850).renderUrl,
        color: '#F97316',
        action: () => {
          onApplyPreset('r7-9850x3d', build.gpuId, '9850X3D Gaming Rig');
          onNavigate('builder');
        },
      },
    ];
  }, [prefs, build.gpuId]);

  return (
    <div className="space-y-7 pb-6">
      {/* ==================== MINIMALIST XBOX HERO STAGE ==================== */}
      <motion.section
        key={activeTile.id}
        initial={{ opacity: 0.75, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="relative rounded-3xl xbox-acrylic p-6 sm:p-8 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none transition-all duration-500"
          style={{
            background: `radial-gradient(ellipse at 85% 35%, ${activeTile.accent}, transparent 60%)`,
          }}
        />

        <div className="relative space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tracking-wider uppercase text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeTile.accent }} />
            <span>{activeTile.tag}</span>
            <span className="text-slate-500">•</span>
            <span className="text-emerald-400">December 2026 Catalog • 85+ GPUs</span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[1.06]">
            {activeTile.title}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">{activeTile.subtitle}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={activeTile.onActivate}
              className="px-6 py-2.5 rounded-full font-display font-bold text-sm text-black flex items-center gap-2 shadow-lg transition cursor-pointer"
              style={{ backgroundColor: activeTile.accent }}
            >
              <Play className="w-4 h-4 fill-current" />
              {isRu ? 'Открыть' : 'Launch'}
            </motion.button>

            <button
              onClick={onOpenGuide}
              className="px-4 py-2.5 rounded-full text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-emerald-300" />
              {isRu ? 'Настройки (G)' : 'Guide (G)'}
            </button>
          </div>
        </div>

        {/* Clean Visual Hero Render + Active Rig Price */}
        <div className="relative flex items-center gap-5 shrink-0">
          {activeTile.renderUrl && (
            <motion.img
              key={activeTile.renderUrl}
              initial={{ opacity: 0, scale: 0.92, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              src={activeTile.renderUrl}
              alt={activeTile.title}
              className="hidden sm:block w-56 h-36 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
            />
          )}

          <div className="p-4 rounded-2xl bg-black/45 border border-white/10 min-w-[175px]">
            <div className="text-[10px] font-mono uppercase text-slate-400">
              {isRu ? 'Активная сборка' : 'Active Rig Total'}
            </div>
            <div className="font-mono font-extrabold text-2xl text-emerald-300 mt-1">
              <AnimatedNumber
                value={analysis.totalPriceUsd}
                formatter={(v) => formatPrice(v, prefs.currency)}
              />
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              CS2 {cs2Fps.avgFps} FPS • {analysis.estimatedWatts}W
            </div>
          </div>
        </div>
      </motion.section>

      {/* ==================== XBOX FLOATING TILE STRIP ==================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
            {isRu ? 'Плитки BuildSmart (← → / Enter)' : 'Dashboard Tiles (← → / Enter)'}
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => scrollCarousel(-1)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => scrollCarousel(1)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={carouselRef} className="flex items-end gap-4 overflow-x-auto pt-4 pb-4 px-2 snap-x">
          {tiles.map((tile, idx) => {
            const Icon = tile.icon;
            const isFocused = idx === focusedIdx;
            const widthClass = tile.wide ? 'w-[300px] sm:w-[330px] h-[196px]' : 'w-[195px] sm:w-[210px] h-[174px]';

            return (
              <motion.button
                key={tile.id}
                onMouseEnter={() => setFocusedIdx(idx)}
                onFocus={() => setFocusedIdx(idx)}
                onClick={tile.onActivate}
                animate={
                  prefs.floatIntensity === 'calm'
                    ? { y: isFocused ? -8 : 0, scale: isFocused ? 1.04 : 1 }
                    : {
                        y: isFocused ? [-10, -14, -10] : [0, -4, 0],
                        scale: isFocused ? 1.04 : 1,
                      }
                }
                transition={
                  prefs.floatIntensity === 'calm'
                    ? { type: 'spring', stiffness: 300, damping: 24 }
                    : {
                        y: { duration: 3.6 + (idx % 4) * 0.5, repeat: Infinity, ease: 'easeInOut' },
                        scale: { type: 'spring', stiffness: 320, damping: 24 },
                      }
                }
                className={`snap-start shrink-0 ${widthClass} rounded-2xl xbox-tile p-4 text-left flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                  isFocused ? 'xbox-tile-focused' : ''
                }`}
              >
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{ background: `linear-gradient(145deg, ${tile.accent}55 0%, transparent 65%)` }}
                />

                <div className="relative flex items-start justify-between gap-2">
                  {tile.renderUrl ? (
                    <img
                      src={tile.renderUrl}
                      alt={tile.title}
                      className="h-14 w-24 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${tile.accent}25`, color: tile.accent }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  )}

                  {tile.badge && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                      style={{ backgroundColor: `${tile.accent}25`, color: tile.accent }}
                    >
                      {tile.badge}
                    </span>
                  )}
                </div>

                <div className="relative space-y-0.5">
                  <div className="font-display font-bold text-sm text-white leading-tight truncate">
                    {tile.title}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 truncate">
                      {tile.priceText || tile.subtitle}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ==================== ROZETKA DEC 2026 MARKET PULSE (2D BLENDER RENDERS) ==================== */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-400">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            {isRu ? 'Актуальные модели • Декабрь 2026' : 'Featured Hardware • Dec 2026'}
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            DDR5 32GB: {formatPrice(663, prefs.currency)} • 2TB NVMe: {formatPrice(531, prefs.currency)}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {marketPulse.map((card) => (
            <motion.button
              key={card.label}
              whileHover={{ y: -5, scale: 1.02 }}
              onClick={card.action}
              className="xbox-tile rounded-2xl p-3.5 text-left flex flex-col justify-between space-y-2.5 cursor-pointer"
            >
              <div className="h-20 w-full rounded-xl bg-black/45 border border-white/5 flex items-center justify-center">
                <img
                  src={card.render}
                  alt={card.label}
                  className="w-[86%] h-[86%] object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
                />
              </div>

              <div>
                <div className="font-display font-bold text-xs text-white truncate">{card.label}</div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-extrabold text-base text-emerald-300">
                    {formatPrice(card.price, prefs.currency)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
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
