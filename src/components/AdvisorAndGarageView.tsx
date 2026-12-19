import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Bot,
  CheckCircle2,
  Cpu,
  Download,
  Gamepad2,
  Layers,
  Sparkles,
  Trash2,
  Wand2,
  Zap,
} from 'lucide-react';
import { CurrencyCode, Language, PcBuild, UserPreferences } from '../types/hardware';
import { CURRENCIES, formatPrice } from '../data/currencies';
import { AdvisorGoal, DEFAULT_PREFS, analyzeBuild, recommendBuildByBudget } from '../utils/autoMatch';
import { t } from '../data/i18n';

interface AdvisorProps {
  prefs: UserPreferences;
  onApplyBuild: (b: PcBuild) => void;
}

export const SmartAdvisorView: React.FC<AdvisorProps> = ({ prefs, onApplyBuild }) => {
  const { currency, lang } = prefs;
  const [budgetUsd, setBudgetUsd] = useState(2600);
  const [goal, setGoal] = useState<AdvisorGoal>('gaming');

  const recommended = useMemo(() => recommendBuildByBudget(budgetUsd, goal, prefs), [budgetUsd, goal, prefs]);
  const analysis = useMemo(() => analyzeBuild(recommended, prefs), [recommended, prefs]);

  const quickBudgetsUsd = [450, 950, 1800, 2800, 4500, 9500];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-2xl p-6"
      >
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
          <Bot className="w-4 h-4" />
          BUILDSMART AI ENGINE • DEC 2026
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
          {t(lang, 'advisorTitle')}
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">{t(lang, 'advisorDesc')}</p>

        <div className="grid lg:grid-cols-2 gap-6 mt-6 pt-5 border-t border-slate-800/80">
          {/* Budget Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-400">
                {lang === 'ru' ? 'Ваш целевой бюджет' : 'Target Budget'}
              </span>
              <span className="font-mono font-bold text-2xl text-emerald-300">
                {formatPrice(budgetUsd, currency)}
              </span>
            </div>
            <input
              type="range"
              min={300}
              max={11000}
              step={50}
              value={budgetUsd}
              onChange={(e) => setBudgetUsd(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {quickBudgetsUsd.map((b) => (
                <button
                  key={b}
                  onClick={() => setBudgetUsd(b)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition cursor-pointer ${
                    budgetUsd === b
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {formatPrice(b, currency)}
                </button>
              ))}
            </div>
          </div>

          {/* Goal selector */}
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase text-slate-400 block">
              {lang === 'ru' ? 'Главная задача ПК' : 'Primary Use Case'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'gaming', icon: Gamepad2, ru: 'ААА-игры 2K/4K', en: 'AAA Gaming 2K/4K' },
                  { id: 'esports', icon: Zap, ru: 'Киберспорт (CS2)', en: 'Esports (CS2)' },
                  { id: 'workstation', icon: Cpu, ru: 'Монтаж / 3D / AI', en: 'Workstation / AI' },
                  { id: 'budget-xeon', icon: Sparkles, ru: 'Бюджет Xeon / Athlon', en: 'Budget Xeon/Athlon' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setGoal(item.id)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                      goal === item.id
                        ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-semibold">{lang === 'ru' ? item.ru : item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recommended Result Card */}
      <motion.div
        key={`${budgetUsd}-${goal}`}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400">
              <Wand2 className="w-4 h-4" />
              {lang === 'ru' ? 'ОПТИМАЛЬНАЯ КОНФИГУРАЦИЯ НАЙДЕНА' : 'OPTIMAL CONFIGURATION GENERATED'}
            </div>
            <h2 className="font-display font-bold text-2xl text-white mt-1">
              {analysis.parts.cpu.name} + {analysis.parts.gpu.name}
            </h2>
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
              className="px-5 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 transition cursor-pointer"
            >
              {t(lang, 'applyBuild')}
            </motion.button>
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
            <div key={part.k} className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
              <div className="text-[10px] font-mono text-cyan-400 uppercase">{part.k}</div>
              <div className="font-semibold text-white mt-1 line-clamp-2">{part.v}</div>
              <div className="font-mono text-emerald-300 mt-1.5">{formatPrice(part.p, currency)}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2 border-t border-slate-800">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            {lang === 'ru' ? `Баланс системы: ${analysis.balanceScore}/100` : `System Balance: ${analysis.balanceScore}/100`}
          </span>
          <span>
            {lang === 'ru' ? `Пиковое потребление: ${analysis.estimatedWatts}W` : `Peak Power: ${analysis.estimatedWatts}W`}
          </span>
          <span>
            {lang === 'ru' ? `Курс: 1 USD = ${CURRENCIES[currency].rateFromUsd} ${CURRENCIES[currency].symbol}` : `Rate: 1 USD = ${CURRENCIES[currency].rateFromUsd} ${CURRENCIES[currency].symbol}`}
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
  const exportJson = (b: PcBuild) => {
    const analysis = analyzeBuild(b, prefs);
    const data = JSON.stringify({ build: b, summary: { totalUsd: analysis.totalPriceUsd, watts: analysis.estimatedWatts } }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b.name.replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_')}.buildsmart.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel-glow rounded-2xl p-6">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
          <Bookmark className="w-4 h-4" />
          PERSONAL GARAGE
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
          {t(lang, 'garageTitle')} ({savedBuilds.length})
        </h1>
      </div>

      {savedBuilds.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-slate-400">
          <Bookmark className="w-10 h-10 mx-auto mb-3 text-slate-600" />
          <p className="text-sm max-w-md mx-auto">{t(lang, 'garageEmpty')}</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedBuilds.map((b) => {
            const a = analyzeBuild(b, prefs);
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-white">{b.name}</h3>
                    <span className="font-mono font-bold text-base text-emerald-300 shrink-0">
                      {formatPrice(a.totalPriceUsd, currency)}
                    </span>
                  </div>
                  <div className="space-y-1.5 mt-3 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{a.parts.gpu.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="truncate">{a.parts.cpu.name} ({a.parts.cpu.socket})</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {a.parts.motherboard.chipset} • {a.parts.ram.capacityGb}GB {a.parts.ram.memoryType} • {a.parts.psu.wattage}W
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => onLoadBuild(b)}
                    className="flex-1 py-2 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-xs font-semibold border border-cyan-400/35 cursor-pointer"
                  >
                    {t(lang, 'loadBuild')}
                  </button>
                  <button
                    onClick={() => exportJson(b)}
                    title="Export JSON"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteBuild(b.id)}
                    title={t(lang, 'deleteBuild')}
                    className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 cursor-pointer"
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
