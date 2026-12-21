import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flame,
  Globe,
  Palette,
  RotateCcw,
  Sliders,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  CurrencyCode,
  FloatIntensity,
  UserPreferences,
  XboxThemeId,
} from '../types/hardware';
import { CURRENCIES } from '../data/currencies';
import { DEFAULT_PREFS } from '../utils/autoMatch';

interface Props {
  open: boolean;
  onClose: () => void;
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
  gamerscore: number;
}

const THEMES: { id: XboxThemeId; name: string; color: string }[] = [
  { id: 'obsidian-pro', name: 'Midnight Silk', color: '#FFFFFF' },
  { id: 'titanium-slate', name: 'Obsidian Mono', color: '#E2E8F0' },
  { id: 'emerald-studio', name: 'Cobalt Wave', color: '#38BDF8' },
  { id: 'amber-precision', name: 'Warm Gold', color: '#FBBF24' },
  { id: 'crimson-workstation', name: 'Crimson Noir', color: '#FB7185' },
];

export const XboxGuideDrawer: React.FC<Props> = ({
  open,
  onClose,
  prefs,
  setPrefs,
  gamerscore,
}) => {
  const isRu = prefs.lang === 'ru';
  const customOverrideCount = Object.keys(prefs.customPricesUsd).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex justify-end"
        >
          <motion.aside
            initial={{ x: 420, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 420, opacity: 0.4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-[390px] h-full console-surface border-l border-white/12 flex flex-col overflow-hidden"
          >
            {/* Minimalist Control Center Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-display font-bold text-sm">
                  BS
                </div>
                <div>
                  <div className="font-display font-semibold text-base text-white flex items-center gap-2">
                    BuildSmart
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/20 text-slate-300">
                      v7.0
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    Index {gamerscore.toLocaleString()} • {isRu ? 'Настройки' : 'System Settings'}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Settings */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Language & Currency */}
              <section className="space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-400 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-white" />
                  {isRu ? 'Язык и Валюта' : 'Language & Currency'}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, lang: 'en' }))}
                    className={`py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                      prefs.lang === 'en'
                        ? 'bg-white text-black border-white font-semibold'
                        : 'bg-transparent border-white/12 text-slate-400 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, lang: 'ru' }))}
                    className={`py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                      prefs.lang === 'ru'
                        ? 'bg-white text-black border-white font-semibold'
                        : 'bg-transparent border-white/12 text-slate-400 hover:text-white'
                    }`}
                  >
                    Русский
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      onClick={() => setPrefs((p) => ({ ...p, currency: code }))}
                      className={`py-2 rounded-full text-xs font-mono border transition cursor-pointer ${
                        prefs.currency === code
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-transparent border-white/12 text-slate-400 hover:text-white'
                      }`}
                    >
                      {CURRENCIES[code].label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Pricing Mode */}
              <section className="space-y-3 pt-4 border-t border-white/10">
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-400 flex items-center gap-2">
                  <Wallet className="w-3.5 h-3.5 text-white" />
                  {isRu ? 'Рыночные цены' : 'Market Pricing'}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, priceMode: 'street2026' }))}
                    className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                      prefs.priceMode === 'street2026'
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div className="text-xs font-semibold">Live Retail</div>
                    <div className={`text-[10px] mt-0.5 ${prefs.priceMode === 'street2026' ? 'text-black/70' : 'text-slate-400'}`}>
                      {isRu ? 'Актуальная розница' : 'Current retail prices'}
                    </div>
                  </button>
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, priceMode: 'msrp' }))}
                    className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                      prefs.priceMode === 'msrp'
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div className="text-xs font-semibold">Launch MSRP</div>
                    <div className={`text-[10px] mt-0.5 ${prefs.priceMode === 'msrp' ? 'text-black/70' : 'text-slate-400'}`}>
                      {isRu ? 'Рекомендованные' : 'Factory launch MSRP'}
                    </div>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      {isRu ? 'Поправка цены' : 'Price Modifier'}
                    </span>
                    <span className="font-mono text-white">
                      {prefs.marketAdjustmentPct > 0 ? `+${prefs.marketAdjustmentPct}%` : `${prefs.marketAdjustmentPct}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={60}
                    step={2}
                    value={prefs.marketAdjustmentPct}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, marketAdjustmentPct: Number(e.target.value) }))
                    }
                    className="w-full accent-white cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      {isRu ? 'Налог / НДС' : 'Sales Tax / VAT'}
                    </span>
                    <span className="font-mono text-white">{prefs.taxPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={1}
                    value={prefs.taxPct}
                    onChange={(e) => setPrefs((p) => ({ ...p, taxPct: Number(e.target.value) }))}
                    className="w-full accent-white cursor-pointer"
                  />
                </div>

                {customOverrideCount > 0 && (
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, customPricesUsd: {} }))}
                    className="w-full py-2 rounded-full text-xs border border-white/20 hover:border-white text-white cursor-pointer transition"
                  >
                    {isRu
                      ? `Сбросить ручные цены (${customOverrideCount})`
                      : `Clear Price Overrides (${customOverrideCount})`}
                  </button>
                )}
              </section>

              {/* Performance & Power */}
              <section className="space-y-3 pt-4 border-t border-white/10">
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-400 flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5 text-white" />
                  {isRu ? 'Разгон и Питание' : 'Overclock & Power'}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      {isRu ? 'Разгон / Андервольт' : 'Global OC / Undervolt'}
                    </span>
                    <span className="font-mono text-white">
                      {prefs.ocPct > 0 ? `+${prefs.ocPct}% OC` : prefs.ocPct < 0 ? `${prefs.ocPct}% UV` : 'Stock (0%)'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={25}
                    step={1}
                    value={prefs.ocPct}
                    onChange={(e) => setPrefs((p) => ({ ...p, ocPct: Number(e.target.value) }))}
                    className="w-full accent-white cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>$/kWh</span>
                      <span className="font-mono text-white">${prefs.kwhCostUsd.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.55}
                      step={0.01}
                      value={prefs.kwhCostUsd}
                      onChange={(e) =>
                        setPrefs((p) => ({ ...p, kwhCostUsd: Number(e.target.value) }))
                      }
                      className="w-full accent-white cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>{isRu ? 'Часов/день' : 'Hrs/day'}</span>
                      <span className="font-mono text-white">{prefs.dailyHours}h</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={16}
                      step={1}
                      value={prefs.dailyHours}
                      onChange={(e) =>
                        setPrefs((p) => ({ ...p, dailyHours: Number(e.target.value) }))
                      }
                      className="w-full accent-white cursor-pointer"
                    />
                  </div>
                </div>
              </section>

              {/* Atmosphere & Motion */}
              <section className="space-y-3 pt-4 border-t border-white/10">
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-400 flex items-center gap-2">
                  <Palette className="w-3.5 h-3.5 text-white" />
                  {isRu ? 'Атмосфера и Анимация' : 'Atmosphere & Motion'}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {THEMES.map((th) => (
                    <button
                      key={th.id}
                      onClick={() =>
                        setPrefs((p) => ({ ...p, xboxTheme: th.id, accentHex: th.color }))
                      }
                      className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs border transition cursor-pointer ${
                        prefs.xboxTheme === th.id
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-transparent border-white/12 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/20"
                        style={{ backgroundColor: th.color }}
                      />
                      <span className="truncate">{th.name}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" />
                    {isRu ? 'Интенсивность анимации' : 'Ambient Motion'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['calm', 'smooth', 'ultra'] as FloatIntensity[]).map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setPrefs((p) => ({ ...p, floatIntensity: lvl }))}
                        className={`py-1.5 rounded-full text-xs capitalize border transition cursor-pointer ${
                          prefs.floatIntensity === lvl
                            ? 'bg-white text-black border-white font-semibold'
                            : 'bg-transparent border-white/12 text-slate-400 hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setPrefs(DEFAULT_PREFS)}
                  className="w-full py-2.5 rounded-full text-xs font-medium bg-white/[0.05] hover:bg-white/[0.12] border border-white/12 text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isRu ? 'Сбросить настройки' : 'Reset Defaults'}
                </button>
              </section>
            </div>

            <div className="px-5 py-3 border-t border-white/10 bg-black/40 text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-white" />
                Control Center
              </span>
              <span>ESC / G</span>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
