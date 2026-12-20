import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  AlertTriangle,
  Box,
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
  const isRu = lang === 'ru';
  const [filterCat, setFilterCat] = useState<'ALL' | 'NVIDIA' | 'AMD-GPU' | 'CPU' | 'BOARD' | 'POWER'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(initialProtoId || PROTOTYPES_3D[0].id);

  const [explode, setExplode] = useState(0);
  const [fanRpm, setFanRpm] = useState(1950);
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

  const [hostSpecs, setHostSpecs] = useState(initialHostSpecs || null);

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
      if (filterCat === 'BOARD') return p.kind === 'mobo' || p.kind === 'ram' || p.kind === 'ssd';
      if (filterCat === 'POWER') return p.kind === 'psu' || p.kind === 'case';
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

  // ===================== BROWSER MODE: LOCKED GATE WITH REAL BLENDER RENDERS =====================
  if (!isDesktop) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative glass-panel-glow rounded-3xl overflow-hidden border border-amber-400/35 p-6 sm:p-10"
        >
          <div className="max-w-3xl mx-auto text-center space-y-5 py-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
              <Lock className="w-8 h-8 text-amber-300" />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {t(lang, 'lab3dLockedBadge')} • BLENDER 5.3 PBR MODELS
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-4xl text-white leading-tight">
              {t(lang, 'lab3dLockedTitle')}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {t(lang, 'lab3dLockedDesc')}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onDirectInstall}
                className="px-6 py-3.5 rounded-full font-display font-bold text-sm text-black bg-emerald-400 hover:bg-emerald-300 transition shadow-[0_0_28px_-6px_rgba(34,197,94,0.75)] flex items-center gap-2 cursor-pointer"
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

          {/* Real Blender-Rendered 2D Preview Grid of All ASUS & CPU Models */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Box className="w-4 h-4 text-emerald-400" />
                {isRu
                  ? 'Реальные 3D-модели из Blender внутри ПК-приложения (.exe)'
                  : 'Real Textured Blender 3D Models Unlocked Inside Desktop App (.exe)'}
              </h2>
              <span className="text-[11px] font-mono text-amber-300">LOCKED IN WEB</span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {PROTOTYPES_3D.map((proto) => (
                <button
                  key={proto.id}
                  onClick={onOpenMirrorModal}
                  className="group text-left p-3.5 rounded-2xl xbox-tile overflow-hidden cursor-pointer flex flex-col justify-between"
                >
                  <div className="h-28 w-full rounded-xl bg-black/45 border border-white/10 mb-3 flex items-center justify-center relative overflow-hidden">
                    <img
                      src={proto.renderUrl}
                      alt={proto.name}
                      className="w-[88%] h-[88%] object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.85)] group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute top-2 right-2 p-1 rounded-full bg-black/75 border border-amber-400/40 text-amber-300">
                      <Lock className="w-3 h-3" />
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono font-bold" style={{ color: proto.accentColor }}>
                      {proto.asusEdition || `${proto.brand} ${proto.kind.toUpperCase()}`}
                    </div>
                    <div className="font-semibold text-xs text-white truncate mt-0.5">{proto.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 truncate">{proto.dieName} • {proto.vramOrCache}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ===================== DESKTOP .EXE MODE: REAL BLENDER GLB 3D DISASSEMBLY LAB =====================
  return (
    <div className="space-y-5">
      <div className="glass-panel-glow rounded-3xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl text-white">{t(lang, 'lab3dTitle')}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                BLENDER GLB • DESKTOP PRO
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isRu
                ? '1:1 модели из Blender 5.3: видеокарты ASUS (с пломбой на винте бэкплейта!), процессоры, матплата, ОЗУ, SSD, БП с OLED и корпус!'
                : '1:1 Blender 5.3 models: ASUS GPUs (real backplate screw seal!), CPUs, Motherboard, RAM, NVMe SSD, OLED PSU & Panoramic Case!'}
            </p>
          </div>
        </div>

        {hostSpecs && (
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-black/50 border border-white/10 text-xs">
            <Monitor className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono text-emerald-300">
                {hostSpecs.hostname} • {hostSpecs.totalRamGb} GB RAM ({hostSpecs.freeRamGb} GB Free)
              </div>
              <div className="text-[11px] text-slate-300 truncate max-w-[260px]">{hostSpecs.cpuModel}</div>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left 3 Cols: Blender Model Selector with 2D Thumbnails */}
        <div className="lg:col-span-3 glass-panel rounded-3xl p-3.5 space-y-3">
          <div className="grid grid-cols-2 gap-1">
            {(
              [
                { id: 'ALL', label: `All (${PROTOTYPES_3D.length})` },
                { id: 'NVIDIA', label: 'ASUS NVIDIA' },
                { id: 'AMD-GPU', label: 'ASUS PRIME' },
                { id: 'CPU', label: 'CPUs (5)' },
                { id: 'BOARD', label: 'MB/RAM/SSD' },
                { id: 'POWER', label: 'PSU / Case' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCat(cat.id)}
                className={`py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                  filterCat === cat.id
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    : 'bg-black/35 text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredProtos.map((proto) => {
              const active = proto.id === activeProto.id;
              return (
                <button
                  key={proto.id}
                  onClick={() => handleSelectProto(proto.id)}
                  className={`w-full text-left p-2 rounded-2xl border transition cursor-pointer flex items-center gap-2.5 ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-400/70'
                      : 'bg-black/30 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="w-14 h-10 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center shrink-0">
                    <img src={proto.renderUrl} alt={proto.name} className="w-[92%] h-[92%] object-contain" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono font-bold" style={{ color: proto.accentColor }}>
                      {proto.asusEdition || `${proto.brand} ${proto.kind.toUpperCase()}`}
                    </div>
                    <div className="font-semibold text-xs text-white truncate">{proto.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{proto.dieName}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center 6 Cols: Real Blender GLB WebGL2 Viewport */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel-glow rounded-3xl overflow-hidden relative">
            <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="px-3.5 py-2 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 pointer-events-auto">
                <div className="font-display font-bold text-sm text-white">{activeProto.name}</div>
                <div className="text-[10px] font-mono text-emerald-300">
                  {activeProto.dieName} • {activeProto.processNode} • {activeProto.dieSizeMm2} mm² • {activeProto.transistorsB}B Tr.
                </div>
              </div>

              <div
                className={`px-3 py-1.5 rounded-full backdrop-blur-md border text-xs font-mono font-bold flex items-center gap-1.5 ${
                  layers.sealIntact
                    ? 'bg-emerald-950/85 border-emerald-400/50 text-emerald-300'
                    : 'bg-rose-950/90 border-rose-500/60 text-rose-300'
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

            <BlenderModelViewport3D
              prototype={activeProto}
              explode={explode / 100}
              fanRpm={fanRpm}
              thermalMode={thermalMode}
              wireframeMode={wireframeMode}
              autoRotate={autoRotate}
              layers={layers}
            />

            <div className="p-3 bg-black/75 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    autoRotate
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  360°
                </button>
                <button
                  onClick={() => setThermalMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    thermalMode
                      ? 'bg-orange-500/25 border-orange-400 text-orange-200'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  {t(lang, 'thermalMode')}
                </button>
                <button
                  onClick={() => setWireframeMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                    wireframeMode
                      ? 'bg-violet-500/25 border-violet-400 text-violet-200'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  {t(lang, 'wireframeMode')}
                </button>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={handleDisassembleAll}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 cursor-pointer"
                >
                  {t(lang, 'disassembleAll')}
                </button>
                <button
                  onClick={handleReassembleAll}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 cursor-pointer"
                >
                  {t(lang, 'restoreAll')}
                </button>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-4 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              {isRu ? 'Инженерный разбор модели' : 'Hardware Engineering Notes'}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {activeProto.hotspots.map((hs) => (
                <div key={hs.id} className="p-3 rounded-2xl bg-black/40 border border-white/10">
                  <div className="font-semibold text-xs text-white">
                    {isRu ? hs.titleRu : hs.titleEn}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {isRu ? hs.descRu : hs.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3 Cols: Disassembly Controls */}
        <div className="lg:col-span-3 glass-panel rounded-3xl p-4 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-400" />
                {t(lang, 'explodedView')}
              </span>
              <span className="font-mono font-bold text-emerald-300">{explode}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          {(activeProto.kind === 'gpu' || activeProto.kind === 'psu' || activeProto.kind === 'case') && (
            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Fan className="w-4 h-4 text-cyan-400" />
                  {t(lang, 'fanSpeed')}
                  {activeProto.hasRearFan && <span className="text-[10px] text-cyan-300">(4×)</span>}
                  {activeProto.kind === 'case' && <span className="text-[10px] text-cyan-300">(4× ARGB)</span>}
                  {activeProto.kind === 'psu' && <span className="text-[10px] text-cyan-300">(135mm)</span>}
                </span>
                <span className="font-mono font-bold text-cyan-300">{fanRpm} RPM</span>
              </div>
              <input
                type="range"
                min={0}
                max={3500}
                step={50}
                value={fanRpm}
                onChange={(e) => setFanRpm(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          )}

          {activeProto.kind !== 'ram' && activeProto.kind !== 'case' && (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-[11px] font-mono uppercase text-slate-400">
                {activeProto.kind === 'gpu'
                  ? (isRu ? 'Пломба на винте бэкплейта (1:1)' : 'Backplate Screw Seal (1:1)')
                  : (isRu ? 'Заводская пломба' : 'Factory Warranty Seal')}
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
                  : (isRu ? 'Вернуть пломбу' : 'Restore Warranty Seal')}
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="text-[11px] font-mono uppercase text-slate-400">
              {isRu ? 'Снятие деталей' : 'Remove Individual Layers'}
            </div>

            {activeProto.kind === 'gpu' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={activeProto.hasRearFan ? (isRu ? 'Кулеры (3 спереди + 1 сзади)' : 'Quad Cooling Fans (3+1)') : (isRu ? 'Вентиляторы (Кулеры)' : 'Cooling Fans')}
                  visible={layers.showFans}
                  onClick={() => setLayers((l) => ({ ...l, showFans: !l.showFans }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Кожух (Sculpted Shroud)' : 'Sculpted ASUS Shroud'}
                  visible={layers.showShroud}
                  onClick={() => setLayers((l) => ({ ...l, showShroud: !l.showShroud }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Радиатор и изогнутые трубки' : 'Heatsink & S-Bent Pipes'}
                  visible={layers.showHeatsink}
                  onClick={() => setLayers((l) => ({ ...l, showHeatsink: !l.showHeatsink, sealIntact: false }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Металлический бэкплейт' : 'Metal Backplate'}
                  visible={layers.showBackplate}
                  onClick={() => setLayers((l) => ({ ...l, showBackplate: !l.showBackplate, sealIntact: false }))}
                />
              </div>
            )}

            {activeProto.kind === 'cpu' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={isRu ? 'Крышка IHS (Скальпировать!)' : 'Nickel IHS (Delid!)'}
                  visible={layers.showIhs}
                  onClick={() => setLayers((l) => ({ ...l, showIhs: !l.showIhs, sealIntact: false }))}
                />
              </div>
            )}

            {activeProto.kind === 'mobo' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={isRu ? 'Броня VRM + Polymo II + трубка' : 'VRM Armor + Polymo II'}
                  visible={layers.showShroud}
                  onClick={() => setLayers((l) => ({ ...l, showShroud: !l.showShroud }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Радиаторы M.2 и чипсета X870E' : 'M.2 & X870E Heatsinks'}
                  visible={layers.showHeatsink}
                  onClick={() => setLayers((l) => ({ ...l, showHeatsink: !l.showHeatsink, sealIntact: false }))}
                />
              </div>
            )}

            {activeProto.kind === 'ram' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={isRu ? 'Радиаторы Trident Z5 + RGB' : 'Trident Z5 Heatspreaders'}
                  visible={layers.showShroud}
                  onClick={() => setLayers((l) => ({ ...l, showShroud: !l.showShroud }))}
                />
              </div>
            )}

            {activeProto.kind === 'ssd' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={isRu ? 'Радиатор 990 PRO + RGB' : 'Shark-Fin Heatsink + RGB'}
                  visible={layers.showHeatsink}
                  onClick={() => setLayers((l) => ({ ...l, showHeatsink: !l.showHeatsink, sealIntact: false }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Нижняя термопластина' : 'Bottom Thermal Plate'}
                  visible={layers.showBackplate}
                  onClick={() => setLayers((l) => ({ ...l, showBackplate: !l.showBackplate }))}
                />
              </div>
            )}

            {activeProto.kind === 'psu' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={isRu ? 'Вентилятор 135мм Axial-tech' : '135mm Axial-Tech Fan'}
                  visible={layers.showFans}
                  onClick={() => setLayers((l) => ({ ...l, showFans: !l.showFans }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Верхняя крышка + OLED-экран' : 'Top Cover & Magnetic OLED'}
                  visible={layers.showShroud}
                  onClick={() => setLayers((l) => ({ ...l, showShroud: !l.showShroud, sealIntact: false }))}
                />
                <LayerToggleBtn
                  label={isRu ? 'Внутренние GaN-радиаторы' : 'Internal GaN Heatsinks'}
                  visible={layers.showHeatsink}
                  onClick={() => setLayers((l) => ({ ...l, showHeatsink: !l.showHeatsink }))}
                />
              </div>
            )}

            {activeProto.kind === 'case' && (
              <div className="space-y-1.5">
                <LayerToggleBtn
                  label={isRu ? '3× Панорамные стёкла' : '3-Sided Tempered Glass'}
                  visible={layers.showShroud}
                  onClick={() => setLayers((l) => ({ ...l, showShroud: !l.showShroud }))}
                />
                <LayerToggleBtn
                  label={isRu ? '4× Корпусных ARGB кулера' : '4× Chassis ARGB Fans'}
                  visible={layers.showFans}
                  onClick={() => setLayers((l) => ({ ...l, showFans: !l.showFans }))}
                />
              </div>
            )}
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
        ? 'bg-black/40 border-white/15 text-slate-200 hover:border-emerald-400/50'
        : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
    }`}
  >
    <span>{label}</span>
    {visible ? <Eye className="w-3.5 h-3.5 text-slate-400" /> : <EyeOff className="w-3.5 h-3.5 text-emerald-300" />}
  </button>
);

// ===================== DYNAMIC CANVAS TEXTURE FOR MODEL NAMEPLATE =====================
function createDynamicNameplateTexture(title: string, sub: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090B10';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = accentHex;
  ctx.fillRect(10, 6, 492, 6);
  ctx.fillRect(10, 116, 492, 6);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px "Space Grotesk", "Segoe UI", sans-serif';
  ctx.fillText(title, 22, 62);
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.fillText(sub, 22, 100);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

// ===================== REAL BLENDER GLB 3D ENGINE =====================
interface CanvasProps {
  prototype: Prototype3D;
  explode: number;
  fanRpm: number;
  thermalMode: boolean;
  wireframeMode: boolean;
  autoRotate: boolean;
  layers: LayerState;
}

const BlenderModelViewport3D: React.FC<CanvasProps> = ({
  prototype,
  explode,
  fanRpm,
  thermalMode,
  wireframeMode,
  autoRotate,
  layers,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const stateRef = useRef({ explode, fanRpm, thermalMode, wireframeMode, autoRotate, layers });
  stateRef.current = { explode, fanRpm, thermalMode, wireframeMode, autoRotate, layers };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setLoading(true);

    const width = container.clientWidth || 640;
    const height = 470;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080A0E');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    if (prototype.kind === 'case') {
      camera.position.set(6.8, 3.8, 7.6);
    } else if (prototype.kind === 'mobo') {
      camera.position.set(5.4, 5.8, 6.2);
    } else if (prototype.kind === 'cpu') {
      camera.position.set(3.6, 3.6, 4.2);
    } else {
      camera.position.set(5.4, 3.8, 6.2);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 14;

    // 3-Point Studio Lighting matching our Blender render setup
    scene.add(new THREE.AmbientLight(0xe2e8f0, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(6, 9, 7);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x7dd3fc, 1.2);
    fill.position.set(-7, 4, -5);
    scene.add(fill);
    const rim = new THREE.PointLight(new THREE.Color(prototype.accentColor), 3.4, 18);
    rim.position.set(0, 3.5, 4.2);
    scene.add(rim);

    const grid = new THREE.GridHelper(16, 24, 0x22c55e, 0x1e293b);
    grid.position.y = -2.2;
    scene.add(grid);

    // Track Blender GLB named layer objects & base Y positions
    const layerMap: Record<string, { obj: THREE.Object3D; baseY: number }> = {};
    const fanRotors: { obj: THREE.Object3D; dir: number; baseY: number; isRear: boolean }[] = [];
    const standardMats: {
      mat: THREE.MeshStandardMaterial;
      baseColor: THREE.Color;
      baseEmissive: THREE.Color;
      baseEmissiveIntensity: number;
      hotColor: THREE.Color;
    }[] = [];

    let disposed = false;
    const loader = new GLTFLoader();
    loader.load(
      prototype.modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        scene.add(model);

        // Dynamic nameplate stamping for shared ASUS chassis (e.g., ROG Astral 5080 vs 5090!)
        const dynPlateTex =
          prototype.kind === 'gpu'
            ? createDynamicNameplateTexture(prototype.nameplateTitle, prototype.nameplateSub, prototype.accentColor)
            : null;

        model.traverse((child) => {
          const n = child.name || '';
          if (
            n.startsWith('Layer_Backplate') ||
            n.startsWith('Layer_Seal') ||
            n.startsWith('Layer_PCB') ||
            n.startsWith('Layer_Die') ||
            n.startsWith('Layer_Heatsink') ||
            n.startsWith('Layer_Shroud') ||
            n.startsWith('Layer_Nameplate') ||
            n.startsWith('Layer_IHS')
          ) {
            const keyName = n.split('.')[0];
            layerMap[keyName] = { obj: child, baseY: child.position.y };
          }
          if (n.startsWith('Layer_Fan_')) {
            const isRear = n.includes('Rear');
            const isCenter = n.includes('_1');
            fanRotors.push({ obj: child, dir: isCenter ? -1 : 1, baseY: child.position.y, isRear });
          }

          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (n.startsWith('Layer_Nameplate') && dynPlateTex) {
              const plateMat = new THREE.MeshStandardMaterial({
                map: dynPlateTex,
                emissive: new THREE.Color(0xffffff),
                emissiveMap: dynPlateTex,
                emissiveIntensity: 0.9,
                roughness: 0.2,
                metalness: 0.25,
              });
              mesh.material = plateMat;
            }

            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              if (m instanceof THREE.MeshStandardMaterial) {
                // Keep panoramic case tempered glass crystal-clear and glossy in WebGL!
                if (m.name?.includes('Glass') || (prototype.kind === 'case' && n.startsWith('Layer_Shroud') && m.transparent)) {
                  m.transparent = true;
                  m.opacity = 0.18;
                  m.roughness = 0.05;
                  m.depthWrite = false;
                }
                const isHot = n.includes('Die') || n.includes('Heatsink');
                standardMats.push({
                  mat: m,
                  baseColor: m.color.clone(),
                  baseEmissive: m.emissive.clone(),
                  baseEmissiveIntensity: m.emissiveIntensity,
                  hotColor: new THREE.Color(isHot ? 0xff2200 : n.includes('PCB') ? 0xf97316 : 0x1d4ed8),
                });
              }
            }
          }
        });

        setLoading(false);
      },
      undefined,
      () => {
        if (!disposed) setLoading(false);
      }
    );

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const s = stateRef.current;

      controls.autoRotate = s.autoRotate;
      controls.autoRotateSpeed = 1.3;
      controls.update();

      const exp = s.explode;
      const radPerSec = (s.fanRpm / 60) * Math.PI * 0.45;

      // Spin all Blender GLB fans around their true local axle (works for GPU, 4th rear Astral fan, PSU 135mm & Case 4x ARGB fans!)
      for (const f of fanRotors) {
        f.obj.visible = s.layers.showFans;
        f.obj.rotateY(radPerSec * dt * f.dir);
        if (prototype.kind === 'case') {
          f.obj.position.y = THREE.MathUtils.lerp(f.obj.position.y, f.baseY + exp * 0.45, 0.12);
        } else {
          const targetY = f.baseY + (f.isRear ? -exp * 1.65 : exp * 2.85);
          f.obj.position.y = THREE.MathUtils.lerp(f.obj.position.y, targetY, 0.12);
        }
      }

      if (layerMap.Layer_Backplate) {
        layerMap.Layer_Backplate.obj.visible = s.layers.showBackplate;
        layerMap.Layer_Backplate.obj.position.y = THREE.MathUtils.lerp(
          layerMap.Layer_Backplate.obj.position.y,
          layerMap.Layer_Backplate.baseY - exp * 1.4,
          0.12
        );
      }
      if (layerMap.Layer_Heatsink) {
        layerMap.Layer_Heatsink.obj.visible = s.layers.showHeatsink;
        layerMap.Layer_Heatsink.obj.position.y = THREE.MathUtils.lerp(
          layerMap.Layer_Heatsink.obj.position.y,
          layerMap.Layer_Heatsink.baseY + exp * 1.05,
          0.12
        );
      }
      if (layerMap.Layer_Shroud) {
        layerMap.Layer_Shroud.obj.visible = s.layers.showShroud;
        layerMap.Layer_Shroud.obj.position.y = THREE.MathUtils.lerp(
          layerMap.Layer_Shroud.obj.position.y,
          layerMap.Layer_Shroud.baseY + exp * 2.15,
          0.12
        );
      }
      if (layerMap.Layer_Nameplate) {
        layerMap.Layer_Nameplate.obj.visible = s.layers.showShroud;
        layerMap.Layer_Nameplate.obj.position.y = THREE.MathUtils.lerp(
          layerMap.Layer_Nameplate.obj.position.y,
          layerMap.Layer_Nameplate.baseY + exp * 2.15,
          0.12
        );
      }
      if (layerMap.Layer_IHS) {
        layerMap.Layer_IHS.obj.visible = s.layers.showIhs;
        layerMap.Layer_IHS.obj.position.y = THREE.MathUtils.lerp(
          layerMap.Layer_IHS.obj.position.y,
          layerMap.Layer_IHS.baseY + exp * 1.8,
          0.12
        );
      }
      if (layerMap.Layer_Seal) {
        const isGpuBackplateSeal = prototype.kind === 'gpu';
        const targetY = isGpuBackplateSeal
          ? (s.layers.sealIntact
              ? layerMap.Layer_Seal.baseY - exp * 1.4
              : layerMap.Layer_Seal.baseY - 3.2)
          : (s.layers.sealIntact
              ? layerMap.Layer_Seal.baseY + exp * 2.15
              : layerMap.Layer_Seal.baseY + 3.4);
        layerMap.Layer_Seal.obj.position.y = THREE.MathUtils.lerp(layerMap.Layer_Seal.obj.position.y, targetY, 0.12);
        layerMap.Layer_Seal.obj.rotation.x = THREE.MathUtils.lerp(
          layerMap.Layer_Seal.obj.rotation.x,
          s.layers.sealIntact ? 0 : 1.1,
          0.12
        );
        layerMap.Layer_Seal.obj.visible = isGpuBackplateSeal
          ? (s.layers.sealIntact || layerMap.Layer_Seal.obj.position.y > layerMap.Layer_Seal.baseY - 2.8)
          : (s.layers.sealIntact || layerMap.Layer_Seal.obj.position.y < layerMap.Layer_Seal.baseY + 3.0);
      }

      for (const sm of standardMats) {
        sm.mat.wireframe = s.wireframeMode;
        if (s.thermalMode) {
          sm.mat.color.lerp(sm.hotColor, 0.14);
          sm.mat.emissive.lerp(sm.hotColor, 0.14);
          sm.mat.emissiveIntensity = 0.7;
        } else {
          sm.mat.color.lerp(sm.baseColor, 0.14);
          sm.mat.emissive.lerp(sm.baseEmissive, 0.14);
          sm.mat.emissiveIntensity = sm.baseEmissiveIntensity;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [prototype.id, prototype.modelUrl]);

  return (
    <div className="relative w-full h-[470px]">
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 text-xs font-mono text-emerald-300">
          Loading Blender GLB model...
        </div>
      )}
      <div ref={containerRef} className="w-full h-[470px] cursor-grab active:cursor-grabbing" />
    </div>
  );
};
