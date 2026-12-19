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
} from 'lucide-react';
import { Language } from '../types/hardware';
import { DESKTOP_MIRRORS } from '../utils/autoMatch';
import { t } from '../data/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  lang: Language;
  isDesktop: boolean;
}

export const MirrorDownloadModal: React.FC<Props> = ({ open, onClose, lang, isDesktop }) => {
  const [downloadingMirror, setDownloadingMirror] = useState<number | null>(null);

  const handleDownload = (mirrorNum: number, url: string) => {
    setDownloadingMirror(mirrorNum);
    if (window.buildSmartDesktop?.openExternal) {
      window.buildSmartDesktop.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    setTimeout(() => setDownloadingMirror(null), 2600);
  };

  const features = [
    {
      ru: 'Сборщик ПК, автоподбор сокета, цены магазинов',
      en: 'PC Builder, Auto-Socket Match, Official Store Prices',
      web: true,
      desktop: true,
    },
    {
      ru: 'Калькулятор FPS в 14 играх + Сравнение и Бенчмарки',
      en: '14-Game FPS Simulator + Head-to-Head Comparator',
      web: true,
      desktop: true,
    },
    {
      ru: 'Полная 3D-разборка видеокарт (5 NVIDIA + 5 AMD, RTX 50 & RX 9000)',
      en: 'Full 3D GPU Disassembly (5 NVIDIA + 5 AMD, RTX 50 & RX 9000)',
      web: false,
      desktop: true,
    },
    {
      ru: '3D-разборка процессоров (Core Ultra, Ryzen 9000X3D, Xeon, Athlon)',
      en: '3D CPU Delidding & Pin Inspection (Core Ultra, Ryzen, Xeon, Athlon)',
      web: false,
      desktop: true,
    },
    {
      ru: 'Снятие кулеров, срыв пломб, осмотр видеочипов и тепловизор',
      en: 'Removable Coolers, Peeling Warranty Seals, Die & Thermal Vision',
      web: false,
      desktop: true,
    },
    {
      ru: 'Оффлайн-режим + чтение реального железа вашего ПК',
      en: 'Offline Mode + Live Local Hardware Telemetry',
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
            className="glass-panel-glow w-full max-w-3xl rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="relative p-6 border-b border-slate-800/80 bg-gradient-to-r from-cyan-500/15 via-emerald-500/10 to-violet-500/15">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-emerald-300 text-xs font-mono mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                {isDesktop
                  ? (lang === 'ru' ? 'ВЫ УЖЕ В ПК-ВЕРСИИ PRO' : 'DESKTOP PRO ALREADY ACTIVE')
                  : 'WINDOWS 10 / 11 (x64) • MIRROR DOWNLOAD'}
              </div>
              <h2 className="font-display font-bold text-2xl text-white">
                {t(lang, 'mirrorModalTitle')}
              </h2>
              <p className="text-sm text-slate-300 mt-1">{t(lang, 'mirrorModalSub')}</p>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
              {/* Download Mirror Cards */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleDownload(1, DESKTOP_MIRRORS.mirror1Url)}
                  className="group relative flex flex-col items-start text-left p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/15 border border-cyan-400/45 hover:border-cyan-300 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-400/20 text-cyan-200 text-[11px] font-mono font-semibold">
                      MIRROR 1 • PRIMARY CDN
                    </span>
                    <Download className="w-5 h-5 text-cyan-300 group-hover:translate-y-0.5 transition" />
                  </div>
                  <div className="font-display font-bold text-base text-white">
                    {DESKTOP_MIRRORS.fileName}
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    {downloadingMirror === 1
                      ? (lang === 'ru' ? 'Открываем зеркало загрузки...' : 'Opening mirror download...')
                      : (lang === 'ru'
                          ? `Прямая установка Portable .exe (~${DESKTOP_MIRRORS.estimatedSizeMb} МБ) • GitHub Releases`
                          : `Direct Portable .exe (~${DESKTOP_MIRRORS.estimatedSizeMb} MB) • GitHub Releases`)}
                  </div>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleDownload(2, DESKTOP_MIRRORS.mirror2Url)}
                  className="group flex flex-col items-start text-left p-4 rounded-xl bg-slate-900/75 border border-slate-700/80 hover:border-violet-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 text-[11px] font-mono font-semibold">
                      MIRROR 2 • RELEASES PAGE
                    </span>
                    <ExternalLink className="w-5 h-5 text-violet-300 group-hover:translate-x-0.5 transition" />
                  </div>
                  <div className="font-display font-bold text-base text-white">
                    {lang === 'ru' ? 'Все релизы и архивы (.exe)' : 'All Releases & Archives (.exe)'}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {downloadingMirror === 2
                      ? (lang === 'ru' ? 'Переход на резервное зеркало...' : 'Opening fallback mirror...')
                      : (lang === 'ru'
                          ? 'Резервное зеркало GitHub • История версий + контрольные суммы'
                          : 'Fallback GitHub Mirror • Release notes + checksums')}
                  </div>
                </motion.button>
              </div>

              {/* Meta strip */}
              <div className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  {lang === 'ru' ? 'Проверено • Без рекламы' : 'Verified • Ad-Free'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  Windows 10 / 11 (x64)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Box className="w-4 h-4 text-violet-400" />
                  WebGL2 / Three.js 3D Engine
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-amber-400" />
                  v{DESKTOP_MIRRORS.version} ({DESKTOP_MIRRORS.releaseDate})
                </span>
              </div>

              {/* Comparison Table */}
              <div>
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  {t(lang, 'webVsDesktop')}
                </h3>
                <div className="rounded-xl border border-slate-800 overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-400 border-b border-slate-800">
                    <div className="col-span-7">{lang === 'ru' ? 'Возможность' : 'Feature'}</div>
                    <div className="col-span-2 text-center">{lang === 'ru' ? 'Браузер' : 'Web'}</div>
                    <div className="col-span-3 text-center text-cyan-300">{lang === 'ru' ? 'ПК-версия .EXE' : 'Desktop .EXE'}</div>
                  </div>
                  {features.map((f, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-12 items-center px-4 py-2.5 text-xs border-b last:border-b-0 border-slate-800/70 bg-slate-950/40"
                    >
                      <div className="col-span-7 text-slate-200 pr-2">{lang === 'ru' ? f.ru : f.en}</div>
                      <div className="col-span-2 flex justify-center">
                        {f.web ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-mono">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="col-span-3 flex justify-center">
                        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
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
