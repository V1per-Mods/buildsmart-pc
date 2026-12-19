import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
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
  Search,
  Share2,
  ShoppingCart,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { BUILD_PRESETS, CASES, COOLERS, MOTHERBOARDS, PSUS, RAM_KITS, SSDS } from '../data/parts';
import { CurrencyCode, Language, PcBuild } from '../types/hardware';
import { formatPrice } from '../data/currencies';
import { analyzeBuild, autoMatchBuild } from '../utils/autoMatch';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';

interface Props {
  build: PcBuild;
  setBuild: (b: PcBuild) => void;
  currency: CurrencyCode;
  lang: Language;
  onOpenStore: (partName: string, priceUsd: number, isLegacy?: boolean) => void;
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
  currency,
  lang,
  onOpenStore,
  onSaveBuild,
  onShareBuild,
  onJumpToFps,
  onJumpTo3d,
  shareFeedback,
  saveFeedback,
}) => {
  const [gpuSearch, setGpuSearch] = useState('');
  const [gpuBrandFilter, setGpuBrandFilter] = useState<'ALL' | 'NVIDIA' | 'AMD'>('ALL');
  const [cpuSearch, setCpuSearch] = useState('');
  const [cpuBrandFilter, setCpuBrandFilter] = useState<'ALL' | 'Intel' | 'AMD' | 'BUDGET'>('ALL');
  const [autoMatchEnabled, setAutoMatchEnabled] = useState(true);
  const [editingSlot, setEditingSlot] = useState<string | null>(null);

  const analysis = useMemo(() => analyzeBuild(build), [build]);
  const { cpu, gpu, motherboard, ram, psu, cooler, ssd, pcCase } = analysis.parts;

  const filteredGpus = useMemo(() => {
    const q = gpuSearch.trim().toLowerCase();
    return GPUS.filter((g) => {
      if (gpuBrandFilter !== 'ALL' && g.brand !== gpuBrandFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.series.toLowerCase().includes(q) ||
        g.architecture.toLowerCase().includes(q)
      );
    });
  }, [gpuSearch, gpuBrandFilter]);

  const filteredCpus = useMemo(() => {
    const q = cpuSearch.trim().toLowerCase();
    return CPUS.filter((c) => {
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
  }, [cpuSearch, cpuBrandFilter]);

  const handleSelectCpu = (cpuId: string) => {
    if (autoMatchEnabled) {
      setBuild(autoMatchBuild(cpuId, build.gpuId, build.name));
    } else {
      setBuild({ ...build, cpuId });
    }
  };

  const handleSelectGpu = (gpuId: string) => {
    if (autoMatchEnabled) {
      setBuild(autoMatchBuild(build.cpuId, gpuId, build.name));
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
        lang === 'ru' ? preset.nameRu : preset.nameEn
      )
    );
  };

  const compatibleMobos = MOTHERBOARDS.filter((m) => m.socket === cpu.socket);
  const compatibleRams = RAM_KITS.filter((r) => r.memoryType === motherboard.memoryType);

  return (
    <div className="space-y-6">
      {/* Hero & Custom Build Name Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-2xl p-5 sm:p-6 relative overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {t(lang, 'heroBadge')}
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              {t(lang, 'heroTitle')}
            </h1>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              {t(lang, 'heroDesc')}
            </p>
          </div>

          {/* Custom Name Input & Auto-Match Toggle */}
          <div className="flex flex-col gap-2.5 lg:w-[360px] shrink-0">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {lang === 'ru' ? 'Название вашей сборки' : 'Your Custom Build Name'}
            </label>
            <input
              type="text"
              value={build.name}
              onChange={(e) => setBuild({ ...build, name: e.target.value })}
              placeholder={t(lang, 'buildNamePlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder-slate-500 transition"
            />
            <button
              onClick={() => setAutoMatchEnabled((v) => !v)}
              className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                autoMatchEnabled
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-slate-900/70 border-slate-700 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" />
                {t(lang, 'autoMatchBadge')}
              </span>
              <span className="font-mono font-bold">{autoMatchEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Presets Carousel */}
        <div className="relative mt-6">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            {t(lang, 'presetsTitle')}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
            {BUILD_PRESETS.map((preset) => {
              const pCpu = CPUS.find((c) => c.id === preset.cpuId);
              const pGpu = GPUS.find((g) => g.id === preset.gpuId);
              const isSelected = build.cpuId === preset.cpuId && build.gpuId === preset.gpuId;
              const estPrice = analyzeBuild(autoMatchBuild(preset.cpuId, preset.gpuId)).totalPriceUsd;

              return (
                <motion.button
                  key={preset.id}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => applyPreset(preset.id)}
                  className={`snap-start shrink-0 w-60 text-left p-3.5 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-400/60 shadow-[0_0_24px_-8px_rgba(0,229,255,0.45)]'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${preset.accent}20`,
                        color: preset.accent,
                        border: `1px solid ${preset.accent}50`,
                      }}
                    >
                      {lang === 'ru' ? preset.tagRu : preset.tagEn}
                    </span>
                    <span className="font-mono text-xs font-bold text-white">
                      {formatPrice(estPrice, currency)}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm text-white truncate">
                    {lang === 'ru' ? preset.nameRu : preset.nameEn}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 truncate">
                    {pCpu?.name.replace('AMD ', '').replace('Intel ', '')} +{' '}
                    {pGpu?.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Main 12-Col Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: GPU + CPU Pickers + Auto-Matched Components */}
        <div className="lg:col-span-8 space-y-6">
          {/* GPU & CPU Dual Selector Grid */}
          <div className="grid md:grid-cols-2 gap-5">
            {/* GPU Picker */}
            <div className="glass-panel rounded-2xl p-4 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-sm text-white">{t(lang, 'gpuLabel')}</h2>
                    <div className="text-[11px] text-slate-400">
                      {GPUS.length} {lang === 'ru' ? 'моделей (RTX 50, RX 9000...)' : 'models (RTX 50, RX 9000...)'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenStore(gpu.name, gpu.priceUsd, gpu.tier === 'Legacy')}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-medium transition cursor-pointer flex items-center gap-1"
                >
                  <ShoppingCart className="w-3 h-3" />
                  {t(lang, 'openStores')}
                </button>
              </div>

              {/* Filter & Search */}
              <div className="flex gap-1.5 mb-2.5">
                {(['ALL', 'NVIDIA', 'AMD'] as const).map((b) => (
                  <button
                    key={b}
                    onClick={() => setGpuBrandFilter(b)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      gpuBrandFilter === b
                        ? b === 'NVIDIA'
                          ? 'bg-[#76B900]/25 text-[#9ee814] border border-[#76B900]/50'
                          : b === 'AMD'
                          ? 'bg-[#ED1C24]/25 text-red-300 border border-[#ED1C24]/50'
                          : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {b === 'ALL' ? t(lang, 'allBrands') : b}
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
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 focus:outline-none text-xs text-white placeholder-slate-500"
                />
              </div>

              {/* Scrollable GPU List */}
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                {filteredGpus.map((item) => {
                  const active = item.id === gpu.id;
                  const brandColor = item.brand === 'NVIDIA' ? '#76B900' : '#ED1C24';
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectGpu(item.id)}
                      className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-cyan-500/15 border-cyan-400/60'
                          : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: brandColor }}
                          />
                          <span className="font-semibold text-xs text-white truncate">{item.name}</span>
                        </div>
                        <span className="font-mono text-xs font-bold text-emerald-300 shrink-0">
                          {formatPrice(item.priceUsd, currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-400">
                        <span>
                          {item.vramGb}GB {item.vramType} • {item.tdpW}W • {item.series}
                        </span>
                        <span className="font-mono text-cyan-300">{item.rasterScore}/1000</span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-slate-800 mt-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(item.rasterScore / 1000) * 100}%`,
                            background: `linear-gradient(90deg, ${brandColor}, #00E5FF)`,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CPU Picker */}
            <div className="glass-panel rounded-2xl p-4 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-sm text-white">{t(lang, 'cpuLabel')}</h2>
                    <div className="text-[11px] text-slate-400">
                      {CPUS.length} {lang === 'ru' ? 'моделей (вкл. Xeon и Athlon)' : 'models (incl. Xeon & Athlon)'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenStore(cpu.name, cpu.priceUsd, cpu.tier === 'Ultra-Budget')}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-medium transition cursor-pointer flex items-center gap-1"
                >
                  <ShoppingCart className="w-3 h-3" />
                  {t(lang, 'openStores')}
                </button>
              </div>

              <div className="flex gap-1.5 mb-2.5">
                {(['ALL', 'AMD', 'Intel', 'BUDGET'] as const).map((b) => (
                  <button
                    key={b}
                    onClick={() => setCpuBrandFilter(b)}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                      cpuBrandFilter === b
                        ? b === 'Intel'
                          ? 'bg-[#0071C5]/30 text-sky-300 border border-sky-400/50'
                          : b === 'AMD'
                          ? 'bg-[#ED1C24]/25 text-red-300 border border-[#ED1C24]/50'
                          : b === 'BUDGET'
                          ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                          : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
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
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 focus:outline-none text-xs text-white placeholder-slate-500"
                />
              </div>

              <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                {filteredCpus.map((item) => {
                  const active = item.id === cpu.id;
                  const brandColor = item.brand === 'Intel' ? '#0071C5' : '#ED1C24';
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectCpu(item.id)}
                      className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-cyan-500/15 border-cyan-400/60'
                          : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: item.isBudgetLegend ? '#F59E0B' : brandColor }}
                          />
                          <span className="font-semibold text-xs text-white truncate">{item.name}</span>
                        </div>
                        <span className="font-mono text-xs font-bold text-emerald-300 shrink-0">
                          {formatPrice(item.priceUsd, currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-400">
                        <span>
                          {item.socket} • {item.cores}C/{item.threads}T • {item.boostGhz}GHz • {item.memoryType}
                        </span>
                        <span className="font-mono text-cyan-300">{item.gamingScore}/1000</span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-slate-800 mt-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(item.gamingScore / 1000) * 100}%`,
                            background: `linear-gradient(90deg, ${brandColor}, #00FFA3)`,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Auto-Matched Platform & Components Section */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  {lang === 'ru'
                    ? `Автоподбор платформы для сокета ${cpu.socket}`
                    : `Auto-Matched Platform for Socket ${cpu.socket}`}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {lang === 'ru'
                    ? 'Материнская плата, ОЗУ, БП, охлаждение, SSD и корпус автоматически подстроены под выбранные CPU и GPU.'
                    : 'Motherboard, RAM, PSU, cooler, SSD & case are automatically matched to your CPU & GPU.'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                {cpu.socket} • {motherboard.memoryType} • PCIe {motherboard.pcieGen}.0
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {/* Motherboard Card */}
              <PartSlotCard
                icon={<Layers className="w-4 h-4 text-cyan-400" />}
                label={t(lang, 'moboLabel')}
                name={motherboard.name}
                meta={`${motherboard.socket} • ${motherboard.chipset} • VRM ${motherboard.vrmPhases} • ${motherboard.m2Slots}× M.2`}
                price={formatPrice(motherboard.priceUsd, currency)}
                lang={lang}
                isEditing={editingSlot === 'mobo'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'mobo' ? null : 'mobo')}
                onOpenStore={() => onOpenStore(motherboard.name, motherboard.priceUsd, cpu.tier === 'Ultra-Budget')}
              >
                <select
                  value={build.motherboardId}
                  onChange={(e) => {
                    setBuild({ ...build, motherboardId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  {compatibleMobos.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({formatPrice(m.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              {/* RAM Card */}
              <PartSlotCard
                icon={<MemoryStick className="w-4 h-4 text-violet-400" />}
                label={t(lang, 'ramLabel')}
                name={ram.name}
                meta={`${ram.memoryType} • ${ram.capacityGb} GB • ${ram.speedMhz} MHz ${ram.latency}`}
                price={formatPrice(ram.priceUsd, currency)}
                lang={lang}
                isEditing={editingSlot === 'ram'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'ram' ? null : 'ram')}
                onOpenStore={() => onOpenStore(ram.name, ram.priceUsd, ram.memoryType === 'DDR4-ECC')}
              >
                <select
                  value={build.ramId}
                  onChange={(e) => {
                    setBuild({ ...build, ramId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  {compatibleRams.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({formatPrice(r.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              {/* PSU Card */}
              <PartSlotCard
                icon={<Zap className="w-4 h-4 text-amber-400" />}
                label={t(lang, 'psuLabel')}
                name={psu.name}
                meta={`${psu.wattage}W • ${psu.efficiency} • ${psu.atx31 ? 'ATX 3.1 / 12V-2x6' : 'Standard ATX'}`}
                price={formatPrice(psu.priceUsd, currency)}
                lang={lang}
                isEditing={editingSlot === 'psu'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'psu' ? null : 'psu')}
                onOpenStore={() => onOpenStore(psu.name, psu.priceUsd)}
              >
                <select
                  value={build.psuId}
                  onChange={(e) => {
                    setBuild({ ...build, psuId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  {PSUS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatPrice(p.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              {/* Cooler Card */}
              <PartSlotCard
                icon={<Fan className="w-4 h-4 text-sky-400" />}
                label={t(lang, 'coolerLabel')}
                name={cooler.name}
                meta={`${cooler.type} • Max TDP ${cooler.maxTdpW}W`}
                price={formatPrice(cooler.priceUsd, currency)}
                lang={lang}
                isEditing={editingSlot === 'cooler'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'cooler' ? null : 'cooler')}
                onOpenStore={() => onOpenStore(cooler.name, cooler.priceUsd)}
              >
                <select
                  value={build.coolerId}
                  onChange={(e) => {
                    setBuild({ ...build, coolerId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  {COOLERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatPrice(c.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              {/* SSD Card */}
              <PartSlotCard
                icon={<HardDrive className="w-4 h-4 text-emerald-400" />}
                label={t(lang, 'ssdLabel')}
                name={ssd.name}
                meta={`${ssd.interfaceType} • ${ssd.readMBs} MB/s`}
                price={formatPrice(ssd.priceUsd, currency)}
                lang={lang}
                isEditing={editingSlot === 'ssd'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'ssd' ? null : 'ssd')}
                onOpenStore={() => onOpenStore(ssd.name, ssd.priceUsd)}
              >
                <select
                  value={build.ssdId}
                  onChange={(e) => {
                    setBuild({ ...build, ssdId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  {SSDS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({formatPrice(s.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>

              {/* Case Card */}
              <PartSlotCard
                icon={<Box className="w-4 h-4 text-pink-400" />}
                label={t(lang, 'caseLabel')}
                name={pcCase.name}
                meta={`${pcCase.formFactor} • ${pcCase.airflow}`}
                price={formatPrice(pcCase.priceUsd, currency)}
                lang={lang}
                isEditing={editingSlot === 'case'}
                onToggleEdit={() => setEditingSlot(editingSlot === 'case' ? null : 'case')}
                onOpenStore={() => onOpenStore(pcCase.name, pcCase.priceUsd)}
              >
                <select
                  value={build.caseId}
                  onChange={(e) => {
                    setBuild({ ...build, caseId: e.target.value });
                    setEditingSlot(null);
                  }}
                  className="w-full mt-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  {CASES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatPrice(c.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </PartSlotCard>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Sticky Live Build Summary & Telemetry */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="glass-panel-glow rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {t(lang, 'totalPrice')}
              </span>
              {analysis.compatibilityIssues.length === 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t(lang, 'compatibilityOk')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/35">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {analysis.compatibilityIssues.length} {lang === 'ru' ? 'предупр.' : 'warning'}
                </span>
              )}
            </div>

            <div className="font-mono font-bold text-3xl sm:text-4xl bg-gradient-to-r from-white via-cyan-200 to-emerald-300 bg-clip-text text-transparent">
              <AnimatedNumber
                value={analysis.totalPriceUsd}
                formatter={(v) => formatPrice(v, currency)}
              />
            </div>

            {analysis.compatibilityIssues.length > 0 && (
              <div className="space-y-1.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                {analysis.compatibilityIssues.map((iss, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{lang === 'ru' ? iss.ru : iss.en}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Breakdown */}
            <div className="space-y-2 text-xs pt-2 border-t border-slate-800/80">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">GPU: {gpu.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')}</span>
                <span className="font-mono text-white shrink-0">{formatPrice(gpu.priceUsd, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">CPU: {cpu.name.replace('Intel ', '').replace('AMD ', '')}</span>
                <span className="font-mono text-white shrink-0">{formatPrice(cpu.priceUsd, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">MB: {motherboard.chipset} ({motherboard.socket})</span>
                <span className="font-mono text-white shrink-0">{formatPrice(motherboard.priceUsd, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400 truncate">
                  {lang === 'ru' ? 'ОЗУ + БП + Кулер + SSD + Корпус' : 'RAM + PSU + Cooler + SSD + Case'}
                </span>
                <span className="font-mono text-white shrink-0">
                  {formatPrice(ram.priceUsd + psu.priceUsd + cooler.priceUsd + ssd.priceUsd + pcCase.priceUsd, currency)}
                </span>
              </div>
            </div>

            {/* Balance & Bottleneck Meter */}
            <div className="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-cyan-400" />
                  {t(lang, 'bottleneckTitle')}
                </span>
                <span className="font-mono font-bold text-cyan-300">{analysis.balanceScore}/100</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${analysis.balanceScore}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="h-full rounded-full"
                  style={{
                    background:
                      analysis.balanceScore >= 80
                        ? 'linear-gradient(90deg, #00E5FF, #00FFA3)'
                        : analysis.balanceScore >= 60
                        ? 'linear-gradient(90deg, #F59E0B, #FACC15)'
                        : 'linear-gradient(90deg, #EF4444, #F97316)',
                  }}
                />
              </div>
              <div className="text-[11px] text-slate-400">
                {analysis.bottleneckTarget === 'Balanced'
                  ? (lang === 'ru'
                      ? 'Отличный баланс процессора и видеокарты — узких мест нет!'
                      : 'Optimal CPU/GPU balance — no significant bottleneck!')
                  : analysis.bottleneckTarget === 'CPU'
                  ? (lang === 'ru'
                      ? `Упор в CPU ~${analysis.bottleneckPct}% (в 1080p видеокарта ждёт процессор)`
                      : `CPU Bottleneck ~${analysis.bottleneckPct}% (GPU waiting on CPU in 1080p)`)
                  : (lang === 'ru'
                      ? `Упор в GPU ~${analysis.bottleneckPct}% (процессор с запасом под апгрейд видеокарты)`
                      : `GPU Bottleneck ~${analysis.bottleneckPct}% (CPU has headroom for GPU upgrade)`)}
              </div>
            </div>

            {/* Power & Electricity */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">{t(lang, 'powerTitle')}</div>
                <div className="font-mono font-bold text-lg text-amber-300 mt-0.5">
                  <AnimatedNumber value={analysis.estimatedWatts} formatter={(v) => `${Math.round(v)} W`} />
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {t(lang, 'recommendedPsu')}: <b className="text-slate-200">{analysis.recommendedPsuW}W</b>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">{t(lang, 'yearlyElectricity')}</div>
                <div className="font-mono font-bold text-lg text-emerald-300 mt-0.5">
                  {formatPrice(analysis.yearlyElectricityUsd, currency)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'ru' ? `Запас БП: +${Math.max(0, analysis.psuHeadroomPct)}%` : `PSU Headroom: +${Math.max(0, analysis.psuHeadroomPct)}%`}
                </div>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="space-y-2 pt-1">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onJumpToFps}
                className="w-full py-3 px-4 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 via-emerald-300 to-cyan-300 hover:brightness-110 transition shadow-[0_0_24px_-6px_rgba(0,229,255,0.6)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Gauge className="w-4 h-4" />
                {lang === 'ru' ? 'Тестировать FPS этой сборки (CS2, Cyberpunk...)' : 'Test FPS of This Rig (CS2, Cyberpunk...)'}
              </motion.button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onSaveBuild}
                  className="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {saveFeedback ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Bookmark className="w-3.5 h-3.5 text-cyan-400" />}
                  {saveFeedback ? t(lang, 'saved') : t(lang, 'saveBuild')}
                </button>
                <button
                  onClick={onShareBuild}
                  className="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {shareFeedback ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-violet-400" />}
                  {shareFeedback ? t(lang, 'copied') : t(lang, 'copyShareLink')}
                </button>
              </div>

              {(gpu.prototype3dId || cpu.prototype3dId) && (
                <button
                  onClick={() => onJumpTo3d(gpu.prototype3dId || cpu.prototype3dId)}
                  className="w-full py-2.5 px-3 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-xs font-semibold text-violet-200 border border-violet-400/35 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5" />
                  {lang === 'ru' ? 'Разобрать в 3D Лаборатории' : 'Inspect in 3D Hardware Lab'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PartSlotProps {
  icon: React.ReactNode;
  label: string;
  name: string;
  meta: string;
  price: string;
  lang: Language;
  isEditing: boolean;
  onToggleEdit: () => void;
  onOpenStore: () => void;
  children?: React.ReactNode;
}

const PartSlotCard: React.FC<PartSlotProps> = ({
  icon,
  label,
  name,
  meta,
  price,
  lang,
  isEditing,
  onToggleEdit,
  onOpenStore,
  children,
}) => (
  <div className="p-3.5 rounded-xl bg-slate-900/65 border border-slate-800/90 hover:border-slate-700 transition flex flex-col justify-between">
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          {icon}
          {label}
        </span>
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
          {t(lang, 'autoMatchedTag')}
        </span>
      </div>
      <div className="font-semibold text-xs text-white leading-snug">{name}</div>
      <div className="text-[10px] text-slate-400 mt-1">{meta}</div>
    </div>

    {isEditing && children}

    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/70">
      <span className="font-mono font-bold text-xs text-emerald-300">{price}</span>
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleEdit}
          className="px-2 py-1 rounded-md text-[10px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
        >
          {t(lang, 'overrideBtn')}
        </button>
        <button
          onClick={onOpenStore}
          className="px-2 py-1 rounded-md text-[10px] font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/25 transition cursor-pointer flex items-center gap-1"
        >
          <ShoppingCart className="w-3 h-3" />
          {lang === 'ru' ? 'Цены' : 'Prices'}
        </button>
      </div>
    </div>
  </div>
);
