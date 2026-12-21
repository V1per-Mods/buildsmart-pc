import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Cpu,
  ExternalLink,
  Layers,
  Link2,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { GPUS } from '../data/gpus';
import { CPUS } from '../data/cpus';
import {
  SYSTEM_COMPONENT_3D,
  cpuToSketchfabItem,
  getSketchfabEmbedUrl,
  gpuToSketchfabItem,
} from '../utils/hardwareVisuals';
import { Cpu as CpuType, Gpu, Language, SketchfabModelItem } from '../types/hardware';

interface Props {
  lang: Language;
  initialProtoId?: string;
  customGpus?: Gpu[];
  customCpus?: CpuType[];
}

type ViewerFilter = 'ALL' | 'NVIDIA' | 'AMD' | 'INTEL_GPU' | 'CPU' | 'COMPONENTS';

function extractSketchfabUid(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-f0-9]{32}$/i.test(trimmed)) return trimmed;
  const match = trimmed.match(/([a-f0-9]{32})/i);
  return match ? match[1] : null;
}

export const HardwareLab3DView: React.FC<Props> = ({
  lang,
  initialProtoId,
  customGpus = [],
  customCpus = [],
}) => {
  const isRu = lang === 'ru';
  const [filterCat, setFilterCat] = useState<ViewerFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoSpin, setAutoSpin] = useState(true);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [customUidOverride, setCustomUidOverride] = useState<string | null>(null);

  // Full Sketchfab 3D Showcase: ALL GPUs (NVIDIA FE, AMD, Intel Arc), ALL CPUs (with user's exact 9800X3D!), + System Parts!
  const allModels = useMemo<SketchfabModelItem[]>(() => {
    const gpuItems = [...customGpus, ...GPUS].map(gpuToSketchfabItem);
    const cpuItems = [...customCpus, ...CPUS].map(cpuToSketchfabItem);
    return [...gpuItems, ...cpuItems, ...SYSTEM_COMPONENT_3D];
  }, [customGpus, customCpus]);

  const [selectedId, setSelectedId] = useState<string>(initialProtoId || 'gpu-3d-rtx-5090');

  useEffect(() => {
    if (initialProtoId && allModels.some((m) => m.id === initialProtoId)) {
      setSelectedId(initialProtoId);
      setCustomUidOverride(null);
    }
  }, [initialProtoId, allModels]);

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allModels.filter((m) => {
      if (filterCat === 'NVIDIA' && !(m.kind === 'gpu' && m.brand === 'NVIDIA')) return false;
      if (filterCat === 'AMD' && !(m.kind === 'gpu' && m.brand === 'AMD')) return false;
      if (filterCat === 'INTEL_GPU' && !(m.kind === 'gpu' && m.brand === 'Intel')) return false;
      if (filterCat === 'CPU' && m.kind !== 'cpu') return false;
      if (filterCat === 'COMPONENTS' && (m.kind === 'gpu' || m.kind === 'cpu')) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.specs.arch.toLowerCase().includes(q) ||
        m.specs.vramOrCache.toLowerCase().includes(q)
      );
    });
  }, [allModels, filterCat, searchQuery]);

  const activeItem = allModels.find((m) => m.id === selectedId) || allModels[0];
  const displayUid = customUidOverride || activeItem.sketchfabUid;
  const embedSrc = getSketchfabEmbedUrl(displayUid, autoSpin);

  const handleLoadCustomSketchfab = () => {
    const uid = extractSketchfabUid(customUrlInput);
    if (uid) {
      setCustomUidOverride(uid);
      setCustomUrlInput('');
    }
  };

  return (
    <div className="space-y-5">
      {/* Mature Studio Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/12 flex items-center justify-center text-emerald-400">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-white">
                {isRu ? '3D Галерея комплектующих (Sketchfab)' : '3D Hardware Showcase (Sketchfab)'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                {allModels.length} MODELS • 360° ORBIT
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isRu
                ? 'Свободный 360° осмотр всех видеокарт NVIDIA Founders Edition, AMD Radeon, Intel Arc, всех процессоров и компонентов ПК напрямую со Sketchfab.'
                : 'Pure 360° interactive inspection of all NVIDIA Founders Edition, AMD Radeon, Intel Arc GPUs, CPUs & PC components powered by Sketchfab.'}
            </p>
          </div>
        </div>

        {/* Paste ANY Sketchfab URL directly */}
        <div className="flex items-center gap-2 lg:w-[360px]">
          <div className="relative flex-1">
            <Link2 className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLoadCustomSketchfab()}
              placeholder={isRu ? 'Вставить ссылку Sketchfab...' : 'Paste any Sketchfab URL...'}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-emerald-400/70 focus:outline-none text-xs text-white placeholder-slate-500"
            />
          </div>
          <button
            onClick={handleLoadCustomSketchfab}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition cursor-pointer shrink-0"
          >
            {isRu ? 'Открыть' : 'Load'}
          </button>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left 4 Cols: Searchable Full Hardware Library */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRu ? 'Поиск (RTX 5090, 9800X3D, Arc B580, Xeon...)' : 'Search (RTX 5090, 9800X3D, Arc B580, Xeon...)'}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-emerald-400/70 focus:outline-none text-xs text-white placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'ALL', label: isRu ? `Все (${allModels.length})` : `All (${allModels.length})` },
                { id: 'NVIDIA', label: 'NVIDIA FE' },
                { id: 'AMD', label: 'AMD GPU' },
                { id: 'INTEL_GPU', label: 'Intel Arc' },
                { id: 'CPU', label: `CPUs (${CPUS.length})` },
                { id: 'COMPONENTS', label: isRu ? 'Узлы ПК' : 'PC Parts' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCat(cat.id)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-medium border transition cursor-pointer ${
                  filterCat === cat.id
                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/45'
                    : 'bg-white/[0.03] text-slate-400 border-white/8 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
            {filteredModels.map((item) => {
              const active = item.id === activeItem.id && !customUidOverride;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedId(item.id);
                    setCustomUidOverride(null);
                  }}
                  className={`w-full text-left p-2 rounded-2xl border transition cursor-pointer flex items-center gap-3 ${
                    active
                      ? 'bg-white/[0.08] border-emerald-400/60'
                      : 'bg-black/25 border-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <div className="w-16 h-11 rounded-xl bg-black/70 border border-white/10 overflow-hidden shrink-0">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase" style={{ color: item.accentColor }}>
                        {item.brand} • {item.kind}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{item.year}</span>
                    </div>
                    <div className="font-medium text-xs text-white truncate mt-0.5">{item.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{item.specs.vramOrCache}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 8 Cols: Pure Full-Width Interactive Sketchfab 360° Viewport */}
        <div className="lg:col-span-8 space-y-4">
          <div className="glass-panel-glow rounded-3xl overflow-hidden">
            {/* Top Bar */}
            <div className="px-5 py-3.5 bg-black/45 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display font-bold text-base sm:text-lg text-white">
                  {customUidOverride ? 'Custom Sketchfab 3D Model' : activeItem.name}
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>{isRu ? activeItem.subtitleRu : activeItem.subtitleEn}</span>
                  <span className="text-slate-600">•</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    Sketchfab / {activeItem.sketchfabAuthor}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoSpin((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    autoSpin
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  360° Spin
                </button>
                <a
                  href={`https://sketchfab.com/3d-models/${displayUid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/12 border border-white/10 text-slate-200 flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Sketchfab
                </a>
              </div>
            </div>

            {/* Interactive Sketchfab WebGL 360° Embed */}
            <div className="relative w-full h-[500px] sm:h-[540px] bg-[#07080B]">
              <iframe
                key={embedSrc}
                title={activeItem.name}
                src={embedSrc}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                allowFullScreen
              />
            </div>

            {/* Technical Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-black/45 border-t border-white/[0.08]">
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Cpu className="w-3 h-3 text-emerald-400" />
                  {isRu ? 'Архитектура' : 'Architecture'}
                </div>
                <div className="text-xs font-semibold text-white mt-1 truncate">{activeItem.specs.arch}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-cyan-400" />
                  {isRu ? 'Память / Кэш' : 'Memory / Cache'}
                </div>
                <div className="text-xs font-semibold text-white mt-1 truncate">{activeItem.specs.vramOrCache}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  {isRu ? 'Питание / TDP' : 'Power / TDP'}
                </div>
                <div className="text-xs font-semibold text-white mt-1 truncate">{activeItem.specs.tdpOrPower}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  {isRu ? 'Интерфейс / Частота' : 'Interface / Clock'}
                </div>
                <div className="text-xs font-semibold text-white mt-1 truncate">{activeItem.specs.extra}</div>
              </div>
            </div>
          </div>

          {/* Quick Jump Featured Sketchfab Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'gpu-3d-rtx-5090', label: 'RTX 5090 FE' },
              { id: 'cpu-3d-r7-9800x3d', label: 'Ryzen 7 9800X3D' },
              { id: 'gpu-3d-rx-9070-xt', label: 'Radeon RX 9070 XT' },
              { id: 'gpu-3d-arc-b580', label: 'Intel Arc B580' },
            ].map((q) => (
              <button
                key={q.id}
                onClick={() => {
                  setSelectedId(q.id);
                  setCustomUidOverride(null);
                }}
                className={`px-3 py-2.5 rounded-2xl text-xs font-medium border transition cursor-pointer ${
                  selectedId === q.id && !customUidOverride
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : 'bg-white/[0.03] border-white/8 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
