import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  Flame,
  Globe,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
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
import { DEFAULT_PREFS, DESKTOP_MIRRORS } from '../utils/autoMatch';

interface Props {
  open: boolean;
  onClose: () => void;
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
  onDirectInstall: () => void;
  onOpenMirrorModal: () => void;
  isDesktop: boolean;
  gamerscore: number;
}

const THEMES: { id: XboxThemeId; name: string; color: string }[] = [
  { id: 'xbox-emerald', name: 'Xbox Emerald', color: '#22C55E' },
  { id: 'obsidian-carbon', name: 'Obsidian Carbon', color: '#94A3B8' },
  { id: 'rdna-crimson', name: 'RDNA Crimson', color: '#EF4444' },
  { id: 'blackwell-cyber', name: 'Blackwell Cyber', color: '#00E5FF' },
  { id: 'xeon-gold', name: 'Xeon Gold', color: '#F59E0B' },
];

const ACCENTS = ['#22C55E', '#10B981', '#00E5FF', '#3B82F6', '#A855F7', '#EF4444', '#F59E0B', '#EC4899'];

export const XboxGuideDrawer: React.FC<Props> = ({
  open,
  onClose,
  prefs,
  setPrefs,
  onDirectInstall,
  onOpenMirrorModal,
  isDesktop,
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
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex"
        >
          <motion.aside
            initial={{ x: -420, opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -420, opacity: 0.4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-[400px] h-full xbox-acrylic border-r border-white/15 flex flex-col overflow-hidden"
          >
            {/* Xbox Guide Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.03]">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center font-display font-bold text-black shadow-lg"
                  style={{
                    backgroundColor: prefs.accentHex,
                    boxShadow: `0 0 24px ${prefs.accentHex}80`,
                  }}
                >
                  BS
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white flex items-center gap-2">
                    BuildSmart Guide
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-emerald-300">
                      v2.7
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                    <span>G {gamerscore.toLocaleString()}</span>
                    <span>•</span>
                    <span>{isDesktop ? 'Desktop Pro' : 'Web OS'}</span>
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

            {/* Scrollable Freedom Controls */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Direct Install .EXE Banner */}
              {!isDesktop && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-emerald-600/10 to-cyan-500/15 border border-emerald-400/40 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      {isRu ? 'ПРЯМАЯ УСТАНОВКА .EXE' : 'DIRECT 1-CLICK .EXE INSTALL'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-300">
                      {DESKTOP_MIRRORS.directInstallerSizeKb} KB
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isRu
                      ? 'Устанавливает BuildSmart Desktop Pro на Windows за 1 клик и открывает полную 3D-разборку видеокарт и CPU.'
                      : 'Installs BuildSmart Desktop Pro on Windows in 1 click & unlocks full 3D GPU/CPU disassembly.'}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={onDirectInstall}
                      className="flex-1 py-2.5 px-3 rounded-xl font-display font-bold text-xs text-black bg-emerald-400 hover:bg-emerald-300 transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      {isRu ? 'Установить .EXE' : 'Direct Install .EXE'}
                    </button>
                    <button
                      onClick={onOpenMirrorModal}
                      className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition cursor-pointer"
                    >
                      {isRu ? 'Опции' : 'Info'}
                    </button>
                  </div>
                </div>
              )}

              {/* Language & Currency */}
              <section className="space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  {isRu ? 'Язык и Валюта' : 'Language & Currency'}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, lang: 'en' }))}
                    className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      prefs.lang === 'en'
                        ? 'bg-white/15 border-emerald-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    🇺🇸 English (Default)
                  </button>
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, lang: 'ru' }))}
                    className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      prefs.lang === 'ru'
                        ? 'bg-white/15 border-emerald-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    🇷🇺 Русский
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      onClick={() => setPrefs((p) => ({ ...p, currency: code }))}
                      className={`py-2 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                        prefs.currency === code
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {CURRENCIES[code].label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Dec 2026 Pricing Freedom */}
              <section className="space-y-3 pt-4 border-t border-white/10">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                  {isRu ? 'Свобода цен (Декабрь 2026)' : 'Dec 2026 Pricing Freedom'}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, priceMode: 'street2026' }))}
                    className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                      prefs.priceMode === 'street2026'
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold">Dec 2026 Street</div>
                    <div className="text-[10px] text-slate-300 mt-0.5">
                      {isRu ? 'Реальный рынок (кризис RAM/GPU)' : 'Real retail + DRAM/GPU surge'}
                    </div>
                  </button>
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, priceMode: 'msrp' }))}
                    className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                      prefs.priceMode === 'msrp'
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold">Launch MSRP</div>
                    <div className="text-[10px] text-slate-300 mt-0.5">
                      {isRu ? 'Официальные стартовые цены' : 'Original factory MSRP'}
                    </div>
                  </button>
                </div>

                {/* Regional Market Adjustment */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      {isRu ? 'Региональная поправка цены' : 'Regional Price Modifier'}
                    </span>
                    <span className="font-mono font-bold text-emerald-300">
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
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>

                {/* Tax / VAT */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      {isRu ? 'Налог / НДС (Tax / VAT)' : 'Sales Tax / VAT'}
                    </span>
                    <span className="font-mono font-bold text-cyan-300">{prefs.taxPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={1}
                    value={prefs.taxPct}
                    onChange={(e) => setPrefs((p) => ({ ...p, taxPct: Number(e.target.value) }))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                {customOverrideCount > 0 && (
                  <button
                    onClick={() => setPrefs((p) => ({ ...p, customPricesUsd: {} }))}
                    className="w-full py-2 rounded-xl text-xs bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 cursor-pointer"
                  >
                    {isRu
                      ? `Сбросить ручные цены (${customOverrideCount} шт.)`
                      : `Clear Manual Price Overrides (${customOverrideCount})`}
                  </button>
                )}
              </section>

              {/* Performance & Power Freedom */}
              <section className="space-y-3 pt-4 border-t border-white/10">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  {isRu ? 'Разгон, Андервольт и Свет' : 'Overclock, Undervolt & Power'}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      {isRu ? 'Разгон / Андервольт (FPS & TDP)' : 'Global OC / Undervolt'}
                    </span>
                    <span className="font-mono font-bold text-orange-300">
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
                    className="w-full accent-orange-400 cursor-pointer"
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
                      className="w-full accent-emerald-400 cursor-pointer"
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
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>
              </section>

              {/* Xbox Dashboard Visual Personalization */}
              <section className="space-y-3 pt-4 border-t border-white/10">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Palette className="w-3.5 h-3.5 text-violet-400" />
                  {isRu ? 'Живые обои и стиль Xbox' : 'Xbox Dynamic Background & Motion'}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {THEMES.map((th) => (
                    <button
                      key={th.id}
                      onClick={() =>
                        setPrefs((p) => ({ ...p, xboxTheme: th.id, accentHex: th.color }))
                      }
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        prefs.xboxTheme === th.id
                          ? 'bg-white/15 border-white/50 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: th.color }}
                      />
                      <span className="truncate">{th.name}</span>
                    </button>
                  ))}
                </div>

                {/* Custom Focus Accent Color */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-slate-400">
                    {isRu ? 'Цвет рамки фокуса' : 'Focus Ring Color'}
                  </span>
                  <div className="flex gap-1.5">
                    {ACCENTS.map((hex) => (
                      <button
                        key={hex}
                        onClick={() => setPrefs((p) => ({ ...p, accentHex: hex }))}
                        className={`w-5 h-5 rounded-full transition cursor-pointer ${
                          prefs.accentHex === hex ? 'scale-125 ring-2 ring-white' : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Floating Motion Level */}
                <div className="space-y-1.5">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" />
                    {isRu ? 'Плавность и парение плиток' : 'Floating Motion Intensity'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['calm', 'smooth', 'ultra'] as FloatIntensity[]).map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setPrefs((p) => ({ ...p, floatIntensity: lvl }))}
                        className={`py-1.5 rounded-lg text-xs font-semibold capitalize border transition cursor-pointer ${
                          prefs.floatIntensity === lvl
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-white/5 border-white/10 text-slate-400'
                        }`}
                      >
                        {lvl === 'ultra' ? 'Ultra Float' : lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reset All Preferences */}
                <button
                  onClick={() => setPrefs(DEFAULT_PREFS)}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isRu ? 'Сбросить настройки по умолчанию' : 'Reset to Defaults (EN • $ USD)'}
                </button>
              </section>
            </div>

            {/* Bottom Console Hint */}
            <div className="px-5 py-3 border-t border-white/10 bg-black/40 text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                Xbox Guide OS
              </span>
              <span>ESC / G to Close</span>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
