import { AsusEdition, Cpu, Gpu } from '../types/hardware';

export interface HardwareVisualAsset {
  editionLabel: string;
  renderUrl: string;
  modelUrl: string;
  accentHex: string;
  hasRearFan?: boolean;
  fanCount?: number;
  hasPins?: boolean;
}

// Maps every GPU to its exact ASUS Edition (ROG Astral / ROG Strix / TUF Gaming / ASUS PRIME) + Blender GLB & 2D Studio PNG!
export function getGpuVisual(gpu: Pick<Gpu, 'id' | 'brand' | 'series' | 'tier' | 'asusEdition' | 'name'>): HardwareVisualAsset {
  if (gpu.brand === 'AMD') {
    const isCompact =
      gpu.id.includes('9060') ||
      gpu.id.includes('9050') ||
      gpu.id.includes('7600') ||
      gpu.id.includes('6600') ||
      gpu.id.includes('5700') ||
      gpu.id.includes('580') ||
      gpu.id.includes('570');

    if (isCompact) {
      return {
        editionLabel: 'ASUS PRIME Dual',
        renderUrl: './renders/gpu_asus_prime_2fan.png',
        modelUrl: './models/gpu_asus_prime_2fan.glb',
        accentHex: '#EF4444',
        fanCount: 2,
      };
    }
    return {
      editionLabel: 'ASUS PRIME',
      renderUrl: './renders/gpu_asus_prime_3fan.png',
      modelUrl: './models/gpu_asus_prime_3fan.glb',
      accentHex: '#EF4444',
      fanCount: 3,
    };
  }

  // NVIDIA: Flagships (RTX 5090 / 5080) -> ROG Astral (Quad-Fan!)
  if (gpu.id === 'rtx-5090' || gpu.id === 'rtx-5080' || gpu.asusEdition === 'ROG Astral') {
    return {
      editionLabel: 'ASUS ROG Astral',
      renderUrl: './renders/gpu_rog_astral.png',
      modelUrl: './models/gpu_rog_astral.glb',
      accentHex: '#14F1D9',
      fanCount: 3,
      hasRearFan: true,
    };
  }

  // NVIDIA: High-End -> ROG Strix (Triple-Fan Cyber RGB!)
  if (
    gpu.id === 'rtx-5070-ti' ||
    gpu.id === 'rtx-5070' ||
    gpu.id === 'rtx-4090' ||
    gpu.id === 'rtx-4080-super' ||
    gpu.id === 'rtx-4070-ti-super' ||
    gpu.id === 'rtx-4070-super' ||
    gpu.id === 'rtx-3090-ti' ||
    gpu.asusEdition === 'ROG Strix'
  ) {
    return {
      editionLabel: 'ASUS ROG Strix',
      renderUrl: './renders/gpu_rog_strix.png',
      modelUrl: './models/gpu_rog_strix.glb',
      accentHex: '#F43F5E',
      fanCount: 3,
    };
  }

  // NVIDIA: Compact Entry -> TUF Gaming 2-Fan
  if (
    gpu.id === 'rtx-5050' ||
    gpu.id === 'rtx-4060' ||
    gpu.id === 'rtx-3060-12' ||
    gpu.id === 'rtx-3050' ||
    gpu.id === 'rtx-2060-super' ||
    gpu.id === 'gtx-1660-super' ||
    gpu.id === 'gtx-1060-6' ||
    gpu.id === 'gtx-1050-ti'
  ) {
    return {
      editionLabel: 'ASUS TUF Compact',
      renderUrl: './renders/gpu_tuf_2fan.png',
      modelUrl: './models/gpu_tuf_2fan.glb',
      accentHex: '#F59E0B',
      fanCount: 2,
    };
  }

  // NVIDIA: Mid/Upper-Mid -> TUF Gaming 3-Fan
  return {
    editionLabel: 'ASUS TUF Gaming',
    renderUrl: './renders/gpu_tuf_gaming.png',
    modelUrl: './models/gpu_tuf_gaming.glb',
    accentHex: '#F59E0B',
    fanCount: 3,
  };
}

export function getCpuVisual(cpu: Pick<Cpu, 'id' | 'brand' | 'socket' | 'family'>): HardwareVisualAsset {
  if (cpu.family.includes('Xeon') || cpu.socket === 'LGA2011-3' || cpu.socket === 'LGA2011' || cpu.socket === 'LGA4677') {
    return {
      editionLabel: `Intel Xeon (${cpu.socket})`,
      renderUrl: './renders/cpu_xeon_2011.png',
      modelUrl: './models/cpu_xeon_2011.glb',
      accentHex: '#F59E0B',
      hasPins: false,
    };
  }
  if (cpu.brand === 'Intel') {
    return {
      editionLabel: `Intel ${cpu.socket}`,
      renderUrl: './renders/cpu_lga1851_ultra.png',
      modelUrl: './models/cpu_lga1851_ultra.glb',
      accentHex: '#38BDF8',
      hasPins: false,
    };
  }
  if (cpu.socket === 'AM5') {
    return {
      editionLabel: 'AMD AM5 Zen 5',
      renderUrl: './renders/cpu_am5_x3d.png',
      modelUrl: './models/cpu_am5_x3d.glb',
      accentHex: '#EF4444',
      hasPins: false,
    };
  }
  return {
    editionLabel: `AMD ${cpu.socket} PGA`,
    renderUrl: './renders/cpu_athlon_am4.png',
    modelUrl: './models/cpu_athlon_am4.glb',
    accentHex: '#14B8A6',
    hasPins: true,
  };
}

export type ComponentVisualKind = 'mobo' | 'ram' | 'ssd' | 'psu' | 'case';

export const COMPONENT_VISUALS: Record<
  ComponentVisualKind,
  HardwareVisualAsset & { protoId: string }
> = {
  mobo: {
    editionLabel: 'ASUS ROG X870E Hero',
    renderUrl: './renders/mobo_rog_x870e.png',
    modelUrl: './models/mobo_rog_x870e.glb',
    accentHex: '#F43F5E',
    protoId: 'mobo-rog-x870e',
  },
  ram: {
    editionLabel: 'Trident Z5 Neo DDR5',
    renderUrl: './renders/ram_trident_z5.png',
    modelUrl: './models/ram_trident_z5.glb',
    accentHex: '#14F1D9',
    protoId: 'ram-trident-z5',
  },
  ssd: {
    editionLabel: 'Samsung 990 PRO NVMe',
    renderUrl: './renders/ssd_990_pro.png',
    modelUrl: './models/ssd_990_pro.glb',
    accentHex: '#06B6D4',
    protoId: 'ssd-samsung-990pro',
  },
  psu: {
    editionLabel: 'ROG Thor 1300W OLED',
    renderUrl: './renders/psu_rog_thor.png',
    modelUrl: './models/psu_rog_thor.glb',
    accentHex: '#10B981',
    fanCount: 1,
    protoId: 'psu-rog-thor-1300',
  },
  case: {
    editionLabel: 'Lian Li O11 Vision',
    renderUrl: './renders/case_o11_vision.png',
    modelUrl: './models/case_o11_vision.glb',
    accentHex: '#22D3EE',
    fanCount: 4,
    protoId: 'case-o11-vision',
  },
};

export function shortModelTag(name: string): string {
  return name
    .replace('NVIDIA GeForce ', '')
    .replace('AMD Radeon ', '')
    .replace('ASUS ROG Astral ', '')
    .replace('ASUS ROG Strix ', '')
    .replace('ASUS TUF Gaming ', '')
    .replace('ASUS PRIME ', '')
    .replace('AMD ', '')
    .replace('Intel ', '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim();
}
