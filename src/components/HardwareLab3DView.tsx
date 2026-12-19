import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  AlertTriangle,
  Box,
  Cpu,
  Download,
  Eye,
  EyeOff,
  Fan,
  Flame,
  Grid,
  Layers,
  Lock,
  Monitor,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { PROTOTYPES_3D } from '../data/prototypes3d';
import { Language, Prototype3D } from '../types/hardware';
import { t } from '../data/i18n';

interface Props {
  lang: Language;
  isDesktop: boolean;
  initialProtoId?: string;
  initialHostSpecs?: {
    hostname: string;
    platform: string;
    cpuModel: string;
    cpuCores: number;
    totalRamGb: number;
    freeRamGb: number;
  };
  onOpenMirrorModal: () => void;
  onDirectInstall: () => void;
}

interface LayerState {
  sealIntact: boolean;
  showBackplate: boolean;
  showShroud: boolean;
  showFans: boolean;
  showHeatsink: boolean;
  showIhs: boolean;
}

export const HardwareLab3DView: React.FC<Props> = ({
  lang,
  isDesktop,
  initialProtoId,
  initialHostSpecs,
  onOpenMirrorModal,
  onDirectInstall,
}) => {
  const [filterCat, setFilterCat] = useState<'ALL' | 'NVIDIA' | 'AMD-GPU' | 'CPU'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(initialProtoId || PROTOTYPES_3D[0].id);

  // 3D interactive states (used in Desktop .exe mode)
  const [explode, setExplode] = useState(0); // 0 to 100
  const [fanRpm, setFanRpm] = useState(1850);
  const [thermalMode, setThermalMode] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [layers, setLayers] = useState<LayerState>({
    sealIntact: true,
    showBackplate: true,
    showShroud: true,
    showFans: true,
    showHeatsink: true,
    showIhs: true,
  });

  const [hostSpecs, setHostSpecs] = useState<{
    hostname: string;
    platform: string;
    cpuModel: string;
    cpuCores: number;
    totalRamGb: number;
    freeRamGb: number;
  } | null>(initialHostSpecs || null);

  useEffect(() => {
    if (initialProtoId && PROTOTYPES_3D.some((p) => p.id === initialProtoId)) {
      setSelectedId(initialProtoId);
    }
  }, [initialProtoId]);

  useEffect(() => {
    if (isDesktop && window.buildSmartDesktop?.getHostSpecs) {
      window.buildSmartDesktop.getHostSpecs().then(setHostSpecs).catch(() => {});
    }
  }, [isDesktop]);

  const filteredProtos = useMemo(() => {
    return PROTOTYPES_3D.filter((p) => {
      if (filterCat === 'NVIDIA') return p.kind === 'gpu' && p.brand === 'NVIDIA';
      if (filterCat === 'AMD-GPU') return p.kind === 'gpu' && p.brand === 'AMD';
      if (filterCat === 'CPU') return p.kind === 'cpu';
      return true;
    });
  }, [filterCat]);

  const activeProto = PROTOTYPES_3D.find((p) => p.id === selectedId) || PROTOTYPES_3D[0];

  const handleSelectProto = (id: string) => {
    setSelectedId(id);
    setExplode(0);
    setLayers({
      sealIntact: true,
      showBackplate: true,
      showShroud: true,
      showFans: true,
      showHeatsink: true,
      showIhs: true,
    });
  };

  const handleDisassembleAll = () => {
    setExplode(100);
    setLayers({
      sealIntact: false,
      showBackplate: true,
      showShroud: false,
      showFans: false,
      showHeatsink: false,
      showIhs: false,
    });
  };

  const handleReassembleAll = () => {
    setExplode(0);
    setLayers({
      sealIntact: true,
      showBackplate: true,
      showShroud: true,
      showFans: true,
      showHeatsink: true,
      showIhs: true,
    });
  };

  // ===================== BROWSER MODE: LOCKED GATE =====================
  if (!isDesktop) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative glass-panel-glow rounded-3xl overflow-hidden border border-amber-400/35"
        >
          {/* Animated Ambient Holographic Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-violet-600/10 to-amber-500/10 pointer-events-none" />
          <div className="absolute -top-32 right-10 w-80 h-80 rounded-full bg-cyan-400/15 blur-3xl animate-pulse-glow pointer-events-none" />
          <div className="absolute -bottom-32 left-10 w-80 h-80 rounded-full bg-violet-500/15 blur-3xl animate-pulse-glow pointer-events-none" />

          {/* Blurred Preview Grid behind the Lock Gate */}
          <div className="p-6 sm:p-10 relative">
            <div className="max-w-3xl mx-auto text-center space-y-5 py-6">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-500/25 via-cyan-500/20 to-violet-500/25 border border-amber-400/50 flex items-center justify-center shadow-[0_0_40px_-8px_rgba(245,158,11,0.55)]"
              >
                <Lock className="w-9 h-9 text-amber-300" />
              </motion.div>

              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                {t(lang, 'lab3dLockedBadge')}
              </div>

              <h1 className="font-display font-bold text-2xl sm:text-4xl text-white leading-tight">
                {t(lang, 'lab3dLockedTitle')}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
                {t(lang, 'lab3dLockedDesc')}
              </p>

              {/* Feature Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {[
                  lang === 'ru' ? '5 прототипов NVIDIA (RTX 5090 / 5080 / 5070 Ti...)' : '5 NVIDIA Prototypes (RTX 5090 / 5080...)',
                  lang === 'ru' ? '5 прототипов AMD (RX 9070 XT / RX 9060 XT...)' : '5 AMD Prototypes (RX 9070 XT / RX 7900 XTX...)',
                  lang === 'ru' ? '6 процессоров (Ryzen 9950X3D, Core Ultra, Xeon, Athlon)' : '6 CPUs (Ryzen 9950X3D, Core Ultra, Xeon, Athlon)',
                  lang === 'ru' ? 'Снятие кулеров, пломб, скальпирование и видеочип' : 'Removable Fans, Warranty Seals, Delid & Die',
                ].map((chip) => (
                  <span
                    key={chip}
                    className="px-3 py-1 rounded-full text-xs bg-slate-900/85 border border-slate-700/80 text-cyan-200"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onDirectInstall}
                  className="px-6 py-3.5 rounded-full font-display font-bold text-sm text-black bg-emerald-400 hover:bg-emerald-300 transition shadow-[0_0_32px_-6px_rgba(34,197,94,0.75)] flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                  {t(lang, 'downloadViaMirror')}
                </motion.button>
                <button
                  onClick={onOpenMirrorModal}
                  className="px-5 py-3.5 rounded-full font-display font-semibold text-xs text-white bg-white/10 hover:bg-white/20 border border-white/20 transition cursor-pointer"
                >
                  {t(lang, 'downloadMirror2')}
                </button>
              </div>
            </div>

            {/* Locked Preview Catalog of all 16 Models */}
            <div className="mt-8 pt-6 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Box className="w-4 h-4 text-cyan-400" />
                  {lang === 'ru'
                    ? 'Что откроется в ПК-версии BuildSmart (.exe) — 16 интерактивных 3D-прототипов'
                    : 'Unlocked Inside BuildSmart Desktop (.exe) — 16 Interactive 3D Prototypes'}
                </h2>
                <span className="text-xs font-mono text-amber-300">LOCKED IN WEB</span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PROTOTYPES_3D.map((proto) => (
                  <button
                    key={proto.id}
                    onClick={onOpenMirrorModal}
                    className="group relative text-left p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-amber-400/50 transition overflow-hidden cursor-pointer"
                  >
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at top right, ${proto.accentColor}22, transparent 70%)`,
                      }}
                    />
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${proto.accentColor}20`,
                          color: proto.accentColor,
                        }}
                      >
                        {proto.kind === 'gpu' ? `${proto.brand} GPU` : `${proto.brand} CPU`}
                      </span>
                      <Lock className="w-3.5 h-3.5 text-amber-400/80" />
                    </div>
                    <div className="font-semibold text-xs text-white truncate">{proto.name}</div>
                    <div className="text-[11px] text-slate-400 mt-1 truncate">
                      {proto.dieName} • {proto.vramOrCache}
                    </div>
                    <div className="mt-2.5 text-[10px] font-mono text-amber-300/90 flex items-center gap-1">
                      <Download className="w-3 h-3" />
                      {lang === 'ru' ? 'Скачайте .exe для 3D-разборки' : 'Download .exe to disassemble'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ===================== DESKTOP .EXE MODE: FULL 3D DISASSEMBLY LAB =====================
  return (
    <div className="space-y-5">
      {/* Desktop Pro Live Host Telemetry Bar */}
      <div className="glass-panel-glow rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl text-white">{t(lang, 'lab3dTitle')}</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                DESKTOP PRO UNLOCKED
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {lang === 'ru'
                ? 'Вращайте 360° мышкой, приближайте колёсиком, снимайте кулеры, срывайте пломбы и изучайте кристаллы!'
                : 'Drag to orbit 360°, scroll to zoom, remove coolers, break warranty seals & inspect silicon dies!'}
            </p>
          </div>
        </div>

        {hostSpecs && (
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs">
            <Monitor className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono text-cyan-300">
                HOST PC: {hostSpecs.hostname} • {hostSpecs.totalRamGb} GB RAM ({hostSpecs.freeRamGb} GB Free)
              </div>
              <div className="text-[11px] text-slate-300 truncate max-w-[280px]">{hostSpecs.cpuModel}</div>
            </div>
          </div>
        )}
      </div>

      {/* Main 12-Col 3D Studio Layout */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left 3 Cols: 16 Prototypes Catalog */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-3.5 space-y-3">
          <div className="grid grid-cols-2 gap-1">
            {(
              [
                { id: 'ALL', label: lang === 'ru' ? 'Все (16)' : 'All (16)' },
                { id: 'NVIDIA', label: 'NVIDIA (5)' },
                { id: 'AMD-GPU', label: 'AMD GPU (5)' },
                { id: 'CPU', label: 'CPU (6)' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCat(cat.id)}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  filterCat === cat.id
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
            {filteredProtos.map((proto) => {
              const active = proto.id === activeProto.id;
              return (
                <button
                  key={proto.id}
                  onClick={() => handleSelectProto(proto.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: `${proto.accentColor}22`, color: proto.accentColor }}
                    >
                      {proto.kind.toUpperCase()} • {proto.brand}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{proto.year}</span>
                  </div>
                  <div className="font-semibold text-xs text-white mt-1 leading-snug">{proto.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">{proto.dieName}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center 6 Cols: Interactive WebGL2 Three.js 3D Viewport */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel-glow rounded-2xl overflow-hidden relative">
            {/* Top HUD Overlay */}
            <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-700/80 pointer-events-auto">
                <div className="font-display font-bold text-sm text-white">{activeProto.name}</div>
                <div className="text-[10px] font-mono text-cyan-300">
                  {activeProto.dieName} • {activeProto.processNode} • {activeProto.dieSizeMm2} mm² • {activeProto.transistorsB}B Tr.
                </div>
              </div>

              <div
                className={`px-3 py-1.5 rounded-xl backdrop-blur-md border text-xs font-mono font-bold flex items-center gap-1.5 ${
                  layers.sealIntact
                    ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-300'
                    : 'bg-rose-950/85 border-rose-500/60 text-rose-300'
                }`}
              >
                {layers.sealIntact ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    {t(lang, 'sealIntact')}
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    {t(lang, 'sealBroken')}
                  </>
                )}
              </div>
            </div>

            {/* Real Three.js 3D Canvas */}
            <HardwareCanvas3D
              prototype={activeProto}
              explode={explode / 100}
              fanRpm={fanRpm}
              thermalMode={thermalMode}
              wireframeMode={wireframeMode}
              autoRotate={autoRotate}
              layers={layers}
            />

            {/* Bottom Quick Toolbar */}
            <div className="p-3 bg-slate-950/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    autoRotate
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  360°
                </button>
                <button
                  onClick={() => setThermalMode((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    thermalMode
                      ? 'bg-orange-500/25 border-orange-400 text-orange-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  {t(lang, 'thermalMode')}
                </button>
                <button
                  onClick={() => setWireframeMode((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    wireframeMode
                      ? 'bg-violet-500/25 border-violet-400 text-violet-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  {t(lang, 'wireframeMode')}
                </button>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={handleDisassembleAll}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 cursor-pointer"
                >
                  {t(lang, 'disassembleAll')}
                </button>
                <button
                  onClick={handleReassembleAll}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 cursor-pointer"
                >
                  {t(lang, 'restoreAll')}
                </button>
              </div>
            </div>
          </div>

          {/* Engineering Hotspots / Component Notes */}
          <div className="glass-panel rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
              {lang === 'ru' ? 'Инженерный разбор компонентов' : 'Component Engineering Notes'}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {activeProto.hotspots.map((hs) => (
                <div key={hs.id} className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
                  <div className="font-semibold text-xs text-white">
                    {lang === 'ru' ? hs.titleRu : hs.titleEn}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {lang === 'ru' ? hs.descRu : hs.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3 Cols: Disassembly & Cooling Controls */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-4 space-y-5">
          {/* Exploded View Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                {t(lang, 'explodedView')}
              </span>
              <span className="font-mono font-bold text-cyan-300">{explode}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Fan RPM Slider (GPUs only) */}
          {activeProto.kind === 'gpu' && (
            <div className="space-y-2 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Fan className="w-4 h-4 text-emerald-400" />
                  {t(lang, 'fanSpeed')}
                </span>
                <span className="font-mono font-bold text-emerald-300">{fanRpm} RPM</span>
              </div>
              <input
                type="range"
                min={0}
                max={3500}
                step={50}
                value={fanRpm}
                onChange={(e) => setFanRpm(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          )}

          {/* Warranty Seal Button */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-mono uppercase text-slate-400">
              {lang === 'ru' ? 'Заводская пломба' : 'Factory Warranty Seal'}
            </div>
            <button
              onClick={() => setLayers((l) => ({ ...l, sealIntact: !l.sealIntact }))}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 transition cursor-pointer ${
                layers.sealIntact
                  ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/50 text-amber-200'
                  : 'bg-rose-500/20 border-rose-500/50 text-rose-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              {layers.sealIntact
                ? t(lang, 'peelSeal')
                : (lang === 'ru' ? 'Вернуть пломбу на место' : 'Restore Warranty Seal')}
            </button>
          </div>

          {/* Individual Layer Toggles */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-mono uppercase text-slate-400">
              {lang === 'ru' ? 'Снятие деталей вручную' : 'Manual Layer Removal'}
            </div>

            {activeProto.kind === 'gpu' ? (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={lang === 'ru' ? 'Вентиляторы (Кулеры)' : 'Cooling Fans'}
                  visible={layers.showFans}
                  onClick={() => setLayers((l) => ({ ...l, showFans: !l.showFans }))}
                />
                <LayerToggleBtn
                  label={lang === 'ru' ? 'Кожух (Shroud)' : 'Shroud Cover'}
                  visible={layers.showShroud}
                  onClick={() => setLayers((l) => ({ ...l, showShroud: !l.showShroud }))}
                />
                <LayerToggleBtn
                  label={lang === 'ru' ? 'Радиатор и теплотрубки' : 'Heatsink & Heatpipes'}
                  visible={layers.showHeatsink}
                  onClick={() => setLayers((l) => ({ ...l, showHeatsink: !l.showHeatsink, sealIntact: false }))}
                />
                <LayerToggleBtn
                  label={lang === 'ru' ? 'Бэкплейт (Backplate)' : 'Metal Backplate'}
                  visible={layers.showBackplate}
                  onClick={() => setLayers((l) => ({ ...l, showBackplate: !l.showBackplate, sealIntact: false }))}
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={lang === 'ru' ? 'Крышка IHS (Скальпировать!)' : 'IHS Heatspreader (Delid!)'}
                  visible={layers.showIhs}
                  onClick={() => setLayers((l) => ({ ...l, showIhs: !l.showIhs, sealIntact: false }))}
                />
                <div className="p-2.5 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-400">
                  {activeProto.hasPins
                    ? (lang === 'ru'
                        ? 'Совет: переверните Athlon мышкой, чтобы увидеть настоящие 3D золотые PGA-ножки!'
                        : 'Tip: Rotate the Athlon upside down to inspect real 3D gold PGA pins!')
                    : (lang === 'ru'
                        ? 'Совет: снимите крышку IHS и поверните процессор, чтобы рассмотреть кристаллы и LGA-площадки!'
                        : 'Tip: Delid the IHS and rotate to inspect the silicon dies and gold LGA pads!')}
                </div>
              </div>
            )}
          </div>

          {/* Tech Spec Box */}
          <div className="pt-3 border-t border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'ru' ? 'Архитектура' : 'Arch'}</span>
              <span className="font-mono text-white">{activeProto.architecture}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'ru' ? 'Техпроцесс' : 'Node'}</span>
              <span className="font-mono text-cyan-300">{activeProto.processNode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'ru' ? 'Память / Кэш' : 'Mem / Cache'}</span>
              <span className="font-mono text-emerald-300">{activeProto.vramOrCache}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">TDP</span>
              <span className="font-mono text-amber-300">{activeProto.tdpW} W</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const LayerToggleBtn: React.FC<{ label: string; visible: boolean; onClick: () => void }> = ({
  label,
  visible,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
      visible
        ? 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-cyan-400/50'
        : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
    }`}
  >
    <span>{label}</span>
    {visible ? <Eye className="w-3.5 h-3.5 text-slate-400" /> : <EyeOff className="w-3.5 h-3.5 text-cyan-300" />}
  </button>
);

// ===================== REAL THREE.JS PROCEDURAL 3D HARDWARE ENGINE =====================
interface CanvasProps {
  prototype: Prototype3D;
  explode: number;
  fanRpm: number;
  thermalMode: boolean;
  wireframeMode: boolean;
  autoRotate: boolean;
  layers: LayerState;
}

const HardwareCanvas3D: React.FC<CanvasProps> = ({
  prototype,
  explode,
  fanRpm,
  thermalMode,
  wireframeMode,
  autoRotate,
  layers,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ explode, fanRpm, thermalMode, wireframeMode, autoRotate, layers });
  stateRef.current = { explode, fanRpm, thermalMode, wireframeMode, autoRotate, layers };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 470;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070B14');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.4, 3.6, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 14;

    // Studio 3-Point Lighting + Brand Rim Light
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    fillLight.position.set(-7, 4, -5);
    scene.add(fillLight);

    const brandLight = new THREE.PointLight(new THREE.Color(prototype.accentColor), 3.2, 16);
    brandLight.position.set(0, 3.2, 3.5);
    scene.add(brandLight);

    // Subtle workbench grid
    const grid = new THREE.GridHelper(16, 24, 0x0ea5e9, 0x1e293b);
    grid.position.y = -2.2;
    scene.add(grid);

    const root = new THREE.Group();
    scene.add(root);

    // Track named layers & animated parts
    const fanRotors: { mesh: THREE.Object3D; dir: number }[] = [];
    const layerGroups: {
      backplate?: THREE.Group;
      pcb?: THREE.Group;
      die?: THREE.Group;
      heatsink?: THREE.Group;
      shroud?: THREE.Group;
      fans?: THREE.Group;
      seal?: THREE.Group;
      ihs?: THREE.Group;
    } = {};

    const accent = new THREE.Color(prototype.accentColor);
    const secondary = new THREE.Color(prototype.secondaryColor);

    const materialsToToggle: THREE.MeshStandardMaterial[] = [];
    const thermalMaterials: { mat: THREE.MeshStandardMaterial; baseColor: THREE.Color; baseEmissive: THREE.Color; hotColor: THREE.Color }[] = [];

    const makeMat = (
      color: THREE.ColorRepresentation,
      metalness = 0.6,
      roughness = 0.35,
      emissive: THREE.ColorRepresentation = 0x000000,
      emissiveIntensity = 0,
      hotHex = 0x1d4ed8
    ) => {
      const m = new THREE.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        emissive,
        emissiveIntensity,
      });
      materialsToToggle.push(m);
      thermalMaterials.push({
        mat: m,
        baseColor: new THREE.Color(color),
        baseEmissive: new THREE.Color(emissive),
        hotColor: new THREE.Color(hotHex),
      });
      return m;
    };

    if (prototype.kind === 'gpu') {
      // ==================== BUILD 3D GPU MODEL ====================
      const cardLen = prototype.fanCount === 3 ? 5.8 : 4.7;
      const cardWid = 2.45;

      // 1. PCB LAYER (Center Y = 0)
      const pcbGroup = new THREE.Group();
      const pcbMat = makeMat(0x0b1320, 0.25, 0.65, 0x000000, 0, 0x1e3a8a);
      const pcbMesh = new THREE.Mesh(new THREE.BoxGeometry(cardLen * 0.88, 0.1, cardWid * 0.92), pcbMat);
      pcbGroup.add(pcbMesh);

      // Gold PCIe x16 edge connector fingers
      const goldMat = makeMat(0xf59e0b, 0.9, 0.2, 0x000000, 0, 0x0ea5e9);
      const pcieTab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.28), pcbMat);
      pcieTab.position.set(-cardLen * 0.12, 0, cardWid * 0.52);
      pcbGroup.add(pcieTab);
      const pcieGold = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.11, 0.16), goldMat);
      pcieGold.position.set(-cardLen * 0.12, 0, cardWid * 0.58);
      pcbGroup.add(pcieGold);

      // I/O Bracket on left edge
      const steelMat = makeMat(0xcbd5e1, 0.85, 0.25, 0x000000, 0, 0x3b82f6);
      const ioBracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, cardWid * 0.98), steelMat);
      ioBracket.position.set(-cardLen * 0.49, 0.15, 0);
      pcbGroup.add(ioBracket);

      // 12V-2x6 Power Connector
      const connMat = makeMat(0x111827, 0.3, 0.7, 0x000000, 0, 0xf97316);
      const powerConn = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.26, 0.28), connMat);
      powerConn.position.set(cardLen * 0.25, 0.15, -cardWid * 0.42);
      pcbGroup.add(powerConn);

      // VRAM Modules surrounding core
      const vramMat = makeMat(0x1e293b, 0.4, 0.4, 0x000000, 0, 0xf97316);
      const vramOffsets = [
        [-0.9, -0.55], [-0.9, 0], [-0.9, 0.55],
        [0.9, -0.55], [0.9, 0], [0.9, 0.55],
        [-0.35, -0.85], [0.35, -0.85],
        [-0.35, 0.85], [0.35, 0.85],
      ];
      for (const [vx, vz] of vramOffsets) {
        const chip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.26), vramMat);
        chip.position.set(vx - 0.3, 0.08, vz);
        pcbGroup.add(chip);
      }

      // VRM Chokes & Capacitors
      const vrmMat = makeMat(0x475569, 0.75, 0.35, 0x000000, 0, 0xeab308);
      for (let i = 0; i < 8; i++) {
        const choke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), vrmMat);
        choke.position.set(1.45, 0.12, -0.85 + i * 0.24);
        pcbGroup.add(choke);
      }
      root.add(pcbGroup);
      layerGroups.pcb = pcbGroup;

      // 2. SILICON GPU DIE LAYER
      const dieGroup = new THREE.Group();
      const substrateMat = makeMat(0x065f46, 0.35, 0.5, 0x000000, 0, 0xef4444);
      const pkg = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 1.15), substrateMat);
      pkg.position.set(-0.3, 0.09, 0);
      dieGroup.add(pkg);

      const siliconMat = makeMat(0x38bdf8, 0.95, 0.08, accent, 0.35, 0xff0000);
      if (prototype.shroudStyle === 'chiplet-amd') {
        // RX 7900 XTX: 1 central GCD + 6 surrounding MCD chiplets!
        const gcd = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.62), siliconMat);
        gcd.position.set(-0.3, 0.14, 0);
        dieGroup.add(gcd);
        const mcdMat = makeMat(0xf43f5e, 0.95, 0.1, 0xef4444, 0.25, 0xff5500);
        for (const side of [-1, 1]) {
          for (let j = -1; j <= 1; j++) {
            const mcd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.18), mcdMat);
            mcd.position.set(-0.3 + side * 0.4, 0.14, j * 0.24);
            dieGroup.add(mcd);
          }
        }
      } else {
        const dieW = prototype.dieSizeMm2 > 550 ? 0.72 : 0.56;
        const dieMesh = new THREE.Mesh(new THREE.BoxGeometry(dieW, 0.09, dieW * 0.92), siliconMat);
        dieMesh.position.set(-0.3, 0.14, 0);
        dieGroup.add(dieMesh);
      }
      root.add(dieGroup);
      layerGroups.die = dieGroup;

      // 3. BACKPLATE LAYER (Bottom Y = -0.22)
      const bpGroup = new THREE.Group();
      const bpMat = makeMat(secondary, 0.75, 0.3, 0x000000, 0, 0x2563eb);
      const bpMesh = new THREE.Mesh(new THREE.BoxGeometry(cardLen, 0.09, cardWid), bpMat);
      bpMesh.position.set(0, -0.2, 0);
      bpGroup.add(bpMesh);

      // Decorative accent bar on backplate
      const bpAccent = makeMat(accent, 0.4, 0.2, accent, 0.85, 0x06b6d4);
      const bpStrip = new THREE.Mesh(new THREE.BoxGeometry(cardLen * 0.55, 0.04, 0.12), bpAccent);
      bpStrip.position.set(-0.3, -0.24, -cardWid * 0.35);
      bpGroup.add(bpStrip);
      root.add(bpGroup);
      layerGroups.backplate = bpGroup;

      // 4. WARRANTY SEAL ("ПЛОМБА") on backplate retention screw
      const sealGroup = new THREE.Group();
      const sealMat = makeMat(0xef4444, 0.3, 0.2, 0xf59e0b, 0.65, 0xfef08a);
      const sealDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24), sealMat);
      sealDisc.position.set(-0.3, -0.27, 0.55);
      sealGroup.add(sealDisc);
      // Also a top-side tamper tab visible from default front angle
      const sealTab = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.26), sealMat);
      sealTab.position.set(-0.3, 0.94, -cardWid * 0.48);
      sealGroup.add(sealTab);
      root.add(sealGroup);
      layerGroups.seal = sealGroup;

      // 5. HEATSINK & COPPER HEATPIPES (Y = +0.42)
      const hsGroup = new THREE.Group();
      const finMat = makeMat(0x94a3b8, 0.85, 0.3, 0x000000, 0, 0xf97316);
      const finCount = 26;
      for (let i = 0; i < finCount; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, cardWid * 0.88), finMat);
        fin.position.set(-cardLen * 0.44 + (i / (finCount - 1)) * cardLen * 0.88, 0.44, 0);
        hsGroup.add(fin);
      }
      // Copper Heatpipes & Vapor Chamber
      const copperMat = makeMat(0xd97706, 0.92, 0.18, 0x000000, 0, 0xff2200);
      const vaporBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.4), copperMat);
      vaporBase.position.set(-0.3, 0.21, 0);
      hsGroup.add(vaporBase);

      for (let p = -2; p <= 2; p++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, cardLen * 0.86, 12), copperMat);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 0.34 + Math.abs(p) * 0.04, p * 0.38);
        hsGroup.add(pipe);
      }
      root.add(hsGroup);
      layerGroups.heatsink = hsGroup;

      // 6. SHROUD LAYER (Y = +0.76)
      const shroudGroup = new THREE.Group();
      const shroudColor = prototype.shroudStyle === 'fe-dual' ? 0x334155 : prototype.shroudStyle === 'blower' ? 0x1e293b : 0x111827;
      const shroudMat = makeMat(shroudColor, 0.72, 0.28, 0x000000, 0, 0x1d4ed8);

      // Top & side rails of shroud
      const railFront = new THREE.Mesh(new THREE.BoxGeometry(cardLen + 0.1, 0.72, 0.22), shroudMat);
      railFront.position.set(0, 0.54, cardWid * 0.48);
      shroudGroup.add(railFront);

      const railBack = new THREE.Mesh(new THREE.BoxGeometry(cardLen + 0.1, 0.72, 0.22), shroudMat);
      railBack.position.set(0, 0.54, -cardWid * 0.48);
      shroudGroup.add(railBack);

      const endCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, cardWid + 0.06), shroudMat);
      endCap.position.set(cardLen * 0.5, 0.54, 0);
      shroudGroup.add(endCap);

      // Glowing RGB / Brand Accent Bar on side of shroud
      const rgbMat = makeMat(accent, 0.2, 0.1, accent, 1.6, 0x00ffff);
      const rgbBar = new THREE.Mesh(new THREE.BoxGeometry(cardLen * 0.72, 0.1, 0.08), rgbMat);
      rgbBar.position.set(0, 0.72, -cardWid * 0.56);
      shroudGroup.add(rgbBar);

      if (prototype.shroudStyle === 'fe-dual') {
        // Signature X-bridge frame for Founders Edition
        const trimMat = makeMat(0xe2e8f0, 0.9, 0.18, 0x000000, 0, 0x60a5fa);
        const bridge1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, cardWid * 1.15), trimMat);
        bridge1.rotation.y = Math.PI / 5;
        bridge1.position.set(0, 0.88, 0);
        shroudGroup.add(bridge1);
        const bridge2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, cardWid * 1.15), trimMat);
        bridge2.rotation.y = -Math.PI / 5;
        bridge2.position.set(0, 0.88, 0);
        shroudGroup.add(bridge2);
      }

      if (prototype.shroudStyle === 'blower') {
        // Enclosed blower plate over left 65%
        const cover = new THREE.Mesh(new THREE.BoxGeometry(cardLen * 0.62, 0.12, cardWid * 0.94), shroudMat);
        cover.position.set(-cardLen * 0.18, 0.84, 0);
        shroudGroup.add(cover);
      }
      root.add(shroudGroup);
      layerGroups.shroud = shroudGroup;

      // 7. SPINNING FANS LAYER (Y = +0.84)
      const fansGroup = new THREE.Group();
      const count = prototype.fanCount || 3;
      const fanRadius = count === 3 ? 0.76 : count === 2 ? 0.92 : 0.78;
      const bladeMat = makeMat(0x1f2937, 0.5, 0.35, 0x000000, 0, 0x38bdf8);
      const ringMat = makeMat(accent, 0.4, 0.2, accent, 0.9, 0x38bdf8);

      for (let f = 0; f < count; f++) {
        const fx =
          count === 1
            ? cardLen * 0.28 // Blower turbine on right side
            : count === 2
            ? (f === 0 ? -1.18 : 1.18)
            : (f - 1) * 1.78;

        // Outer fan ring
        const ring = new THREE.Mesh(new THREE.TorusGeometry(fanRadius + 0.05, 0.045, 12, 36), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(fx, 0.84, 0);
        fansGroup.add(ring);

        // Spinning rotor
        const rotor = new THREE.Group();
        rotor.position.set(fx, 0.84, 0);

        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24), makeMat(0x0f172a, 0.8, 0.2));
        rotor.add(hub);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 20), ringMat);
        rotor.add(cap);

        const bladeNum = count === 1 ? 15 : 9;
        for (let b = 0; b < bladeNum; b++) {
          const angle = (b / bladeNum) * Math.PI * 2;
          const blade = new THREE.Mesh(new THREE.BoxGeometry(fanRadius * 0.78, 0.04, 0.2), bladeMat);
          blade.position.set(Math.cos(angle) * (fanRadius * 0.5), 0, Math.sin(angle) * (fanRadius * 0.5));
          blade.rotation.y = -angle;
          blade.rotation.x = 0.38;
          rotor.add(blade);
        }

        fansGroup.add(rotor);
        // Counter-rotate center fan on 3-fan cards!
        fanRotors.push({ mesh: rotor, dir: count === 3 && f === 1 ? -1 : 1 });
      }
      root.add(fansGroup);
      layerGroups.fans = fansGroup;
    } else {
      // ==================== BUILD 3D CPU MODEL ====================
      const isXeon = prototype.shroudStyle === 'cpu-xeon';
      const isTall = prototype.shroudStyle === 'cpu-lga1851' || prototype.shroudStyle === 'cpu-lga1700';
      const subW = isXeon ? 3.5 : 2.6;
      const subD = isXeon ? 3.9 : isTall ? 3.2 : 2.6;

      // 1. PCB Substrate + Underside Pads / PGA Pins!
      const pcbGroup = new THREE.Group();
      const subColor = prototype.brand === 'Intel' ? (isXeon ? 0x065f46 : 0x0369a1) : 0x047857;
      const subMat = makeMat(subColor, 0.35, 0.45, 0x000000, 0, 0x1d4ed8);
      const substrate = new THREE.Mesh(new THREE.BoxGeometry(subW, 0.16, subD), subMat);
      pcbGroup.add(substrate);

      // Gold Pin-1 alignment triangle
      const goldMat = makeMat(0xfbbf24, 0.92, 0.18, 0x000000, 0, 0x38bdf8);
      const tri = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.24), goldMat);
      tri.position.set(-subW / 2 + 0.22, 0.01, subD / 2 - 0.22);
      pcbGroup.add(tri);

      // Underside: Either Real 3D Gold PGA Pins (AMD Athlon!) OR LGA Gold Contact Pad Matrix!
      if (prototype.hasPins) {
        const pinGeo = new THREE.CylinderGeometry(0.022, 0.018, 0.22, 6);
        const gridN = 12;
        for (let ix = 0; ix < gridN; ix++) {
          for (let iz = 0; iz < gridN; iz++) {
            // Leave center square open like real AM4 PGA
            if (ix >= 4 && ix <= 7 && iz >= 4 && iz <= 7) continue;
            const pin = new THREE.Mesh(pinGeo, goldMat);
            pin.position.set(
              -subW * 0.42 + (ix / (gridN - 1)) * subW * 0.84,
              -0.18,
              -subD * 0.42 + (iz / (gridN - 1)) * subD * 0.84
            );
            pcbGroup.add(pin);
          }
        }
      } else {
        // LGA gold contact pads plate + center SMD array
        const padRing = new THREE.Mesh(new THREE.BoxGeometry(subW * 0.88, 0.04, subD * 0.88), goldMat);
        padRing.position.set(0, -0.09, 0);
        pcbGroup.add(padRing);
        const centerCut = new THREE.Mesh(new THREE.BoxGeometry(subW * 0.38, 0.05, subD * 0.42), subMat);
        centerCut.position.set(0, -0.095, 0);
        pcbGroup.add(centerCut);
      }
      root.add(pcbGroup);
      layerGroups.pcb = pcbGroup;

      // 2. SILICON DIES UNDER IHS!
      const dieGroup = new THREE.Group();
      const siliconMat = makeMat(0x38bdf8, 0.96, 0.06, accent, 0.45, 0xff1100);
      const iodMat = makeMat(0xa855f7, 0.92, 0.1, 0x8b5cf6, 0.35, 0xf97316);

      if (prototype.shroudStyle === 'cpu-am5') {
        // I/O Die + 1 or 2 Zen 5 CCDs
        const iod = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.72), iodMat);
        iod.position.set(0, 0.13, -0.42);
        dieGroup.add(iod);

        const ccdCount = prototype.chipletCount === 3 ? 2 : 1;
        for (let c = 0; c < ccdCount; c++) {
          const ccd = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.48), siliconMat);
          ccd.position.set(ccdCount === 2 ? (c === 0 ? -0.45 : 0.45) : 0, 0.135, 0.45);
          dieGroup.add(ccd);
        }
      } else if (prototype.shroudStyle === 'cpu-lga1851') {
        // 4 Arrow Lake Foveros Tiles
        const tileSpecs = [
          { x: -0.35, z: -0.45, w: 0.9, d: 0.75, mat: siliconMat },
          { x: 0.55, z: -0.45, w: 0.55, d: 0.75, mat: iodMat },
          { x: -0.35, z: 0.45, w: 0.85, d: 0.65, mat: iodMat },
          { x: 0.55, z: 0.45, w: 0.55, d: 0.65, mat: siliconMat },
        ];
        for (const ts of tileSpecs) {
          const tile = new THREE.Mesh(new THREE.BoxGeometry(ts.w, 0.1, ts.d), ts.mat);
          tile.position.set(ts.x, 0.13, ts.z);
          dieGroup.add(tile);
        }
      } else {
        // Monolithic Die (Xeon huge 306mm2, i9-14900K tall, Athlon APU)
        const dw = isXeon ? 1.45 : 0.9;
        const dd = isXeon ? 1.85 : isTall ? 1.55 : 0.95;
        const die = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.11, dd), siliconMat);
        die.position.set(0, 0.13, 0);
        dieGroup.add(die);
      }
      root.add(dieGroup);
      layerGroups.die = dieGroup;

      // 3. DELIDDABLE IHS HEATSPREADER
      const ihsGroup = new THREE.Group();
      const ihsMat = makeMat(0xdbeafe, 0.92, 0.16, 0x000000, 0, 0xf97316);
      const ihsTop = new THREE.Mesh(new THREE.BoxGeometry(subW * 0.78, 0.24, subD * 0.78), ihsMat);
      ihsTop.position.set(0, 0.26, 0);
      ihsGroup.add(ihsTop);

      // Subtle glowing brand accent strip etched on IHS
      const etchMat = makeMat(accent, 0.3, 0.1, accent, 1.1, 0x00ffff);
      const etch = new THREE.Mesh(new THREE.BoxGeometry(subW * 0.48, 0.03, 0.12), etchMat);
      etch.position.set(0, 0.385, -subD * 0.18);
      ihsGroup.add(etch);
      root.add(ihsGroup);
      layerGroups.ihs = ihsGroup;

      // 4. WARRANTY SEAL on CPU edge
      const sealGroup = new THREE.Group();
      const sealMat = makeMat(0xef4444, 0.3, 0.2, 0xf59e0b, 0.7, 0xfef08a);
      const seal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.25), sealMat);
      seal.position.set(subW * 0.34, 0.41, subD * 0.32);
      sealGroup.add(seal);
      root.add(sealGroup);
      layerGroups.seal = sealGroup;
    }

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const s = stateRef.current;

      controls.autoRotate = s.autoRotate;
      controls.autoRotateSpeed = 1.4;
      controls.update();

      // Spin fans according to RPM
      const radPerSec = (s.fanRpm / 60) * Math.PI * 0.45;
      for (const f of fanRotors) {
        f.mesh.rotation.y += radPerSec * dt * f.dir;
      }

      // Apply Exploded View & Layer Visibility smoothly
      const exp = s.explode;
      if (layerGroups.backplate) {
        layerGroups.backplate.visible = s.layers.showBackplate;
        layerGroups.backplate.position.y = THREE.MathUtils.lerp(layerGroups.backplate.position.y, -exp * 1.45, 0.12);
      }
      if (layerGroups.heatsink) {
        layerGroups.heatsink.visible = s.layers.showHeatsink;
        layerGroups.heatsink.position.y = THREE.MathUtils.lerp(layerGroups.heatsink.position.y, exp * 1.1, 0.12);
      }
      if (layerGroups.shroud) {
        layerGroups.shroud.visible = s.layers.showShroud;
        layerGroups.shroud.position.y = THREE.MathUtils.lerp(layerGroups.shroud.position.y, exp * 2.15, 0.12);
      }
      if (layerGroups.fans) {
        layerGroups.fans.visible = s.layers.showFans;
        layerGroups.fans.position.y = THREE.MathUtils.lerp(layerGroups.fans.position.y, exp * 2.95, 0.12);
      }
      if (layerGroups.ihs) {
        layerGroups.ihs.visible = s.layers.showIhs;
        layerGroups.ihs.position.y = THREE.MathUtils.lerp(layerGroups.ihs.position.y, exp * 1.7, 0.12);
      }
      if (layerGroups.seal) {
        // Animate peeling off when sealIntact becomes false
        const targetY = s.layers.sealIntact ? exp * 2.15 : 3.2;
        const targetRot = s.layers.sealIntact ? 0 : 1.1;
        layerGroups.seal.position.y = THREE.MathUtils.lerp(layerGroups.seal.position.y, targetY, 0.12);
        layerGroups.seal.rotation.x = THREE.MathUtils.lerp(layerGroups.seal.rotation.x, targetRot, 0.12);
        layerGroups.seal.visible = s.layers.sealIntact || layerGroups.seal.position.y < 2.9;
      }

      // Apply Wireframe & Thermal Vision Mode
      for (const mat of materialsToToggle) {
        mat.wireframe = s.wireframeMode;
      }
      for (const tm of thermalMaterials) {
        if (s.thermalMode) {
          tm.mat.color.lerp(tm.hotColor, 0.15);
          tm.mat.emissive.lerp(tm.hotColor, 0.15);
          tm.mat.emissiveIntensity = 0.65;
        } else {
          tm.mat.color.lerp(tm.baseColor, 0.15);
          tm.mat.emissive.lerp(tm.baseEmissive, 0.15);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [prototype.id]);

  return <div ref={containerRef} className="w-full h-[470px] cursor-grab active:cursor-grabbing" />;
};
