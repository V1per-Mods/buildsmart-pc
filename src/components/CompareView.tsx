import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Award,
  BarChart3,
  Cpu,
  Crown,
  Flame,
  Layers,
  Scale,
  TrendingUp,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CPUS } from '../data/cpus';
import { GPUS } from '../data/gpus';
import { CurrencyCode, Language } from '../types/hardware';
import { formatPrice } from '../data/currencies';
import { t } from '../data/i18n';

interface Props {
  currency: CurrencyCode;
  lang: Language;
  onSelectForBuild?: (kind: 'gpu' | 'cpu', id: string) => void;
}

export const CompareView: React.FC<Props> = ({ currency, lang, onSelectForBuild }) => {
  const [mode, setMode] = useState<'gpu' | 'cpu' | 'tier'>('gpu');
  const [gpuAId, setGpuAId] = useState('rx-9070-xt');
  const [gpuBId, setGpuBId] = useState('rtx-5070-ti');
  const [cpuAId, setCpuAId] = useState('r7-9800x3d');
  const [cpuBId, setCpuBId] = useState('ultra-9-285k');
  const [tierKind, setTierKind] = useState<'gpu' | 'cpu'>('gpu');
  const [tierSort, setTierSort] = useState<'perf' | 'value' | 'price'>('perf');

  const gpuA = GPUS.find((g) => g.id === gpuAId) || GPUS[0];
  const gpuB = GPUS.find((g) => g.id === gpuBId) || GPUS[1];
  const cpuA = CPUS.find((c) => c.id === cpuAId) || CPUS[0];
  const cpuB = CPUS.find((c) => c.id === cpuBId) || CPUS[1];

  const gpuRadar = useMemo(
    () => [
      { metric: 'Raster', A: gpuA.rasterScore / 10, B: gpuB.rasterScore / 10 },
      { metric: 'Ray Tracing', A: gpuA.rtScore / 10, B: gpuB.rtScore / 10 },
      { metric: 'VRAM', A: Math.min(100, (gpuA.vramGb / 32) * 100), B: Math.min(100, (gpuB.vramGb / 32) * 100) },
      { metric: 'AI TOPS', A: Math.min(100, (gpuA.aiTops / 3352) * 100), B: Math.min(100, (gpuB.aiTops / 3352) * 100) },
      { metric: 'Efficiency', A: Math.min(100, (gpuA.rasterScore / gpuA.tdpW) * 38), B: Math.min(100, (gpuB.rasterScore / gpuB.tdpW) * 38) },
      { metric: 'Value/$', A: Math.min(100, (gpuA.rasterScore / gpuA.priceUsd) * 65), B: Math.min(100, (gpuB.rasterScore / gpuB.priceUsd) * 65) },
    ],
    [gpuA, gpuB]
  );

  const cpuRadar = useMemo(
    () => [
      { metric: 'Gaming', A: cpuA.gamingScore / 10, B: cpuB.gamingScore / 10 },
      { metric: 'Multi-Core', A: cpuA.productivityScore / 10, B: cpuB.productivityScore / 10 },
      { metric: 'Single-Core', A: Math.min(100, (cpuA.cinebenchST / 145) * 100), B: Math.min(100, (cpuB.cinebenchST / 145) * 100) },
      { metric: 'L3 Cache', A: Math.min(100, (cpuA.l3CacheMb / 128) * 100), B: Math.min(100, (cpuB.l3CacheMb / 128) * 100) },
      { metric: 'Efficiency', A: Math.min(100, (cpuA.gamingScore / cpuA.tdpW) * 10), B: Math.min(100, (cpuB.gamingScore / cpuB.tdpW) * 10) },
      { metric: 'Value/$', A: Math.min(100, (cpuA.gamingScore / Math.max(25, cpuA.priceUsd)) * 18), B: Math.min(100, (cpuB.gamingScore / Math.max(25, cpuB.priceUsd)) * 18) },
    ],
    [cpuA, cpuB]
  );

  const gpuDiffPct = Math.round(((Math.max(gpuA.rasterScore, gpuB.rasterScore) / Math.max(1, Math.min(gpuA.rasterScore, gpuB.rasterScore))) - 1) * 100);
  const gpuWinner = gpuA.rasterScore >= gpuB.rasterScore ? gpuA : gpuB;
  const gpuValueWinner = gpuA.rasterScore / gpuA.priceUsd >= gpuB.rasterScore / gpuB.priceUsd ? gpuA : gpuB;

  const cpuScoreA = cpuA.gamingScore * 0.55 + cpuA.productivityScore * 0.45;
  const cpuScoreB = cpuB.gamingScore * 0.55 + cpuB.productivityScore * 0.45;
  const cpuDiffPct = Math.round(((Math.max(cpuScoreA, cpuScoreB) / Math.max(1, Math.min(cpuScoreA, cpuScoreB))) - 1) * 100);
  const cpuWinner = cpuScoreA >= cpuScoreB ? cpuA : cpuB;
  const cpuValueWinner = cpuScoreA / cpuA.priceUsd >= cpuScoreB / cpuB.priceUsd ? cpuA : cpuB;

  const sortedTierGpus = useMemo(() => {
    const arr = [...GPUS];
    if (tierSort === 'perf') return arr.sort((a, b) => b.rasterScore - a.rasterScore);
    if (tierSort === 'value') return arr.sort((a, b) => b.rasterScore / b.priceUsd - a.rasterScore / a.priceUsd);
    return arr.sort((a, b) => a.priceUsd - b.priceUsd);
  }, [tierSort]);

  const sortedTierCpus = useMemo(() => {
    const arr = [...CPUS];
    if (tierSort === 'perf') return arr.sort((a, b) => b.gamingScore - a.gamingScore);
    if (tierSort === 'value') return arr.sort((a, b) => b.gamingScore / b.priceUsd - a.gamingScore / a.priceUsd);
    return arr.sort((a, b) => a.priceUsd - b.priceUsd);
  }, [tierSort]);

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-violet-400 mb-1">
              <Scale className="w-4 h-4" />
              BENCHMARK ARENA • DEC 2026
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {t(lang, 'compareTitle')}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">{t(lang, 'compareDesc')}</p>
          </div>

          <div className="flex gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800 shrink-0">
            <button
              onClick={() => setMode('gpu')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'gpu' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {t(lang, 'compareGpus')}
            </button>
            <button
              onClick={() => setMode('cpu')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'cpu' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              {t(lang, 'compareCpus')}
            </button>
            <button
              onClick={() => setMode('tier')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'tier' ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              {t(lang, 'tierList')}
            </button>
          </div>
        </div>
      </motion.div>

      {/* ===================== GPU VS GPU ===================== */}
      {mode === 'gpu' && (
        <div className="space-y-6">
          {/* Quick Epic Matchups */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              {lang === 'ru' ? 'Популярные баттлы:' : 'Hot Matchups:'}
            </span>
            {[
              { label: 'RTX 5090 vs RTX 4090', a: 'rtx-5090', b: 'rtx-4090' },
              { label: 'RX 9070 XT vs RTX 5070 Ti', a: 'rx-9070-xt', b: 'rtx-5070-ti' },
              { label: 'RX 9060 XT vs RTX 5060 Ti', a: 'rx-9060-xt-16', b: 'rtx-5060-ti-16' },
              { label: 'RTX 5080 vs RX 7900 XTX', a: 'rtx-5080', b: 'rx-7900-xtx' },
              { label: 'GTX 1080 Ti vs RTX 4060', a: 'gtx-1080-ti', b: 'rtx-4060' },
              { label: 'RX 580 vs RTX 3060', a: 'rx-580-8', b: 'rtx-3060-12' },
            ].map((m) => (
              <button
                key={m.label}
                onClick={() => { setGpuAId(m.a); setGpuBId(m.b); }}
                className="px-2.5 py-1 rounded-full text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-cyan-400/40 transition cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Minimalist Selectors (No Card Photos) */}
          <div className="grid md:grid-cols-11 gap-4 items-center">
            <div className="md:col-span-5 console-surface rounded-3xl p-4 border-l-2 border-l-white flex items-center gap-3.5">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono text-white/60 mb-1.5">GPU #1 • {gpuA.edition || gpuA.brand}</div>
                <select
                  value={gpuAId}
                  onChange={(e) => setGpuAId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-medium text-white"
                >
                  {GPUS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({formatPrice(g.priceUsd, currency)})
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between mt-2.5 text-xs text-slate-400">
                  <span>{gpuA.vramGb}GB {gpuA.vramType} • {gpuA.tdpW}W</span>
                  <span className="font-mono font-semibold text-white">{formatPrice(gpuA.priceUsd, currency)}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                onClick={() => { setGpuAId(gpuBId); setGpuBId(gpuAId); }}
                className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/15 hover:border-white flex items-center justify-center text-white transition cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-5 console-surface rounded-3xl p-4 border-l-2 border-l-slate-400 flex items-center gap-3.5">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono text-white/60 mb-1.5">GPU #2 • {gpuB.edition || gpuB.brand}</div>
                <select
                  value={gpuBId}
                  onChange={(e) => setGpuBId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-medium text-white"
                >
                  {GPUS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({formatPrice(g.priceUsd, currency)})
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between mt-2.5 text-xs text-slate-400">
                  <span>{gpuB.vramGb}GB {gpuB.vramType} • {gpuB.tdpW}W</span>
                  <span className="font-mono font-semibold text-white">{formatPrice(gpuB.priceUsd, currency)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Verdict Strip */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="glass-panel-glow rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-amber-300 uppercase">{t(lang, 'winner')}</div>
                <div className="font-display font-bold text-base text-white">{gpuWinner.name}</div>
                <div className="text-xs text-slate-300">
                  {gpuDiffPct === 0
                    ? (lang === 'ru' ? 'Равная производительность!' : 'Tied performance!')
                    : `${t(lang, 'fasterBy')} +${gpuDiffPct}% (Raster)`}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4 flex items-center gap-4 border border-emerald-400/30">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-emerald-300 uppercase">{t(lang, 'valueWinner')}</div>
                <div className="font-display font-bold text-base text-white">{gpuValueWinner.name}</div>
                <div className="text-xs text-slate-300">
                  {lang === 'ru' ? 'Лучший балл производительности на каждый вложенный доллар' : 'Highest performance score per dollar spent'}
                </div>
              </div>
            </div>
          </div>

          {/* Radar + Benchmarks */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 glass-panel rounded-2xl p-5">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-300 mb-3">
                {lang === 'ru' ? 'Радар характеристик' : 'Capability Radar'}
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={gpuRadar}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="metric" stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B1120', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }}
                    />
                    <Radar name={gpuA.name} dataKey="A" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.28} />
                    <Radar name={gpuB.name} dataKey="B" stroke="#A855F7" fill="#A855F7" fillOpacity={0.25} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-300">
                {lang === 'ru' ? 'Синтетические бенчмарки' : 'Synthetic Benchmarks'}
              </h3>
              <CompareBar label="3DMark Time Spy Graphics" nameA={gpuA.name} valA={gpuA.timeSpy} nameB={gpuB.name} valB={gpuB.timeSpy} max={50000} />
              <CompareBar label="3DMark Steel Nomad (DX12 / Vulkan)" nameA={gpuA.name} valA={gpuA.steelNomad} nameB={gpuB.name} valB={gpuB.steelNomad} max={15000} />
              <CompareBar label="Blender 4.3 OpenData Render" nameA={gpuA.name} valA={gpuA.blenderScore} nameB={gpuB.name} valB={gpuB.blenderScore} max={16500} />
              <CompareBar label="AI Compute (FP4/INT8 TOPS)" nameA={gpuA.name} valA={gpuA.aiTops} nameB={gpuB.name} valB={gpuB.aiTops} max={3500} />
              <CompareBar label="Ray Tracing Index" nameA={gpuA.name} valA={gpuA.rtScore} nameB={gpuB.name} valB={gpuB.rtScore} max={1000} />
            </div>
          </div>
        </div>
      )}

      {/* ===================== CPU VS CPU ===================== */}
      {mode === 'cpu' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              {lang === 'ru' ? 'Популярные баттлы CPU:' : 'Hot CPU Matchups:'}
            </span>
            {[
              { label: 'Ryzen 9850X3D vs Core Ultra 9 285K', a: 'r7-9850x3d', b: 'ultra-9-285k' },
              { label: 'Ryzen 9850X3D vs Ryzen 9800X3D', a: 'r7-9850x3d', b: 'r7-9800x3d' },
              { label: 'Core Ultra 5 245K vs Ryzen 7600X', a: 'ultra-5-245k', b: 'r5-7600x' },
              { label: 'Xeon E5-2680 v4 vs Ryzen 5 5600', a: 'xeon-e5-2680v4', b: 'r5-5600' },
              { label: 'Athlon 3000G vs i3-12100F', a: 'athlon-3000g', b: 'i3-12100f' },
            ].map((m) => (
              <button
                key={m.label}
                onClick={() => { setCpuAId(m.a); setCpuBId(m.b); }}
                className="px-2.5 py-1 rounded-full text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-cyan-400/40 transition cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-11 gap-4 items-center">
            <div className="md:col-span-5 console-surface rounded-3xl p-4 border-l-2 border-l-white flex items-center gap-3.5">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono text-white/60 mb-1.5">CPU #1 • {cpuA.socket}</div>
                <select
                  value={cpuAId}
                  onChange={(e) => setCpuAId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-medium text-white"
                >
                  {CPUS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.socket} • {formatPrice(c.priceUsd, currency)})
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between mt-2.5 text-xs text-slate-400">
                  <span>{cpuA.cores}C/{cpuA.threads}T • {cpuA.boostGhz}GHz</span>
                  <span className="font-mono font-semibold text-white">{formatPrice(cpuA.priceUsd, currency)}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                onClick={() => { setCpuAId(cpuBId); setCpuBId(cpuAId); }}
                className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/15 hover:border-white flex items-center justify-center text-white transition cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-5 console-surface rounded-3xl p-4 border-l-2 border-l-slate-400 flex items-center gap-3.5">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono text-white/60 mb-1.5">CPU #2 • {cpuB.socket}</div>
                <select
                  value={cpuBId}
                  onChange={(e) => setCpuBId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-medium text-white"
                >
                  {CPUS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.socket} • {formatPrice(c.priceUsd, currency)})
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between mt-2.5 text-xs text-slate-400">
                  <span>{cpuB.cores}C/{cpuB.threads}T • {cpuB.boostGhz}GHz</span>
                  <span className="font-mono font-semibold text-white">{formatPrice(cpuB.priceUsd, currency)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="glass-panel-glow rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-amber-300 uppercase">{t(lang, 'winner')}</div>
                <div className="font-display font-bold text-base text-white">{cpuWinner.name}</div>
                <div className="text-xs text-slate-300">
                  {cpuDiffPct === 0
                    ? (lang === 'ru' ? 'Равный счёт!' : 'Tied overall!')
                    : `${t(lang, 'fasterBy')} +${cpuDiffPct}% (${lang === 'ru' ? 'общий индекс' : 'composite'})`}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4 flex items-center gap-4 border border-emerald-400/30">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-emerald-300 uppercase">{t(lang, 'valueWinner')}</div>
                <div className="font-display font-bold text-base text-white">{cpuValueWinner.name}</div>
                <div className="text-xs text-slate-300">
                  {lang === 'ru' ? 'Максимальная отдача за свою стоимость' : 'Highest bang-for-the-buck champion'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 glass-panel rounded-2xl p-5">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-300 mb-3">
                {lang === 'ru' ? 'Радар процессоров' : 'CPU Capability Radar'}
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={cpuRadar}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="metric" stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B1120', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }}
                    />
                    <Radar name={cpuA.name} dataKey="A" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.28} />
                    <Radar name={cpuB.name} dataKey="B" stroke="#A855F7" fill="#A855F7" fillOpacity={0.25} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-300">
                {lang === 'ru' ? 'Бенчмарки процессоров (Декабрь 2026)' : 'CPU Benchmarks (December 2026)'}
              </h3>
              <CompareBar label="Cinebench 2024 Single-Core" nameA={cpuA.name} valA={cpuA.cinebenchST} nameB={cpuB.name} valB={cpuB.cinebenchST} max={155} />
              <CompareBar label="Cinebench 2024 Multi-Core" nameA={cpuA.name} valA={cpuA.cinebenchMT} nameB={cpuB.name} valB={cpuB.cinebenchMT} max={5600} />
              <CompareBar label="Geekbench 6 Single-Core" nameA={cpuA.name} valA={cpuA.geekbenchST} nameB={cpuB.name} valB={cpuB.geekbenchST} max={3600} />
              <CompareBar label="Geekbench 6 Multi-Core" nameA={cpuA.name} valA={cpuA.geekbenchMT} nameB={cpuB.name} valB={cpuB.geekbenchMT} max={37000} />
              <CompareBar label="Gaming Index (1080p / X3D)" nameA={cpuA.name} valA={cpuA.gamingScore} nameB={cpuB.name} valB={cpuB.gamingScore} max={1000} />
            </div>
          </div>
        </div>
      )}

      {/* ===================== GLOBAL TIER LIST ===================== */}
      {mode === 'tier' && (
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => setTierKind('gpu')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  tierKind === 'gpu' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                {lang === 'ru' ? `Рейтинг GPU (${GPUS.length})` : `GPU Leaderboard (${GPUS.length})`}
              </button>
              <button
                onClick={() => setTierKind('cpu')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  tierKind === 'cpu' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                {lang === 'ru' ? `Рейтинг CPU (${CPUS.length})` : `CPU Leaderboard (${CPUS.length})`}
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              {(['perf', 'value', 'price'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setTierSort(s)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${
                    tierSort === s ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {s === 'perf' ? (lang === 'ru' ? 'По мощности' : 'Power') : s === 'value' ? (lang === 'ru' ? 'Цена/Качество' : 'Best Value') : (lang === 'ru' ? 'Сначала дешевле' : 'Cheapest')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {tierKind === 'gpu'
              ? sortedTierGpus.map((g, idx) => (
                  <div
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/65 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center gap-3 min-w-[220px] flex-1">
                      <span className="w-7 text-center font-mono text-xs font-medium text-slate-400">#{idx + 1}</span>
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: g.brand === 'NVIDIA' ? '#10B981' : g.brand === 'AMD' ? '#F43F5E' : '#38BDF8' }}
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">{g.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {g.vramGb}GB {g.vramType} • {g.architecture} • {g.tdpW}W
                        </div>
                      </div>
                    </div>
                    <div className="w-40 hidden sm:block">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span>Score</span>
                        <span className="text-cyan-300">{g.rasterScore}/1000</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(g.rasterScore / 1000) * 100}%`,
                            backgroundColor: g.brand === 'NVIDIA' ? '#76B900' : '#ED1C24',
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-emerald-300 w-24 text-right">
                        {formatPrice(g.priceUsd, currency)}
                      </span>
                      {onSelectForBuild && (
                        <button
                          onClick={() => onSelectForBuild('gpu', g.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30 cursor-pointer"
                        >
                          {lang === 'ru' ? 'В сборку' : 'Use'}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              : sortedTierCpus.map((c, idx) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/65 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center gap-3 min-w-[220px] flex-1">
                      <span className="w-7 text-center font-mono text-xs font-medium text-slate-400">#{idx + 1}</span>
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: c.brand === 'Intel' ? '#38BDF8' : '#F43F5E' }}
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">{c.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {c.socket} • {c.cores}C/{c.threads}T • {c.boostGhz}GHz • L3 {c.l3CacheMb}MB
                        </div>
                      </div>
                    </div>
                    <div className="w-40 hidden sm:block">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span>Gaming</span>
                        <span className="text-cyan-300">{c.gamingScore}/1000</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(c.gamingScore / 1000) * 100}%`,
                            backgroundColor: c.brand === 'Intel' ? '#0071C5' : '#ED1C24',
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-emerald-300 w-24 text-right">
                        {formatPrice(c.priceUsd, currency)}
                      </span>
                      {onSelectForBuild && (
                        <button
                          onClick={() => onSelectForBuild('cpu', c.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30 cursor-pointer"
                        >
                          {lang === 'ru' ? 'В сборку' : 'Use'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CompareBar: React.FC<{
  label: string;
  nameA: string;
  valA: number;
  nameB: string;
  valB: number;
  max: number;
}> = ({ label, nameA, valA, nameB, valB, max }) => {
  const pctA = Math.min(100, (valA / max) * 100);
  const pctB = Math.min(100, (valB / max) * 100);
  return (
    <div className="space-y-1.5">
      <div className="text-xs font-semibold text-slate-300">{label}</div>
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-[11px]">
          <span className="w-36 truncate text-cyan-300">{nameA.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')}</span>
          <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pctA}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
            />
          </div>
          <span className="font-mono font-bold text-white w-16 text-right">{valA.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="w-36 truncate text-violet-300">{nameB.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', '')}</span>
          <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pctB}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400"
            />
          </div>
          <span className="font-mono font-bold text-white w-16 text-right">{valB.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
