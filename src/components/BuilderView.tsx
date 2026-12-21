import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  Bot,
  Box,
  Check,
  CheckCircle2,
  Cpu,
  Fan,
  Flame,
  Gauge,
  HardDrive,
  Layers,
  MemoryStick,
  Pencil,
  Plus,
  Search,
  Share2,
  ShoppingCart,
  Sliders,
  Sparkles,
  Thermometer,
  X,
  Zap,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { BUILD_PRESETS, CASES, COOLERS, MOTHERBOARDS, PSUS, RAM_KITS, SSDS } from '../data/parts';
import { Cpu as CpuType, Gpu as GpuType, PcBuild, SocketType, UserPreferences } from '../types/hardware';
import { formatPrice, resolvePartPriceUsd } from '../data/currencies';
import { analyzeBuild, autoMatchBuild } from '../utils/autoMatch';
import { computeSmartDiagnostics } from '../utils/aiEngine';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';
import { ComponentVisualKind } from '../utils/hardwareVisuals';

interface Props {
  build: PcBuild;
  setBuild: (b: PcBuild) => void;
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
  customCpus: CpuType[];
  customGpus: GpuType[];
  onAddCustomCpu: (c: CpuType) => void;
  onAddCustomGpu: (g: GpuType) => void;
  onOpenStore: (partName: string, priceUsd: number, isLegacy?: boolean) => void;
  onOpenGuide: () => void;
  onSaveBuild: () => void;
  onShareBuild: () => void;
  onJumpToFps: () => void;
  onJumpTo3d: (protoId?: string) => void;
  shareFeedback: boolean;
  saveFeedback: boolean;
}

export const BuilderView: React.FC<Props> = ({
  build,
  setBuild,
  prefs,
  setPrefs,
  customCpus,
  customGpus,
  onAddCustomCpu,
  onAddCustomGpu,
  onOpenStore,
  onOpenGuide,
  onSaveBuild,
  onShareBuild,
  onJumpToFps,
  onJumpTo3d,
  shareFeedback,
  saveFeedback,
}) => {
  const { lang, currency } = prefs;
  const isRu = lang === 'ru';

  const [gpuSearch, setGpuSearch] = useState('');
  const [gpuBrandFilter, setGpuBrandFilter] = useState<'ALL' | 'NVIDIA' | 'AMD' | 'Intel'>('ALL');
  const [cpuSearch, setCpuSearch] = useState('');
  const [cpuBrandFilter, setCpuBrandFilter] = useState<'ALL' | 'Intel' | 'AMD' | 'BUDGET'>('ALL');
  const [autoMatchEnabled, setAutoMatchEnabled] = useState(true);
  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');

  // Custom Part Creator Modal
  const [customModal, setCustomModal] = useState<'gpu' | 'cpu' | null>(null);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('450');
  const [customScore, setCustomScore] = useState('650');
  const [customTdp, setCustomTdp] = useState('220');
  const [customVramOrCores, setCustomVramOrCores] = useState('16');
  const [customSocket, setCustomSocket] = useState<SocketType>('AM5');

  const allGpus = useMemo(() => [...customGpus, ...GPUS], [customGpus]);
  const allCpus = useMemo(() => [...customCpus, ...CPUS], [customCpus]);

  const analysis = useMemo(
    () => analyzeBuild(build, prefs, customCpus, customGpus),
    [build, prefs, customCpus, customGpus]
  );
  const diagnostics = useMemo(
    () => computeSmartDiagnostics(analysis, prefs),
    [analysis, prefs]
  );
  const { cpu, gpu, motherboard, ram, psu, cooler, ssd, pcCase } = analysis.parts;
  const ssdCount = build.ssdCount || 1;

  const filteredGpus = useMemo(() => {
    const q = gpuSearch.trim().toLowerCase();
    return allGpus.filter((g) => {
      if (gpuBrandFilter !== 'ALL' && g.brand !== gpuBrandFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.series.toLowerCase().includes(q) ||
        g.architecture.toLowerCase().includes(q)
      );
    });
  }, [allGpus, gpuSearch, gpuBrandFilter]);

  const filteredCpus = useMemo(() => {
    const q = cpuSearch.trim().toLowerCase();
    return allCpus.filter((c) => {
      if (cpuBrandFilter === 'Intel' && c.brand !== 'Intel') return false;
      if (cpuBrandFilter === 'AMD' && c.brand !== 'AMD') return false;
      if (
        cpuBrandFilter === 'BUDGET' &&
        !(c.family.includes('Xeon') || c.family.includes('Athlon') || c.isBudgetLegend)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.family.toLowerCase().includes(q) ||
        c.socket.toLowerCase().includes(q)
      );
    });
  }, [allCpus, cpuSearch, cpuBrandFilter]);

  const handleSelectCpu = (cpuId: string) => {
    if (autoMatchEnabled) {
      setBuild({
        ...autoMatchBuild(cpuId, build.gpuId, build.name, customCpus, customGpus),
        ssdCount,
      });
    } else {
      setBuild({ ...build, cpuId });
    }
  };

  const handleSelectGpu = (gpuId: string) => {
    if (autoMatchEnabled) {
      setBuild({
        ...autoMatchBuild(build.cpuId, gpuId, build.name, customCpus, customGpus),
        ssdCount,
      });
    } else {
      setBuild({ ...build, gpuId });
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = BUILD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setBuild(
      autoMatchBuild(
        preset.cpuId,
        preset.gpuId,
        isRu ? preset.nameRu : preset.nameEn,
        customCpus,
        customGpus
      )
    );
  };

  const startPriceEdit = (id: string, currentUsd: number) => {
    setEditingPriceId(id);
    setPriceDraft(String(currentUsd));
  };

  const savePriceOverride = (id: string) => {
    const parsed = Number(priceDraft);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      setPrefs((p) => ({
        ...p,
        customPricesUsd: { ...p.customPricesUsd, [id]: Math.round(parsed) },
      }));
    }
    setEditingPriceId(null);
  };

  const createCustomPart = () => {
    const name = customName.trim();
    if (!name) return;
    const price = Math.max(0, Number(customPrice) || 100);
    const score = Math.max(50, Math.min(1200, Number(customScore) || 500));
    const tdp = Math.max(15, Number(customTdp) || 120);
    const extra = Math.max(2, Number(customVramOrCores) || 8);

    if (customModal === 'gpu') {
      const id = `custom-gpu-${Date.now()}`;
      const newGpu: GpuType = {
        id,
        name,
        brand: name.toLowerCase().includes('rx') || name.toLowerCase().includes('amd') ? 'AMD' : 'NVIDIA',
        series: 'Custom GPU',
        architecture: 'User Custom',
        year: 2026,
        vramGb: extra,
        vramType: 'GDDR7',
        busWidth: 256,
        boostClockMhz: 2600,
        tdpW: tdp,
        priceUsd: price,
        msrpUsd: price,
        rasterScore: score,
        rtScore: Math.round(score * 0.9),
        aiTops: Math.round(score * 1.6),
        timeSpy: score * 45,
        steelNomad: score * 12,
        blenderScore: score * 12,
        upscaler: 'DLSS / FSR',
        pcie: 'PCIe 5.0 x16',
        tier: 'High-End',
        isCustom: true,
      };
      onAddCustomGpu(newGpu);
      setBuild({ ...build, gpuId: id });
    } else if (customModal === 'cpu') {
      const id = `custom-cpu-${Date.now()}`;
      const newCpu: CpuType = {
        id,
        name,
        brand: customSocket.startsWith('LGA') ? 'Intel' : 'AMD',
        family: 'Custom CPU',
        socket: customSocket,
        memoryType: customSocket === 'AM5' || customSocket === 'LGA1851' ? 'DDR5' : customSocket === 'LGA2011-3' ? 'DDR4-ECC' : 'DDR4',
        year: 2026,
        cores: extra,
        threads: extra * 2,
        baseGhz: 4.0,
        boostGhz: 5.5,
        l3CacheMb: 64,
        tdpW: tdp,
        priceUsd: price,
        msrpUsd: price,
        gamingScore: score,
        productivityScore: score,
        cinebenchST: Math.round(score * 0.14),
        cinebenchMT: Math.round(score * 2.1),
        geekbenchST: Math.round(score * 3.3),
        geekbenchMT: Math.round(score * 20),
        tier: 'High-End',
        isCustom: true,
      };
      onAddCustomCpu(newCpu);
      setBuild({ ...build, cpuId: id });
    }

    setCustomModal(null);
    setCustomName('');
  };

  // When Auto-Match is OFF, unlock ALL motherboards & ALL RAM kits for 100% freedom!
  const selectableMobos = autoMatchEnabled
    ? MOTHERBOARDS.filter((m) => m.socket === cpu.socket)
    : MOTHERBOARDS;
  const selectableRams = autoMatchEnabled
    ? RAM_KITS.filter((r) => r.memoryType === motherboard.memoryType)
    : RAM_KITS;

  return (
    <div className="space-y-6">
      {/* Top Freedom Bar & Presets */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-3xl p-5 sm:p-6 relative overflow-hidden"
      >
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                {t(lang, 'heroBadge')}
              </span>
              <button
                onClick={() =>
                  setPrefs((p) => ({
                    ...p,
                    priceMode: p.priceMode === 'street2026' ? 'msrp' : 'street2026',
                  }))
                }
                className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 transition cursor-pointer"
              >
                {prefs.priceMode === 'street2026'
                  ? 'Mode: Dec 2026 Street (Click for MSRP)'
                  : 'Mode: Launch MSRP (Click for Dec 2026 Street)'}
              </button>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
              {t(lang, 'heroTitle')}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
              {t(lang, 'heroDesc')}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 lg:w-[370px] shrink-0">
            <input
              type="text"
              value={build.name}
              onChange={(e) => setBuild({ ...build, name: e.target.value })}
              placeholder={t(lang, 'buildNamePlaceholder')}
              className="w-full px-4 py-2.5 rounded-2xl bg-black/50 border border-white/15 focus:border-emerald-400 focus:outline-none text-sm text-white placeholder-slate-500 transition"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAutoMatchEnabled((v) => !v)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  autoMatchEnabled
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-white/5 border-white/15 text-amber-300'
                }`}
              >
                <span className="truncate">{autoMatchEnabled ? 'Auto-Match' : 'Free Manual'}</span>
                <span className="font-mono font-bold">{autoMatchEnabled ? 'ON' : 'FREE'}</span>
              </button>
              <button
                onClick={onOpenGuide}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-emerald-300" />
                {isRu ? 'Налоги / Разгон' : 'Tax / OC / Price %'}
              </button>
            </div>
          </div>
        </div>

        {/* Presets Floating Strip */}
        <div className="relative mt-5">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            {t(lang, 'presetsTitle')}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
            {BUILD_PRESETS.map((preset) => {
              const isSelected = build.cpuId === preset.cpuId && build.gpuId === preset.gpuId;
              const estPrice = analyzeBuild(autoMatchBuild(preset.cpuId, preset.gpuId), prefs).totalPriceUsd;
              return (
                <motion.button
                  key={preset.id}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => applyPreset(preset.id)}
                  className={`snap-start shrink-0 w-64 text-left p-3.5 rounded-2xl xbox-tile cursor-pointer ${
                    isSelected ? 'xbox-tile-focused' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${preset.accent}22`,
                        color: preset.accent,
                      }}
                    >
                      {isRu ? preset.tagRu : preset.tagEn}
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {formatPrice(estPrice, currency)}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm text-white truncate">
                    {isRu ? preset.nameRu : preset.nameEn}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {isRu ? preset.descriptionRu : preset.descriptionEn}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Main 12-Col Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* GPU & CPU Dual Selector */}
          <div className="grid md:grid-cols-2 gap-5">
            {/* GPU Picker */}
            <div className="glass-panel rounded-3xl p-4 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-sm text-white">{t(lang, 'gpuLabel')}</h2>
                    <div className="text-[11px] text-slate-400">{allGpus.length} GPUs</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onJumpTo3d(`gpu-3d-${gpu.id}`)}
                    title={isRu ? 'Осмотреть GPU в 3D (Sketchfab)' : 'Inspect GPU in 3D (Sketchfab)'}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/35 font-mono font-bold transition cursor-pointer"
                  >
                    3D
                  </button>
                  <button
                    onClick={() => setCustomModal('gpu')}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 font-semibold transition cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Custom
                  </button>
                  <button
                    onClick={() => onOpenStore(gpu.name, analysis.partPrices.gpu, gpu.tier === 'Legacy')}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition cursor-pointer flex items-center gap-1"
                  >
                    <ShoppingCart className="w-3 h-3" />
                    {t(lang, 'openStores')}
                  </button>
                </div>
              </div>

              <div className="flex gap-1.5 mb-2.5">
                {(['ALL', 'NVIDIA', 'AMD', 'Intel'] as const).map((b) => (
                  <button
                    key={b}
                    onClick={() => setGpuBrandFilter(b)}
                    className={`flex-1 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                      gpuBrandFilter === b
                        ? b === 'NVIDIA'
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/60'
                          : b === 'AMD'
                          ? 'bg-rose-500/20 text-rose-200 border border-rose-400/60'
                          : b === 'Intel'
                          ? 'bg-sky-500/20 text-sky-200 border border-sky-400/60'
                          : 'bg-white/15 text-white border border-white/30'
                        : 'bg-black/35 text-slate-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {b === 'ALL' ? t(lang, 'allBrands') : b === 'NVIDIA' ? 'NVIDIA FE' : b === 'Intel' ? 'Arc' : b}
                  </button>
                ))}
              </div>

              <div className="relative mb-3">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={gpuSearch}
                  onChange={(e) => setGpuSearch(e.target.value)}
                  placeholder={t(lang, 'searchGpu')}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-emerald-400 focus:outline-none text-xs text-white placeholder-slate-500"
                />
              </div>

              <div className="space-y-1.5 max-h-[390px] overflow-y-auto pr-1">
                {filteredGpus.map((item) => {
                  const active = item.id === gpu.id;
                  const price = resolvePartPriceUsd(item, prefs);
                  const hasOverride = prefs.customPricesUsd[item.id] !== undefined;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectGpu(item.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-2xl border transition cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-white text-black border-white'
                          : 'bg-black/25 border-white/[0.07] hover:border-white/30 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: active
                            ? '#000000'
                            : item.brand === 'NVIDIA'
                            ? '#10B981'
                            : item.brand === 'AMD'
                            ? '#F43F5E'
                            : '#38BDF8',
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-medium text-xs truncate ${active ? 'text-black' : 'text-white'}`}>
                            {item.name}
                          </span>
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {editingPriceId === item.id ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  value={priceDraft}
                                  onChange={(e) => setPriceDraft(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && savePriceOverride(item.id)}
                                  className="w-16 px-1.5 py-0.5 rounded bg-black border border-white text-xs font-mono text-white"
                                  autoFocus
                                />
                                <button
                                  onClick={() => savePriceOverride(item.id)}
                                  className="p-0.5 rounded bg-white text-black cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span
                                  className={`font-mono text-xs font-semibold ${
                                    active ? 'text-black' : hasOverride ? 'text-amber-300' : 'text-white'
                                  }`}
                                >
                                  {formatPrice(price, currency)}
                                </span>
                                <button
                                  title={isRu ? 'Своя цена ($)' : 'Set Custom Price ($)'}
                                  onClick={() => startPriceEdit(item.id, price)}
                                  className={`p-1 rounded cursor-pointer ${
                                    active ? 'hover:bg-black/10 text-black/60' : 'hover:bg-white/10 text-slate-400 hover:text-white'
                                  }`}
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <div className={`flex items-center justify-between mt-1 text-[10px] ${active ? 'text-black/65' : 'text-slate-400'}`}>
                          <span className="truncate">
                            {item.vramGb}GB {item.vramType} • {item.tdpW}W
                          </span>
                          <span className={`font-mono shrink-0 ${active ? 'text-black/80 font-semibold' : 'text-slate-300'}`}>
                            {item.rasterScore}/1000
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CPU Picker */}
            <div className="glass-panel rounded-3xl p-4 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-sm text-white">{t(lang, 'cpuLabel')}</h2>
                    <div className="text-[11px] text-slate-400">{allCpus.length} CPUs (incl. 9850X3D, Xeon, Athlon)</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onJumpTo3d(`cpu-3d-${cpu.id}`)}
                    title={isRu ? 'Осмотреть CPU в 3D (Sketchfab)' : 'Inspect CPU in 3D (Sketchfab)'}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/35 font-mono font-bold transition cursor-pointer"
                  >
                    3D
                  </button>
                  <button
                    onClick={() => setCustomModal('cpu')}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 font-semibold transition cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Custom
                  </button>
                  <button
                    onClick={() => onOpenStore(cpu.name, analysis.partPrices.cpu, cpu.tier === 'Ultra-Budget')}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition cursor-pointer flex items-center gap-1"
                  >
                    <ShoppingCart className="w-3 h-3" />
                    {t(lang, 'openStores')}
                  </button>
                </div>
              </div>

              <div className="flex gap-1.5 mb-2.5">
                {(['ALL', 'AMD', 'Intel', 'BUDGET'] as const).map((b) => (
                  <button
                    key={b}
                    onClick={() => setCpuBrandFilter(b)}
                    className={`flex-1 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                      cpuBrandFilter === b
                        ? b === 'Intel'
                          ? 'bg-[#0071C5]/30 text-sky-300 border border-sky-400/60'
                          : b === 'AMD'
                          ? 'bg-[#ED1C24]/25 text-red-300 border border-[#ED1C24]/60'
                          : b === 'BUDGET'
                          ? 'bg-amber-500/25 text-amber-300 border border-amber-400/60'
                          : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                        : 'bg-black/35 text-slate-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {b === 'ALL' ? t(lang, 'allBrands') : b === 'BUDGET' ? 'Xeon/Athlon' : b}
                  </button>
                ))}
              </div>

              <div className="relative mb-3">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cpuSearch}
                  onChange={(e) => setCpuSearch(e.target.value)}
                  placeholder={t(lang, 'searchCpu')}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-emerald-400 focus:outline-none text-xs text-white placeholder-slate-500"
                />
              </div>

              <div className="space-y-1.5 max-h-[390px] overflow-y-auto pr-1">
                {filteredCpus.map((item) => {
                  const active = item.id === cpu.id;
                  const price = resolvePartPriceUsd(item, prefs);
                  const hasOverride = prefs.customPricesUsd[item.id] !== undefined;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectCpu(item.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-2xl border transition cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-white text-black border-white'
                          : 'bg-black/25 border-white/[0.07] hover:border-white/30 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: active
                            ? '#000000'
                            : item.brand === 'Intel'
                            ? '#38BDF8'
                            : '#F43F5E',
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-medium text-xs truncate ${active ? 'text-black' : 'text-white'}`}>
                            {item.name}
                          </span>
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {editingPriceId === item.id ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  value={priceDraft}
                                  onChange={(e) => setPriceDraft(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && savePriceOverride(item.id)}
                                  className="w-16 px-1.5 py-0.5 rounded bg-black border border-white text-xs font-mono text-white"
                                  autoFocus
                                />
                                <button
                                  onClick={() => savePriceOverride(item.id)}
                                  className="p-0.5 rounded bg-white text-black cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span
                                  className={`font-mono text-xs font-semibold ${
                                    active ? 'text-black' : hasOverride ? 'text-amber-300' : 'text-white'
                                  }`}
                                >
                                  {formatPrice(price, currency)}
                                </span>
                                <button
                                  title={isRu ? 'Своя цена ($)' : 'Set Custom Price ($)'}
                                  onClick={() => startPriceEdit(item.id, price)}
                                  className={`p-1 rounded cursor-pointer ${
                                    active ? 'hover:bg-black/10 text-black/60' : 'hover:bg-white/10 text-slate-400 hover:text-white'
                                  }`}
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <div className={`flex items-center justify-between mt-1 text-[10px] ${active ? 'text-black/65' : 'text-slate-400'}`}>
                          <span className="truncate">
                            {item.socket} • {item.cores}C/{item.threads}T • {item.boostGhz}GHz
                          </span>
                          <span className={`font-mono shrink-0 ${active ? 'text-black/80 font-semibold' : 'text-slate-300'}`}>
                            {item.gamingScore}/1000
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Platform & Components (with Multi-SSD + Manual Price Edit + Free Mode!) */}
          <div className="glass-panel rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  {autoMatchEnabled
                    ? (isRu ? `Платформа для сокета ${cpu.socket}` : `Auto-Matched Platform (${cpu.socket})`)
                    : (isRu ? 'Свободный ручной режим (любые комплектующие)' : 'Unrestricted Manual Mode (Any Parts)')}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isRu
                    ? 'Нажмите на карандаш у любой цены, чтобы вписать свою цену, или добавьте до 4× SSD.'
                    : 'Click the pencil icon on any part to override its price, or stack up to 4× SSDs.'}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                {cpu.socket} • {motherboard.memoryType} • PCIe {motherboard.pcieGen}.0
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <PartSlotCard
                icon={<Layers className="w-4 h-4 text-cyan-400" />}
                visualKind="mobo"
                onInspect3d={() => onJumpTo3d('comp-mobo')}
                label={t(lang, 'moboLabel')}
                name={motherboard.name}
                meta={`${motherboard.socket} • ${motherboard.chipset} • VRM ${motherboard.vrmPhases}`}
                priceUsd={analysis.partPrices.motherboard}
                currency={currency}
                lang={lang}
                partId={motherboard.id}
                editingPriceId={editingPriceId}
                priceDraft={priceDraft}
                setPriceDraft={setPriceDraft}
                onStartPriceEdit={startPriceEdit}
                onSavePriceEdit={savePriceOverride}
                isEditing={editingSlot === 'mobo'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'mobo' ? null : 'mobo')}
                onOpenStore={() => onOpenStore(motherboard.name, analysis.partPrices.motherboard, cpu.tier === 'Ultra-Budget')}
              >
                <select
                  value={build.motherboardId}
                  onChange={(e) => {
                    setBuild({ ...build, motherboardId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-xl bg-black border border-white/20 text-xs text-white"
                >
                  {selectableMobos.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} [{m.socket}] ({formatPrice(resolvePartPriceUsd(m, prefs), currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              <PartSlotCard
                icon={<MemoryStick className="w-4 h-4 text-violet-400" />}
                visualKind="ram"
                onInspect3d={() => onJumpTo3d('comp-ram')}
                label={t(lang, 'ramLabel')}
                name={ram.name}
                meta={`${ram.memoryType} • ${ram.capacityGb}GB • ${ram.speedMhz}MHz ${ram.latency}`}
                priceUsd={analysis.partPrices.ram}
                currency={currency}
                lang={lang}
                partId={ram.id}
                editingPriceId={editingPriceId}
                priceDraft={priceDraft}
                setPriceDraft={setPriceDraft}
                onStartPriceEdit={startPriceEdit}
                onSavePriceEdit={savePriceOverride}
                isEditing={editingSlot === 'ram'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'ram' ? null : 'ram')}
                onOpenStore={() => onOpenStore(ram.name, analysis.partPrices.ram, ram.memoryType === 'DDR4-ECC')}
              >
                <select
                  value={build.ramId}
                  onChange={(e) => {
                    setBuild({ ...build, ramId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-xl bg-black border border-white/20 text-xs text-white"
                >
                  {selectableRams.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({formatPrice(resolvePartPriceUsd(r, prefs), currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              <PartSlotCard
                icon={<Zap className="w-4 h-4 text-amber-400" />}
                visualKind="psu"
                onInspect3d={() => onJumpTo3d('comp-psu')}
                label={t(lang, 'psuLabel')}
                name={psu.name}
                meta={`${psu.wattage}W • ${psu.efficiency} • ${psu.atx31 ? 'ATX 3.1' : 'ATX'}`}
                priceUsd={analysis.partPrices.psu}
                currency={currency}
                lang={lang}
                partId={psu.id}
                editingPriceId={editingPriceId}
                priceDraft={priceDraft}
                setPriceDraft={setPriceDraft}
                onStartPriceEdit={startPriceEdit}
                onSavePriceEdit={savePriceOverride}
                isEditing={editingSlot === 'psu'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'psu' ? null : 'psu')}
                onOpenStore={() => onOpenStore(psu.name, analysis.partPrices.psu)}
              >
                <select
                  value={build.psuId}
                  onChange={(e) => {
                    setBuild({ ...build, psuId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-xl bg-black border border-white/20 text-xs text-white"
                >
                  {PSUS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatPrice(resolvePartPriceUsd(p, prefs), currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              <PartSlotCard
                icon={<Fan className="w-4 h-4 text-sky-400" />}
                visualKind="cooler"
                onInspect3d={() => onJumpTo3d('comp-cooler')}
                label={t(lang, 'coolerLabel')}
                name={cooler.name}
                meta={`${cooler.type} • Max ${cooler.maxTdpW}W`}
                priceUsd={analysis.partPrices.cooler}
                currency={currency}
                lang={lang}
                partId={cooler.id}
                editingPriceId={editingPriceId}
                priceDraft={priceDraft}
                setPriceDraft={setPriceDraft}
                onStartPriceEdit={startPriceEdit}
                onSavePriceEdit={savePriceOverride}
                isEditing={editingSlot === 'cooler'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'cooler' ? null : 'cooler')}
                onOpenStore={() => onOpenStore(cooler.name, analysis.partPrices.cooler)}
              >
                <select
                  value={build.coolerId}
                  onChange={(e) => {
                    setBuild({ ...build, coolerId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-xl bg-black border border-white/20 text-xs text-white"
                >
                  {COOLERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatPrice(resolvePartPriceUsd(c, prefs), currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              <PartSlotCard
                icon={<HardDrive className="w-4 h-4 text-emerald-400" />}
                visualKind="ssd"
                onInspect3d={() => onJumpTo3d('comp-ssd')}
                label={`${t(lang, 'ssdLabel')} (${ssdCount}×)`}
                name={ssd.name}
                meta={`${ssd.interfaceType} • ${ssd.readMBs} MB/s • Total ${(ssd.capacityGb * ssdCount / 1000).toFixed(1)} TB`}
                priceUsd={analysis.partPrices.ssd}
                currency={currency}
                lang={lang}
                partId={ssd.id}
                editingPriceId={editingPriceId}
                priceDraft={priceDraft}
                setPriceDraft={setPriceDraft}
                onStartPriceEdit={startPriceEdit}
                onSavePriceEdit={savePriceOverride}
                isEditing={editingSlot === 'ssd'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'ssd' ? null : 'ssd')}
                onOpenStore={() => onOpenStore(ssd.name, resolvePartPriceUsd(ssd, prefs))}
                extraControls={
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        onClick={() => setBuild({ ...build, ssdCount: n })}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                          ssdCount === n
                            ? 'bg-emerald-400 text-black'
                            : 'bg-white/10 text-slate-300 hover:bg-white/20'
                        }`}
                      >
                        {n}×
                      </button>
                    ))}
                  </div>
                }
              >
                <select
                  value={build.ssdId}
                  onChange={(e) => {
                    setBuild({ ...build, ssdId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-xl bg-black border border-white/20 text-xs text-white"
                >
                  {SSDS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({formatPrice(resolvePartPriceUsd(s, prefs), currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              <PartSlotCard
                icon={<Box className="w-4 h-4 text-pink-400" />}
                visualKind="case"
                onInspect3d={() => onJumpTo3d('comp-case')}
                label={t(lang, 'caseLabel')}
                name={pcCase.name}
                meta={`${pcCase.formFactor} • ${pcCase.airflow}`}
                priceUsd={analysis.partPrices.pcCase}
                currency={currency}
                lang={lang}
                partId={pcCase.id}
                editingPriceId={editingPriceId}
                priceDraft={priceDraft}
                setPriceDraft={setPriceDraft}
                onStartPriceEdit={startPriceEdit}
                onSavePriceEdit={savePriceOverride}
                isEditing={editingSlot === 'case'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'case' ? null : 'case')}
                onOpenStore={() => onOpenStore(pcCase.name, analysis.partPrices.pcCase)}
              >
                <select
                  value={build.caseId}
                  onChange={(e) => {
                    setBuild({ ...build, caseId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-xl bg-black border border-white/20 text-xs text-white"
                >
                  {CASES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatPrice(resolvePartPriceUsd(c, prefs), currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>
            </div>
          </div>

          {/* ==================== AI ENGINEERING INTELLIGENCE SUITE ==================== */}
          <div className="glass-panel-glow rounded-3xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" />
                  AI HARDWARE DIAGNOSTICS & TELEMETRY
                </div>
                <h2 className="font-display font-bold text-lg text-white mt-0.5">
                  {isRu ? 'Глубокий ИИ-анализ сборки' : 'Deep AI Build Engineering Analysis'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 font-mono text-xs text-slate-300">
                  1440p Avg: <strong className="text-emerald-300">{diagnostics.avgGaming1440Fps} FPS</strong>
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 font-mono font-extrabold text-sm text-emerald-300">
                  Grade {diagnostics.overallGrade}
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-12 gap-4 items-center">
              {/* 6-Axis Radar Chart */}
              <div className="md:col-span-5 h-56 bg-black/35 rounded-2xl border border-white/[0.07] p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    data={diagnostics.radarScores.map((r) => ({
                      axis: isRu ? r.axisRu : r.axisEn,
                      score: r.value,
                    }))}
                  >
                    <PolarGrid stroke="rgba(255,255,255,0.12)" />
                    <PolarAngleAxis dataKey="axis" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                    <Radar dataKey="score" stroke="#10B981" fill="#10B981" fillOpacity={0.28} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Resolution Bottleneck + Local AI LLM + Thermals/Noise */}
              <div className="md:col-span-7 space-y-3">
                {/* Per-Resolution Bottleneck Matrix */}
                <div className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.07]">
                  <div className="text-[10px] font-mono uppercase text-slate-400 mb-2">
                    {isRu ? 'Баланс CPU / GPU по разрешениям' : 'Resolution-Aware Bottleneck Matrix'}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {diagnostics.resBottlenecks.map((rb) => (
                      <div key={rb.res} className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                        <div className="text-[10px] font-mono text-slate-400">{rb.res}</div>
                        <div
                          className={`font-mono font-bold text-sm mt-0.5 ${
                            rb.side === 'Balanced' ? 'text-emerald-300' : rb.pct >= 18 ? 'text-rose-300' : 'text-amber-300'
                          }`}
                        >
                          {rb.pct}%
                        </div>
                        <div className="text-[9px] text-slate-400">
                          {rb.side === 'Balanced' ? (isRu ? 'Идеально' : 'Optimal') : `${rb.side} limit`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Local AI LLM & Thermals */}
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-black/35 border border-white/[0.07] space-y-1">
                    <div className="text-[10px] font-mono uppercase text-cyan-400">
                      {isRu ? 'Локальный ИИ (LLM / Flux)' : 'Local AI (LLM / Flux)'}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Llama 8B Q4:</span>
                      <span className="font-mono font-bold text-white">{diagnostics.localAi.llama8bTokSec} tok/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Qwen 32B Q4:</span>
                      <span className="font-mono font-bold text-white">{diagnostics.localAi.qwen32bTokSec} tok/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Flux 1024px:</span>
                      <span className="font-mono font-bold text-emerald-300">{diagnostics.localAi.fluxImgSec}s / img</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-black/35 border border-white/[0.07] space-y-1">
                    <div className="text-[10px] font-mono uppercase text-amber-400 flex items-center gap-1">
                      <Thermometer className="w-3 h-3" />
                      {isRu ? 'Тепло, шум и пик ATX 3.1' : 'Thermals, Noise & Spikes'}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">CPU / GPU:</span>
                      <span className="font-mono font-bold text-white">{diagnostics.thermals.cpuTempC}°C / {diagnostics.thermals.gpuTempC}°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{isRu ? 'Шум:' : 'Noise:'}</span>
                      <span className="font-mono font-bold text-white">{diagnostics.thermals.noiseDba} dBA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">2× Spike:</span>
                      <span className={`font-mono font-bold ${diagnostics.thermals.atx31Safe ? 'text-emerald-300' : 'text-rose-400'}`}>
                        {diagnostics.thermals.transientPeakW}W
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 1-Click AI Smart Upgrade Recommendation */}
            {diagnostics.topUpgrade && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-mono uppercase text-emerald-300 font-bold">
                    {isRu ? 'ИИ-РЕКОМЕНДАЦИЯ АПГРЕЙДА (МАКС. ПРИРОСТ FPS / $)' : 'AI HIGHEST-ROI NEXT UPGRADE'}
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {diagnostics.topUpgrade.targetName}{' '}
                    <span className="text-emerald-300 font-mono">(+{diagnostics.topUpgrade.fpsGainPct}% FPS)</span>
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {isRu ? diagnostics.topUpgrade.reasonRu : diagnostics.topUpgrade.reasonEn}
                  </div>
                </div>
                <button
                  onClick={() => {
                    const up = diagnostics.topUpgrade!;
                    if (up.partKind === 'cpu') handleSelectCpu(up.targetId);
                    else handleSelectGpu(up.targetId);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-display font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  {isRu ? 'Применить' : 'Apply Upgrade'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Engineering Insights List */}
            <div className="grid sm:grid-cols-2 gap-2.5">
              {diagnostics.insights.map((ins, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border text-xs ${
                    ins.severity === 'critical'
                      ? 'bg-rose-500/10 border-rose-500/35 text-rose-200'
                      : ins.severity === 'warn'
                      ? 'bg-amber-500/10 border-amber-500/35 text-amber-200'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-300'
                  }`}
                >
                  <div className="font-semibold text-white">{isRu ? ins.titleRu : ins.titleEn}</div>
                  <div className="text-[11px] opacity-85 mt-0.5 leading-relaxed">
                    {isRu ? ins.bodyRu : ins.bodyEn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Live Summary */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="glass-panel-glow rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {t(lang, 'totalPrice')}
              </span>
              {analysis.compatibilityIssues.length === 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t(lang, 'compatibilityOk')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/40">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {analysis.compatibilityIssues.length}
                </span>
              )}
            </div>

            <div>
              <div className="font-mono font-extrabold text-3xl sm:text-4xl text-emerald-300">
                <AnimatedNumber
                  value={analysis.totalPriceUsd}
                  formatter={(v) => formatPrice(v, currency)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400 mt-1">
                <span>MSRP: {formatPrice(analysis.msrpTotalUsd, currency)}</span>
                {prefs.taxPct > 0 && <span>+{prefs.taxPct}% Tax ({formatPrice(analysis.taxAmountUsd, currency)})</span>}
                {prefs.ocPct !== 0 && <span className="text-orange-300">{prefs.ocPct > 0 ? `+${prefs.ocPct}% OC` : `${prefs.ocPct}% UV`}</span>}
              </div>
            </div>

            {analysis.compatibilityIssues.length > 0 && (
              <div className="space-y-1.5 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
                {analysis.compatibilityIssues.map((iss, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{isRu ? iss.ru : iss.en}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5 text-xs pt-2 border-t border-white/10">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">GPU: {gpu.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')}</span>
                <span className="font-mono text-white shrink-0">{formatPrice(analysis.partPrices.gpu, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">CPU: {cpu.name.replace('Intel ', '').replace('AMD ', '')}</span>
                <span className="font-mono text-white shrink-0">{formatPrice(analysis.partPrices.cpu, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">RAM ({ram.capacityGb}GB {ram.memoryType})</span>
                <span className="font-mono text-white shrink-0">{formatPrice(analysis.partPrices.ram, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">MB + PSU + Cooler + {ssdCount}×SSD + Case</span>
                <span className="font-mono text-white shrink-0">
                  {formatPrice(
                    analysis.partPrices.motherboard +
                      analysis.partPrices.psu +
                      analysis.partPrices.cooler +
                      analysis.partPrices.ssd +
                      analysis.partPrices.pcCase,
                    currency
                  )}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-emerald-400" />
                  {t(lang, 'bottleneckTitle')}
                </span>
                <span className="font-mono font-bold text-emerald-300">{analysis.balanceScore}/100</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  animate={{ width: `${analysis.balanceScore}%` }}
                  className="h-full rounded-full"
                  style={{
                    background:
                      analysis.balanceScore >= 80
                        ? 'linear-gradient(90deg, #22C55E, #00E5FF)'
                        : analysis.balanceScore >= 60
                        ? 'linear-gradient(90deg, #F59E0B, #FACC15)'
                        : 'linear-gradient(90deg, #EF4444, #F97316)',
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10">
                <div className="text-[10px] font-mono uppercase text-slate-400">{t(lang, 'powerTitle')}</div>
                <div className="font-mono font-bold text-lg text-amber-300 mt-0.5">
                  <AnimatedNumber value={analysis.estimatedWatts} formatter={(v) => `${Math.round(v)} W`} />
                </div>
                <div className="text-[10px] text-slate-400">Rec: {analysis.recommendedPsuW}W</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  {t(lang, 'yearlyElectricity')} ({prefs.dailyHours}h/d)
                </div>
                <div className="font-mono font-bold text-lg text-emerald-300 mt-0.5">
                  {formatPrice(analysis.yearlyElectricityUsd, currency)}
                </div>
                <div className="text-[10px] text-slate-400">G {analysis.powerGamerscore.toLocaleString()}</div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onJumpToFps}
                className="w-full py-3 px-4 rounded-full font-display font-bold text-sm text-black bg-emerald-400 hover:bg-emerald-300 transition shadow-[0_0_26px_-6px_rgba(34,197,94,0.65)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Gauge className="w-4 h-4" />
                {isRu ? 'Запустить FPS Арену' : 'Launch FPS Arena'}
              </motion.button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onSaveBuild}
                  className="py-2.5 px-3 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/15 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {saveFeedback ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Bookmark className="w-3.5 h-3.5 text-emerald-400" />}
                  {saveFeedback ? t(lang, 'saved') : t(lang, 'saveBuild')}
                </button>
                <button
                  onClick={onShareBuild}
                  className="py-2.5 px-3 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/15 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {shareFeedback ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-cyan-400" />}
                  {shareFeedback ? t(lang, 'copied') : t(lang, 'copyShareLink')}
                </button>
              </div>

              <button
                onClick={() => onJumpTo3d(`gpu-3d-${gpu.id}`)}
                className="w-full py-2.5 px-3 rounded-full bg-white/[0.06] hover:bg-white/12 text-xs font-semibold text-white border border-white/15 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 text-emerald-400" />
                {isRu ? 'Осмотреть сборку в 3D (Sketchfab)' : 'Inspect in 3D Sketchfab Showcase'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Component Creator Modal */}
      {customModal && (
        <div
          onClick={() => setCustomModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="glass-panel-glow w-full max-w-md rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-white">
                {customModal === 'gpu'
                  ? (isRu ? 'Добавить свою видеокарту' : 'Add Custom GPU')
                  : (isRu ? 'Добавить свой процессор' : 'Add Custom CPU')}
              </h3>
              <button onClick={() => setCustomModal(null)} className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">{isRu ? 'Название модели' : 'Model Name'}</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={customModal === 'gpu' ? 'e.g. RTX 5090 Ti Lab Prototype' : 'e.g. Ryzen 9 9990X3D Custom'}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Score (100–1200)</label>
                  <input
                    type="number"
                    value={customScore}
                    onChange={(e) => setCustomScore(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">TDP (Watts)</label>
                  <input
                    type="number"
                    value={customTdp}
                    onChange={(e) => setCustomTdp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">
                    {customModal === 'gpu' ? 'VRAM (GB)' : 'Cores'}
                  </label>
                  <input
                    type="number"
                    value={customVramOrCores}
                    onChange={(e) => setCustomVramOrCores(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono"
                  />
                </div>
              </div>
              {customModal === 'cpu' && (
                <div>
                  <label className="text-slate-400 block mb-1">Socket</label>
                  <select
                    value={customSocket}
                    onChange={(e) => setCustomSocket(e.target.value as SocketType)}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-white"
                  >
                    {(['AM5', 'AM4', 'LGA1851', 'LGA1700', 'LGA2011-3', 'LGA2011', 'LGA1200', 'FM2+', 'AM3'] as SocketType[]).map(
                      (s) => (
                        <option key={s} value={s}>{s}</option>
                      )
                    )}
                  </select>
                </div>
              )}
            </div>

            <button
              onClick={createCustomPart}
              className="w-full py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black font-display font-bold text-sm cursor-pointer"
            >
              {isRu ? 'Добавить и выбрать в сборку' : 'Create & Equip in Rig'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface PartSlotProps {
  icon: React.ReactNode;
  visualKind?: ComponentVisualKind;
  onInspect3d?: () => void;
  label: string;
  name: string;
  meta: string;
  priceUsd: number;
  currency: UserPreferences['currency'];
  lang: UserPreferences['lang'];
  partId: string;
  editingPriceId: string | null;
  priceDraft: string;
  setPriceDraft: (v: string) => void;
  onStartPriceEdit: (id: string, cur: number) => void;
  onSavePriceEdit: (id: string) => void;
  isEditing: boolean;
  onToggleEdit: () => void;
  onOpenStore: () => void;
  extraControls?: React.ReactNode;
  children?: React.ReactNode;
}

const PartSlotCard: React.FC<PartSlotProps> = ({
  icon,
  onInspect3d,
  label,
  name,
  meta,
  priceUsd,
  currency,
  lang,
  partId,
  editingPriceId,
  priceDraft,
  setPriceDraft,
  onStartPriceEdit,
  onSavePriceEdit,
  isEditing,
  onToggleEdit,
  onOpenStore,
  extraControls,
  children,
}) => (
  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/[0.08] hover:border-white/25 transition flex flex-col justify-between">
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            {icon}
            {label}
          </span>
          {extraControls}
        </div>
        <div className="font-medium text-xs text-white leading-snug">{name}</div>
        <div className="text-[10px] text-slate-400 mt-1">{meta}</div>
      </div>
    </div>

    {isEditing && children}

    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/10">
      {editingPriceId === partId ? (
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={priceDraft}
            onChange={(e) => setPriceDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSavePriceEdit(partId)}
            className="w-20 px-1.5 py-0.5 rounded bg-black border border-emerald-400 text-xs font-mono text-white"
            autoFocus
          />
          <button
            onClick={() => onSavePriceEdit(partId)}
            className="p-1 rounded bg-emerald-400 text-black cursor-pointer"
          >
            <Check className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-bold text-xs text-emerald-300">
            {formatPrice(priceUsd, currency)}
          </span>
          <button
            title="Edit custom price ($)"
            onClick={() => onStartPriceEdit(partId, priceUsd)}
            className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        {onInspect3d && (
          <button
            onClick={onInspect3d}
            title={lang === 'ru' ? 'Смотреть 3D модель' : 'Inspect 3D Model'}
            className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold bg-white/[0.07] hover:bg-white/15 text-white border border-white/15 transition cursor-pointer"
          >
            3D
          </button>
        )}
        <button
          onClick={onToggleEdit}
          className="px-3 py-1 rounded-full text-[10px] font-medium bg-white/[0.07] hover:bg-white/15 text-white transition cursor-pointer"
        >
          {t(lang, 'overrideBtn')}
        </button>
        <button
          onClick={onOpenStore}
          className="px-3 py-1 rounded-full text-[10px] font-medium bg-white text-black hover:bg-slate-200 transition cursor-pointer flex items-center gap-1"
        >
          <ShoppingCart className="w-3 h-3" />
          {lang === 'ru' ? 'Цены' : 'Buy'}
        </button>
      </div>
    </div>
  </div>
);
