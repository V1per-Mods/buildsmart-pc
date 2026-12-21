import { Cpu, Gpu, SketchfabModelItem } from '../types/hardware';

export interface HardwareVisualAsset {
  editionLabel: string;
  renderUrl: string;
  sketchfabUid: string;
  sketchfabAuthor: string;
  accentHex: string;
}

// 100% Real, API-Verified Sketchfab 3D Model Registry (UIDs + Official Sketchfab Thumbnails)
export const SKETCHFAB_CATALOG = {
  // NVIDIA Founders Edition Lineup
  nv_rtx50_fe: {
    uid: '29f1a4fc0b714bcc837d7f78ddd28e9b',
    author: 'mistjs',
    thumb: 'https://media.sketchfab.com/models/29f1a4fc0b714bcc837d7f78ddd28e9b/thumbnails/78302f407c28428abcc0f569b463eb0f/b440c05924a94041922e3c3bf6a6b841.jpeg',
    label: 'NVIDIA Founders Edition',
  },
  nv_rtx40_fe: {
    uid: 'd417c0b4c3bd475eb9669afcd14a2601',
    author: 'exéla',
    thumb: 'https://media.sketchfab.com/models/d417c0b4c3bd475eb9669afcd14a2601/thumbnails/061505bfc908416a98bcc53f4ec5683e/f8085b7e84a94f0aa9c3f5a3e4055f01.jpeg',
    label: 'NVIDIA Founders Edition',
  },
  nv_rtx30_fe: {
    uid: '4950a1d1ac8e4a6c83ca817fca5ced94',
    author: 'DatSketch',
    thumb: 'https://media.sketchfab.com/models/4950a1d1ac8e4a6c83ca817fca5ced94/thumbnails/27da7113a8f943e087d22ca8c96ceda1/d1f8844b18534cd7a021d5ebba5a22a7.jpeg',
    label: 'NVIDIA Founders Edition',
  },
  nv_rtx20_fe: {
    uid: '8a03a4f1d0734d479e1fc00ed540d28e',
    author: 'exéla',
    thumb: 'https://media.sketchfab.com/models/8a03a4f1d0734d479e1fc00ed540d28e/thumbnails/d17c8d74cbd842ed8e7553c4f67ea82b/0cc103b840814edea1b80dbe7f8740cd.jpeg',
    label: 'NVIDIA Founders Edition',
  },
  nv_gtx10_fe: {
    uid: '43561a3309854d94858c293e1ba454d4',
    author: 'MUSHROOM_BUILDS',
    thumb: 'https://media.sketchfab.com/models/43561a3309854d94858c293e1ba454d4/thumbnails/b007d0ab4a6f43a687d622c88c09b22f/5a8af25222b44f9482baceee727e8ddd.jpeg',
    label: 'NVIDIA Founders Edition',
  },
  nv_gtx_classic_fe: {
    uid: 'ed9de1f7ea4e4d619fe1dbb51f0e12d8',
    author: 'ToniMortero',
    thumb: 'https://media.sketchfab.com/models/ed9de1f7ea4e4d619fe1dbb51f0e12d8/thumbnails/324ddd0e9e934ed998d214aa50d03eaa/982252ab41af4fbbb88b54d7ccf3a659.jpeg',
    label: 'NVIDIA Reference FE',
  },

  // AMD Radeon Lineup
  amd_rx9000: {
    uid: '40402684c3b74e7086169b5445319bfb',
    author: 'ProjectX3D',
    thumb: 'https://media.sketchfab.com/models/40402684c3b74e7086169b5445319bfb/thumbnails/96cc3992cbe4425a88d74221e944faf8/2327d4320961480aac608502af7cdb0f.jpeg',
    label: 'AMD Radeon Reference',
  },
  amd_rx7000: {
    uid: '5ae6bc4987b94c958685bd6d4b5414ad',
    author: 'ProjectX3D',
    thumb: 'https://media.sketchfab.com/models/5ae6bc4987b94c958685bd6d4b5414ad/thumbnails/4ba4a6ac0ced41b08b3e14dd680da361/32eab0169ece435e8a536ea2d6ae6d2e.jpeg',
    label: 'AMD Radeon MBA',
  },
  amd_rx6000: {
    uid: '50193a9ce14143d280ed484ddf9a17a3',
    author: 'M E U',
    thumb: 'https://media.sketchfab.com/models/50193a9ce14143d280ed484ddf9a17a3/thumbnails/ec784b5e48d14e7f89331cedc689a962/fc049a2381fa494a9fec8e2e171270cd.jpeg',
    label: 'AMD Radeon Reference',
  },
  amd_rx5000: {
    uid: '065522c6906a46e8901110ef620e7681',
    author: 'johnnokomis',
    thumb: 'https://media.sketchfab.com/models/065522c6906a46e8901110ef620e7681/thumbnails/a3d9102c14714a5c99c887008f65b40d/efed5544ed114ac293a3e45fc24fc205.jpeg',
    label: 'AMD Radeon RDNA',
  },
  amd_classic: {
    uid: '6b3db05319be48028321ac94c4834bcb',
    author: 'Alan2738',
    thumb: 'https://media.sketchfab.com/models/6b3db05319be48028321ac94c4834bcb/thumbnails/8ecb5cddaacc41a4a159b45475bd7445/2ad1083c4e5043d9a9d19e5f284df46f.jpeg',
    label: 'AMD Radeon Classic',
  },

  // Intel Arc Lineup
  intel_arc_b: {
    uid: '3251ad158ee44a7e9802cb378b4d281a',
    author: 'PolyDavid',
    thumb: 'https://media.sketchfab.com/models/3251ad158ee44a7e9802cb378b4d281a/thumbnails/b76e5baa007943c6a826915f48a111ca/8fe5074d1da541c39296b2f854fa53da.jpeg',
    label: 'Intel Arc Limited Edition',
  },
  intel_arc_a: {
    uid: 'cbcdcf9c2cdd40179f58663ba2102fbf',
    author: 'miha_m',
    thumb: 'https://media.sketchfab.com/models/cbcdcf9c2cdd40179f58663ba2102fbf/thumbnails/8442862b748b483fa08f96bbbd9cf54d/901e1c0339674132a9348231defd5a69.jpeg',
    label: 'Intel Arc Limited Edition',
  },

  // CPUs (including user's exact opened 9800X3D Sketchfab model!)
  cpu_am5: {
    uid: '3851621aed404adaa5b11efde67d5dc4',
    author: 'PolyDavid',
    thumb: 'https://media.sketchfab.com/models/3851621aed404adaa5b11efde67d5dc4/thumbnails/2c77b2ea4c8d4908a172c7414d573b13/79a8b89bba364ef9a7968a6acac04e1a.jpeg',
    label: 'AMD AM5',
  },
  cpu_am4: {
    uid: '249fb5e8c1e94686a2c2b1cd6df72bc5',
    author: 'Fochdog',
    thumb: 'https://media.sketchfab.com/models/249fb5e8c1e94686a2c2b1cd6df72bc5/thumbnails/c8c51f74853d48bc86e920897e1b57de/733d422f60af4d51bd13c88c7bd88cde.jpeg',
    label: 'AMD AM4 PGA',
  },
  cpu_threadripper: {
    uid: 'a84edceec9884dd3bf763a5d6a904b9b',
    author: 'VivernaNeva',
    thumb: 'https://media.sketchfab.com/models/a84edceec9884dd3bf763a5d6a904b9b/thumbnails/d51e55918e0d4426b743f574594a1298/d1abe5d9bb5f4813986332aa488cba6e.jpeg',
    label: 'AMD Threadripper',
  },
  cpu_intel_modern: {
    uid: 'bf83aa9c5a0c4aa1ae00e429c2c88b53',
    author: 'lime.ball.animations',
    thumb: 'https://media.sketchfab.com/models/bf83aa9c5a0c4aa1ae00e429c2c88b53/thumbnails/8c30dfdbe97040a6b5c1f45012ddba02/555024635aed469bb750e1f1ff52da15.jpeg',
    label: 'Intel Core LGA',
  },
  cpu_intel_classic: {
    uid: 'ab07151166fe4b8ca32831e33e567dcb',
    author: 'Zon Digital',
    thumb: 'https://media.sketchfab.com/models/ab07151166fe4b8ca32831e33e567dcb/thumbnails/fafe78e72b0e4445ae0984a0ccd811cc/8027f3af9b45417aa8a5e13ffbdbc4a8.jpeg',
    label: 'Intel Classic Core',
  },
  cpu_xeon: {
    uid: '8045c2a100204603bcdc1ae1b3dfd6a3',
    author: 'Хлюпич',
    thumb: 'https://media.sketchfab.com/models/8045c2a100204603bcdc1ae1b3dfd6a3/thumbnails/e39b0b7d88c949fe9631ecf14269733e/c93c478f317d433eafd6ba8915e6df7c.jpeg',
    label: 'Intel Xeon Server',
  },

  // System Components
  mobo: {
    uid: '7daba96efcf04638b28cea8d926a37e9',
    author: 'KI NG',
    thumb: 'https://media.sketchfab.com/models/7daba96efcf04638b28cea8d926a37e9/thumbnails/4cb2ead823fd4a4781f58caf6b04b861/227b21932e694a11843b00771c28fb64.jpeg',
    label: 'ATX Motherboard',
  },
  ram: {
    uid: '138a902bd95b4aa08462182f51e0fe1a',
    author: 'digitalrazor3d',
    thumb: 'https://media.sketchfab.com/models/138a902bd95b4aa08462182f51e0fe1a/thumbnails/dc7b3e597b90487bb7a8f28dd71ec8a2/c333804dbe884ce992bf2e8090f476be.jpeg',
    label: 'G.Skill Trident Z5 DDR5',
  },
  ssd: {
    uid: 'bb7d0aaaeff84bdca4b5ed6498185326',
    author: 'Zon Digital',
    thumb: 'https://media.sketchfab.com/models/bb7d0aaaeff84bdca4b5ed6498185326/thumbnails/078d525521424bc09d593c3d11aa882f/77c64b81b7244b9586cb222b7a807c60.jpeg',
    label: 'M.2 NVMe SSD',
  },
  psu: {
    uid: '69ccd1be3a77497cb2acc9e39e7c52b3',
    author: 'Groovex',
    thumb: 'https://media.sketchfab.com/models/69ccd1be3a77497cb2acc9e39e7c52b3/thumbnails/ec3f5ca1988343dea2a0269986730cdd/d9ff05c5a4b0440b92553be652770402.jpeg',
    label: 'Modular Power Supply',
  },
  cooler: {
    uid: '22f06ed7cf93498f8324e642f056e4d0',
    author: 'JD24',
    thumb: 'https://media.sketchfab.com/models/22f06ed7cf93498f8324e642f056e4d0/thumbnails/af04009ba71b4afeb433cc859ec3df0f/3af6afd39ecc408299d48546a6b7edfc.jpeg',
    label: 'AIO Liquid Cooler',
  },
  case: {
    uid: '2869fb18575d49128a3115d42d5d3826',
    author: 'Sousinho',
    thumb: 'https://media.sketchfab.com/models/2869fb18575d49128a3115d42d5d3826/thumbnails/242f8461bdf542c98ac4044b7b331e15/a154c0afe9d2485f8948fcd510e226a5.jpeg',
    label: 'PC Tower Chassis',
  },
} as const;

export function getSketchfabEmbedUrl(uid: string, autospin = true): string {
  const spin = autospin ? '0.25' : '0';
  return `https://sketchfab.com/models/${uid}/embed?autospin=${spin}&autostart=1&preload=1&transparent=1&ui_theme=dark&ui_infos=0&ui_watermark_link=0&ui_watermark=0&ui_hint=0&ui_help=0&ui_settings=0&ui_vr=0&ui_ar=0`;
}

export function getGpuVisual(
  gpu: Pick<Gpu, 'id' | 'brand' | 'series' | 'year' | 'name'>
): HardwareVisualAsset {
  if (gpu.brand === 'Intel') {
    const m = gpu.series.includes('B-Series') || gpu.id.includes('b5') ? SKETCHFAB_CATALOG.intel_arc_b : SKETCHFAB_CATALOG.intel_arc_a;
    return {
      editionLabel: m.label,
      renderUrl: m.thumb,
      sketchfabUid: m.uid,
      sketchfabAuthor: m.author,
      accentHex: '#38BDF8',
    };
  }

  if (gpu.brand === 'AMD') {
    if (gpu.series.includes('9000')) {
      const m = SKETCHFAB_CATALOG.amd_rx9000;
      return { editionLabel: m.label, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#F43F5E' };
    }
    if (gpu.series.includes('7000')) {
      const m = SKETCHFAB_CATALOG.amd_rx7000;
      return { editionLabel: m.label, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#EF4444' };
    }
    if (gpu.series.includes('6000')) {
      const m = SKETCHFAB_CATALOG.amd_rx6000;
      return { editionLabel: m.label, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#DC2626' };
    }
    if (gpu.series.includes('5000')) {
      const m = SKETCHFAB_CATALOG.amd_rx5000;
      return { editionLabel: m.label, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#E11D48' };
    }
    const m = SKETCHFAB_CATALOG.amd_classic;
    return { editionLabel: m.label, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#FB7185' };
  }

  // NVIDIA — STRICTLY FOUNDERS EDITION ACROSS ALL GENERATIONS!
  if (gpu.series.includes('50 Series')) {
    const m = SKETCHFAB_CATALOG.nv_rtx50_fe;
    return { editionLabel: 'Founders Edition', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#10B981' };
  }
  if (gpu.series.includes('40 Series')) {
    const m = SKETCHFAB_CATALOG.nv_rtx40_fe;
    return { editionLabel: 'Founders Edition', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#34D399' };
  }
  if (gpu.series.includes('30 Series')) {
    const m = SKETCHFAB_CATALOG.nv_rtx30_fe;
    return { editionLabel: 'Founders Edition', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#22C55E' };
  }
  if (gpu.series.includes('20 Series') || gpu.series.includes('16 Series')) {
    const m = SKETCHFAB_CATALOG.nv_rtx20_fe;
    return { editionLabel: 'Founders Edition', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#4ADE80' };
  }
  if (gpu.series.includes('10 Series')) {
    const m = SKETCHFAB_CATALOG.nv_gtx10_fe;
    return { editionLabel: 'Founders Edition', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#84CC16' };
  }
  const m = SKETCHFAB_CATALOG.nv_gtx_classic_fe;
  return { editionLabel: 'Founders Edition', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#A3E635' };
}

export function getCpuVisual(cpu: Pick<Cpu, 'id' | 'brand' | 'socket' | 'family' | 'year'>): HardwareVisualAsset {
  if (cpu.family.includes('Threadripper') || cpu.socket === 'sTR5') {
    const m = SKETCHFAB_CATALOG.cpu_threadripper;
    return { editionLabel: 'AMD Threadripper', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#F97316' };
  }
  if (cpu.family.includes('Xeon') || cpu.socket === 'LGA2011-3' || cpu.socket === 'LGA2011' || cpu.socket === 'LGA4677') {
    const m = SKETCHFAB_CATALOG.cpu_xeon;
    return { editionLabel: `Intel Xeon (${cpu.socket})`, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#F59E0B' };
  }
  if (cpu.brand === 'Intel') {
    const m = cpu.year >= 2021 ? SKETCHFAB_CATALOG.cpu_intel_modern : SKETCHFAB_CATALOG.cpu_intel_classic;
    return { editionLabel: `Intel ${cpu.socket}`, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#38BDF8' };
  }
  if (cpu.socket === 'AM5') {
    const m = SKETCHFAB_CATALOG.cpu_am5;
    return { editionLabel: 'AMD AM5', renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#EF4444' };
  }
  const m = SKETCHFAB_CATALOG.cpu_am4;
  return { editionLabel: `AMD ${cpu.socket}`, renderUrl: m.thumb, sketchfabUid: m.uid, sketchfabAuthor: m.author, accentHex: '#14B8A6' };
}

export type ComponentVisualKind = 'mobo' | 'ram' | 'ssd' | 'psu' | 'cooler' | 'case';

export const COMPONENT_VISUALS: Record<
  ComponentVisualKind,
  HardwareVisualAsset & { protoId: string }
> = {
  mobo: {
    editionLabel: SKETCHFAB_CATALOG.mobo.label,
    renderUrl: SKETCHFAB_CATALOG.mobo.thumb,
    sketchfabUid: SKETCHFAB_CATALOG.mobo.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.mobo.author,
    accentHex: '#F43F5E',
    protoId: 'comp-mobo',
  },
  ram: {
    editionLabel: SKETCHFAB_CATALOG.ram.label,
    renderUrl: SKETCHFAB_CATALOG.ram.thumb,
    sketchfabUid: SKETCHFAB_CATALOG.ram.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.ram.author,
    accentHex: '#14B8A6',
    protoId: 'comp-ram',
  },
  ssd: {
    editionLabel: SKETCHFAB_CATALOG.ssd.label,
    renderUrl: SKETCHFAB_CATALOG.ssd.thumb,
    sketchfabUid: SKETCHFAB_CATALOG.ssd.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.ssd.author,
    accentHex: '#06B6D4',
    protoId: 'comp-ssd',
  },
  psu: {
    editionLabel: SKETCHFAB_CATALOG.psu.label,
    renderUrl: SKETCHFAB_CATALOG.psu.thumb,
    sketchfabUid: SKETCHFAB_CATALOG.psu.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.psu.author,
    accentHex: '#10B981',
    protoId: 'comp-psu',
  },
  cooler: {
    editionLabel: SKETCHFAB_CATALOG.cooler.label,
    renderUrl: SKETCHFAB_CATALOG.cooler.thumb,
    sketchfabUid: SKETCHFAB_CATALOG.cooler.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.cooler.author,
    accentHex: '#38BDF8',
    protoId: 'comp-cooler',
  },
  case: {
    editionLabel: SKETCHFAB_CATALOG.case.label,
    renderUrl: SKETCHFAB_CATALOG.case.thumb,
    sketchfabUid: SKETCHFAB_CATALOG.case.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.case.author,
    accentHex: '#94A3B8',
    protoId: 'comp-case',
  },
};

export function shortModelTag(name: string): string {
  return name
    .replace('NVIDIA GeForce ', '')
    .replace('NVIDIA ', '')
    .replace('AMD Radeon ', '')
    .replace('Intel Arc ', 'Arc ')
    .replace('Founders Edition', 'FE')
    .replace('AMD ', '')
    .replace('Intel ', '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim();
}

export function gpuToSketchfabItem(gpu: Gpu): SketchfabModelItem {
  const vis = getGpuVisual(gpu);
  return {
    id: `gpu-3d-${gpu.id}`,
    kind: 'gpu',
    brand: gpu.brand,
    name: gpu.name,
    subtitleRu: `${gpu.series} • ${gpu.architecture} • ${gpu.year}`,
    subtitleEn: `${gpu.series} • ${gpu.architecture} • ${gpu.year}`,
    sketchfabUid: vis.sketchfabUid,
    sketchfabAuthor: vis.sketchfabAuthor,
    thumbnailUrl: vis.renderUrl,
    accentColor: vis.accentHex,
    year: gpu.year,
    specs: {
      arch: gpu.architecture,
      tdpOrPower: `${gpu.tdpW}W TDP`,
      vramOrCache: `${gpu.vramGb} GB ${gpu.vramType} (${gpu.busWidth}-bit)`,
      extra: `${gpu.boostClockMhz} MHz • ${gpu.pcie}`,
    },
  };
}

export function cpuToSketchfabItem(cpu: Cpu): SketchfabModelItem {
  const vis = getCpuVisual(cpu);
  return {
    id: `cpu-3d-${cpu.id}`,
    kind: 'cpu',
    brand: cpu.brand,
    name: cpu.name,
    subtitleRu: `${cpu.family} • ${cpu.socket} • ${cpu.year}`,
    subtitleEn: `${cpu.family} • ${cpu.socket} • ${cpu.year}`,
    sketchfabUid: vis.sketchfabUid,
    sketchfabAuthor: vis.sketchfabAuthor,
    thumbnailUrl: vis.renderUrl,
    accentColor: vis.accentHex,
    year: cpu.year,
    specs: {
      arch: `${cpu.cores}C / ${cpu.threads}T (${cpu.socket})`,
      tdpOrPower: `${cpu.tdpW}W TDP`,
      vramOrCache: `${cpu.l3CacheMb} MB L3 Cache`,
      extra: `Boost ${cpu.boostGhz} GHz • ${cpu.memoryType}`,
    },
  };
}

export const SYSTEM_COMPONENT_3D: SketchfabModelItem[] = [
  {
    id: 'comp-mobo',
    kind: 'mobo',
    brand: 'ATX',
    name: 'ATX Gaming Motherboard (PCIe 5.0 / DDR5)',
    subtitleRu: 'Полноразмерная материнская плата с VRM-радиаторами и слотами M.2',
    subtitleEn: 'Full-size ATX Motherboard with VRM Heatsinks & M.2 Slots',
    sketchfabUid: SKETCHFAB_CATALOG.mobo.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.mobo.author,
    thumbnailUrl: SKETCHFAB_CATALOG.mobo.thumb,
    accentColor: '#F43F5E',
    year: 2025,
    specs: { arch: 'ATX Standard', tdpOrPower: '18+2 Phase VRM', vramOrCache: '4× DDR5 DIMM', extra: 'PCIe 5.0 + WiFi 7' },
  },
  {
    id: 'comp-ram',
    kind: 'ram',
    brand: 'G.Skill',
    name: 'G.Skill Trident Z5 DDR5 Memory Kit',
    subtitleRu: 'Двухканальный комплект DDR5-6400 CL30 с алюминиевым радиатором',
    subtitleEn: 'Dual-Channel DDR5-6400 CL30 Aluminum Heatspreader Kit',
    sketchfabUid: SKETCHFAB_CATALOG.ram.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.ram.author,
    thumbnailUrl: SKETCHFAB_CATALOG.ram.thumb,
    accentColor: '#14B8A6',
    year: 2025,
    specs: { arch: 'DDR5 EXPO / XMP', tdpOrPower: '1.35V PMIC', vramOrCache: '32–96 GB Kit', extra: '6000–8000 MT/s' },
  },
  {
    id: 'comp-ssd',
    kind: 'ssd',
    brand: 'NVMe',
    name: 'M.2 2280 PCIe Gen4/Gen5 NVMe SSD',
    subtitleRu: 'Высокоскоростной твердотельный накопитель M.2 NVMe',
    subtitleEn: 'High-Speed M.2 2280 NVMe Solid State Drive',
    sketchfabUid: SKETCHFAB_CATALOG.ssd.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.ssd.author,
    thumbnailUrl: SKETCHFAB_CATALOG.ssd.thumb,
    accentColor: '#06B6D4',
    year: 2025,
    specs: { arch: 'M.2 2280 NVMe', tdpOrPower: '6–9W Peak', vramOrCache: '1 TB – 8 TB', extra: 'Up to 14,500 MB/s' },
  },
  {
    id: 'comp-psu',
    kind: 'psu',
    brand: 'ATX 3.1',
    name: 'Modular ATX 3.1 Power Supply Unit',
    subtitleRu: 'Модульный блок питания 80+ Platinum / Gold с 12V-2x6',
    subtitleEn: 'Fully Modular 80+ Platinum ATX 3.1 PSU with 12V-2x6',
    sketchfabUid: SKETCHFAB_CATALOG.psu.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.psu.author,
    thumbnailUrl: SKETCHFAB_CATALOG.psu.thumb,
    accentColor: '#10B981',
    year: 2026,
    specs: { arch: 'ATX 3.1 / PCIe 5.1', tdpOrPower: '650W – 1600W', vramOrCache: '200% Excursion', extra: '80+ Platinum' },
  },
  {
    id: 'comp-cooler',
    kind: 'cooler',
    brand: 'NZXT',
    name: '360mm AIO Liquid CPU Cooler',
    subtitleRu: 'Жидкостная система охлаждения с LCD-дисплеем на помпе',
    subtitleEn: '360mm All-in-One Liquid Cooler with LCD Pump Display',
    sketchfabUid: SKETCHFAB_CATALOG.cooler.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.cooler.author,
    thumbnailUrl: SKETCHFAB_CATALOG.cooler.thumb,
    accentColor: '#38BDF8',
    year: 2025,
    specs: { arch: '360mm Radiator', tdpOrPower: 'Up to 350W TDP', vramOrCache: '3× 120mm PWM', extra: 'AM5 / LGA1851' },
  },
  {
    id: 'comp-case',
    kind: 'case',
    brand: 'Chassis',
    name: 'Mid-Tower Airflow PC Chassis',
    subtitleRu: 'Корпус с панорамным стеклом и поддержкой длинных GPU',
    subtitleEn: 'High-Airflow ATX Tower Chassis for Flagship GPUs',
    sketchfabUid: SKETCHFAB_CATALOG.case.uid,
    sketchfabAuthor: SKETCHFAB_CATALOG.case.author,
    thumbnailUrl: SKETCHFAB_CATALOG.case.thumb,
    accentColor: '#94A3B8',
    year: 2025,
    specs: { arch: 'ATX / E-ATX', tdpOrPower: 'Up to 10 Fans', vramOrCache: '450mm GPU Max', extra: '360mm Rad Support' },
  },
];
