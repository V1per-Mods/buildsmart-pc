import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Bot,
  CheckCircle2,
  Cpu,
  Download,
  Gamepad2,
  Send,
  Sparkles,
  Trash2,
  Wand2,
  Zap,
} from 'lucide-react';
import { PcBuild, UserPreferences } from '../types/hardware';
import { formatPrice } from '../data/currencies';
import { AdvisorGoal, analyzeBuild, recommendBuildByBudget } from '../utils/autoMatch';
import { AiArchitectResult, aiNaturalLanguageArchitect, computeSmartDiagnostics } from '../utils/aiEngine';
import { t } from '../data/i18n';

interface AdvisorProps {
  prefs: UserPreferences;
  onApplyBuild: (b: PcBuild) => void;
}

export const SmartAdvisorView: React.FC<AdvisorProps> = ({ prefs, onApplyBuild }) => {
  const { currency, lang } = prefs;
  const isRu = lang === 'ru';
  const [budgetUsd, setBudgetUsd] = useState(2200);
  const [goal, setGoal] = useState<AdvisorGoal>('gaming');

  // Natural-language AI PC Architect state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResult, setAiResult] = useState<AiArchitectResult | null>(null);

  const recommended = useMemo(
    () => (aiResult ? aiResult.build : recommendBuildByBudget(budgetUsd, goal, prefs)),
    [aiResult, budgetUsd, goal, prefs]
  );
  const analysis = useMemo(() => analyzeBuild(recommended, prefs), [recommended, prefs]);
  const diagnostics = useMemo(() => computeSmartDiagnostics(analysis, prefs), [analysis, prefs]);

  const quickBudgetsUsd = [450, 950, 1600, 2400, 3800, 7500];

  const samplePrompts = isRu
    ? [
        'Собери мощный ПК за $1800 для 1440p в Tarkov и Cyberpunk на NVIDIA FE',
        'Рабочая станция за $3600 для локальных LLM (Qwen 32B) и Blender',
        'Максимально выгодный бюджетный ПК за $550 для CS2 и Dota 2',
        'Топ 4K сборка за $4800 без компромиссов',
      ]
    : [
        'Build a 1440p rig for $1800 for Tarkov & Cyberpunk on NVIDIA FE',
        'Local AI LLM (Qwen 32B) & Blender workstation for $3600',
        'Maximum value budget rig for $550 for CS2 & Dota 2',
        'No-compromise 4K flagship rig for $4800',
      ];

  const runAiArchitect = (text = aiPrompt) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setAiPrompt(trimmed);
    const res = aiNaturalLanguageArchitect(trimmed, prefs);
    setAiResult(res);
    setBudgetUsd(res.parsedBudgetUsd);
  };

  return (
    <div className="space-y-6">
      {/* AI Natural Language PC Architect */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-3xl p-6 space-y-5"
      >
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
            <Bot className="w-4 h-4" />
            BUILDSMART AI ARCHITECT • PARETO OPTIMIZER
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
            {isRu ? 'ИИ-Архитектор сборок ПК' : 'AI PC Architect & Smart Optimizer'}
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            {isRu
              ? 'Опишите своими словами бюджет, игры, разрешение или задачи (например: локальные нейросети LLM, монтаж, киберспорт) — ИИ просчитает сотни связок из 90+ видеокарт и 80+ процессоров.'
              : 'Describe your budget, games, resolution, or AI/creator workloads in plain language — our optimizer evaluates hundreds of CPU + GPU pairs across all 90+ GPUs and 80+ CPUs.'}
          </p>
        </div>

        {/* Prompt Bar */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Sparkles className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runAiArchitect()}
              placeholder={
                isRu
                  ? 'Например: «Тихий ПК за $2000 для 1440p Cyberpunk, Tarkov и монтажа»...'
                  : 'e.g. "Quiet $2000 PC for 1440p Cyberpunk, Tarkov & DaVinci Resolve"...'
              }
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/55 border border-white/12 focus:border-emerald-400 focus:outline-none text-sm text-white placeholder-slate-500"
            />
          </div>
          <button
            onClick={() => runAiArchitect()}
            className="px-5 py-3 rounded-2xl font-display font-bold text-sm text-black bg-emerald-400 hover:bg-emerald-300 transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            {isRu ? 'Подобрать ИИ' : 'Generate Rig'}
          </button>
        </div>

        {/* Clickable Example Prompts */}
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((p) => (
            <button
              key={p}
              onClick={() => runAiArchitect(p)}
              className="text-[11px] px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Classic Slider & Workload Controls */}
        <div className="grid lg:grid-cols-2 gap-6 pt-5 border-t border-white/10">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-400">
                {isRu ? 'Или задайте бюджет ползунком' : 'Or Set Target Budget'}
              </span>
              <span className="font-mono font-bold text-2xl text-emerald-300">
                {formatPrice(budgetUsd, currency)}
              </span>
            </div>
            <input
              type="range"
              min={350}
              max={10000}
              step={50}
              value={budgetUsd}
              onChange={(e) => {
                setAiResult(null);
                setBudgetUsd(Number(e.target.value));
              }}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {quickBudgetsUsd.map((b) => (
                <button
                  key={b}
                  onClick={() => {
                    setAiResult(null);
                    setBudgetUsd(b);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition cursor-pointer ${
                    budgetUsd === b && !aiResult
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-black/40 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {formatPrice(b, currency)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-mono uppercase text-slate-400 block">
              {isRu ? 'Целевой профиль нагрузки' : 'Workload Optimization Profile'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'gaming', icon: Gamepad2, ru: 'ААА-игры 2K/4K', en: 'AAA Gaming 2K/4K' },
                  { id: 'esports', icon: Zap, ru: 'Киберспорт / X3D', en: 'Esports / X3D' },
                  { id: 'workstation', icon: Cpu, ru: 'Монтаж / 3D / ИИ', en: 'Workstation / AI' },
                  { id: 'budget-xeon', icon: Sparkles, ru: 'Бюджет Xeon / AM4', en: 'Budget Xeon / AM4' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setAiResult(null);
                      setGoal(item.id);
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                      goal === item.id && !aiResult
                        ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200'
                        : 'bg-black/35 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-semibold">{isRu ? item.ru : item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Generated Result Card */}
      <motion.div
        key={`${recommended.cpuId}-${recommended.gpuId}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-3xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400">
              <Wand2 className="w-4 h-4" />
              {aiResult
                ? (isRu ? aiResult.detectedIntentRu : aiResult.detectedIntentEn)
                : (isRu ? 'ОПТИМАЛЬНАЯ КОНФИГУРАЦИЯ' : 'OPTIMAL CONFIGURATION')}
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-white font-bold">
                Grade {diagnostics.overallGrade}
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl text-white mt-1">
              {analysis.parts.cpu.name} + {analysis.parts.gpu.name}
            </h2>
            {aiResult && (
              <p className="text-xs text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                {isRu ? aiResult.reasoningRu : aiResult.reasoningEn}
              </p>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[11px] font-mono text-slate-400">{t(lang, 'totalPrice')}</div>
              <div className="font-mono font-bold text-2xl text-emerald-300">
                {formatPrice(analysis.totalPriceUsd, currency)}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onApplyBuild(recommended)}
              className="px-5 py-3 rounded-2xl font-display font-bold text-sm text-black bg-emerald-400 hover:bg-emerald-300 transition cursor-pointer"
            >
              {t(lang, 'applyBuild')}
            </motion.button>
          </div>
        </div>

        {/* Key Smart Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-black/40 border border-white/8">
            <div className="text-[10px] font-mono text-slate-400">1440p Avg FPS</div>
            <div className="font-mono font-bold text-lg text-emerald-300 mt-0.5">
              {diagnostics.avgGaming1440Fps} FPS
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-white/8">
            <div className="text-[10px] font-mono text-slate-400">Local AI (Llama 8B)</div>
            <div className="font-mono font-bold text-lg text-cyan-300 mt-0.5">
              {diagnostics.localAi.llama8bTokSec} tok/s
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-white/8">
            <div className="text-[10px] font-mono text-slate-400">Acoustics / Peak</div>
            <div className="font-mono font-bold text-lg text-white mt-0.5">
              {diagnostics.thermals.noiseDba} dBA • {analysis.estimatedWatts}W
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-white/8">
            <div className="text-[10px] font-mono text-slate-400">1440p Bottleneck</div>
            <div className="font-mono font-bold text-lg text-white mt-0.5">
              {diagnostics.resBottlenecks[1].pct}% ({diagnostics.resBottlenecks[1].side})
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { k: 'GPU', v: analysis.parts.gpu.name, p: analysis.partPrices.gpu },
            { k: 'CPU', v: `${analysis.parts.cpu.name} (${analysis.parts.cpu.socket})`, p: analysis.partPrices.cpu },
            { k: 'Motherboard', v: analysis.parts.motherboard.name, p: analysis.partPrices.motherboard },
            { k: 'RAM', v: analysis.parts.ram.name, p: analysis.partPrices.ram },
            { k: 'PSU', v: analysis.parts.psu.name, p: analysis.partPrices.psu },
            { k: 'Cooler', v: analysis.parts.cooler.name, p: analysis.partPrices.cooler },
            { k: 'SSD', v: analysis.parts.ssd.name, p: analysis.partPrices.ssd },
            { k: 'Case', v: analysis.parts.pcCase.name, p: analysis.partPrices.pcCase },
          ].map((part) => (
            <div key={part.k} className="p-3 rounded-2xl bg-black/35 border border-white/[0.08]">
              <div className="text-[10px] font-mono text-slate-400 uppercase">{part.k}</div>
              <div className="font-semibold text-white mt-1 line-clamp-2">{part.v}</div>
              <div className="font-mono text-emerald-300 mt-1.5">{formatPrice(part.p, currency)}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2 border-t border-white/10">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            {isRu ? `Баланс: ${analysis.balanceScore}/100` : `Balance: ${analysis.balanceScore}/100`}
          </span>
          <span>
            {isRu ? `ATX 3.1 пик: ${diagnostics.thermals.transientPeakW}W` : `ATX 3.1 Transient: ${diagnostics.thermals.transientPeakW}W`}
          </span>
          <span>
            {isRu ? diagnostics.localAi.vramTierLabelRu : diagnostics.localAi.vramTierLabelEn}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

interface GarageProps {
  savedBuilds: PcBuild[];
  prefs: UserPreferences;
  onLoadBuild: (b: PcBuild) => void;
  onDeleteBuild: (id: string) => void;
}

export const GarageView: React.FC<GarageProps> = ({
  savedBuilds,
  prefs,
  onLoadBuild,
  onDeleteBuild,
}) => {
  const { currency, lang } = prefs;

  const exportBuildTxt = (b: PcBuild) => {
    const a = analyzeBuild(b, prefs);
    const lines = [
      `BuildSmart PC Configuration — ${b.name}`,
      `Date: ${new Date().toLocaleDateString()}`,
      `==========================================`,
      `CPU: ${a.parts.cpu.name} (${formatPrice(a.partPrices.cpu, currency)})`,
      `GPU: ${a.parts.gpu.name} (${formatPrice(a.partPrices.gpu, currency)})`,
      `Motherboard: ${a.parts.motherboard.name} (${formatPrice(a.partPrices.motherboard, currency)})`,
      `RAM: ${a.parts.ram.name} (${formatPrice(a.partPrices.ram, currency)})`,
      `PSU: ${a.parts.psu.name} (${formatPrice(a.partPrices.psu, currency)})`,
      `Cooler: ${a.parts.cooler.name} (${formatPrice(a.partPrices.cooler, currency)})`,
      `SSD: ${a.parts.ssd.name} (${formatPrice(a.partPrices.ssd, currency)})`,
      `Case: ${a.parts.pcCase.name} (${formatPrice(a.partPrices.pcCase, currency)})`,
      `==========================================`,
      `TOTAL: ${formatPrice(a.totalPriceUsd, currency)} | Peak Power: ${a.estimatedWatts}W | Balance: ${a.balanceScore}/100`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${b.name.replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel-glow rounded-3xl p-6">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
          <Bookmark className="w-4 h-4" />
          PERSONAL GARAGE
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
          {t(lang, 'garageTitle')}
        </h1>
      </div>

      {savedBuilds.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-slate-400">
          {t(lang, 'garageEmpty')}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {savedBuilds.map((b) => {
            const a = analyzeBuild(b, prefs);
            return (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">{b.name}</h3>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {a.parts.cpu.name} + {a.parts.gpu.name}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-lg text-emerald-300 shrink-0">
                      {formatPrice(a.totalPriceUsd, currency)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-300">
                    <div className="p-2 rounded-xl bg-black/35 border border-white/8 truncate">
                      MB: {a.parts.motherboard.name}
                    </div>
                    <div className="p-2 rounded-xl bg-black/35 border border-white/8 truncate">
                      RAM: {a.parts.ram.capacityGb}GB {a.parts.ram.memoryType}
                    </div>
                    <div className="p-2 rounded-xl bg-black/35 border border-white/8 truncate">
                      PSU: {a.parts.psu.wattage}W ({a.estimatedWatts}W)
                    </div>
                    <div className="p-2 rounded-xl bg-black/35 border border-white/8 truncate">
                      Balance: {a.balanceScore}/100
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onLoadBuild(b)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-semibold cursor-pointer"
                    >
                      {t(lang, 'loadBuild')}
                    </button>
                    <button
                      onClick={() => exportBuildTxt(b)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/12 text-slate-200 text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      .TXT
                    </button>
                  </div>
                  <button
                    onClick={() => onDeleteBuild(b.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    title={t(lang, 'deleteBuild')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
