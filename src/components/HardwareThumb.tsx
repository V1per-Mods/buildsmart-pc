import React from 'react';
import { Cpu, Gpu } from '../types/hardware';
import {
  COMPONENT_VISUALS,
  ComponentVisualKind,
  getCpuVisual,
  getGpuVisual,
  shortModelTag,
} from '../utils/hardwareVisuals';

interface Props {
  gpu?: Gpu;
  cpu?: Cpu;
  componentKind?: ComponentVisualKind;
  customTag?: string;
  size?: 'sm' | 'md' | 'lg';
  showTag?: boolean;
}

export const HardwareThumb: React.FC<Props> = ({
  gpu,
  cpu,
  componentKind,
  customTag,
  size = 'md',
  showTag = true,
}) => {
  const visual = gpu
    ? getGpuVisual(gpu)
    : cpu
    ? getCpuVisual(cpu)
    : componentKind
    ? COMPONENT_VISUALS[componentKind]
    : null;
  if (!visual) return null;

  const modelTag =
    customTag || (gpu ? shortModelTag(gpu.name) : cpu ? shortModelTag(cpu.name) : visual.editionLabel);

  const dims =
    size === 'sm'
      ? 'w-14 h-10 rounded-lg'
      : size === 'lg'
      ? 'w-28 h-20 rounded-2xl'
      : 'w-20 h-14 rounded-xl';

  return (
    <div
      className={`${dims} relative shrink-0 overflow-hidden bg-black/50 border border-white/10 flex items-center justify-center group`}
      style={{
        boxShadow: `inset 0 0 18px -6px ${visual.accentHex}45`,
      }}
    >
      <img
        src={visual.renderUrl}
        alt={gpu?.name || cpu?.name || visual.editionLabel}
        loading="lazy"
        className="w-[94%] h-[94%] object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-110"
      />
      {showTag && size !== 'sm' && (
        <span
          className="absolute bottom-0.5 right-0.5 px-1 py-[1px] rounded text-[8px] font-mono font-bold bg-black/80 text-white/95 border border-white/15 leading-none max-w-[92%] truncate"
          style={{ borderColor: `${visual.accentHex}66` }}
        >
          {modelTag}
        </span>
      )}
    </div>
  );
};
