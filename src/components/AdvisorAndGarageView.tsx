import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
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
import { PcBuild, PresetCategory, UserPreferences } from '../types/hardware';
import { BUILD_PRESETS } from '../data/parts';
import { formatPrice } from '../data/currencies';
import { AdvisorGoal, analyzeBuild, autoMatchBuild, recommendBuildByBudget } from '../utils/autoMatch';
import { AiChatReply, answerAiHardwareChat, computeSmartDiagnostics } from '../utils/aiEngine';
import { t } from '../data/i18n';

interface AdvisorProps {
  currentBuild: PcBuild;
  prefs: UserPreferences;
  onApplyBuild: (b: PcBuild) => void;
}

type ChatTurn =
  | { id: string; role: 'user'; text: string }
  | AiChatReply;

export const SmartAdvisorView: React.FC<AdvisorProps> = ({ currentBuild, prefs, onApplyBuild }) => {
  const { currency, lang } = prefs;
  const isRu = lang === 'ru';

  const [budgetUsd, setBudgetUsd] = useState(1800);
  const [goal, setGoal] = useState<AdvisorGoal>('gaming');
  const [presetCat, setPresetCat] = useState<'ALL' | PresetCategory>('ALL');

  // Interactive Multi-Turn AI Chat Architect
  const [aiPrompt, setAiPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      titleRu: 'BuildSmart AI готов к работе',
      titleEn: 'BuildSmart AI Ready',
      textRu:
        'Напишите любой бюджет ($400–$10 000 или в грн), игры, сравнение двух видеокарт/процессоров или попросите проверить вашу текущую сборку — я просчитаю точный результат в реальном времени.',
      textEn:
        'Ask for a PC at any budget ($400–$10,000), compare any two GPUs or CPUs, ask for FPS in any game, or audit your active build — calculated live across all 90+ GPUs and 80+ CPUs.',
    },
  ]);

  const sliderBuild = useMemo(
    () => recommendBuildByBudget(budgetUsd, goal, prefs),
    [budgetUsd, goal, prefs]
  );
  const sliderAnalysis = useMemo(() => analyzeBuild(sliderBuild, prefs), [sliderBuild, prefs]);
  const sliderDiag = useMemo(() => computeSmartDiagnostics(sliderAnalysis, prefs), [sliderAnalysis, prefs]);

  const filteredPresets = useMemo(
    () => (presetCat === 'ALL' ? BUILD_PRESETS : BUILD_PRESETS.filter((p) => p.category === presetCat)),
    [presetCat]
  );

  const quickBudgetsUsd = [500, 900, 1400, 2200, 3500, 6500];

  const samplePrompts = isRu
    ? [
        'Собери ПК за $1200 для 1440p',
        'ПК за 35000 грн для CS2 и Dota 2',
        'RTX 5070 Ti vs RX 9070 XT',
        'Сколько FPS в Tarkov и Cyberpunk?',
        'Проверь мою сборку и БП',
        'Станция за $3800 для локальных LLM',
      ]
    : [
        'Build a $1200 1440p gaming PC',
        'Best $600 budget PC for CS2',
        'RTX 5070 Ti vs RX 9070 XT',
        'How many FPS in Tarkov & Cyberpunk?',
        'Audit my current rig & PSU',
        '$3800 workstation for local LLM & Blender',
      ];

  const handleSendChat = (rawText = aiPrompt) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const userTurn: ChatTurn = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const reply = answerAiHardwareChat(trimmed, currentBuild, prefs);
    setChatHistory((prev) => [...prev, userTurn, reply]);
    setAiPrompt('');
  };

  return (
    <div className="space-y-8">
      {/* ==================== INTERACTIVE MULTI-TURN AI CHAT ARCHITECT ==================== */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="console-surface rounded-3xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400">
              <Bot className="w-3.5 h-3.5 text-white" />
              BUILDSMART AI ARCHITECT
            </div>
            <h1 className="font-display font-semibold text-2xl sm:text-3xl text-white mt-1 tracking-tight">
              {isRu ? 'Интерактивный ИИ-Архитектор' : 'Interactive AI Hardware Architect'}
            </h1>
          </div>
          {chatHistory.length > 1 && (
            <button
              onClick={() => setChatHistory((prev) => prev.slice(0, 1))}
              className="px-3.5 py-1.5 rounded-full text-xs text-slate-300 hover:text-white border border-white/12 hover:border-white/30 transition cursor-pointer"
            >
              {isRu ? 'Очистить чат' : 'Clear Chat'}
            </button>
          )}
        </div>

        {/* Live Multi-Turn Conversation Feed */}
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {chatHistory.map((turn) => {
            if (turn.role === 'user') {
              return (
                <div key={turn.id} className="flex justify-end">
                  <div className="max-w-xl px-4 py-2.5 rounded-2xl bg-white text-black text-xs sm:text-sm font-medium">
                    {turn.text}
                  </div>
                </div>
              );
            }

            return (
              <motion.div
                key={turn.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                    {isRu ? turn.titleRu : turn.titleEn}
                  </div>
                  {turn.suggestedBuild && (
                    <button
                      onClick={() => onApplyBuild(turn.suggestedBuild!)}
                      className="px-4 py-1.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      {t(lang, 'applyBuild')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {isRu ? turn.textRu : turn.textEn}
                </p>

                {turn.metrics && turn.metrics.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
                    {turn.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="p-2.5 rounded-xl bg-black/35 border border-white/[0.07]"
                      >
                        <div className="text-[10px] font-mono uppercase text-slate-400 truncate">
                          {m.label}
                        </div>
                        <div className="text-xs font-semibold text-white mt-0.5 truncate">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Prompt Input */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
            placeholder={
              isRu
                ? 'Спросите ИИ: «Собери ПК за $1400», «5070 Ti vs 9070 XT», «Сколько FPS в Tarkov?»...'
                : 'Ask AI: "Build a $1400 PC", "5070 Ti vs 9070 XT", "FPS in Tarkov?", "Audit my PSU"...'
            }
            className="flex-1 px-4 py-3 rounded-full bg-black/45 border border-white/15 focus:border-white focus:outline-none text-sm text-white placeholder-slate-500 transition"
          />
          <button
            onClick={() => handleSendChat()}
            className="px-6 py-3 rounded-full font-medium text-sm text-black bg-white hover:bg-slate-200 transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            {isRu ? 'Отправить' : 'Ask AI'}
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((p) => (
            <button
              key={p}
              onClick={() => handleSendChat(p)}
              className="text-xs px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.11] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>
      </motion.section>

      {/* ==================== BUDGET PARETO SLIDER OPTIMIZER ==================== */}
      <section className="console-surface rounded-3xl p-6 space-y-6">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {isRu ? 'Точный подбор по бюджету' : 'Precision Budget Optimizer'}
              </span>
              <span className="font-mono font-semibold text-2xl text-white">
                {formatPrice(budgetUsd, currency)}
              </span>
            </div>
            <input
              type="range"
              min={350}
              max={10000}
              step={50}
              value={budgetUsd}
              onChange={(e) => setBudgetUsd(Number(e.target.value))}
              className="w-full accent-white cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {quickBudgetsUsd.map((b) => (
                <button
                  key={b}
                  onClick={() => setBudgetUsd(b)}
                  className={`px-3 py-1 rounded-full text-xs font-mono border transition cursor-pointer ${
                    budgetUsd === b
                      ? 'bg-white text-black border-white font-semibold'
                      : 'bg-transparent border-white/12 text-slate-400 hover:text-white hover:border-white/30'
                  }`}
                >
                  {formatPrice(b, currency)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
              {isRu ? 'Профиль задач' : 'Target Workload'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'gaming', icon: Gamepad2, ru: 'AAA Игры 2K/4K', en: 'AAA Gaming 2K/4K' },
                  { id: 'esports', icon: Zap, ru: 'Киберспорт / X3D', en: 'Esports / X3D' },
                  { id: 'workstation', icon: Cpu, ru: 'Работа / 3D / ИИ', en: 'Workstation / AI' },
                  { id: 'budget-xeon', icon: Sparkles, ru: 'Бюджет Xeon / AM4', en: 'Budget Xeon / AM4' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = goal === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setGoal(item.id)}
                    className={`px-3.5 py-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                      active
                        ? 'bg-white text-black border-white font-semibold'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-xs">{isRu ? item.ru : item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Result Box */}
        <div className="pt-5 border-t border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <Wand2 className="w-3.5 h-3.5 text-white" />
                {isRu ? 'РАССЧИТАННАЯ КОНФИГУРАЦИЯ' : 'OPTIMIZED CONFIGURATION'}
                <span className="px-2 py-0.5 rounded-full border border-white/20 text-white">
                  Grade {sliderDiag.overallGrade}
                </span>
              </div>
              <h2 className="font-display font-semibold text-xl sm:text-2xl text-white mt-1">
                {sliderAnalysis.parts.cpu.name} + {sliderAnalysis.parts.gpu.name}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[10px] font-mono uppercase text-slate-400">{t(lang, 'totalPrice')}</div>
                <div className="font-mono font-semibold text-2xl text-white">
                  {formatPrice(sliderAnalysis.totalPriceUsd, currency)}
                </div>
              </div>
              <button
                onClick={() => onApplyBuild(sliderBuild)}
                className="px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm text-black bg-white hover:bg-slate-200 transition cursor-pointer"
              >
                {t(lang, 'applyBuild')}
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {[
              { k: 'GPU', v: sliderAnalysis.parts.gpu.name, p: sliderAnalysis.partPrices.gpu },
              { k: 'CPU', v: `${sliderAnalysis.parts.cpu.name} (${sliderAnalysis.parts.cpu.socket})`, p: sliderAnalysis.partPrices.cpu },
              { k: 'Motherboard', v: sliderAnalysis.parts.motherboard.name, p: sliderAnalysis.partPrices.motherboard },
              { k: 'RAM', v: sliderAnalysis.parts.ram.name, p: sliderAnalysis.partPrices.ram },
              { k: 'PSU', v: sliderAnalysis.parts.psu.name, p: sliderAnalysis.partPrices.psu },
              { k: 'Cooler', v: sliderAnalysis.parts.cooler.name, p: sliderAnalysis.partPrices.cooler },
              { k: 'SSD', v: sliderAnalysis.parts.ssd.name, p: sliderAnalysis.partPrices.ssd },
              { k: 'Case', v: sliderAnalysis.parts.pcCase.name, p: sliderAnalysis.partPrices.pcCase },
            ].map((part) => (
              <div key={part.k} className="p-3 rounded-2xl bg-black/35 border border-white/[0.07]">
                <div className="text-[10px] font-mono text-slate-400 uppercase">{part.k}</div>
                <div className="font-medium text-white mt-1 line-clamp-2">{part.v}</div>
                <div className="font-mono text-slate-300 mt-1.5">{formatPrice(part.p, currency)}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-white">
              <CheckCircle2 className="w-3.5 h-3.5" />
              1440p Avg: {sliderDiag.avgGaming1440Fps} FPS
            </span>
            <span>Balance: {sliderAnalysis.balanceScore}/100</span>
            <span>Peak: {sliderAnalysis.estimatedWatts}W ({sliderDiag.thermals.noiseDba} dBA)</span>
            <span>Llama 8B: {sliderDiag.localAi.llama8bTokSec} tok/s</span>
          </div>
        </div>
      </section>

      {/* ==================== EXPANDED 18-CONFIGURATION GALLERY ==================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400">
              {isRu ? `КАТАЛОГ КОНФИГУРАЦИЙ (${BUILD_PRESETS.length})` : `CURATED CONFIGURATIONS (${BUILD_PRESETS.length})`}
            </div>
            <h2 className="font-display font-semibold text-xl text-white mt-0.5">
              {isRu ? 'Готовые сборки под любые задачи' : 'Ready-to-Launch System Presets'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'Budget', 'Mid-Range', 'High-End', 'Workstation', 'Classic'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setPresetCat(cat)}
                className={`px-3 py-1.5 rounded-full text-xs transition cursor-pointer border ${
                  presetCat === cat
                    ? 'bg-white text-black border-white font-semibold'
                    : 'bg-transparent text-slate-400 border-white/12 hover:text-white hover:border-white/30'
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
                onClick={() => onApplyBuild(matched)}
                className="console-tile rounded-2xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {preset.category} • {isRu ? preset.tagRu : preset.tagEn}
                    </span>
                    <span className="font-mono text-sm font-semibold text-white">
                      {formatPrice(est.totalPriceUsd, currency)}
                    </span>
                  </div>
                  <div className="font-display font-semibold text-sm text-white">
                    {isRu ? preset.nameRu : preset.nameEn}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {isRu ? preset.descriptionRu : preset.descriptionEn}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2.5 border-t border-white/[0.07]">
                  <span>{est.estimatedWatts}W • {est.parts.cpu.socket}</span>
                  <span className="text-white inline-flex items-center gap-1">
                    {isRu ? 'Открыть' : 'Load'} <ArrowRight className="w-3 h-3" />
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
      <div className="console-surface rounded-3xl p-6">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400 mb-1">
          <Bookmark className="w-3.5 h-3.5 text-white" />
          LIBRARY
        </div>
        <h1 className="font-display font-semibold text-2xl sm:text-3xl text-white">
          {t(lang, 'garageTitle')}
        </h1>
      </div>

      {savedBuilds.length === 0 ? (
        <div className="console-surface rounded-3xl p-12 text-center text-slate-400 text-sm">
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
                className="console-tile rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display font-semibold text-lg text-white">{b.name}</h3>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {a.parts.cpu.name} + {a.parts.gpu.name}
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-lg text-white shrink-0">
                      {formatPrice(a.totalPriceUsd, currency)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-300">
                    <div className="p-2.5 rounded-xl bg-black/35 border border-white/[0.06] truncate">
                      MB: {a.parts.motherboard.name}
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/35 border border-white/[0.06] truncate">
                      RAM: {a.parts.ram.capacityGb}GB {a.parts.ram.memoryType}
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/35 border border-white/[0.06] truncate">
                      PSU: {a.parts.psu.wattage}W ({a.estimatedWatts}W)
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/35 border border-white/[0.06] truncate">
                      Balance: {a.balanceScore}/100
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onLoadBuild(b)}
                      className="px-4 py-1.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-semibold cursor-pointer transition"
                    >
                      {t(lang, 'loadBuild')}
                    </button>
                    <button
                      onClick={() => exportBuildTxt(b)}
                      className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/12 text-slate-200 text-xs flex items-center gap-1 cursor-pointer transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      .TXT
                    </button>
                  </div>
                  <button
                    onClick={() => onDeleteBuild(b.id)}
                    className="p-2 rounded-full text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition"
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
