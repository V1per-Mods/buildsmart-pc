import {
  Motherboard,
  RamKit,
  PsuUnit,
  CoolerUnit,
  SsdUnit,
  CaseUnit,
  BuildPreset,
} from '../types/hardware';

// December 2026 Street Prices (reflecting late-2026 DRAM/DDR5 & NAND Flash price spikes!) + Launch MSRP
export const MOTHERBOARDS: Motherboard[] = [
  // AM5
  { id: 'mb-x870e-hero', name: 'ASUS ROG Crosshair X870E Hero', brand: 'ASUS', socket: 'AM5', chipset: 'X870E', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 5, vrmPhases: '18+2+2 (110A)', wifi: true, priceUsd: 629, msrpUsd: 699, tier: 'Flagship' },
  { id: 'mb-x870-tomahawk', name: 'MSI MAG X870 Tomahawk WiFi', brand: 'MSI', socket: 'AM5', chipset: 'X870', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '14+2+1 (80A)', wifi: true, priceUsd: 279, msrpUsd: 299, tier: 'High' },
  { id: 'mb-b850-aorus', name: 'Gigabyte B850 AORUS Elite WiFi7', brand: 'Gigabyte', socket: 'AM5', chipset: 'B850', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 3, vrmPhases: '14+2+2 (60A)', wifi: true, priceUsd: 199, msrpUsd: 219, tier: 'Mid' },
  { id: 'mb-b650m-hdv', name: 'ASRock B650M-HDV/M.2', brand: 'ASRock', socket: 'AM5', chipset: 'B650', memoryType: 'DDR5', formFactor: 'mATX', pcieGen: 4, m2Slots: 2, vrmPhases: '8+2+1 (50A)', wifi: false, priceUsd: 119, msrpUsd: 129, tier: 'Budget' },

  // LGA1851
  { id: 'mb-z890-godlike', name: 'MSI MEG Z890 ACE WiFi7', brand: 'MSI', socket: 'LGA1851', chipset: 'Z890', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 5, vrmPhases: '24+2+1 (110A)', wifi: true, priceUsd: 569, msrpUsd: 699, tier: 'Flagship' },
  { id: 'mb-z890-tuf', name: 'ASUS TUF Gaming Z890-Plus WiFi', brand: 'ASUS', socket: 'LGA1851', chipset: 'Z890', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '16+1+2 (80A)', wifi: true, priceUsd: 239, msrpUsd: 299, tier: 'High' },
  { id: 'mb-b860m-pro', name: 'ASRock B860M Pro RS WiFi', brand: 'ASRock', socket: 'LGA1851', chipset: 'B860', memoryType: 'DDR5', formFactor: 'mATX', pcieGen: 5, m2Slots: 3, vrmPhases: '10+1+1 (50A)', wifi: true, priceUsd: 149, msrpUsd: 179, tier: 'Mid' },

  // LGA1700
  { id: 'mb-z790-dark', name: 'ASUS ROG Maximus Z790 Dark Hero', brand: 'ASUS', socket: 'LGA1700', chipset: 'Z790', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 5, vrmPhases: '20+1+2 (90A)', wifi: true, priceUsd: 449, msrpUsd: 699, tier: 'Flagship' },
  { id: 'mb-z790-tomahawk', name: 'MSI MAG Z790 Tomahawk Max WiFi', brand: 'MSI', socket: 'LGA1700', chipset: 'Z790', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '16+1+1 (90A)', wifi: true, priceUsd: 209, msrpUsd: 259, tier: 'High' },
  { id: 'mb-b760m-mortar-d4', name: 'MSI MAG B760M Mortar WiFi DDR4', brand: 'MSI', socket: 'LGA1700', chipset: 'B760', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 5, m2Slots: 2, vrmPhases: '12+1+1 (75A)', wifi: true, priceUsd: 139, msrpUsd: 179, tier: 'Mid' },
  { id: 'mb-h610m-h-d4', name: 'Gigabyte H610M H V2 DDR4', brand: 'Gigabyte', socket: 'LGA1700', chipset: 'H610', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 4, m2Slots: 1, vrmPhases: '6+1+1', wifi: false, priceUsd: 79, msrpUsd: 89, tier: 'Budget' },

  // LGA1200
  { id: 'mb-b560m-pro', name: 'MSI B560M PRO-VDH WiFi', brand: 'MSI', socket: 'LGA1200', chipset: 'B560', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 4, m2Slots: 2, vrmPhases: '6+2+1', wifi: true, priceUsd: 89, msrpUsd: 139, tier: 'Budget' },

  // AM4
  { id: 'mb-b550-tomahawk', name: 'MSI MAG B550 Tomahawk', brand: 'MSI', socket: 'AM4', chipset: 'B550', memoryType: 'DDR4', formFactor: 'ATX', pcieGen: 4, m2Slots: 2, vrmPhases: '10+2+1 (60A)', wifi: false, priceUsd: 139, msrpUsd: 179, tier: 'Mid' },
  { id: 'mb-b550m-ds3h', name: 'Gigabyte B550M DS3H AC', brand: 'Gigabyte', socket: 'AM4', chipset: 'B550', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 4, m2Slots: 2, vrmPhases: '5+3', wifi: true, priceUsd: 89, msrpUsd: 109, tier: 'Budget' },
  { id: 'mb-a520m-k', name: 'ASUS PRIME A520M-K (Budget / Athlon)', brand: 'ASUS', socket: 'AM4', chipset: 'A520', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 3, m2Slots: 1, vrmPhases: '4+2', wifi: false, priceUsd: 59, msrpUsd: 74, tier: 'Budget' },

  // LGA2011-3 (Xeon X99)
  { id: 'mb-x99-qd4', name: 'Huananzhi X99-QD4 (LGA2011-3 • 4-Ch DDR4)', brand: 'Huananzhi', socket: 'LGA2011-3', chipset: 'X99 / C612', memoryType: 'DDR4-ECC', formFactor: 'mATX', pcieGen: 3, m2Slots: 2, vrmPhases: '6+2 (Active VRM)', wifi: false, priceUsd: 68, msrpUsd: 75, tier: 'Budget' },
  { id: 'mb-x99-tfq', name: 'Huananzhi X99-TF-Q (LGA2011-3 Pro)', brand: 'Huananzhi', socket: 'LGA2011-3', chipset: 'X99 / Q87', memoryType: 'DDR4-ECC', formFactor: 'ATX', pcieGen: 3, m2Slots: 2, vrmPhases: '8+2 (Heatsink)', wifi: false, priceUsd: 89, msrpUsd: 95, tier: 'Mid' },

  // LGA2011 (Xeon X79)
  { id: 'mb-x79-v2', name: 'Machinist X79-G (LGA2011 Budget)', brand: 'Machinist', socket: 'LGA2011', chipset: 'X79', memoryType: 'DDR3', formFactor: 'mATX', pcieGen: 3, m2Slots: 1, vrmPhases: '6-Phase', wifi: false, priceUsd: 49, msrpUsd: 55, tier: 'Budget' },

  // LGA4677 (Xeon W)
  { id: 'mb-w790-sage', name: 'ASUS Pro WS W790E-SAGE SE', brand: 'ASUS', socket: 'LGA4677', chipset: 'W790', memoryType: 'DDR5', formFactor: 'E-ATX', pcieGen: 5, m2Slots: 3, vrmPhases: '14+1+1 (90A)', wifi: true, priceUsd: 1199, msrpUsd: 1299, tier: 'Flagship' },

  // FM2+ & AM3
  { id: 'mb-fm2-a68', name: 'ASRock FM2A68M-DG3+ (FM2+ Classic)', brand: 'ASRock', socket: 'FM2+', chipset: 'A68H', memoryType: 'DDR3', formFactor: 'mATX', pcieGen: 3, m2Slots: 0, vrmPhases: '4-Phase', wifi: false, priceUsd: 35, msrpUsd: 49, tier: 'Budget' },
  { id: 'mb-am3-970', name: 'Gigabyte GA-970A-DS3P (AM3 Classic)', brand: 'Gigabyte', socket: 'AM3', chipset: 'AMD 970', memoryType: 'DDR3', formFactor: 'ATX', pcieGen: 2, m2Slots: 0, vrmPhases: '4+1', wifi: false, priceUsd: 32, msrpUsd: 69, tier: 'Budget' },
];

// Real Dec 2026 DRAM crisis pricing: 32GB DDR5-6000 is $430-$650!
export const RAM_KITS: RamKit[] = [
  { id: 'ram-ddr5-64-6400', name: 'G.Skill Trident Z5 Neo RGB 64GB (2x32) DDR5-6400', brand: 'G.Skill', memoryType: 'DDR5', capacityGb: 64, speedMhz: 6400, latency: 'CL30', priceUsd: 899, msrpUsd: 219, tier: 'Flagship' },
  { id: 'ram-ddr5-32-6000', name: 'Kingston Fury Beast 32GB (2x16) DDR5-6000 CL30', brand: 'Kingston', memoryType: 'DDR5', capacityGb: 32, speedMhz: 6000, latency: 'CL30', priceUsd: 489, msrpUsd: 109, tier: 'Mid' },
  { id: 'ram-ddr5-32-5600', name: 'Crucial Pro 32GB (2x16) DDR5-5600', brand: 'Crucial', memoryType: 'DDR5', capacityGb: 32, speedMhz: 5600, latency: 'CL36', priceUsd: 439, msrpUsd: 89, tier: 'Budget' },
  { id: 'ram-ddr4-32-3600', name: 'Corsair Vengeance LPX 32GB (2x16) DDR4-3600', brand: 'Corsair', memoryType: 'DDR4', capacityGb: 32, speedMhz: 3600, latency: 'CL16', priceUsd: 139, msrpUsd: 69, tier: 'Mid' },
  { id: 'ram-ddr4-16-3200', name: 'G.Skill Aegis 16GB (2x8) DDR4-3200', brand: 'G.Skill', memoryType: 'DDR4', capacityGb: 16, speedMhz: 3200, latency: 'CL16', priceUsd: 69, msrpUsd: 34, tier: 'Budget' },
  { id: 'ram-ddr4-ecc-32', name: 'Samsung 32GB (4x8) DDR4-2400 ECC REG (Xeon Anti-Crisis)', brand: 'Samsung', memoryType: 'DDR4-ECC', capacityGb: 32, speedMhz: 2400, latency: 'CL17', priceUsd: 59, msrpUsd: 36, tier: 'Budget' },
  { id: 'ram-ddr4-ecc-64', name: 'SK Hynix 64GB (4x16) DDR4-2666 ECC REG (Xeon)', brand: 'SK Hynix', memoryType: 'DDR4-ECC', capacityGb: 64, speedMhz: 2666, latency: 'CL19', priceUsd: 109, msrpUsd: 64, tier: 'Mid' },
  { id: 'ram-ddr3-16', name: 'Kingston HyperX Fury 16GB (2x8) DDR3-1866', brand: 'Kingston', memoryType: 'DDR3', capacityGb: 16, speedMhz: 1866, latency: 'CL10', priceUsd: 29, msrpUsd: 22, tier: 'Budget' },
];

export const PSUS: PsuUnit[] = [
  { id: 'psu-1300-atx31', name: 'Seasonic PRIME TX-1300 (ATX 3.1 / 80+ Titanium)', brand: 'Seasonic', wattage: 1300, efficiency: '80+ Titanium', atx31: true, modular: true, priceUsd: 399, msrpUsd: 379 },
  { id: 'psu-1000-atx31', name: 'be quiet! Dark Power 13 1000W (ATX 3.1)', brand: 'be quiet!', wattage: 1000, efficiency: '80+ Titanium', atx31: true, modular: true, priceUsd: 229, msrpUsd: 219 },
  { id: 'psu-850-atx31', name: 'MSI MPG A850G PCIE5 (ATX 3.1 / 80+ Gold)', brand: 'MSI', wattage: 850, efficiency: '80+ Gold', atx31: true, modular: true, priceUsd: 139, msrpUsd: 129 },
  { id: 'psu-750-gold', name: 'DeepCool PQ750M (80+ Gold Modular)', brand: 'DeepCool', wattage: 750, efficiency: '80+ Gold', atx31: true, modular: true, priceUsd: 99, msrpUsd: 95 },
  { id: 'psu-650-bronze', name: 'MSI MAG A650BN 650W (80+ Bronze)', brand: 'MSI', wattage: 650, efficiency: '80+ Bronze', atx31: false, modular: false, priceUsd: 65, msrpUsd: 62 },
  { id: 'psu-500-budget', name: 'DeepCool PF500 500W (80+ Standard)', brand: 'DeepCool', wattage: 500, efficiency: '80+ White', atx31: false, modular: false, priceUsd: 45, msrpUsd: 42 },
];

export const COOLERS: CoolerUnit[] = [
  { id: 'cool-aio-360', name: 'Arctic Liquid Freezer III 360 A-RGB', brand: 'Arctic', type: 'AIO 360', maxTdpW: 380, priceUsd: 125, msrpUsd: 119 },
  { id: 'cool-aio-240', name: 'DeepCool LS520 SE 240mm AIO', brand: 'DeepCool', type: 'AIO 240', maxTdpW: 280, priceUsd: 84, msrpUsd: 79 },
  { id: 'cool-air-dual', name: 'Thermalright Phantom Spirit 120 EVO', brand: 'Thermalright', type: 'Air', maxTdpW: 265, priceUsd: 52, msrpUsd: 49 },
  { id: 'cool-air-single', name: 'ID-COOLING SE-224-XTS (4 Heatpipes)', brand: 'ID-COOLING', type: 'Air', maxTdpW: 180, priceUsd: 28, msrpUsd: 26 },
  { id: 'cool-air-budget', name: 'DeepCool AG300 Compact Tower', brand: 'DeepCool', type: 'Air', maxTdpW: 120, priceUsd: 18, msrpUsd: 16 },
];

// Real Dec 2026 NAND flash surge: 2TB NVMe median is ~$329!
export const SSDS: SsdUnit[] = [
  { id: 'ssd-4tb-p5', name: 'Samsung 9100 PRO 4TB NVMe PCIe 5.0', brand: 'Samsung', capacityGb: 4000, interfaceType: 'NVMe PCIe 5.0', readMBs: 14700, priceUsd: 699, msrpUsd: 399 },
  { id: 'ssd-2tb-p4', name: 'Samsung 990 PRO 2TB NVMe PCIe 4.0', brand: 'Samsung', capacityGb: 2000, interfaceType: 'NVMe PCIe 4.0', readMBs: 7450, priceUsd: 329, msrpUsd: 159 },
  { id: 'ssd-1tb-p4', name: 'WD Black SN770 1TB NVMe PCIe 4.0', brand: 'WD', capacityGb: 1000, interfaceType: 'NVMe PCIe 4.0', readMBs: 5150, priceUsd: 169, msrpUsd: 69 },
  { id: 'ssd-512-p3', name: 'Kingston NV2 500GB NVMe PCIe 3.0/4.0', brand: 'Kingston', capacityGb: 512, interfaceType: 'NVMe PCIe 3.0', readMBs: 3500, priceUsd: 89, msrpUsd: 38 },
  { id: 'ssd-512-sata', name: 'Crucial BX500 480GB SATA III (Legacy)', brand: 'Crucial', capacityGb: 480, interfaceType: 'SATA III', readMBs: 540, priceUsd: 69, msrpUsd: 32 },
];

export const CASES: CaseUnit[] = [
  { id: 'case-flagship', name: 'Lian Li O11 Vision Chrome / Airflow Pro', brand: 'Lian Li', formFactor: 'Full-Tower', airflow: 'Ultra Airflow', priceUsd: 159, msrpUsd: 149 },
  { id: 'case-mid', name: 'Montech AIR 903 MAX (4x 140mm ARGB)', brand: 'Montech', formFactor: 'Mid-Tower', airflow: 'Ultra Airflow', priceUsd: 85, msrpUsd: 79 },
  { id: 'case-compact', name: 'DeepCool CH370 Mesh mATX', brand: 'DeepCool', formFactor: 'mATX Compact', airflow: 'High Airflow', priceUsd: 59, msrpUsd: 54 },
  { id: 'case-budget', name: '1STPLAYER Trilobite T3-G Mesh', brand: '1STPLAYER', formFactor: 'mATX Compact', airflow: 'Balanced', priceUsd: 39, msrpUsd: 36 },
];

export const BUILD_PRESETS: BuildPreset[] = [
  {
    id: 'preset-godmode-2026',
    nameRu: '4K Apex 2026 (RTX 5090 + 9850X3D)',
    nameEn: '4K Apex 2026 (RTX 5090 + 9850X3D)',
    tagRu: 'ФЛАГМАН ДЕК 2026',
    tagEn: 'DEC 2026 APEX',
    descriptionRu: 'Самый быстрый игровой CPU 2026 (9850X3D) + RTX 5090 32GB GDDR7.',
    descriptionEn: 'Fastest 2026 gaming CPU (9850X3D) + RTX 5090 32GB GDDR7.',
    accent: '#22C55E',
    cpuId: 'r7-9850x3d',
    gpuId: 'rtx-5090',
  },
  {
    id: 'preset-red-beast',
    nameRu: 'RDNA 4 Король 1440p (RX 9070 XT)',
    nameEn: 'RDNA 4 1440p King (RX 9070 XT)',
    tagRu: 'ХИТ 2026 • $999 GPU',
    tagEn: '2026 VALUE KING',
    descriptionRu: 'Ryzen 7 9800X3D ($389) + RX 9070 XT 16GB — лучший баланс декабря 2026.',
    descriptionEn: 'Ryzen 7 9800X3D ($389) + RX 9070 XT 16GB — best Dec 2026 balance.',
    accent: '#EF4444',
    cpuId: 'r7-9800x3d',
    gpuId: 'rx-9070-xt',
  },
  {
    id: 'preset-creator-ai',
    nameRu: 'AI & 3D Станция (9950X3D + 5080)',
    nameEn: 'AI & 3D Studio (9950X3D + 5080)',
    tagRu: '16 ЯДЕР + 1800 AI TOPS',
    tagEn: '16C + 1800 AI TOPS',
    descriptionRu: '16-ядерный 9950X3D ($575) + RTX 5080 16GB GDDR7 для нейросетей и 3D.',
    descriptionEn: '16-core 9950X3D ($575) + RTX 5080 16GB GDDR7 for AI & 3D.',
    accent: '#00E5FF',
    cpuId: 'r9-9950x3d',
    gpuId: 'rtx-5080',
  },
  {
    id: 'preset-intel-sweet',
    nameRu: 'Intel 2026 Refresh (250K Plus + 5070 Ti)',
    nameEn: 'Intel 2026 Refresh (250K Plus + 5070 Ti)',
    tagRu: 'ХИТ ЦЕНЫ INTEL',
    tagEn: 'INTEL VALUE HIT',
    descriptionRu: 'Новинка 2026 Core Ultra 5 250K Plus ($149) + RTX 5070 Ti 16GB.',
    descriptionEn: '2026 Core Ultra 5 250K Plus ($149) + RTX 5070 Ti 16GB.',
    accent: '#3B82F6',
    cpuId: 'ultra-5-250k-plus',
    gpuId: 'rtx-5070-ti',
  },
  {
    id: 'preset-midrange-king',
    nameRu: 'Народный AM5 2026 (RX 9060 XT)',
    nameEn: 'Mainstream AM5 2026 (RX 9060 XT)',
    tagRu: '16GB VRAM ОПТИМУМ',
    tagEn: '16GB SWEET SPOT',
    descriptionRu: 'Ryzen 5 7600X ($169) + RX 9060 XT 16GB для 1080p/1440p Ultra.',
    descriptionEn: 'Ryzen 5 7600X ($169) + RX 9060 XT 16GB for 1080p/1440p Ultra.',
    accent: '#10B981',
    cpuId: 'r5-7600x',
    gpuId: 'rx-9060-xt-16',
  },
  {
    id: 'preset-esports-cs2',
    nameRu: 'Киберспорт 500+ FPS (9800X3D + 5060)',
    nameEn: 'Esports 500+ FPS (9800X3D + 5060)',
    tagRu: 'CS2 / VALORANT PRO',
    tagEn: 'CS2 / VALORANT PRO',
    descriptionRu: 'Максимальный 1% Low на 9800X3D + RTX 5060 для 360Hz+ мониторов.',
    descriptionEn: 'Locked 360Hz+ 1% lows with 9800X3D + RTX 5060.',
    accent: '#A855F7',
    cpuId: 'r7-9800x3d',
    gpuId: 'rtx-5060',
  },
  {
    id: 'preset-xeon-legend',
    nameRu: 'Антикризис 2026: Xeon X99 + RX 580',
    nameEn: '2026 Anti-Crisis: Xeon X99 + RX 580',
    tagRu: 'БЕЗ ДОРОГОЙ DDR5!',
    tagEn: 'BEATS DDR5 CRISIS!',
    descriptionRu: '14 ядер Xeon E5-2680 v4 ($18) + 32GB ECC за $59 вместо $489 DDR5!',
    descriptionEn: '14-core Xeon E5-2680 v4 ($18) + $59 ECC RAM dodging $489 DDR5!',
    accent: '#F59E0B',
    cpuId: 'xeon-e5-2680v4',
    gpuId: 'rx-580-8',
  },
  {
    id: 'preset-xeon-rtx',
    nameRu: 'Xeon + RTX 3060 12GB (Умный бюджет)',
    nameEn: 'Xeon + RTX 3060 12GB (Smart Budget)',
    tagRu: '12GB VRAM + 4-CH ECC',
    tagEn: '12GB VRAM + ECC',
    descriptionRu: 'Xeon E5-2666 v3 + RTX 3060 12GB — тянет всё за треть цены AM5.',
    descriptionEn: 'Xeon E5-2666 v3 + RTX 3060 12GB at a fraction of DDR5 cost.',
    accent: '#F97316',
    cpuId: 'xeon-e5-2666v3',
    gpuId: 'rtx-3060-12',
  },
  {
    id: 'preset-athlon-start',
    nameRu: 'Ультра-Бюджет Athlon AM4',
    nameEn: 'Ultra-Budget Athlon AM4',
    tagRu: 'СТАРТ / АПГРЕЙД',
    tagEn: 'STARTER / UPGRADE',
    descriptionRu: 'AMD Athlon 3000G ($39) + GTX 1060 6GB с путём апгрейда до 5700X3D.',
    descriptionEn: 'AMD Athlon 3000G ($39) + GTX 1060 6GB with 5700X3D upgrade path.',
    accent: '#14B8A6',
    cpuId: 'athlon-3000g',
    gpuId: 'gtx-1060-6',
  },
];
