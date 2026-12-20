import { Cpu, Gpu, Prototype3D } from '../types/hardware';

export interface HardwareVisualAsset {
  editionLabel: string;
  renderUrl: string;
  modelUrl: string;
  accentHex: string;
  hasRearFan?: boolean;
  fanCount?: number;
  hasPins?: boolean;
}

// Maps every GPU (modern ASUS + classic MSI Twin Frozr / Trio / Armor / Blower / Sapphire NITRO+) to its exact Blender GLB & 2D Studio PNG!
export function getGpuVisual(
  gpu: Pick<Gpu, 'id' | 'brand' | 'series' | 'tier' | 'asusEdition' | 'name'>
): HardwareVisualAsset {
  const ed = gpu.asusEdition;

  if (ed === 'ROG Astral') {
    return {
      editionLabel: 'ASUS ROG Astral',
      renderUrl: './renders/gpu_rog_astral.png',
      modelUrl: './models/gpu_rog_astral.glb',
      accentHex: '#14F1D9',
      fanCount: 3,
      hasRearFan: true,
    };
  }
  if (ed === 'ROG Strix') {
    return {
      editionLabel: 'ASUS ROG Strix',
      renderUrl: './renders/gpu_rog_strix.png',
      modelUrl: './models/gpu_rog_strix.glb',
      accentHex: '#F43F5E',
      fanCount: 3,
    };
  }
  if (ed === 'TUF Gaming') {
    return {
      editionLabel: 'ASUS TUF Gaming',
      renderUrl: './renders/gpu_tuf_gaming.png',
      modelUrl: './models/gpu_tuf_gaming.glb',
      accentHex: '#F59E0B',
      fanCount: 3,
    };
  }
  if (ed === 'TUF Compact') {
    return {
      editionLabel: 'ASUS TUF Compact',
      renderUrl: './renders/gpu_tuf_2fan.png',
      modelUrl: './models/gpu_tuf_2fan.glb',
      accentHex: '#F59E0B',
      fanCount: 2,
    };
  }
  if (ed === 'ASUS PRIME') {
    return {
      editionLabel: 'ASUS PRIME',
      renderUrl: './renders/gpu_asus_prime_3fan.png',
      modelUrl: './models/gpu_asus_prime_3fan.glb',
      accentHex: '#EF4444',
      fanCount: 3,
    };
  }
  if (ed === 'ASUS PRIME Compact') {
    return {
      editionLabel: 'ASUS PRIME Dual',
      renderUrl: './renders/gpu_asus_prime_2fan.png',
      modelUrl: './models/gpu_asus_prime_2fan.glb',
      accentHex: '#EF4444',
      fanCount: 2,
    };
  }
  if (ed === 'MSI Gaming X') {
    return {
      editionLabel: 'MSI Gaming X',
      renderUrl: './renders/gpu_msi_gaming_x.png',
      modelUrl: './models/gpu_msi_gaming_x.glb',
      accentHex: '#E11D48',
      fanCount: 2,
    };
  }
  if (ed === 'MSI Gaming Trio') {
    return {
      editionLabel: 'MSI Gaming Trio',
      renderUrl: './renders/gpu_msi_gaming_trio.png',
      modelUrl: './models/gpu_msi_gaming_trio.glb',
      accentHex: '#F43F5E',
      fanCount: 3,
    };
  }
  if (ed === 'MSI Armor 2X') {
    return {
      editionLabel: 'MSI Armor 2X',
      renderUrl: './renders/gpu_msi_armor_2x.png',
      modelUrl: './models/gpu_msi_armor_2x.glb',
      accentHex: '#E2E8F0',
      fanCount: 2,
    };
  }
  if (ed === 'Reference Blower') {
    return {
      editionLabel: 'Reference Blower',
      renderUrl: './renders/gpu_msi_aero_blower.png',
      modelUrl: './models/gpu_msi_aero_blower.glb',
      accentHex: '#22C55E',
      fanCount: 1,
    };
  }
  if (ed === 'Sapphire NITRO+') {
    return {
      editionLabel: 'Sapphire NITRO+',
      renderUrl: './renders/gpu_sapphire_nitro.png',
      modelUrl: './models/gpu_sapphire_nitro.glb',
      accentHex: '#06B6D4',
      fanCount: 3,
    };
  }

  // Fallback for custom user GPUs
  if (gpu.brand === 'AMD') {
    return {
      editionLabel: 'ASUS PRIME',
      renderUrl: './renders/gpu_asus_prime_3fan.png',
      modelUrl: './models/gpu_asus_prime_3fan.glb',
      accentHex: '#EF4444',
      fanCount: 3,
    };
  }
  return {
    editionLabel: 'MSI Gaming X',
    renderUrl: './renders/gpu_msi_gaming_x.png',
    modelUrl: './models/gpu_msi_gaming_x.glb',
    accentHex: '#E11D48',
    fanCount: 2,
  };
}

export function getCpuVisual(cpu: Pick<Cpu, 'id' | 'brand' | 'socket' | 'family'>): HardwareVisualAsset {
  if (
    cpu.family.includes('Xeon') ||
    cpu.socket === 'LGA2011-3' ||
    cpu.socket === 'LGA2011' ||
    cpu.socket === 'LGA4677'
  ) {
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
    .replace('MSI Gaming X Trio ', '')
    .replace('MSI Gaming X ', '')
    .replace('MSI Gaming ', '')
    .replace('MSI Twin Frozr ', '')
    .replace('MSI Armor 2X ', '')
    .replace('MSI Aero ', '')
    .replace('Sapphire NITRO+ ', '')
    .replace('AMD ', '')
    .replace('Intel ', '')
    .replace('GeForce ', '')
    .replace('Radeon ', '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim();
}

// Dynamically generates a full Interactive 3D Prototype entry for ANY GPU in the entire 78+ GPU catalog!
export function gpuToPrototype3D(gpu: Gpu): Prototype3D {
  const visual = getGpuVisual(gpu);
  const tag = shortModelTag(gpu.name).toUpperCase();
  const titleLine = (gpu.asusEdition || visual.editionLabel).toUpperCase();
  const subLine = `${gpu.brand === 'NVIDIA' ? 'GEFORCE ' : 'RADEON '}${tag}`.slice(0, 24);
  const dieMatch = gpu.architecture.match(/\(([^)]+)\)/);
  const dieName = dieMatch ? dieMatch[1] : gpu.architecture;

  return {
    id: `gpu-3d-${gpu.id}`,
    kind: 'gpu',
    brand: gpu.brand,
    asusEdition: gpu.asusEdition,
    modelUrl: visual.modelUrl,
    renderUrl: visual.renderUrl,
    name: gpu.name,
    nameplateTitle: titleLine,
    nameplateSub: subLine,
    subtitleRu: `${gpu.series} • ${gpu.architecture} • ${gpu.vramGb} GB ${gpu.vramType} • ${gpu.year}`,
    subtitleEn: `${gpu.series} • ${gpu.architecture} • ${gpu.vramGb} GB ${gpu.vramType} • ${gpu.year}`,
    architecture: gpu.architecture,
    processNode: gpu.year >= 2025 ? 'TSMC 4nm' : gpu.year >= 2022 ? 'TSMC 4N / 5nm' : gpu.year >= 2020 ? '7nm / 8nm' : gpu.year >= 2016 ? '12nm / 14nm / 16nm' : '28nm / 40nm',
    dieName,
    dieSizeMm2: Math.round(140 + (gpu.tdpW / 575) * 610),
    transistorsB: +(Math.max(2.1, (gpu.rasterScore / 1000) * 92)).toFixed(1),
    year: gpu.year,
    tdpW: gpu.tdpW,
    vramOrCache: `${gpu.vramGb} GB ${gpu.vramType} (${gpu.busWidth}-bit)`,
    accentColor: visual.accentHex,
    secondaryColor: '#64748B',
    fanCount: visual.fanCount || 2,
    hasRearFan: visual.hasRearFan,
    warrantySealText: `${titleLine} • VOID SEAL`,
    hotspots: [
      {
        id: 'hs-1',
        layer: 'shroud',
        titleRu: `Исполнение ${visual.editionLabel} (${visual.hasRearFan ? '4 кулера' : `${visual.fanCount || 2} кулера`})`,
        titleEn: `${visual.editionLabel} Cooling (${visual.hasRearFan ? 'Quad-Fan' : `${visual.fanCount || 2}-Fan`})`,
        descRu: `Реальная 3D-модель ${visual.editionLabel} с индивидуальным шильдиком ${tag}, радиатором с теплотрубками и силовой частью VRM.`,
        descEn: `Sculpted ${visual.editionLabel} 3D model featuring custom ${tag} nameplate, heatpipe fin stack & multi-phase VRM.`,
      },
      {
        id: 'hs-2',
        layer: 'seal',
        titleRu: 'Заводская пломба на винте бэкплейта',
        titleEn: 'Backplate Retention-Screw Warranty Seal',
        descRu: `Переверните карту, чтобы увидеть пломбу на винте X-скобы прижима чипа ${dieName}. Снимите радиатор, чтобы осмотреть кристалл и ${gpu.vramGb} GB ${gpu.vramType}!`,
        descEn: `Flip the card to inspect the tamper seal on the rear X-bracket spring screw for ${dieName}. Remove the heatsink to inspect the silicon die & ${gpu.vramGb} GB ${gpu.vramType}!`,
      },
    ],
  };
}
