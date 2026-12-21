import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Bot,
  Box,
  Cpu,
  Gamepad2,
  MoreHorizontal,
  Play,
  Scale,
} from 'lucide-react';
import { BUILD_PRESETS } from '../data/parts';
import { GAMES, calculateGameFps } from '../data/games';
import { GPUS } from '../data/gpus';
import { CPUS } from '../data/cpus';
import { formatPrice } from '../data/currencies';
import { PcBuild, PresetCategory, UserPreferences } from '../types/hardware';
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

interface HomeAppTile {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  ctaRu: string;
  ctaEn: string;
  accent: string;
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
  const [presetCat, setPresetCat] = useState<'ALL' | PresetCategory>('ALL');

  const analysis = useMemo(() => analyzeBuild(build, prefs), [build, prefs]);
  const diagnostics = useMemo(() => computeSmartDiagnostics(analysis, prefs), [analysis, prefs]);
  const { cpu, gpu } = analysis.parts;

  const cs2Fps = useMemo(
    () => calculateGameFps(GAMES[0], gpu, cpu, '1440p', 'Ultra', 'Native', { ocPct: prefs.ocPct }),
    [gpu, cpu, prefs.ocPct]
  );

  // Top Horizontal Minimalist Console Icon Tiles (ZERO photos inside buttons!)
  const tiles: HomeAppTile[] = useMemo(
    () => [
      {
        id: 'tile-builder',
        title: build.name || (isRu ? 'Сборщик ПК' : 'PC Builder'),
        subtitle: `${cpu.name} • ${gpu.name}`,
        meta: isRu
          ? `АКТИВНАЯ СБОРКА • GRADE ${diagnostics.overallGrade} • ${formatPrice(analysis.totalPriceUsd, prefs.currency)}`
          : `ACTIVE RIG • GRADE ${diagnostics.overallGrade} • ${formatPrice(analysis.totalPriceUsd, prefs.currency)}`,
        ctaRu: 'Открыть сборку',
        ctaEn: 'Open Builder',
        accent: '#60A5FA',
        icon: Cpu,
        onActivate: () => onNavigate('builder'),
      },
      {
        id: 'tile-3d',
        title: isRu ? '3D Галерея' : '3D Gallery',
        subtitle: isRu
          ? 'Индивидуальные 360° 3D-модели каждой видеокарты NVIDIA FE, AMD Radeon, Intel Arc и процессора со Sketchfab.'
          : 'Individual 360° Sketchfab 3D models for NVIDIA Founders Edition, AMD Radeon, Intel Arc GPUs and CPUs.',
        meta: `SKETCHFAB 360° • ${GPUS.length + CPUS.length + 6} MODELS`,
        ctaRu: 'Смотреть в 3D',
        ctaEn: 'Launch 3D View',
        accent: '#38BDF8',
        icon: Box,
        onActivate: () => onNavigate('lab3d'),
      },
      {
        id: 'tile-advisor',
        title: isRu ? 'ИИ-Архитектор' : 'AI Architect',
        subtitle: isRu
          ? 'Интерактивный ИИ-чат: подбор сборки под любой бюджет, сравнение карт, расчёт FPS и аудит БП.'
          : 'Interactive AI chat: budget rig optimizer, live GPU/CPU comparisons, game FPS lookup & PSU audit.',
        meta: isRu ? 'ИНТЕРАКТИВНЫЙ ИИ • ЧАТ И ОПТИМИЗАТОР' : 'INTERACTIVE AI • CHAT & OPTIMIZER',
        ctaRu: 'Открыть ИИ-чат',
        ctaEn: 'Ask AI Architect',
        accent: '#A78BFA',
        icon: Bot,
        onActivate: () => onNavigate('advisor'),
      },
      {
        id: 'tile-fps',
        title: isRu ? 'FPS Арена' : 'FPS Arena',
        subtitle: isRu
          ? `Точный расчёт FPS и 1% Low в ${GAMES.length} играх (720p–8K) с учётом 3D V-Cache, VRAM и DLSS 4.5 / FSR 4.`
          : `Calibrated FPS & 1% Low benchmarks across ${GAMES.length} titles (720p–8K) with 3D V-Cache, VRAM & DLSS 4.5 / FSR 4.`,
        meta: `1440P AVG ${diagnostics.avgGaming1440Fps} FPS • ${GAMES.length} GAMES`,
        ctaRu: 'Запустить тест FPS',
        ctaEn: 'Run FPS Benchmark',
        accent: '#34D399',
        icon: Gamepad2,
        onActivate: () => onNavigate('fps'),
      },
      {
        id: 'tile-compare',
        title: isRu ? 'Сравнение VS' : 'Compare Arena',
        subtitle: isRu
          ? `Прямое сравнение любых из ${GPUS.length} видеокарт и ${CPUS.length} процессоров с радаром и рейтингом.`
          : `Head-to-head comparison across ${GPUS.length} GPUs and ${CPUS.length} CPUs with synthetic charts & leaderboards.`,
        meta: `${GPUS.length} GPUS • ${CPUS.length} CPUS`,
        ctaRu: 'Сравнить железо',
        ctaEn: 'Open Compare',
        accent: '#F472B6',
        icon: Scale,
        onActivate: () => onNavigate('compare'),
      },
      {
        id: 'tile-library',
        title: isRu ? 'Библиотека' : 'Library',
        subtitle: isRu
          ? 'Ваши сохранённые конфигурации, быстрый экспорт в TXT и мгновенное переключение.'
          : 'Your saved custom configurations, instant TXT export, and one-click switching.',
        meta: isRu ? 'СОХРАНЁННЫЕ КОНФИГУРАЦИИ' : 'SAVED CONFIGURATIONS',
        ctaRu: 'Открыть библиотеку',
        ctaEn: 'Open Library',
        accent: '#E2E8F0',
        icon: Bookmark,
        onActivate: () => onNavigate('garage'),
      },
    ],
    [build.name, cpu.name, gpu.name, diagnostics, analysis.totalPriceUsd, prefs.currency, isRu, onNavigate]
  );

  const [focusedIdx, setFocusedIdx] = useState(0);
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

  const filteredPresets = useMemo(
    () => (presetCat === 'ALL' ? BUILD_PRESETS : BUILD_PRESETS.filter((p) => p.category === presetCat)),
    [presetCat]
  );

  return (
    <div className="space-y-12 pt-2">
      {/* ==================== TOP CONSOLE HORIZONTAL ICON TILE ROW ==================== */}
      <section className="flex items-end gap-3.5 overflow-x-auto pt-2 pb-3 px-1">
        {tiles.map((tile, idx) => {
          const Icon = tile.icon;
          const isFocused = idx === focusedIdx;
          return (
            <div key={tile.id} className="flex items-end gap-3.5 shrink-0">
              <motion.button
                onMouseEnter={() => setFocusedIdx(idx)}
                onFocus={() => setFocusedIdx(idx)}
                onClick={tile.onActivate}
                animate={{
                  width: isFocused ? 104 : 80,
                  height: isFocused ? 104 : 80,
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                aria-label={tile.title}
                className={`rounded-[22px] flex items-center justify-center relative cursor-pointer transition-colors ${
                  isFocused
                    ? 'bg-white/[0.11] border-2 border-white shadow-[0_0_28px_rgba(255,255,255,0.22)] text-white'
                    : 'bg-white/[0.04] border border-white/10 hover:border-white/35 text-white/65 hover:text-white'
                }`}
              >
                <Icon className={isFocused ? 'w-9 h-9 stroke-[1.6]' : 'w-6 h-6 stroke-[1.6]'} />
              </motion.button>

              {isFocused && (
                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="hidden sm:block pb-2 pr-3"
                >
                  <div className="text-base font-medium text-white leading-tight whitespace-nowrap">
                    {tile.title}
                  </div>
                  <div className="text-[11px] font-mono text-white/45 mt-0.5 whitespace-nowrap">
                    {isRu ? 'Нажмите Enter' : 'Press Enter'}
                  </div>
                </motion.div>
              )}
            </div>
          );
        })}
      </section>

      {/* ==================== EXPANSIVE LOWER-LEFT EDITORIAL HERO STAGE ==================== */}
      <motion.section
        key={activeTile.id}
        initial={{ opacity: 0.72, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="pt-8 sm:pt-14 pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-10"
      >
        <div className="max-w-2xl space-y-5">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-white/55">
            {activeTile.meta}
          </div>

          <h1 className="font-display font-light text-4xl sm:text-6xl text-white tracking-tight leading-[1.06]">
            {activeTile.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-300/85 leading-relaxed max-w-xl font-light">
            {activeTile.subtitle}
          </p>

          {/* Iconic Minimalist Pure-White Pill CTA + Circular ••• Button */}
          <div className="flex items-center gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={activeTile.onActivate}
              className="px-8 py-3 rounded-full bg-white text-black hover:bg-slate-200 font-medium text-sm flex items-center gap-2.5 shadow-[0_10px_30px_rgba(255,255,255,0.16)] transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {isRu ? activeTile.ctaRu : activeTile.ctaEn}
            </motion.button>

            <button
              onClick={onOpenGuide}
              title={isRu ? 'Настройки (G)' : 'More Settings (G)'}
              className="w-11 h-11 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 hover:border-white/40 text-white flex items-center justify-center transition cursor-pointer"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Minimalist Monochrome Telemetry Card (NO photos!) */}
        <div className="console-surface rounded-3xl p-5 min-w-[260px] sm:min-w-[290px] space-y-3 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-white/50">
            <span>{isRu ? 'Текущая система' : 'Active System'}</span>
            <span className="text-white font-semibold">Grade {diagnostics.overallGrade}</span>
          </div>

          <div className="font-mono font-light text-3xl text-white tracking-tight">
            <AnimatedNumber
              value={analysis.totalPriceUsd}
              formatter={(v) => formatPrice(v, prefs.currency)}
            />
          </div>

          <div className="text-xs text-slate-400 truncate">
            {cpu.name.replace('AMD ', '').replace('Intel ', '')} • {gpu.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '').replace(' Founders Edition', ' FE')}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-[11px] font-mono">
            <div>
              <div className="text-white/40 text-[10px]">CS2 1440p</div>
              <div className="text-white mt-0.5">{cs2Fps.avgFps} FPS</div>
            </div>
            <div>
              <div className="text-white/40 text-[10px]">Llama 8B</div>
              <div className="text-white mt-0.5">{diagnostics.localAi.llama8bTokSec} t/s</div>
            </div>
            <div>
              <div className="text-white/40 text-[10px]">Peak</div>
              <div className="text-white mt-0.5">{analysis.estimatedWatts}W</div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ==================== ACTIVITY-STYLE 18 CURATED CONFIGURATIONS ==================== */}
      <section className="space-y-4 pt-2 border-t border-white/[0.07]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-white/50">
            {isRu
              ? `Конфигурации и сборки (${BUILD_PRESETS.length})`
              : `Curated Configurations (${BUILD_PRESETS.length})`}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'Budget', 'Mid-Range', 'High-End', 'Workstation', 'Classic'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setPresetCat(cat)}
                className={`px-3 py-1 rounded-full text-xs transition cursor-pointer border ${
                  presetCat === cat
                    ? 'bg-white text-black border-white font-medium'
                    : 'bg-transparent text-white/55 border-white/12 hover:text-white hover:border-white/35'
                }`}
              >
                {cat === 'ALL' ? (isRu ? `Все (${BUILD_PRESETS.length})` : `All (${BUILD_PRESETS.length})`) : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredPresets.map((preset) => {
            const matched = autoMatchBuild(preset.cpuId, preset.gpuId, isRu ? preset.nameRu : preset.nameEn);
            const est = analyzeBuild(matched, prefs);
            return (
              <button
                key={preset.id}
                onClick={() => {
                  onApplyPreset(preset.cpuId, preset.gpuId, isRu ? preset.nameRu : preset.nameEn);
                  onNavigate('builder');
                }}
                className="console-tile rounded-2xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                      {preset.category} • {isRu ? preset.tagRu : preset.tagEn}
                    </span>
                    <span className="font-mono text-sm font-medium text-white">
                      {formatPrice(est.totalPriceUsd, prefs.currency)}
                    </span>
                  </div>
                  <div className="font-display font-medium text-sm text-white leading-snug">
                    {isRu ? preset.nameRu : preset.nameEn}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {isRu ? preset.descriptionRu : preset.descriptionEn}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-white/45 pt-2.5 border-t border-white/[0.06]">
                  <span>
                    {est.parts.cpu.socket} • {est.estimatedWatts}W
                  </span>
                  <span className="text-white/85 inline-flex items-center gap-1">
                    {isRu ? 'Выбрать' : 'Select'}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
