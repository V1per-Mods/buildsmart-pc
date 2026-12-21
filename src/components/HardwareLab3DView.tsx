import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Cpu,
  ExternalLink,
  Layers,
  Link2,
  Loader2,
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

interface LiveSketchfabHit {
  uid: string;
  name: string;
  author: string;
}

function extractSketchfabUid(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-f0-9]{32}$/i.test(trimmed)) return trimmed;
  const match = trimmed.match(/([a-f0-9]{32})/i);
  return match ? match[1] : null;
}

function cleanSketchfabQuery(name: string): string {
  return name
    .replace(/Founders Edition|Limited Edition|\d+GB|GDDR\dX?|HBM2?|\(.*?\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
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
  const [customLabelOverride, setCustomLabelOverride] = useState<string | null>(null);

  // Live Sketchfab alternate-model search for the currently selected GPU/CPU
  const [liveAlternates, setLiveAlternates] = useState<LiveSketchfabHit[]>([]);
  const [loadingAlternates, setLoadingAlternates] = useState(false);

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
      setCustomLabelOverride(null);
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

  // Fetch additional Sketchfab variants live for the currently selected item
  useEffect(() => {
    let cancelled = false;
    const q = cleanSketchfabQuery(activeItem.name);
    setLiveAlternates([]);
    setLoadingAlternates(true);

    const timer = setTimeout(() => {
      fetch(`https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(q)}&count=6`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data?.results) return;
          const hits: LiveSketchfabHit[] = (data.results as Array<{ uid: string; name: string; user?: { displayName?: string } }>)
            .filter((item) => {
              const lower = (item.name || '').toLowerCase();
              return item.uid !== activeItem.sketchfabUid && !/minecraft|blockbench|nascar|casino|room|desk/i.test(lower);
            })
            .slice(0, 4)
            .map((item) => ({
              uid: item.uid,
              name: item.name,
              author: item.user?.displayName || 'Sketchfab',
            }));
          setLiveAlternates(hits);
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoadingAlternates(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeItem.id, activeItem.name, activeItem.sketchfabUid]);

  const displayUid = customUidOverride || activeItem.sketchfabUid;
  const embedSrc = getSketchfabEmbedUrl(displayUid, autoSpin);

  const handleLoadCustomSketchfab = () => {
    const uid = extractSketchfabUid(customUrlInput);
    if (uid) {
      setCustomUidOverride(uid);
      setCustomLabelOverride('Custom Sketchfab 3D');
      setCustomUrlInput('');
    }
  };

  return (
    <div className="space-y-5">
      {/* Minimalist Studio Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="console-surface rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white shrink-0">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-semibold text-xl sm:text-2xl text-white">
                {isRu ? '3D Галерея железа (Sketchfab)' : '3D Hardware Gallery (Sketchfab)'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-white/15 text-slate-300">
                {allModels.length} INDIVIDUAL MODELS • 360°
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isRu
                ? 'Индивидуальные 3D-модели Sketchfab для каждой карты и процессора — только чистый 360° осмотр.'
                : 'Dedicated Sketchfab 3D model per GPU and CPU — clean 360° interactive orbit.'}
            </p>
          </div>
        </div>

        {/* Paste ANY Sketchfab URL directly */}
        <div className="flex items-center gap-2 lg:w-[340px]">
          <div className="relative flex-1">
            <Link2 className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLoadCustomSketchfab()}
              placeholder={isRu ? 'Ссылка Sketchfab...' : 'Paste Sketchfab URL...'}
              className="w-full pl-9 pr-3 py-2 rounded-full bg-black/45 border border-white/12 focus:border-white focus:outline-none text-xs text-white placeholder-slate-500"
            />
          </div>
          <button
            onClick={handleLoadCustomSketchfab}
            className="px-4 py-2 rounded-full text-xs font-medium bg-white text-black hover:bg-slate-200 transition cursor-pointer shrink-0"
          >
            {isRu ? 'Открыть' : 'Load'}
          </button>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left 4 Cols: Ultra-Minimalist Photo-Free Hardware Library */}
        <div className="lg:col-span-4 console-surface rounded-3xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRu ? 'Поиск (RTX 5090, 9800X3D, RX 9070 XT...)' : 'Search (RTX 5090, 9800X3D, RX 9070 XT...)'}
              className="w-full pl-9 pr-3 py-2 rounded-full bg-black/45 border border-white/12 focus:border-white focus:outline-none text-xs text-white placeholder-slate-500"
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
                className={`py-1.5 px-2 rounded-full text-[11px] border transition cursor-pointer ${
                  filterCat === cat.id
                    ? 'bg-white text-black border-white font-semibold'
                    : 'bg-transparent text-slate-400 border-white/10 hover:text-white hover:border-white/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Photo-Free Minimalist Selector Rows */}
          <div className="space-y-1 max-h-[580px] overflow-y-auto pr-1">
            {filteredModels.map((item) => {
              const active = item.id === activeItem.id && !customUidOverride;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedId(item.id);
                    setCustomUidOverride(null);
                    setCustomLabelOverride(null);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-2.5 ${
                    active
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent border-white/[0.06] hover:border-white/25 hover:bg-white/[0.04] text-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: active ? '#000000' : item.accentColor }}
                      />
                      <span className="font-medium text-xs truncate">{item.name}</span>
                    </div>
                    <div
                      className={`text-[10px] font-mono mt-0.5 pl-3.5 truncate ${
                        active ? 'text-black/65' : 'text-slate-400'
                      }`}
                    >
                      {item.specs.vramOrCache} • {item.sketchfabAuthor}
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono shrink-0 ${active ? 'text-black/60' : 'text-slate-500'}`}>
                    {item.year}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 8 Cols: Full-Width Interactive Sketchfab 360° Viewport */}
        <div className="lg:col-span-8 space-y-4">
          <div className="console-surface rounded-3xl overflow-hidden">
            {/* Top Bar */}
            <div className="px-5 py-4 bg-black/35 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display font-semibold text-base sm:text-lg text-white">
                  {customLabelOverride || activeItem.name}
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>{isRu ? activeItem.subtitleRu : activeItem.subtitleEn}</span>
                  <span className="text-white/25">•</span>
                  <span className="font-mono text-[11px] text-slate-300">
                    Sketchfab / {activeItem.sketchfabAuthor}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoSpin((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    autoSpin
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  360° Spin
                </button>
                <a
                  href={`https://sketchfab.com/3d-models/${displayUid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/[0.07] hover:bg-white/[0.14] border border-white/12 text-white flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Sketchfab
                </a>
              </div>
            </div>

            {/* Interactive Sketchfab WebGL 360° Embed */}
            <div className="relative w-full h-[500px] sm:h-[540px] bg-[#040710]">
              <iframe
                key={embedSrc}
                title={activeItem.name}
                src={embedSrc}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                allowFullScreen
              />
            </div>

            {/* Live Alternate Models Bar (pulls real per-model alternatives from Sketchfab API) */}
            <div className="px-5 py-3 bg-black/40 border-t border-white/[0.07] flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mr-1">
                {isRu ? 'Варианты 3D:' : '3D Variants:'}
              </span>
              <button
                onClick={() => {
                  setCustomUidOverride(null);
                  setCustomLabelOverride(null);
                }}
                className={`px-3 py-1 rounded-full text-[11px] border transition cursor-pointer ${
                  !customUidOverride
                    ? 'bg-white text-black border-white font-medium'
                    : 'bg-transparent border-white/12 text-slate-300 hover:border-white/35'
                }`}
              >
                {isRu ? 'Основная модель' : 'Primary Model'}
              </button>

              {loadingAlternates && (
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {isRu ? 'Поиск на Sketchfab...' : 'Searching Sketchfab...'}
                </span>
              )}

              {liveAlternates.map((alt) => (
                <button
                  key={alt.uid}
                  onClick={() => {
                    setCustomUidOverride(alt.uid);
                    setCustomLabelOverride(`${alt.name} (${alt.author})`);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] border transition cursor-pointer max-w-[200px] truncate ${
                    customUidOverride === alt.uid
                      ? 'bg-white text-black border-white font-medium'
                      : 'bg-transparent border-white/12 text-slate-300 hover:border-white/35'
                  }`}
                  title={`${alt.name} — ${alt.author}`}
                >
                  {alt.name}
                </button>
              ))}
            </div>

            {/* Technical Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-black/35 border-t border-white/[0.07]">
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Cpu className="w-3 h-3 text-white" />
                  {isRu ? 'Архитектура' : 'Architecture'}
                </div>
                <div className="text-xs font-medium text-white mt-1 truncate">{activeItem.specs.arch}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-white" />
                  {isRu ? 'Память / Кэш' : 'Memory / Cache'}
                </div>
                <div className="text-xs font-medium text-white mt-1 truncate">{activeItem.specs.vramOrCache}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-white" />
                  {isRu ? 'Питание / TDP' : 'Power / TDP'}
                </div>
                <div className="text-xs font-medium text-white mt-1 truncate">{activeItem.specs.tdpOrPower}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  {isRu ? 'Интерфейс / Частота' : 'Interface / Clock'}
                </div>
                <div className="text-xs font-medium text-white mt-1 truncate">{activeItem.specs.extra}</div>
              </div>
            </div>
          </div>

          {/* Quick Jump Minimalist Pill Row */}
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
                  setCustomLabelOverride(null);
                }}
                className={`px-4 py-2.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  selectedId === q.id && !customUidOverride
                    ? 'bg-white text-black border-white font-semibold'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/35 hover:text-white'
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
