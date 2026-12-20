import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  HardDrive,
  Lock,
  Monitor,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { Language } from '../types/hardware';
import { DESKTOP_MIRRORS } from '../utils/autoMatch';
import { t } from '../data/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  lang: Language;
  isDesktop: boolean;
  onTriggerDirectInstall: () => void;
}

export const MirrorDownloadModal: React.FC<Props> = ({
  open,
  onClose,
  lang,
  isDesktop,
  onTriggerDirectInstall,
}) => {
  const [downloaded, setDownloaded] = useState(false);
  const isRu = lang === 'ru';

  const handleDirectClick = () => {
    onTriggerDirectInstall();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3500);
  };

  const handleMirror2 = () => {
    if (window.buildSmartDesktop?.openExternal) {
      window.buildSmartDesktop.openExternal(DESKTOP_MIRRORS.offlinePortableUrl);
    } else {
      window.open(DESKTOP_MIRRORS.offlinePortableUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const features = [
    {
      ru: 'Xbox-дашборд, сборщик ПК, цены Dec 2026, свои детали и цены',
      en: 'Xbox Dashboard, PC Builder, Dec 2026 Street Prices, Custom Parts',
      web: true,
      desktop: true,
    },
    {
      ru: 'FPS Арена (720p–8K, Ultrawide, свои игры) + Сравнение VS',
      en: 'FPS Arena (720p–8K, Ultrawide, Custom Games) + VS Benchmarks',
      web: true,
      desktop: true,
    },
    {
      ru: '1:1 3D-разборка видеокарт ASUS (ROG Astral, Strix, TUF, PRIME) с пломбой на винте бэкплейта',
      en: '1:1 3D ASUS GPU Disassembly (ROG Astral, Strix, TUF, PRIME) with Real Backplate Screw Seal',
      web: false,
      desktop: true,
    },
    {
      ru: '1:1 3D процессоры (AM5, LGA1851, Xeon, Athlon PGA) + Матплата, ОЗУ, SSD, БП с OLED и Корпус!',
      en: '1:1 3D CPUs (AM5, LGA1851, Xeon, Athlon PGA) + Motherboard, RAM, NVMe SSD, OLED PSU & Case!',
      web: false,
      desktop: true,
    },
    {
      ru: 'Снятие кулеров, стёкол, радиаторов, срыв пломб, осмотр чипов и тепловизор',
      en: 'Removable Fans, Glass, Heatsinks, Peeling Warranty Seals, Silicon Dies & Thermal Mode',
      web: false,
      desktop: true,
    },
    {
      ru: 'Без установки (Portable .EXE) • 100% независимо от браузера • работает оффлайн',
      en: 'Zero-Install Portable .EXE • 100% Browser-Independent • Works Completely Offline',
      web: false,
      desktop: true,
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 310, damping: 27 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="glass-panel-glow w-full max-w-3xl rounded-3xl overflow-hidden"
          >
            <div className="relative p-6 border-b border-white/10 bg-gradient-to-r from-emerald-500/20 via-cyan-500/10 to-violet-500/15">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 text-xs font-mono mb-2">
                <Zap className="w-3.5 h-3.5" />
                {isDesktop
                  ? (isRu ? 'ПОРТАТИВНАЯ ПК-ВЕРСИЯ PRO УЖЕ АКТИВНА' : 'STANDALONE PORTABLE PRO ALREADY ACTIVE')
                  : (isRu ? 'БЕЗ УСТАНОВКИ • НЕЗАВИСИМОЕ PORTABLE .EXE ПРИЛОЖЕНИЕ' : 'ZERO-INSTALL • 100% BROWSER-INDEPENDENT PORTABLE .EXE')}
              </div>
              <h2 className="font-display font-bold text-2xl text-white">
                {t(lang, 'mirrorModalTitle')}
              </h2>
              <p className="text-sm text-slate-300 mt-1">{t(lang, 'mirrorModalSub')}</p>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
              <div className="grid sm:grid-cols-2 gap-3.5">
                {/* PRIMARY: ZERO-INSTALL STANDALONE PORTABLE .EXE */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDirectClick}
                  className="group relative flex flex-col items-start text-left p-5 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/15 border-2 border-emerald-400/70 hover:border-emerald-300 transition shadow-[0_0_30px_-8px_rgba(34,197,94,0.6)] cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-black text-[10px] font-mono font-extrabold">
                      {isRu ? 'БЕЗ УСТАНОВКИ • PORTABLE .EXE' : 'ZERO-INSTALL • PORTABLE .EXE'}
                    </span>
                    <Download className="w-5 h-5 text-emerald-300 group-hover:translate-y-0.5 transition" />
                  </div>
                  <div className="font-display font-bold text-base text-white">
                    {DESKTOP_MIRRORS.directInstallerName}
                  </div>
                  <div className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                    {downloaded
                      ? (isRu
                          ? 'Загрузка началась! Просто дважды кликните BuildSmart-Portable-2026.exe — установка не требуется.'
                          : 'Download started! Just double-click BuildSmart-Portable-2026.exe — zero installation required.')
                      : (isRu
                          ? `Полностью автономное ПК-приложение (~${DESKTOP_MIRRORS.offlinePortableSizeMb} МБ) БЕЗ установки и БЕЗ браузера — все 15 1:1 Blender-моделей уже внутри!`
                          : `100% browser-independent standalone Windows app (~${DESKTOP_MIRRORS.offlinePortableSizeMb} MB) with ZERO installation — all 15 1:1 Blender 3D models bundled offline!`)}
                  </div>
                </motion.button>

                {/* SECONDARY: GITHUB RELEASES MIRROR */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleMirror2}
                  className="group flex flex-col items-start text-left p-5 rounded-2xl bg-white/[0.04] border border-white/15 hover:border-violet-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-mono font-bold">
                      MIRROR 2 • GITHUB RELEASES
                    </span>
                    <ExternalLink className="w-5 h-5 text-violet-300 group-hover:translate-x-0.5 transition" />
                  </div>
                  <div className="font-display font-bold text-base text-white">
                    {isRu ? 'Зеркало GitHub Releases + Исходный код' : 'GitHub Releases Mirror + Source Code'}
                  </div>
                  <div className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {isRu
                      ? 'Резервная страница релизов GitHub, история версий, скрипты Blender 5.3 и сборка Electron.'
                      : 'Backup GitHub Releases page, version history, Blender 5.3 scripts & Electron source.'}
                  </div>
                </motion.button>
              </div>

              <div className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  {isRu ? '100% Без браузера • Без установки' : '100% Browser-Free • Zero Install'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  Windows 10 / 11 (x64 Portable)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Box className="w-4 h-4 text-violet-400" />
                  15 Blender 1:1 3D Models
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-amber-400" />
                  v{DESKTOP_MIRRORS.version} ({DESKTOP_MIRRORS.releaseDate})
                </span>
              </div>

              <div>
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  {t(lang, 'webVsDesktop')}
                </h3>
                <div className="rounded-2xl border border-white/10 overflow-hidden">
                  <div className="grid grid-cols-12 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-slate-400 border-b border-white/10">
                    <div className="col-span-7">{isRu ? 'Возможность' : 'Feature'}</div>
                    <div className="col-span-2 text-center">{isRu ? 'Браузер' : 'Web'}</div>
                    <div className="col-span-3 text-center text-emerald-300">{isRu ? 'ПК-версия .EXE' : 'Desktop .EXE'}</div>
                  </div>
                  {features.map((f, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-12 items-center px-4 py-2.5 text-xs border-b last:border-b-0 border-white/5 bg-black/25"
                    >
                      <div className="col-span-7 text-slate-200 pr-2">{isRu ? f.ru : f.en}</div>
                      <div className="col-span-2 flex justify-center">
                        {f.web ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                        )}
                      </div>
                      <div className="col-span-3 flex justify-center">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
