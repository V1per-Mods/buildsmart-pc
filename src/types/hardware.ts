export type Language = 'ru' | 'en';
export type CurrencyCode = 'RUB' | 'USD' | 'EUR' | 'UAH';

export type GpuBrand = 'NVIDIA' | 'AMD';
export type CpuBrand = 'Intel' | 'AMD';

export type SocketType =
  | 'AM5'
  | 'AM4'
  | 'FM2+'
  | 'AM3'
  | 'LGA1851'
  | 'LGA1700'
  | 'LGA1200'
  | 'LGA2011-3'
  | 'LGA2011'
  | 'LGA4677';

export type MemoryType = 'DDR5' | 'DDR4' | 'DDR4-ECC' | 'DDR3';

export interface Gpu {
  id: string;
  name: string;
  brand: GpuBrand;
  series: string;
  architecture: string;
  year: number;
  vramGb: number;
  vramType: string;
  busWidth: number;
  boostClockMhz: number;
  tdpW: number;
  priceUsd: number;
  rasterScore: number; // 0-1000 scale (RTX 5090 = 1000)
  rtScore: number;     // 0-1000 scale
  aiTops: number;
  timeSpy: number;
  steelNomad: number;
  blenderScore: number;
  upscaler: string;
  pcie: string;
  tier: 'Flagship' | 'Enthusiast' | 'High-End' | 'Mid-Range' | 'Budget' | 'Legacy';
  prototype3dId?: string;
}

export interface Cpu {
  id: string;
  name: string;
  brand: CpuBrand;
  family: string; // e.g., "Core Ultra 200", "Xeon E5", "Ryzen 9000X3D", "Athlon"
  socket: SocketType;
  memoryType: MemoryType;
  year: number;
  cores: number;
  threads: number;
  baseGhz: number;
  boostGhz: number;
  l3CacheMb: number;
  tdpW: number;
  priceUsd: number;
  gamingScore: number;      // 0-1000 (9800X3D/9950X3D = 1000)
  productivityScore: number;// 0-1000
  cinebenchST: number;
  cinebenchMT: number;
  geekbenchST: number;
  geekbenchMT: number;
  isBudgetLegend?: boolean;
  hasX3D?: boolean;
  tier: 'Flagship' | 'Enthusiast' | 'High-End' | 'Mid-Range' | 'Budget' | 'Ultra-Budget';
  prototype3dId?: string;
}

export interface Motherboard {
  id: string;
  name: string;
  brand: string;
  socket: SocketType;
  chipset: string;
  memoryType: MemoryType;
  formFactor: 'ATX' | 'mATX' | 'ITX' | 'E-ATX';
  pcieGen: number;
  m2Slots: number;
  vrmPhases: string;
  wifi: boolean;
  priceUsd: number;
  tier: 'Budget' | 'Mid' | 'High' | 'Flagship';
}

export interface RamKit {
  id: string;
  name: string;
  brand: string;
  memoryType: MemoryType;
  capacityGb: number;
  speedMhz: number;
  latency: string;
  priceUsd: number;
  tier: 'Budget' | 'Mid' | 'High' | 'Flagship';
}

export interface PsuUnit {
  id: string;
  name: string;
  brand: string;
  wattage: number;
  efficiency: string;
  atx31: boolean;
  modular: boolean;
  priceUsd: number;
}

export interface CoolerUnit {
  id: string;
  name: string;
  brand: string;
  type: 'Air' | 'AIO 240' | 'AIO 360';
  maxTdpW: number;
  priceUsd: number;
}

export interface SsdUnit {
  id: string;
  name: string;
  brand: string;
  capacityGb: number;
  interfaceType: 'NVMe PCIe 5.0' | 'NVMe PCIe 4.0' | 'NVMe PCIe 3.0' | 'SATA III';
  readMBs: number;
  priceUsd: number;
}

export interface CaseUnit {
  id: string;
  name: string;
  brand: string;
  formFactor: 'Mid-Tower' | 'Full-Tower' | 'mATX Compact';
  airflow: 'Ultra Airflow' | 'High Airflow' | 'Balanced';
  priceUsd: number;
}

export interface PcBuild {
  id: string;
  name: string;
  cpuId: string;
  gpuId: string;
  motherboardId: string;
  ramId: string;
  psuId: string;
  coolerId: string;
  ssdId: string;
  caseId: string;
  createdAt?: string;
}

export interface BuildPreset {
  id: string;
  nameRu: string;
  nameEn: string;
  tagRu: string;
  tagEn: string;
  descriptionRu: string;
  descriptionEn: string;
  accent: string;
  cpuId: string;
  gpuId: string;
}

export interface StoreOffer {
  storeId: string;
  storeName: string;
  region: 'RU' | 'US';
  priceUsd: number;
  inStock: boolean;
  deliveryRu: string;
  deliveryEn: string;
  url: string;
  color: string;
}

export interface GameTitle {
  id: string;
  name: string;
  genreRu: string;
  genreEn: string;
  year: number;
  baseFps1080Ultra: number; // reference FPS for RTX 5090 + 9800X3D at 1080p Ultra Native
  cpuWeight: number;        // 0.1 (GPU heavy) to 0.85 (CPU esports)
  vram1080Gb: number;
  vram1440Gb: number;
  vram4kGb: number;
  supportsRT: boolean;
  rtPenalty: number;        // multiplier when RT enabled (e.g. 0.58)
  accent: string;
}

export interface Prototype3D {
  id: string;
  kind: 'gpu' | 'cpu';
  brand: 'NVIDIA' | 'AMD' | 'Intel';
  name: string;
  subtitleRu: string;
  subtitleEn: string;
  architecture: string;
  processNode: string;
  dieName: string;
  dieSizeMm2: number;
  transistorsB: number;
  year: number;
  tdpW: number;
  vramOrCache: string;
  accentColor: string;
  secondaryColor: string;
  shroudStyle: 'fe-dual' | 'triple-rgb' | 'blower' | 'amd-ref-triple' | 'dual-compact' | 'chiplet-amd' | 'cpu-am5' | 'cpu-lga1851' | 'cpu-lga1700' | 'cpu-xeon' | 'cpu-athlon';
  fanCount?: number;
  hasPins?: boolean; // PGA pins (Athlon) vs LGA pads
  chipletCount?: number;
  warrantySealText: string;
  hotspots: {
    id: string;
    layer: 'seal' | 'shroud' | 'fans' | 'heatsink' | 'pcb' | 'die' | 'ihs' | 'pins';
    titleRu: string;
    titleEn: string;
    descRu: string;
    descEn: string;
  }[];
}

export interface DesktopBridge {
  isDesktop: boolean;
  version: string;
  edition: string;
  getHostSpecs: () => Promise<{
    hostname: string;
    platform: string;
    cpuModel: string;
    cpuCores: number;
    totalRamGb: number;
    freeRamGb: number;
    uptimeHours: number;
    appVersion: string;
  }>;
  openExternal: (url: string) => Promise<void>;
}

declare global {
  interface Window {
    buildSmartDesktop?: DesktopBridge;
  }
}
