export type Language = 'en' | 'ru';
export type CurrencyCode = 'USD' | 'UAH' | 'EUR' | 'GBP' | 'PLN';
export type PriceMode = 'street2026' | 'msrp';
export type XboxThemeId = 'obsidian-pro' | 'titanium-slate' | 'emerald-studio' | 'amber-precision' | 'crimson-workstation';
export type FloatIntensity = 'calm' | 'smooth' | 'ultra';

export interface UserPreferences {
  lang: Language;
  currency: CurrencyCode;
  priceMode: PriceMode;
  marketAdjustmentPct: number;
  taxPct: number;
  ocPct: number;
  kwhCostUsd: number;
  dailyHours: number;
  xboxTheme: XboxThemeId;
  accentHex: string;
  floatIntensity: FloatIntensity;
  tileScale: number;
  customPricesUsd: Record<string, number>;
}

export type GpuBrand = 'NVIDIA' | 'AMD' | 'Intel';
export type CpuBrand = 'Intel' | 'AMD';

export type SocketType =
  | 'AM5'
  | 'AM4'
  | 'sTR5'
  | 'FM2+'
  | 'AM3'
  | 'LGA1851'
  | 'LGA1700'
  | 'LGA1200'
  | 'LGA1151'
  | 'LGA1150'
  | 'LGA1155'
  | 'LGA2011-3'
  | 'LGA2011'
  | 'LGA4677';

export type MemoryType = 'DDR5' | 'DDR4' | 'DDR4-ECC' | 'DDR3';

export interface Gpu {
  id: string;
  name: string;
  brand: GpuBrand;
  edition?: string;
  series: string;
  architecture: string;
  year: number;
  vramGb: number;
  vramType: string;
  busWidth: number;
  memoryBandwidthGBs?: number;
  boostClockMhz: number;
  tdpW: number;
  priceUsd: number;
  rozetkaUah?: number;
  msrpUsd?: number;
  rasterScore: number;
  rtScore: number;
  aiTops: number;
  timeSpy: number;
  steelNomad: number;
  blenderScore: number;
  upscaler: string;
  pcie: string;
  tier: 'Flagship' | 'Enthusiast' | 'High-End' | 'Mid-Range' | 'Budget' | 'Legacy';
  isCustom?: boolean;
}

export interface Cpu {
  id: string;
  name: string;
  brand: CpuBrand;
  family: string;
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
  rozetkaUah?: number;
  msrpUsd?: number;
  gamingScore: number;
  productivityScore: number;
  cinebenchST: number;
  cinebenchMT: number;
  geekbenchST: number;
  geekbenchMT: number;
  isBudgetLegend?: boolean;
  hasX3D?: boolean;
  tier: 'Flagship' | 'Enthusiast' | 'High-End' | 'Mid-Range' | 'Budget' | 'Ultra-Budget';
  isCustom?: boolean;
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
  msrpUsd?: number;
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
  msrpUsd?: number;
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
  msrpUsd?: number;
}

export interface CoolerUnit {
  id: string;
  name: string;
  brand: string;
  type: 'Air' | 'AIO 240' | 'AIO 360';
  maxTdpW: number;
  priceUsd: number;
  msrpUsd?: number;
}

export interface SsdUnit {
  id: string;
  name: string;
  brand: string;
  capacityGb: number;
  interfaceType: 'NVMe PCIe 5.0' | 'NVMe PCIe 4.0' | 'NVMe PCIe 3.0' | 'SATA III';
  readMBs: number;
  priceUsd: number;
  msrpUsd?: number;
}

export interface CaseUnit {
  id: string;
  name: string;
  brand: string;
  formFactor: 'Mid-Tower' | 'Full-Tower' | 'mATX Compact';
  airflow: 'Ultra Airflow' | 'High Airflow' | 'Balanced';
  priceUsd: number;
  msrpUsd?: number;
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
  ssdCount?: number;
  caseId: string;
  createdAt?: string;
}

export type PresetCategory = 'Budget' | 'Mid-Range' | 'High-End' | 'Workstation' | 'Classic';

export interface BuildPreset {
  id: string;
  category: PresetCategory;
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
  region: 'UA' | 'GLOBAL';
  priceUsd: number;
  inStock: boolean;
  deliveryRu: string;
  deliveryEn: string;
  url: string;
  color: string;
}

export type GameCategory = 'Esports' | 'AAA' | 'Ray Tracing' | 'Sim & Strategy';

export interface GameTitle {
  id: string;
  name: string;
  genreRu: string;
  genreEn: string;
  category: GameCategory;
  engine: string;
  year: number;
  baseFps1080Ultra: number;
  cpuWeight: number;
  x3dBonusPct?: number;
  vram1080Gb: number;
  vram1440Gb: number;
  vram4kGb: number;
  supportsRT: boolean;
  supportsPT?: boolean;
  rtPenalty: number;
  accent: string;
}

export interface SketchfabModelItem {
  id: string;
  kind: 'gpu' | 'cpu' | 'mobo' | 'ram' | 'ssd' | 'psu' | 'cooler' | 'case';
  brand: string;
  name: string;
  subtitleRu: string;
  subtitleEn: string;
  sketchfabUid: string;
  sketchfabAuthor: string;
  thumbnailUrl: string;
  accentColor: string;
  year: number;
  specs: {
    arch: string;
    tdpOrPower: string;
    vramOrCache: string;
    extra: string;
  };
}
