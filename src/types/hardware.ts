export type Language = 'en' | 'ru';
export type CurrencyCode = 'USD' | 'UAH' | 'EUR' | 'GBP' | 'PLN';
export type PriceMode = 'street2026' | 'msrp';
export type XboxThemeId = 'xbox-emerald' | 'obsidian-carbon' | 'rdna-crimson' | 'blackwell-cyber' | 'xeon-gold';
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

export type AsusEdition =
  | 'ROG Astral'
  | 'ROG Strix'
  | 'TUF Gaming'
  | 'TUF Compact'
  | 'ASUS PRIME'
  | 'ASUS PRIME Compact';

export interface Gpu {
  id: string;
  name: string;
  brand: GpuBrand;
  asusEdition?: AsusEdition;
  series: string;
  architecture: string;
  year: number;
  vramGb: number;
  vramType: string;
  busWidth: number;
  boostClockMhz: number;
  tdpW: number;
  priceUsd: number;     // Rozetka Dec 2026 UAH price converted via official NBU rate (45.22)
  rozetkaUah?: number;  // Exact Rozetka UAH reference
  msrpUsd?: number;     // Original launch MSRP for comparison
  rasterScore: number;
  rtScore: number;
  aiTops: number;
  timeSpy: number;
  steelNomad: number;
  blenderScore: number;
  upscaler: string;
  pcie: string;
  tier: 'Flagship' | 'Enthusiast' | 'High-End' | 'Mid-Range' | 'Budget' | 'Legacy';
  prototype3dId?: string;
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
  priceUsd: number;     // Rozetka Dec 2026 UAH price converted via NBU rate (45.22)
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
  prototype3dId?: string;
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
  region: 'UA' | 'GLOBAL';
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
  baseFps1080Ultra: number;
  cpuWeight: number;
  vram1080Gb: number;
  vram1440Gb: number;
  vram4kGb: number;
  supportsRT: boolean;
  rtPenalty: number;
  accent: string;
}

export interface Prototype3D {
  id: string;
  kind: 'gpu' | 'cpu' | 'mobo' | 'ram' | 'ssd' | 'psu' | 'case';
  brand: 'NVIDIA' | 'AMD' | 'Intel' | 'ASUS' | 'G.Skill' | 'Samsung' | 'Lian Li';
  asusEdition?: AsusEdition;
  modelUrl: string;
  renderUrl: string;
  name: string;
  nameplateTitle: string;
  nameplateSub: string;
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
  fanCount?: number;
  hasRearFan?: boolean;
  hasPins?: boolean;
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
  windowControl?: (action: 'minimize' | 'maximize' | 'close') => Promise<void>;
}

declare global {
  interface Window {
    buildSmartDesktop?: DesktopBridge;
  }
}
