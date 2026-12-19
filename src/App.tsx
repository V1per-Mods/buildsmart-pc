import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Bot,
  Box,
  Cpu,
  Download,
  Gamepad2,
  Globe,
  Lock,
  MonitorCheck,
  Scale,
  Wrench,
} from 'lucide-react';
import { BuildSmartLogo } from './components/BuildSmartLogo';
import { BuilderView } from './components/BuilderView';
import { FpsCalculatorView } from './components/FpsCalculatorView';
import { CompareView } from './components/CompareView';
import { HardwareLab3DView } from './components/HardwareLab3DView';
import { GarageView, SmartAdvisorView } from './components/AdvisorAndGarageView';
import { StoreModal } from './components/StoreModal';
import { MirrorDownloadModal } from './components/MirrorDownloadModal';
import { CurrencyCode, Language, PcBuild } from './types/hardware';
import { CURRENCIES } from './data/currencies';
import { t } from './data/i18n';
import {
  autoMatchBuild,
  decodeBuildFromHash,
  encodeBuildToHash,
  getCpuById,
  getGpuById,
} from './utils/autoMatch';

type TabId = 'builder' | 'fps' | 'compare' | 'lab3d' | 'advisor' | 'garage';

const STORAGE_KEY = 'buildsmart_saved_builds_2026';

export function App() {
  const isDesktop = Boolean(window.buildSmartDesktop?.isDesktop);

  const [lang, setLang] = useState<Language>('ru');
  const [currency, setCurrency] = useState<CurrencyCode>('RUB');
  const [activeTab, setActiveTab] = useState<TabId>('builder');
  const [labProtoId, setLabProtoId] = useState<string | undefined>(undefined);

  // Current active PC build (default: Team Red / RTX 5070 Ti or RX 9070 XT balanced 2026 build, or decoded from URL hash)
  const [build, setBuild] = useState<PcBuild>(() => {
    const shared = decodeBuildFromHash(window.location.hash);
    if (shared) return shared;
    return autoMatchBuild('r7-9800x3d', 'rx-9070-xt', 'BuildSmart 2026 Gaming Pro');
  });

  const [savedBuilds, setSavedBuilds] = useState<PcBuild[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [mirrorModalOpen, setMirrorModalOpen] = useState(false);
  const [storeModal, setStoreModal] = useState<{
    open: boolean;
    partName: string;
    priceUsd: number;
    isLegacy: boolean;
  }>({ open: false, partName: '', priceUsd: 0, isLegacy: false });

  const [shareFeedback, setShareFeedback] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBuilds));
    } catch {}
  }, [savedBuilds]);

  const activeCpu = useMemo(() => getCpuById(build.cpuId), [build.cpuId]);
  const activeGpu = useMemo(() => getGpuById(build.gpuId), [build.gpuId]);

  const handleSaveBuild = () => {
    const entry: PcBuild = {
      ...build,
      id: `build-${Date.now()}`,
      name: build.name.trim() || `${activeCpu.name} + ${activeGpu.name}`,
      createdAt: new Date().toISOString(),
    };
    setSavedBuilds((prev) => [entry, ...prev]);
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 1800);
  };

  const handleShareBuild = () => {
    const hash = encodeBuildToHash(build);
    if (hash) {
      window.history.replaceState(null, '', hash);
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2000);
    }
  };

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'builder', label: t(lang, 'navBuilder'), icon: Cpu },
    { id: 'fps', label: t(lang, 'navFps'), icon: Gamepad2 },
    { id: 'compare', label: t(lang, 'navCompare'), icon: Scale },
    { id: 'lab3d', label: t(lang, 'nav3d'), icon: Box, badge: isDesktop ? 'PRO' : 'EXE' },
    { id: 'advisor', label: t(lang, 'navAdvisor'), icon: Bot },
    {
      id: 'garage',
      label: t(lang, 'navGarage'),
      icon: Bookmark,
      badge: savedBuilds.length > 0 ? String(savedBuilds.length) : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-[#06080F] bg-cyber-grid text-slate-100 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#06080F]/85 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab('builder')}
            className="text-left cursor-pointer"
          >
            <BuildSmartLogo subtitle={t(lang, 'brandSub')} />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-500/25 to-emerald-500/20 border border-cyan-400/45"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10 text-cyan-300" />
                  <span className="relative z-10">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`relative z-10 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                        item.badge === 'EXE'
                          ? 'bg-amber-500/20 text-amber-300'
                          : item.badge === 'PRO'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-cyan-500/20 text-cyan-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Currency, Lang, Desktop .EXE Mirror CTA */}
          <div className="flex items-center gap-2">
            {/* Currency Switcher */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Currency"
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs font-mono font-semibold text-emerald-300 cursor-pointer focus:outline-none focus:border-cyan-400"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            {/* Language Switcher */}
            <button
              onClick={() => setLang((l) => (l === 'ru' ? 'en' : 'ru'))}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-mono font-semibold text-slate-200 flex items-center gap-1 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              {lang.toUpperCase()}
            </button>

            {/* Download .EXE or Desktop Active Pill */}
            {isDesktop ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-semibold">
                <MonitorCheck className="w-4 h-4" />
                {t(lang, 'desktopActive')}
              </span>
            ) : (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setMirrorModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-display font-bold text-xs flex items-center gap-1.5 shadow-[0_0_20px_-5px_rgba(0,229,255,0.65)] hover:brightness-110 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t(lang, 'downloadExe')}</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Nav Bar */}
        <div className="xl:hidden border-t border-slate-800/70 px-3 py-2 flex gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-cyan-300" />
                {item.label}
                {item.id === 'lab3d' && !isDesktop && <Lock className="w-3 h-3 text-amber-400" />}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'builder' && (
              <BuilderView
                build={build}
                setBuild={setBuild}
                currency={currency}
                lang={lang}
                onOpenStore={(partName, priceUsd, isLegacy = false) =>
                  setStoreModal({ open: true, partName, priceUsd, isLegacy })
                }
                onSaveBuild={handleSaveBuild}
                onShareBuild={handleShareBuild}
                onJumpToFps={() => setActiveTab('fps')}
                onJumpTo3d={(protoId) => {
                  setLabProtoId(protoId);
                  setActiveTab('lab3d');
                }}
                shareFeedback={shareFeedback}
                saveFeedback={saveFeedback}
              />
            )}

            {activeTab === 'fps' && (
              <FpsCalculatorView cpu={activeCpu} gpu={activeGpu} lang={lang} />
            )}

            {activeTab === 'compare' && (
              <CompareView
                currency={currency}
                lang={lang}
                onSelectForBuild={(kind, id) => {
                  const next =
                    kind === 'gpu'
                      ? autoMatchBuild(build.cpuId, id, build.name)
                      : autoMatchBuild(id, build.gpuId, build.name);
                  setBuild(next);
                  setActiveTab('builder');
                }}
              />
            )}

            {activeTab === 'lab3d' && (
              <HardwareLab3DView
                lang={lang}
                isDesktop={isDesktop}
                initialProtoId={labProtoId}
                onOpenMirrorModal={() => setMirrorModalOpen(true)}
              />
            )}

            {activeTab === 'advisor' && (
              <SmartAdvisorView
                currency={currency}
                lang={lang}
                onApplyBuild={(recommended) => {
                  setBuild(recommended);
                  setActiveTab('builder');
                }}
              />
            )}

            {activeTab === 'garage' && (
              <GarageView
                savedBuilds={savedBuilds}
                currency={currency}
                lang={lang}
                onLoadBuild={(b) => {
                  setBuild(b);
                  setActiveTab('builder');
                }}
                onDeleteBuild={(id) =>
                  setSavedBuilds((prev) => prev.filter((item) => item.id !== id))
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 mt-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <BuildSmartLogo compact />
            <span>
              BuildSmart v2.6.0 • {lang === 'ru' ? 'База комплектующих на Декабрь 2026 (RTX 50, RX 9000, Ryzen 9000X3D, Core Ultra, Xeon, Athlon)' : 'Hardware DB Dec 2026 (RTX 50, RX 9000, Ryzen 9000X3D, Core Ultra, Xeon, Athlon)'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-slate-300">
              <Wrench className="w-3.5 h-3.5 text-cyan-400" />
              {isDesktop ? t(lang, 'desktopActive') : t(lang, 'webEdition')}
            </span>
            {!isDesktop && (
              <button
                onClick={() => setMirrorModalOpen(true)}
                className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4 cursor-pointer"
              >
                {t(lang, 'downloadExe')}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <StoreModal
        open={storeModal.open}
        onClose={() => setStoreModal((s) => ({ ...s, open: false }))}
        partName={storeModal.partName}
        basePriceUsd={storeModal.priceUsd}
        isLegacyOrXeon={storeModal.isLegacy}
        currency={currency}
        lang={lang}
      />

      <MirrorDownloadModal
        open={mirrorModalOpen}
        onClose={() => setMirrorModalOpen(false)}
        lang={lang}
        isDesktop={isDesktop}
      />
    </div>
  );
}

export default App;
