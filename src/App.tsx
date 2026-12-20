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
  Home,
  Lock,
  Minus,
  MonitorCheck,
  Scale,
  Sliders,
  Square,
  Trophy,
  X,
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
import { MirrorDownloadModal } from './components/MirrorDownloadModal';
import { Cpu as CpuType, CurrencyCode, Gpu as GpuType, PcBuild, UserPreferences } from './types/hardware';
import { CURRENCIES } from './data/currencies';
import { t } from './data/i18n';
import {
  DEFAULT_PREFS,
  DESKTOP_MIRRORS,
  analyzeBuild,
  autoMatchBuild,
  decodeBuildFromHash,
  detectDesktopMode,
  encodeBuildToHash,
  getCpuById,
  getGpuById,
} from './utils/autoMatch';

const STORAGE_BUILDS_KEY = 'buildsmart_saved_builds_2026_v2';
const STORAGE_PREFS_KEY = 'buildsmart_xbox_prefs_2026_v2';

export function App() {
  const desktopInfo = useMemo(() => detectDesktopMode(), []);
  const isDesktop = desktopInfo.isDesktop;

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
  const [spotAccent, setSpotAccent] = useState<string>(prefs.accentHex);
  const [labProtoId, setLabProtoId] = useState<string | undefined>(undefined);
  const [customCpus, setCustomCpus] = useState<CpuType[]>([]);
  const [customGpus, setCustomGpus] = useState<GpuType[]>([]);
  const [clockText, setClockText] = useState('');
  const [xboxToast, setXboxToast] = useState<{ title: string; subtitle: string } | null>(null);

  const [build, setBuild] = useState<PcBuild>(() => {
    const shared = decodeBuildFromHash(window.location.hash);
    if (shared) return shared;
    return autoMatchBuild('r7-9850x3d', 'rx-9070-xt', 'BuildSmart 2026 Apex');
  });

  const [savedBuilds, setSavedBuilds] = useState<PcBuild[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BUILDS_KEY);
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

  // Persist prefs & apply live Xbox CSS focus accent variables
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {}
    document.documentElement.style.setProperty('--xbox-accent', prefs.accentHex);
    document.documentElement.style.setProperty('--xbox-accent-glow', `${prefs.accentHex}88`);
    document.documentElement.lang = prefs.lang;
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BUILDS_KEY, JSON.stringify(savedBuilds));
    } catch {}
  }, [savedBuilds]);

  // Live Xbox Top-Right System Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString(prefs.lang === 'ru' ? 'ru-RU' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, [prefs.lang]);

  // Xbox Guide Hotkey ('G') + Escape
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
        setMirrorModalOpen(false);
        setStoreModal((s) => ({ ...s, open: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (title: string, subtitle: string) => {
    setXboxToast({ title, subtitle });
    setTimeout(() => setXboxToast(null), 3800);
  };

  // Download Zero-Install Standalone Portable .EXE (100% Browser-Independent!)
  const triggerDirectInstall = () => {
    const a = document.createElement('a');
    a.href = DESKTOP_MIRRORS.directInstallerUrl;
    a.download = DESKTOP_MIRRORS.directInstallerName;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    showToast(
      prefs.lang === 'ru' ? 'Portable .EXE загружается!' : 'Portable .EXE Downloading!',
      prefs.lang === 'ru'
        ? `${DESKTOP_MIRRORS.directInstallerName} — без установки и без браузера!`
        : `${DESKTOP_MIRRORS.directInstallerName} — zero install, 100% standalone!`
    );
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
      prefs.lang === 'ru' ? 'Сборка сохранена в My Rigs!' : 'Rig Saved to My Rigs!',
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
        prefs.lang === 'ru' ? 'Ссылка на сборку скопирована!' : 'Share Link Copied!',
        window.location.href.slice(0, 56) + '...'
      );
      setTimeout(() => setShareFeedback(false), 2000);
    }
  };

  const xboxQuickIcons: {
    id: XboxTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    { id: 'home', label: t(prefs.lang, 'navHome'), icon: Home },
    { id: 'builder', label: t(prefs.lang, 'navBuilder'), icon: Cpu },
    { id: 'fps', label: t(prefs.lang, 'navFps'), icon: Gamepad2 },
    { id: 'compare', label: t(prefs.lang, 'navCompare'), icon: Scale },
    { id: 'lab3d', label: t(prefs.lang, 'nav3d'), icon: Box, badge: isDesktop ? 'PRO' : 'EXE' },
    { id: 'advisor', label: t(prefs.lang, 'navAdvisor'), icon: Bot },
    {
      id: 'garage',
      label: t(prefs.lang, 'navGarage'),
      icon: Bookmark,
      badge: savedBuilds.length > 0 ? String(savedBuilds.length) : undefined,
    },
  ];

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative">
      {/* Live Xbox Series X|S Dynamic Floating Background */}
      <XboxDynamicBg
        theme={prefs.xboxTheme}
        spotAccent={activeTab === 'home' ? spotAccent : prefs.accentHex}
        floatIntensity={prefs.floatIntensity}
      />

      {/* Native Frameless Desktop Titlebar (Standalone Electron App Mode) */}
      {window.buildSmartDesktop?.windowControl && (
        <div
          className="h-8 px-4 bg-black/80 border-b border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400 select-none z-50"
          style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
        >
          <span className="flex items-center gap-2 text-emerald-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            BuildSmart Desktop Pro v3.0 • Standalone Native App (Blender 3D Unlocked)
          </span>
          <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
            <button
              onClick={() => window.buildSmartDesktop?.windowControl?.('minimize')}
              className="p-1.5 rounded hover:bg-white/15 text-slate-300 cursor-pointer"
              title="Minimize"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.buildSmartDesktop?.windowControl?.('maximize')}
              className="p-1.5 rounded hover:bg-white/15 text-slate-300 cursor-pointer"
              title="Maximize"
            >
              <Square className="w-3 h-3" />
            </button>
            <button
              onClick={() => window.buildSmartDesktop?.windowControl?.('close')}
              className="p-1.5 rounded hover:bg-rose-500/80 text-slate-300 hover:text-white cursor-pointer"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== XBOX TOP STATUS BAR (1-to-1 Console Header) ==================== */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-2">
        <div className="max-w-[1480px] mx-auto flex items-center justify-between gap-3">
          {/* LEFT: Xbox Profile Sphere + Gamertag + Build Power Score (Opens Xbox Guide!) */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setGuideOpen(true)}
            className="flex items-center gap-3 px-3 py-2 rounded-full xbox-acrylic hover:border-emerald-400/60 transition cursor-pointer shrink-0"
          >
            <div className="relative">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-display font-extrabold text-sm text-black shadow-lg"
                style={{
                  backgroundColor: prefs.accentHex,
                  boxShadow: `0 0 22px ${prefs.accentHex}85`,
                }}
              >
                BS
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#0B0D10]" />
            </div>
            <div className="text-left hidden sm:block pr-2">
              <div className="font-display font-bold text-sm text-white leading-none flex items-center gap-1.5">
                BuildSmart
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded-full">
                  DEC 2026
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-300 mt-1 flex items-center gap-1.5">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-white/15 text-[9px] font-bold text-white">
                  G
                </span>
                <span>{liveAnalysis.powerGamerscore.toLocaleString()}</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400">{isDesktop ? 'Desktop Pro' : 'Guide [G]'}</span>
              </div>
            </div>
          </motion.button>

          {/* CENTER: Iconic Xbox Floating Circular Quick-Icon Navigation Strip */}
          <nav className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full xbox-acrylic min-w-0">
            {xboxQuickIcons.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`relative px-2.5 2xl:px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    active ? 'text-black' : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="xboxCenterPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-full"
                      style={{
                        backgroundColor: prefs.accentHex,
                        boxShadow: `0 0 22px -2px ${prefs.accentHex}`,
                      }}
                    />
                  )}
                  <Icon className={`w-4 h-4 relative z-10 shrink-0 ${active ? 'text-black' : 'text-slate-200'}`} />
                  <span className="relative z-10 hidden xl:inline">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`relative z-10 px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                        active
                          ? 'bg-black/25 text-black'
                          : item.badge === 'EXE'
                          ? 'bg-amber-500/25 text-amber-300'
                          : 'bg-emerald-500/25 text-emerald-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              onClick={() => setGuideOpen(true)}
              title="Customize Xbox OS & Freedom Settings (G)"
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </nav>

          {/* RIGHT: Live Xbox System Clock + Currency + Lang + Direct Install .EXE */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-full xbox-acrylic text-xs font-mono whitespace-nowrap">
              <select
                value={prefs.currency}
                onChange={(e) => setPrefs((p) => ({ ...p, currency: e.target.value as CurrencyCode }))}
                aria-label="Currency"
                className="bg-transparent text-emerald-300 font-bold focus:outline-none cursor-pointer"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#0B0D10] text-white">
                    {c.label}
                  </option>
                ))}
              </select>
              <span className="text-white/20">|</span>
              <button
                onClick={() => setPrefs((p) => ({ ...p, lang: p.lang === 'en' ? 'ru' : 'en' }))}
                className="text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                {prefs.lang.toUpperCase()}
              </button>
              <span className="text-white/20 hidden 2xl:inline">|</span>
              <span className="text-white font-semibold hidden 2xl:inline">{clockText}</span>
            </div>

            {isDesktop ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-semibold whitespace-nowrap">
                <MonitorCheck className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline">{t(prefs.lang, 'desktopActive')}</span>
                <span className="2xl:hidden">Pro</span>
              </span>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={triggerDirectInstall}
                className="px-3.5 py-2 rounded-full font-display font-bold text-xs text-black flex items-center gap-1.5 whitespace-nowrap shadow-lg transition cursor-pointer"
                style={{
                  backgroundColor: prefs.accentHex,
                  boxShadow: `0 0 24px -4px ${prefs.accentHex}`,
                }}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline">{t(prefs.lang, 'downloadExe')}</span>
                <span className="2xl:hidden">.EXE</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Floating Pill Row */}
        <div className="lg:hidden mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
          {xboxQuickIcons.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                  active
                    ? 'bg-emerald-400 border-emerald-300 text-black'
                    : 'xbox-acrylic text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
                {item.id === 'lab3d' && !isDesktop && <Lock className="w-3 h-3" />}
              </button>
            );
          })}
          <button
            onClick={() => setGuideOpen(true)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold xbox-acrylic text-emerald-300 flex items-center gap-1 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            Guide
          </button>
        </div>
      </header>

      {/* ==================== MAIN FLOATING STAGE ==================== */}
      <main className="flex-1 max-w-[1480px] w-full mx-auto px-4 sm:px-6 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {activeTab === 'home' && (
              <XboxHomeView
                build={build}
                prefs={prefs}
                isDesktop={isDesktop}
                onNavigate={setActiveTab}
                onApplyPreset={(cpuId, gpuId, name) =>
                  setBuild(autoMatchBuild(cpuId, gpuId, name, customCpus, customGpus))
                }
                onDirectInstall={triggerDirectInstall}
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
                isDesktop={isDesktop}
                initialProtoId={labProtoId}
                initialHostSpecs={desktopInfo.hostSpecs}
                onOpenMirrorModal={() => setMirrorModalOpen(true)}
                onDirectInstall={triggerDirectInstall}
              />
            )}

            {activeTab === 'advisor' && (
              <SmartAdvisorView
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

      {/* Xbox Achievement-Style Floating Toast Notification */}
      <AnimatePresence>
        {xboxToast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.92 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full xbox-acrylic border border-emerald-400/60 shadow-[0_0_34px_-4px_rgba(34,197,94,0.65)] flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-400 text-black flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="pr-2">
              <div className="font-display font-bold text-sm text-white leading-tight">{xboxToast.title}</div>
              <div className="text-xs text-slate-300">{xboxToast.subtitle}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Xbox Guide Slide-Over Drawer */}
      <XboxGuideDrawer
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        prefs={prefs}
        setPrefs={setPrefs}
        onDirectInstall={triggerDirectInstall}
        onOpenMirrorModal={() => {
          setGuideOpen(false);
          setMirrorModalOpen(true);
        }}
        isDesktop={isDesktop}
        gamerscore={liveAnalysis.powerGamerscore}
      />

      {/* Store Prices & Direct Install Modals */}
      <StoreModal
        open={storeModal.open}
        onClose={() => setStoreModal((s) => ({ ...s, open: false }))}
        partName={storeModal.partName}
        basePriceUsd={storeModal.priceUsd}
        isLegacyOrXeon={storeModal.isLegacy}
        currency={prefs.currency}
        lang={prefs.lang}
      />

      <MirrorDownloadModal
        open={mirrorModalOpen}
        onClose={() => setMirrorModalOpen(false)}
        lang={prefs.lang}
        isDesktop={isDesktop}
        onTriggerDirectInstall={triggerDirectInstall}
      />
    </div>
  );
}

export default App;
