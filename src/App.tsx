import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Bot,
  Box,
  Check,
  Cpu,
  Gamepad2,
  Home,
  Scale,
  Search,
  Settings,
} from 'lucide-react';
import { XboxDynamicBg } from './components/XboxDynamicBg';
import { XboxGuideDrawer } from './components/XboxGuideDrawer';
import { XboxHomeView, XboxTabId } from './components/XboxHomeView';
import { BuilderView } from './components/BuilderView';
import { FpsCalculatorView } from './components/FpsCalculatorView';
import { CompareView } from './components/CompareView';
import { HardwareLab3DView } from './components/HardwareLab3DView';
import { GarageView, SmartAdvisorView } from './components/AdvisorAndGarageView';
import { StoreModal } from './components/StoreModal';
import { Cpu as CpuType, CurrencyCode, Gpu as GpuType, PcBuild, UserPreferences } from './types/hardware';
import { CURRENCIES } from './data/currencies';
import { t } from './data/i18n';
import {
  DEFAULT_PREFS,
  analyzeBuild,
  autoMatchBuild,
  decodeBuildFromHash,
  encodeBuildToHash,
  getCpuById,
  getGpuById,
} from './utils/autoMatch';

const STORAGE_BUILDS_KEY = 'buildsmart_saved_builds_2026_v2';
const STORAGE_PREFS_KEY = 'buildsmart_studio_prefs_2026_v3';

export function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (raw) {
        const parsed = { ...DEFAULT_PREFS, ...JSON.parse(raw) };
        if (!CURRENCIES[parsed.currency as CurrencyCode]) {
          parsed.currency = 'USD';
        }
        return parsed;
      }
    } catch {}
    return DEFAULT_PREFS;
  });

  const [activeTab, setActiveTab] = useState<XboxTabId>('home');
  const [guideOpen, setGuideOpen] = useState(false);
  const [spotAccent, setSpotAccent] = useState<string>('#FFFFFF');
  const [labProtoId, setLabProtoId] = useState<string | undefined>(undefined);
  const [customCpus, setCustomCpus] = useState<CpuType[]>([]);
  const [customGpus, setCustomGpus] = useState<GpuType[]>([]);
  const [clockText, setClockText] = useState('');
  const [toast, setToast] = useState<{ title: string; subtitle: string } | null>(null);

  const [build, setBuild] = useState<PcBuild>(() => {
    const shared = decodeBuildFromHash(window.location.hash);
    if (shared) return shared;
    return autoMatchBuild('r7-9800x3d', 'rx-9070-xt', 'BuildSmart 2026 Reference');
  });

  const [savedBuilds, setSavedBuilds] = useState<PcBuild[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BUILDS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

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
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {}
    document.documentElement.style.setProperty('--xbox-accent', prefs.accentHex);
    document.documentElement.style.setProperty('--xbox-accent-glow', `${prefs.accentHex}44`);
    document.documentElement.lang = prefs.lang;
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BUILDS_KEY, JSON.stringify(savedBuilds));
    } catch {}
  }, [savedBuilds]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString(prefs.lang === 'ru' ? 'ru-RU' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, [prefs.lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setGuideOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setGuideOpen(false);
        setStoreModal((s) => ({ ...s, open: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (title: string, subtitle: string) => {
    setToast({ title, subtitle });
    setTimeout(() => setToast(null), 3400);
  };

  const activeCpu = useMemo(() => getCpuById(build.cpuId, customCpus), [build.cpuId, customCpus]);
  const activeGpu = useMemo(() => getGpuById(build.gpuId, customGpus), [build.gpuId, customGpus]);
  const liveAnalysis = useMemo(
    () => analyzeBuild(build, prefs, customCpus, customGpus),
    [build, prefs, customCpus, customGpus]
  );

  const handleSaveBuild = () => {
    const entry: PcBuild = {
      ...build,
      id: `build-${Date.now()}`,
      name: build.name.trim() || `${activeCpu.name} + ${activeGpu.name}`,
      createdAt: new Date().toISOString(),
    };
    setSavedBuilds((prev) => [entry, ...prev]);
    setSaveFeedback(true);
    showToast(
      prefs.lang === 'ru' ? 'Сохранено в библиотеку' : 'Saved to Library',
      entry.name
    );
    setTimeout(() => setSaveFeedback(false), 1800);
  };

  const handleShareBuild = () => {
    const hash = encodeBuildToHash(build);
    if (hash) {
      window.history.replaceState(null, '', hash);
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      setShareFeedback(true);
      showToast(
        prefs.lang === 'ru' ? 'Ссылка скопирована' : 'Share Link Copied',
        window.location.href.slice(0, 52) + '...'
      );
      setTimeout(() => setShareFeedback(false), 2000);
    }
  };

  const dockItems: {
    id: XboxTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    { id: 'home', label: t(prefs.lang, 'navHome'), icon: Home },
    { id: 'builder', label: t(prefs.lang, 'navBuilder'), icon: Cpu },
    { id: 'fps', label: t(prefs.lang, 'navFps'), icon: Gamepad2 },
    { id: 'compare', label: t(prefs.lang, 'navCompare'), icon: Scale },
    { id: 'lab3d', label: t(prefs.lang, 'nav3d'), icon: Box },
    { id: 'advisor', label: t(prefs.lang, 'navAdvisor'), icon: Bot },
    {
      id: 'garage',
      label: t(prefs.lang, 'navGarage'),
      icon: Bookmark,
      badge: savedBuilds.length > 0 ? String(savedBuilds.length) : undefined,
    },
  ];

  const isGalleryMode = activeTab === 'lab3d';

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative">
      {/* Deep Silk-Wave Atmospheric Backdrop */}
      <XboxDynamicBg
        theme={prefs.xboxTheme}
        spotAccent={activeTab === 'home' ? spotAccent : undefined}
        floatIntensity={prefs.floatIntensity}
      />

      {/* ==================== CONSOLE-STYLE MINIMALIST TOP BAR ==================== */}
      <header className="sticky top-0 z-40 px-6 sm:px-10 pt-5 pb-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* LEFT: Clean 2-Mode Primary Switch (Studio | 3D Gallery) */}
          <div className="flex items-center gap-7">
            <button
              onClick={() => setActiveTab('home')}
              className={`relative text-base sm:text-lg font-medium tracking-tight transition cursor-pointer ${
                !isGalleryMode ? 'text-white' : 'text-white/45 hover:text-white/80'
              }`}
            >
              {prefs.lang === 'ru' ? 'Студия' : 'Studio'}
              {!isGalleryMode && (
                <motion.span
                  layoutId="topModeUnderline"
                  className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-white"
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('lab3d')}
              className={`relative text-base sm:text-lg font-medium tracking-tight transition cursor-pointer ${
                isGalleryMode ? 'text-white' : 'text-white/45 hover:text-white/80'
              }`}
            >
              {prefs.lang === 'ru' ? '3D Галерея' : '3D Gallery'}
              {isGalleryMode && (
                <motion.span
                  layoutId="topModeUnderline"
                  className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-white"
                />
              )}
            </button>

            {activeTab !== 'home' && activeTab !== 'lab3d' && (
              <span className="hidden md:inline-block text-xs font-mono uppercase tracking-[0.16em] text-white/40 pl-3 border-l border-white/12">
                {dockItems.find((d) => d.id === activeTab)?.label}
              </span>
            )}
          </div>

          {/* RIGHT: Minimalist Monochrome System Icons + Live Clock */}
          <div className="flex items-center gap-2 sm:gap-3.5">
            <button
              onClick={() => setActiveTab('advisor')}
              title={t(prefs.lang, 'navAdvisor')}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <select
              value={prefs.currency}
              onChange={(e) => setPrefs((p) => ({ ...p, currency: e.target.value as CurrencyCode }))}
              aria-label="Currency"
              className="bg-transparent text-xs font-mono text-white/80 hover:text-white focus:outline-none cursor-pointer px-1"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code} className="bg-[#080C18] text-white">
                  {c.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => setPrefs((p) => ({ ...p, lang: p.lang === 'en' ? 'ru' : 'en' }))}
              className="px-2.5 py-1 rounded-full text-[11px] font-mono text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              {prefs.lang.toUpperCase()}
            </button>

            <button
              onClick={() => setGuideOpen(true)}
              title={prefs.lang === 'ru' ? 'Настройки (G)' : 'Settings (G)'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>

            <button
              onClick={() => setGuideOpen(true)}
              title="BuildSmart Profile"
              className="w-8 h-8 rounded-full bg-white/12 border border-white/25 hover:border-white flex items-center justify-center font-display font-semibold text-[11px] text-white transition cursor-pointer"
            >
              BS
            </button>

            <span className="hidden sm:inline-block font-mono text-sm text-white/90 tracking-tight pl-1">
              {clockText}
            </span>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CANVAS STAGE (WITH BOTTOM DOCK CLEARANCE) ==================== */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pt-2 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {activeTab === 'home' && (
              <XboxHomeView
                build={build}
                prefs={prefs}
                onNavigate={setActiveTab}
                onApplyPreset={(cpuId, gpuId, name) =>
                  setBuild(autoMatchBuild(cpuId, gpuId, name, customCpus, customGpus))
                }
                onOpenGuide={() => setGuideOpen(true)}
                onSpotAccentChange={setSpotAccent}
              />
            )}

            {activeTab === 'builder' && (
              <BuilderView
                build={build}
                setBuild={setBuild}
                prefs={prefs}
                setPrefs={setPrefs}
                customCpus={customCpus}
                customGpus={customGpus}
                onAddCustomCpu={(c) => setCustomCpus((prev) => [c, ...prev])}
                onAddCustomGpu={(g) => setCustomGpus((prev) => [g, ...prev])}
                onOpenStore={(partName, priceUsd, isLegacy = false) =>
                  setStoreModal({ open: true, partName, priceUsd, isLegacy })
                }
                onOpenGuide={() => setGuideOpen(true)}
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
              <FpsCalculatorView
                cpu={activeCpu}
                gpu={activeGpu}
                prefs={prefs}
                setPrefs={setPrefs}
              />
            )}

            {activeTab === 'compare' && (
              <CompareView
                currency={prefs.currency}
                lang={prefs.lang}
                onSelectForBuild={(kind, id) => {
                  const next =
                    kind === 'gpu'
                      ? autoMatchBuild(build.cpuId, id, build.name, customCpus, customGpus)
                      : autoMatchBuild(id, build.gpuId, build.name, customCpus, customGpus);
                  setBuild(next);
                  setActiveTab('builder');
                }}
              />
            )}

            {activeTab === 'lab3d' && (
              <HardwareLab3DView
                lang={prefs.lang}
                initialProtoId={labProtoId}
                customGpus={customGpus}
                customCpus={customCpus}
              />
            )}

            {activeTab === 'advisor' && (
              <SmartAdvisorView
                currentBuild={build}
                prefs={prefs}
                onApplyBuild={(recommended) => {
                  setBuild(recommended);
                  setActiveTab('builder');
                }}
              />
            )}

            {activeTab === 'garage' && (
              <GarageView
                savedBuilds={savedBuilds}
                prefs={prefs}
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

      {/* ==================== BOTTOM FLOATING CONTROL CENTER DOCK ==================== */}
      <nav
        aria-label="Control Center Dock"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-2.5 py-2 rounded-full console-dock flex items-center gap-1 sm:gap-1.5 max-w-[96vw] overflow-x-auto"
      >
        {dockItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={item.label}
              className={`relative group h-10 px-3 sm:px-3.5 rounded-full flex items-center gap-2 transition cursor-pointer shrink-0 ${
                active
                  ? 'text-black'
                  : 'text-white/65 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="controlCenterActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white shadow-[0_0_22px_rgba(255,255,255,0.35)]"
                />
              )}
              <Icon className={`w-4 h-4 relative z-10 shrink-0 ${active ? 'text-black' : 'text-current'}`} />
              <span className={`relative z-10 text-xs font-medium whitespace-nowrap ${active ? 'inline' : 'hidden md:inline'}`}>
                {item.label}
              </span>
              {item.badge && (
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                    active ? 'bg-black/15 text-black' : 'bg-white/15 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="w-px h-5 bg-white/12 mx-1 shrink-0" />

        <button
          onClick={() => setGuideOpen(true)}
          title={prefs.lang === 'ru' ? 'Настройки (G)' : 'Settings (G)'}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/[0.08] transition cursor-pointer shrink-0"
        >
          <Settings className="w-4 h-4" />
        </button>
      </nav>

      {/* Minimalist System Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-6 z-50 px-4 py-3 rounded-2xl console-dock flex items-center gap-3"
          >
            <div className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">{toast.title}</div>
              <div className="text-[11px] text-slate-400">{toast.subtitle}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Control Center Slide-Over Settings Drawer */}
      <XboxGuideDrawer
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        prefs={prefs}
        setPrefs={setPrefs}
        gamerscore={liveAnalysis.powerGamerscore}
      />

      {/* Store Prices Modal */}
      <StoreModal
        open={storeModal.open}
        onClose={() => setStoreModal((s) => ({ ...s, open: false }))}
        partName={storeModal.partName}
        basePriceUsd={storeModal.priceUsd}
        isLegacyOrXeon={storeModal.isLegacy}
        currency={prefs.currency}
        lang={prefs.lang}
      />
    </div>
  );
}

export default App;
