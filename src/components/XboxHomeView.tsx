import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Box,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  Flame,
  Gamepad2,
  Layers,
  Lock,
  Play,
  Scale,
  Sliders,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { BUILD_PRESETS } from '../data/parts';
import { GAMES, calculateGameFps } from '../data/games';
import { GPUS } from '../data/gpus';
import { CPUS } from '../data/cpus';
import { formatPrice, resolvePartPriceUsd } from '../data/currencies';
import { PcBuild, UserPreferences } from '../types/hardware';
import { analyzeBuild, autoMatchBuild } from '../utils/autoMatch';
import { AnimatedNumber } from './AnimatedNumber';

export type XboxTabId = 'home' | 'builder' | 'fps' | 'compare' | 'lab3d' | 'advisor' | 'garage';

interface Props {
  build: PcBuild;
  prefs: UserPreferences;
  isDesktop: boolean;
  onNavigate: (tab: XboxTabId) => void;
  onApplyPreset: (cpuId: string, gpuId: string, name: string) => void;
  onDirectInstall: () => void;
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
  priceText?: string;
  statText?: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  onActivate: () => void;
}

export const XboxHomeView: React.FC<Props> = ({
  build,
  prefs,
  isDesktop,
  onNavigate,
  onApplyPreset,
  onDirectInstall,
  onOpenGuide,
  onSpotAccentChange,
}) => {
  const isRu = prefs.lang === 'ru';
  const analysis = useMemo(() => analyzeBuild(build, prefs), [build, prefs]);
  const { cpu, gpu } = analysis.parts;

  const cs2Fps = useMemo(
    () => calculateGameFps(GAMES[0], gpu, cpu, '1440p', 'Ultra', 'Native', { ocPct: prefs.ocPct }),
    [gpu, cpu, prefs.ocPct]
  );
  const cpFps = useMemo(
    () => calculateGameFps(GAMES[2], gpu, cpu, '1440p', 'Ultra', 'Quality', { ocPct: prefs.ocPct }),
    [gpu, cpu, prefs.ocPct]
  );

  // Build authentic Xbox Home horizontal tile strip (Active Rig Tile #1 + Apps + Presets!)
  const tiles: HomeTile[] = useMemo(() => {
    const coreTiles: HomeTile[] = [
      {
        id: 'active-rig',
        title: build.name || 'Active Custom Rig',
        subtitle: `${cpu.name.replace('AMD ', '').replace('Intel ', '')} • ${gpu.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')}`,
        tag: isRu ? 'АКТИВНАЯ СБОРКА • ПРОДОЛЖИТЬ' : 'ACTIVE RIG • RESUME BUILDING',
        accent: prefs.accentHex,
        wide: true,
        priceText: formatPrice(analysis.totalPriceUsd, prefs.currency),
        statText: `CS2 ${cs2Fps.avgFps} FPS • ${analysis.estimatedWatts}W`,
        badge: `G ${analysis.powerGamerscore.toLocaleString()}`,
        icon: Cpu,
        onActivate: () => onNavigate('builder'),
      },
      {
        id: 'tile-fps',
        title: isRu ? 'FPS Арена (14+ игр)' : 'FPS Arena (14+ Games)',
        subtitle: isRu ? '720p–8K, Ultrawide, DLSS 4.5, Разгон' : '720p–8K, Ultrawide, DLSS 4.5 & OC',
        tag: isRu ? 'БЕНЧМАРК' : 'PERFORMANCE',
        accent: '#00E5FF',
        statText: `CP2077 1440p: ${cpFps.avgFps} FPS`,
        icon: Gamepad2,
        onActivate: () => onNavigate('fps'),
      },
      {
        id: 'tile-3d',
        title: isRu ? '3D Лаборатория разборки' : '3D Hardware Disassembly',
        subtitle: isRu ? '5 NVIDIA, 5 AMD, 6 CPU + Пломбы' : '5 NVIDIA, 5 AMD, 6 CPUs + Seals',
        tag: isDesktop ? 'DESKTOP PRO UNLOCKED' : 'DESKTOP .EXE EXCLUSIVE',
        accent: isDesktop ? '#22C55E' : '#F59E0B',
        badge: isDesktop ? 'PRO' : 'EXE',
        icon: isDesktop ? Box : Lock,
        onActivate: () => onNavigate('lab3d'),
      },
      {
        id: 'tile-install',
        title: isRu ? 'Прямая установка .EXE' : 'Direct Install .EXE',
        subtitle: isRu ? '1 клик • Windows 10/11 x64' : '1-Click • Windows 10/11 x64',
        tag: isRu ? 'МГНОВЕННАЯ ЗАГРУЗКА' : 'INSTANT SETUP',
        accent: '#10B981',
        badge: '48 KB',
        icon: Download,
        onActivate: onDirectInstall,
      },
      {
        id: 'tile-compare',
        title: isRu ? 'Сравнение VS и Tier List' : 'VS Arena & Tier List',
        subtitle: isRu ? 'RTX 50 vs RX 9000 • 9850X3D vs Xeon' : 'RTX 50 vs RX 9000 • 9850X3D vs Xeon',
        tag: isRu ? 'КТО ЛУЧШЕ?' : 'HEAD-TO-HEAD',
        accent: '#A855F7',
        icon: Scale,
        onActivate: () => onNavigate('compare'),
      },
      {
        id: 'tile-advisor',
        title: isRu ? 'AI Подбор по бюджету' : 'AI Budget Builder',
        subtitle: isRu ? 'Умная сборка под цены Дек 2026' : 'Smart Dec 2026 Price Optimizer',
        tag: 'AI ENGINE',
        accent: '#38BDF8',
        icon: Bot,
        onActivate: () => onNavigate('advisor'),
      },
    ];

    const presetTiles: HomeTile[] = BUILD_PRESETS.slice(0, 6).map((p) => {
      const est = analyzeBuild(autoMatchBuild(p.cpuId, p.gpuId), prefs).totalPriceUsd;
      return {
        id: p.id,
        title: isRu ? p.nameRu : p.nameEn,
        subtitle: isRu ? p.descriptionRu : p.descriptionEn,
        tag: isRu ? p.tagRu : p.tagEn,
        accent: p.accent,
        priceText: formatPrice(est, prefs.currency),
        icon: Flame,
        onActivate: () => {
          onApplyPreset(p.cpuId, p.gpuId, isRu ? p.nameRu : p.nameEn);
          onNavigate('builder');
        },
      };
    });

    return [...coreTiles, ...presetTiles];
  }, [build, cpu, gpu, analysis, prefs, cs2Fps, cpFps, isDesktop, isRu]);

  const [focusedIdx, setFocusedIdx] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const activeTile = tiles[focusedIdx] || tiles[0];

  useEffect(() => {
    onSpotAccentChange(activeTile.accent);
  }, [activeTile.accent, onSpotAccentChange]);

  // Real Xbox Console Keyboard D-Pad navigation!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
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

  const floatClass =
    prefs.floatIntensity === 'ultra'
      ? 'animate-xbox-float-ultra'
      : prefs.floatIntensity === 'smooth'
      ? 'animate-xbox-float-smooth'
      : '';

  // Dec 2026 Market Pulse cards (real Dec 2026 street prices vs Launch MSRP!)
  const marketPulse = useMemo(() => {
    const rtx5090 = GPUS.find((g) => g.id === 'rtx-5090')!;
    const rx9070xt = GPUS.find((g) => g.id === 'rx-9070-xt')!;
    const r9850 = CPUS.find((c) => c.id === 'r7-9850x3d')!;
    const i250k = CPUS.find((c) => c.id === 'ultra-5-250k-plus')!;
    const xeon = CPUS.find((c) => c.id === 'xeon-e5-2680v4')!;
    return [
      {
        label: 'RTX 5090 32GB',
        street: resolvePartPriceUsd(rtx5090, prefs),
        msrp: rtx5090.msrpUsd || 1999,
        note: 'GDDR7 Crunch',
        color: '#22C55E',
        action: () => {
          onApplyPreset('r7-9850x3d', 'rtx-5090', 'RTX 5090 Apex 2026');
          onNavigate('builder');
        },
      },
      {
        label: 'RX 9070 XT 16GB',
        street: resolvePartPriceUsd(rx9070xt, prefs),
        msrp: rx9070xt.msrpUsd || 599,
        note: 'RDNA 4 Street',
        color: '#EF4444',
        action: () => {
          onApplyPreset('r7-9800x3d', 'rx-9070-xt', 'RX 9070 XT RDNA 4 Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'Ryzen 7 9850X3D',
        street: resolvePartPriceUsd(r9850, prefs),
        msrp: r9850.msrpUsd || 499,
        note: '2026 #1 Gaming',
        color: '#F97316',
        action: () => {
          onApplyPreset('r7-9850x3d', build.gpuId, '9850X3D Gaming Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'Core Ultra 5 250K+',
        street: resolvePartPriceUsd(i250k, prefs),
        msrp: i250k.msrpUsd || 199,
        note: '2026 Value Hit',
        color: '#3B82F6',
        action: () => {
          onApplyPreset('ultra-5-250k-plus', 'rtx-5070-ti', 'Intel 250K Plus Rig');
          onNavigate('builder');
        },
      },
      {
        label: 'Xeon E5-2680 v4',
        street: resolvePartPriceUsd(xeon, prefs),
        msrp: 1745,
        note: '14C Anti-Crisis',
        color: '#F59E0B',
        action: () => {
          onApplyPreset('xeon-e5-2680v4', 'rx-580-8', 'Xeon X99 Anti-Crisis 2026');
          onNavigate('builder');
        },
      },
    ];
  }, [prefs, build.gpuId]);

  return (
    <div className="space-y-7 pb-8">
      {/* ==================== XBOX CINEMATIC FLOATING HERO STAGE ==================== */}
      <motion.section
        key={activeTile.id}
        initial={{ opacity: 0.7, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative rounded-3xl xbox-acrylic p-6 sm:p-8 overflow-hidden min-h-[260px] flex flex-col justify-between"
      >
        <div
          className="absolute inset-0 opacity-25 pointer-events-none transition-all duration-500"
          style={{
            background: `radial-gradient(ellipse at 82% 30%, ${activeTile.accent}, transparent 62%)`,
          }}
        />

        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono font-bold tracking-wider uppercase text-white">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: activeTile.accent }}
              />
              {activeTile.tag}
              <span className="text-slate-400">•</span>
              <span className="text-emerald-300">
                {prefs.priceMode === 'street2026' ? 'DEC 2026 STREET' : 'LAUNCH MSRP'}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[1.06]">
              {activeTile.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              {activeTile.subtitle}
            </p>

            {/* Hero Action Buttons (Xbox style rounded pills) */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={activeTile.onActivate}
                className="px-6 py-3 rounded-full font-display font-bold text-sm text-black flex items-center gap-2 shadow-lg transition cursor-pointer"
                style={{
                  backgroundColor: activeTile.accent,
                  boxShadow: `0 0 28px -4px ${activeTile.accent}`,
                }}
              >
                <Play className="w-4 h-4 fill-current" />
                {isRu ? 'Открыть' : 'Launch'}
              </motion.button>

              {!isDesktop && (
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onDirectInstall}
                  className="px-5 py-3 rounded-full font-display font-semibold text-sm text-white bg-white/10 hover:bg-white/20 border border-white/20 flex items-center gap-2 transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-300" />
                  {isRu ? 'Прямая установка .EXE' : 'Direct Install .EXE'}
                </motion.button>
              )}

              <button
                onClick={onOpenGuide}
                className="px-4 py-3 rounded-full text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/15 border border-white/15 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sliders className="w-4 h-4 text-emerald-300" />
                {isRu ? 'Настройки и Свобода (G)' : 'Customize & Freedom (G)'}
              </button>
            </div>
          </div>

          {/* Right Live Telemetry Pod */}
          <div className={`grid grid-cols-2 gap-3 lg:w-[340px] shrink-0 ${floatClass}`}>
            <div className="p-4 rounded-2xl bg-black/45 border border-white/10 backdrop-blur-xl">
              <div className="text-[10px] font-mono uppercase text-slate-400">
                {isRu ? 'Цена сборки' : 'Active Rig Total'}
              </div>
              <div className="font-mono font-extrabold text-xl sm:text-2xl text-emerald-300 mt-1">
                <AnimatedNumber
                  value={analysis.totalPriceUsd}
                  formatter={(v) => formatPrice(v, prefs.currency)}
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {prefs.priceMode === 'street2026'
                  ? `MSRP: ${formatPrice(analysis.msrpTotalUsd, prefs.currency)}`
                  : 'Launch MSRP Mode'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-black/45 border border-white/10 backdrop-blur-xl">
              <div className="text-[10px] font-mono uppercase text-slate-400">
                CS2 • 1440p Ultra
              </div>
              <div className="font-mono font-extrabold text-xl sm:text-2xl text-cyan-300 mt-1">
                <AnimatedNumber value={cs2Fps.avgFps} formatter={(v) => `${Math.round(v)} FPS`} />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {analysis.estimatedWatts}W • {cpu.socket}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ==================== XBOX ROW 1: FLOATING HORIZONTAL TILE STRIP ==================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-300">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            {isRu ? 'Плитки BuildSmart • Нажмите или листайте ← →' : 'My Hardware & Apps • Hover or Browse ← →'}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => scrollCarousel(-1)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollCarousel(1)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex items-end gap-4 overflow-x-auto pt-4 pb-5 px-2 snap-x"
        >
          {tiles.map((tile, idx) => {
            const Icon = tile.icon;
            const isFocused = idx === focusedIdx;
            const widthClass = tile.wide ? 'w-[300px] sm:w-[340px] h-[205px]' : 'w-[195px] sm:w-[215px] h-[180px]';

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
                        y: isFocused ? [-10, -15, -10] : [0, -5, 0],
                        scale: isFocused ? 1.04 : 1,
                      }
                }
                transition={
                  prefs.floatIntensity === 'calm'
                    ? { type: 'spring', stiffness: 300, damping: 24 }
                    : {
                        y: {
                          duration: 3.4 + (idx % 4) * 0.55,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        },
                        scale: { type: 'spring', stiffness: 320, damping: 24 },
                      }
                }
                style={{
                  transformOrigin: 'bottom center',
                }}
                className={`snap-start shrink-0 ${widthClass} rounded-2xl xbox-tile p-4 text-left flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                  isFocused ? 'xbox-tile-focused animate-xbox-focus' : ''
                }`}
              >
                {/* Tile Color Wash */}
                <div
                  className="absolute inset-0 opacity-25 pointer-events-none"
                  style={{
                    background: `linear-gradient(145deg, ${tile.accent}55 0%, transparent 65%)`,
                  }}
                />

                <div className="relative flex items-start justify-between gap-2">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${tile.accent}25`,
                      border: `1px solid ${tile.accent}60`,
                      color: tile.accent,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {tile.badge && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                      style={{
                        backgroundColor: `${tile.accent}25`,
                        color: tile.accent,
                        border: `1px solid ${tile.accent}50`,
                      }}
                    >
                      {tile.badge}
                    </span>
                  )}
                </div>

                <div className="relative space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate">
                    {tile.tag}
                  </div>
                  <div className="font-display font-bold text-base text-white leading-tight line-clamp-2">
                    {tile.title}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {tile.priceText ? (
                      <span className="font-mono font-bold text-xs text-emerald-300">
                        {tile.priceText}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 truncate">{tile.subtitle}</span>
                    )}
                    {tile.statText && (
                      <span className="text-[10px] font-mono text-cyan-300 truncate">
                        {tile.statText}
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ==================== XBOX ROW 2: DEC 2026 LIVE MARKET PULSE ==================== */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-300">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            {isRu
              ? 'Пульс рынка Декабрь 2026 (Уличные цены vs Стартовый MSRP)'
              : 'December 2026 Market Pulse (Live Street vs Launch MSRP)'}
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {isRu
              ? 'DDR5 32GB: $489 • 2TB NVMe: $329 (Глобальный дефицит памяти)'
              : 'DDR5 32GB: $489 • 2TB NVMe: $329 (Global Memory Crunch)'}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {marketPulse.map((card, i) => {
            const pctDelta = Math.round(((card.street - card.msrp) / Math.max(1, card.msrp)) * 100);
            return (
              <motion.button
                key={card.label}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                onClick={card.action}
                className="xbox-tile rounded-2xl p-4 text-left flex flex-col justify-between space-y-3 cursor-pointer"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${card.color}22`, color: card.color }}
                  >
                    {card.note}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      pctDelta > 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {pctDelta > 0 ? `+${pctDelta}%` : `${pctDelta}%`}
                  </span>
                </div>

                <div>
                  <div className="font-display font-bold text-sm text-white">{card.label}</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-mono font-extrabold text-lg text-emerald-300">
                      {formatPrice(card.street, prefs.currency)}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 line-through">
                      {formatPrice(card.msrp, prefs.currency)}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-white/10">
                  <span>{isRu ? 'Собрать ПК' : 'Build with this'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ==================== XBOX CONSOLE CONTROLLER BAR ==================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-black/45 border border-white/10 text-[11px] font-mono text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-emerald-500 text-black font-bold inline-flex items-center justify-center text-[10px]">
              A
            </span>
            {isRu ? 'Открыть плитку (Enter)' : 'Launch Tile (Enter)'}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[10px]">← →</span>
            {isRu ? 'Листать' : 'Browse Tiles'}
          </span>
          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-white text-black font-bold inline-flex items-center justify-center text-[10px]">
              G
            </span>
            {isRu ? 'Открыть Xbox Guide (Свобода настроек)' : 'Open Xbox Guide (Customization)'}
          </button>
        </div>

        <div className="flex items-center gap-2 text-emerald-400">
          <Zap className="w-3.5 h-3.5" />
          <span>{isRu ? 'Все цены синхронизированы: 19 Дек 2026' : 'Prices Synced: Dec 19, 2026'}</span>
        </div>
      </div>
    </div>
  );
};
