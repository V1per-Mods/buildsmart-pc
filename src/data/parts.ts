import {
  Motherboard,
  RamKit,
  PsuUnit,
  CoolerUnit,
  SsdUnit,
  CaseUnit,
  BuildPreset,
} from '../types/hardware';
import { uahToUsdNbu } from './currencies';

// ALL component prices synced with Rozetka.com.ua (December 2026 UAH) converted via Official NBU rate (45.22)
export const MOTHERBOARDS: Motherboard[] = [
  // AM5
  { id: 'mb-x870e-hero', name: 'ASUS ROG Crosshair X870E Hero', brand: 'ASUS', socket: 'AM5', chipset: 'X870E', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 5, vrmPhases: '18+2+2 (110A)', wifi: true, priceUsd: uahToUsdNbu(34999), msrpUsd: 699, tier: 'Flagship' },
  { id: 'mb-x870-tomahawk', name: 'MSI MAG X870 Tomahawk WiFi', brand: 'MSI', socket: 'AM5', chipset: 'X870', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '14+2+1 (80A)', wifi: true, priceUsd: uahToUsdNbu(15999), msrpUsd: 299, tier: 'High' },
  { id: 'mb-b850-aorus', name: 'Gigabyte B850 AORUS Elite WiFi7', brand: 'Gigabyte', socket: 'AM5', chipset: 'B850', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 3, vrmPhases: '14+2+2 (60A)', wifi: true, priceUsd: uahToUsdNbu(11499), msrpUsd: 219, tier: 'Mid' },
  { id: 'mb-b650m-hdv', name: 'ASRock B650M-HDV/M.2', brand: 'ASRock', socket: 'AM5', chipset: 'B650', memoryType: 'DDR5', formFactor: 'mATX', pcieGen: 4, m2Slots: 2, vrmPhases: '8+2+1 (50A)', wifi: false, priceUsd: uahToUsdNbu(6799), msrpUsd: 129, tier: 'Budget' },

  // LGA1851
  { id: 'mb-z890-godlike', name: 'ASUS ROG Maximus Z890 Hero', brand: 'ASUS', socket: 'LGA1851', chipset: 'Z890', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 5, vrmPhases: '22+1+2 (110A)', wifi: true, priceUsd: uahToUsdNbu(32999), msrpUsd: 699, tier: 'Flagship' },
  { id: 'mb-z890-tuf', name: 'ASUS TUF Gaming Z890-Plus WiFi', brand: 'ASUS', socket: 'LGA1851', chipset: 'Z890', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '16+1+2 (80A)', wifi: true, priceUsd: uahToUsdNbu(13999), msrpUsd: 299, tier: 'High' },
  { id: 'mb-b860m-pro', name: 'ASUS PRIME B860M-A WiFi', brand: 'ASUS', socket: 'LGA1851', chipset: 'B860', memoryType: 'DDR5', formFactor: 'mATX', pcieGen: 5, m2Slots: 3, vrmPhases: '10+1+1 (50A)', wifi: true, priceUsd: uahToUsdNbu(8499), msrpUsd: 179, tier: 'Mid' },

  // LGA1700
  { id: 'mb-z790-dark', name: 'ASUS ROG Maximus Z790 Dark Hero', brand: 'ASUS', socket: 'LGA1700', chipset: 'Z790', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 5, vrmPhases: '20+1+2 (90A)', wifi: true, priceUsd: uahToUsdNbu(24999), msrpUsd: 699, tier: 'Flagship' },
  { id: 'mb-z790-tomahawk', name: 'MSI MAG Z790 Tomahawk Max WiFi', brand: 'MSI', socket: 'LGA1700', chipset: 'Z790', memoryType: 'DDR5', formFactor: 'ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '16+1+1 (90A)', wifi: true, priceUsd: uahToUsdNbu(11999), msrpUsd: 259, tier: 'High' },
  { id: 'mb-b760m-mortar-d4', name: 'MSI MAG B760M Mortar WiFi DDR4', brand: 'MSI', socket: 'LGA1700', chipset: 'B760', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 5, m2Slots: 2, vrmPhases: '12+1+1 (75A)', wifi: true, priceUsd: uahToUsdNbu(7899), msrpUsd: 179, tier: 'Mid' },
  { id: 'mb-h610m-h-d4', name: 'ASUS PRIME H610M-K DDR4', brand: 'ASUS', socket: 'LGA1700', chipset: 'H610', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 4, m2Slots: 1, vrmPhases: '6+1+1', wifi: false, priceUsd: uahToUsdNbu(4199), msrpUsd: 89, tier: 'Budget' },

  // AM4
  { id: 'mb-b550-tomahawk', name: 'ASUS TUF Gaming B550-PLUS', brand: 'ASUS', socket: 'AM4', chipset: 'B550', memoryType: 'DDR4', formFactor: 'ATX', pcieGen: 4, m2Slots: 2, vrmPhases: '8+2', wifi: false, priceUsd: uahToUsdNbu(7199), msrpUsd: 179, tier: 'Mid' },
  { id: 'mb-b550m-ds3h', name: 'Gigabyte B550M DS3H AC', brand: 'Gigabyte', socket: 'AM4', chipset: 'B550', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 4, m2Slots: 2, vrmPhases: '5+3', wifi: true, priceUsd: uahToUsdNbu(4999), msrpUsd: 109, tier: 'Budget' },
  { id: 'mb-a520m-k', name: 'ASUS PRIME A520M-K (AM4 / Athlon)', brand: 'ASUS', socket: 'AM4', chipset: 'A520', memoryType: 'DDR4', formFactor: 'mATX', pcieGen: 3, m2Slots: 1, vrmPhases: '4+2', wifi: false, priceUsd: uahToUsdNbu(3199), msrpUsd: 74, tier: 'Budget' },

  // LGA2011-3 & LGA2011 (Xeon)
  { id: 'mb-x99-qd4', name: 'Huananzhi X99-QD4 (LGA2011-3 • 4-Ch DDR4)', brand: 'Huananzhi', socket: 'LGA2011-3', chipset: 'X99 / C612', memoryType: 'DDR4-ECC', formFactor: 'mATX', pcieGen: 3, m2Slots: 2, vrmPhases: '6+2', wifi: false, priceUsd: uahToUsdNbu(3899), msrpUsd: 75, tier: 'Budget' },
  { id: 'mb-x79-v2', name: 'Machinist X79-G (LGA2011)', brand: 'Machinist', socket: 'LGA2011', chipset: 'X79', memoryType: 'DDR3', formFactor: 'mATX', pcieGen: 3, m2Slots: 1, vrmPhases: '6-Phase', wifi: false, priceUsd: uahToUsdNbu(2699), msrpUsd: 55, tier: 'Budget' },

  // LGA4677, sTR5 (Threadripper), LGA1200, LGA1151, LGA1150, LGA1155, AM3 & FM2+
  { id: 'mb-w790-sage', name: 'ASUS Pro WS W790E-SAGE SE', brand: 'ASUS', socket: 'LGA4677', chipset: 'W790', memoryType: 'DDR5', formFactor: 'E-ATX', pcieGen: 5, m2Slots: 3, vrmPhases: '14+1+1 (90A)', wifi: true, priceUsd: uahToUsdNbu(62999), msrpUsd: 1299, tier: 'Flagship' },
  { id: 'mb-trx50-aero', name: 'Gigabyte TRX50 AERO D (sTR5 Threadripper)', brand: 'Gigabyte', socket: 'sTR5', chipset: 'TRX50', memoryType: 'DDR5', formFactor: 'E-ATX', pcieGen: 5, m2Slots: 4, vrmPhases: '16+8+4 (105A)', wifi: true, priceUsd: uahToUsdNbu(34999), msrpUsd: 599, tier: 'Flagship' },
  { id: 'mb-z590-aorus', name: 'Gigabyte Z590 AORUS Elite AX (LGA1200)', brand: 'Gigabyte', socket: 'LGA1200', chipset: 'Z590', memoryType: 'DDR4', formFactor: 'ATX', pcieGen: 4, m2Slots: 3, vrmPhases: '12+1', wifi: true, priceUsd: uahToUsdNbu(5499), msrpUsd: 219, tier: 'Mid' },
  { id: 'mb-z390-aorus', name: 'Gigabyte Z390 AORUS Pro (LGA1151)', brand: 'Gigabyte', socket: 'LGA1151', chipset: 'Z390', memoryType: 'DDR4', formFactor: 'ATX', pcieGen: 3, m2Slots: 2, vrmPhases: '12+1', wifi: false, priceUsd: uahToUsdNbu(3999), msrpUsd: 189, tier: 'Mid' },
  { id: 'mb-z97-pro', name: 'ASUS Z97-A Classic (LGA1150)', brand: 'ASUS', socket: 'LGA1150', chipset: 'Z97', memoryType: 'DDR3', formFactor: 'ATX', pcieGen: 3, m2Slots: 1, vrmPhases: '8-Phase', wifi: false, priceUsd: uahToUsdNbu(2499), msrpUsd: 139, tier: 'Budget' },
  { id: 'mb-p67-pro', name: 'ASUS P8Z68-V PRO (LGA1155)', brand: 'ASUS', socket: 'LGA1155', chipset: 'Z68', memoryType: 'DDR3', formFactor: 'ATX', pcieGen: 2, m2Slots: 0, vrmPhases: '12-Phase', wifi: false, priceUsd: uahToUsdNbu(1699), msrpUsd: 149, tier: 'Budget' },
  { id: 'mb-990fx-saber', name: 'ASUS Sabertooth 990FX R2.0 (AM3+)', brand: 'ASUS', socket: 'AM3', chipset: '990FX', memoryType: 'DDR3', formFactor: 'ATX', pcieGen: 2, m2Slots: 0, vrmPhases: '8+2', wifi: false, priceUsd: uahToUsdNbu(2199), msrpUsd: 179, tier: 'Budget' },
  { id: 'mb-fm2-a68', name: 'ASRock FM2A68M-DG3+ (FM2+)', brand: 'ASRock', socket: 'FM2+', chipset: 'A68H', memoryType: 'DDR3', formFactor: 'mATX', pcieGen: 3, m2Slots: 0, vrmPhases: '4-Phase', wifi: false, priceUsd: uahToUsdNbu(1899), msrpUsd: 49, tier: 'Budget' },
];

// Real Rozetka Dec 2026 DDR5 RAM pricing: 32GB DDR5-6000 is 26,700–32,000 UAH!
export const RAM_KITS: RamKit[] = [
  { id: 'ram-ddr5-64-6400', name: 'G.Skill Trident Z5 Neo RGB 64GB (2x32) DDR5-6400', brand: 'G.Skill', memoryType: 'DDR5', capacityGb: 64, speedMhz: 6400, latency: 'CL30', priceUsd: uahToUsdNbu(58999), msrpUsd: 219, tier: 'Flagship' },
  { id: 'ram-ddr5-32-6000', name: 'Kingston FURY Beast 32GB (2x16) DDR5-6000 CL30', brand: 'Kingston', memoryType: 'DDR5', capacityGb: 32, speedMhz: 6000, latency: 'CL30', priceUsd: uahToUsdNbu(29999), msrpUsd: 109, tier: 'Mid' },
  { id: 'ram-ddr5-32-5600', name: 'Goodram IRDM 32GB (2x16) DDR5-5600', brand: 'Goodram', memoryType: 'DDR5', capacityGb: 32, speedMhz: 5600, latency: 'CL36', priceUsd: uahToUsdNbu(26999), msrpUsd: 89, tier: 'Budget' },
  { id: 'ram-ddr4-32-3600', name: 'Kingston FURY Beast 32GB (2x16) DDR4-3600', brand: 'Kingston', memoryType: 'DDR4', capacityGb: 32, speedMhz: 3600, latency: 'CL18', priceUsd: uahToUsdNbu(8499), msrpUsd: 69, tier: 'Mid' },
  { id: 'ram-ddr4-16-3200', name: 'G.Skill Aegis 16GB (2x8) DDR4-3200', brand: 'G.Skill', memoryType: 'DDR4', capacityGb: 16, speedMhz: 3200, latency: 'CL16', priceUsd: uahToUsdNbu(4199), msrpUsd: 34, tier: 'Budget' },
  { id: 'ram-ddr4-ecc-32', name: 'Samsung 32GB (4x8) DDR4-2400 ECC REG (Xeon)', brand: 'Samsung', memoryType: 'DDR4-ECC', capacityGb: 32, speedMhz: 2400, latency: 'CL17', priceUsd: uahToUsdNbu(3499), msrpUsd: 36, tier: 'Budget' },
  { id: 'ram-ddr4-ecc-64', name: 'SK Hynix 64GB (4x16) DDR4-2666 ECC REG (Xeon)', brand: 'SK Hynix', memoryType: 'DDR4-ECC', capacityGb: 64, speedMhz: 2666, latency: 'CL19', priceUsd: uahToUsdNbu(6499), msrpUsd: 64, tier: 'Mid' },
  { id: 'ram-ddr3-16', name: 'Kingston Fury 16GB (2x8) DDR3-1866', brand: 'Kingston', memoryType: 'DDR3', capacityGb: 16, speedMhz: 1866, latency: 'CL10', priceUsd: uahToUsdNbu(1699), msrpUsd: 22, tier: 'Budget' },
];

export const PSUS: PsuUnit[] = [
  { id: 'psu-1300-atx31', name: 'ASUS ROG Thor 1300W Platinum III (ATX 3.1)', brand: 'ASUS', wattage: 1300, efficiency: '80+ Platinum', atx31: true, modular: true, priceUsd: uahToUsdNbu(21999), msrpUsd: 399 },
  { id: 'psu-1000-atx31', name: 'be quiet! Dark Power 13 1000W (ATX 3.1)', brand: 'be quiet!', wattage: 1000, efficiency: '80+ Titanium', atx31: true, modular: true, priceUsd: uahToUsdNbu(12999), msrpUsd: 219 },
  { id: 'psu-850-atx31', name: 'ASUS TUF Gaming 850W Gold (ATX 3.1)', brand: 'ASUS', wattage: 850, efficiency: '80+ Gold', atx31: true, modular: true, priceUsd: uahToUsdNbu(7499), msrpUsd: 139 },
  { id: 'psu-750-gold', name: 'MSI MAG A750GL PCIE5 750W Gold', brand: 'MSI', wattage: 750, efficiency: '80+ Gold', atx31: true, modular: true, priceUsd: uahToUsdNbu(5499), msrpUsd: 95 },
  { id: 'psu-650-bronze', name: 'ASUS TUF Gaming 650W Bronze', brand: 'ASUS', wattage: 650, efficiency: '80+ Bronze', atx31: false, modular: false, priceUsd: uahToUsdNbu(3699), msrpUsd: 65 },
  { id: 'psu-500-budget', name: 'Chieftec Proton 500W (80+ Bronze)', brand: 'Chieftec', wattage: 500, efficiency: '80+ Bronze', atx31: false, modular: false, priceUsd: uahToUsdNbu(2499), msrpUsd: 45 },
];

export const COOLERS: CoolerUnit[] = [
  { id: 'cool-aio-360', name: 'Arctic Liquid Freezer III 360 A-RGB', brand: 'Arctic', type: 'AIO 360', maxTdpW: 380, priceUsd: uahToUsdNbu(6999), msrpUsd: 119 },
  { id: 'cool-aio-240', name: 'ASUS TUF Gaming LC II 240 ARGB', brand: 'ASUS', type: 'AIO 240', maxTdpW: 280, priceUsd: uahToUsdNbu(4999), msrpUsd: 89 },
  { id: 'cool-air-dual', name: 'Thermalright Phantom Spirit 120 EVO', brand: 'Thermalright', type: 'Air', maxTdpW: 265, priceUsd: uahToUsdNbu(2999), msrpUsd: 49 },
  { id: 'cool-air-single', name: 'ID-COOLING SE-224-XTS', brand: 'ID-COOLING', type: 'Air', maxTdpW: 180, priceUsd: uahToUsdNbu(1499), msrpUsd: 26 },
  { id: 'cool-air-budget', name: 'DeepCool AG300 Compact', brand: 'DeepCool', type: 'Air', maxTdpW: 120, priceUsd: uahToUsdNbu(999), msrpUsd: 16 },
];

// Real Rozetka Dec 2026 SSD pricing: 2TB NVMe Samsung 990 PRO is 20,000–27,400 UAH!
export const SSDS: SsdUnit[] = [
  { id: 'ssd-4tb-p5', name: 'Samsung 9100 PRO 4TB NVMe PCIe 5.0', brand: 'Samsung', capacityGb: 4000, interfaceType: 'NVMe PCIe 5.0', readMBs: 14700, priceUsd: uahToUsdNbu(42999), msrpUsd: 399 },
  { id: 'ssd-2tb-p4', name: 'Samsung 990 PRO 2TB NVMe PCIe 4.0', brand: 'Samsung', capacityGb: 2000, interfaceType: 'NVMe PCIe 4.0', readMBs: 7450, priceUsd: uahToUsdNbu(23999), msrpUsd: 159 },
  { id: 'ssd-1tb-p4', name: 'Kingston KC3000 1TB NVMe PCIe 4.0', brand: 'Kingston', capacityGb: 1000, interfaceType: 'NVMe PCIe 4.0', readMBs: 7000, priceUsd: uahToUsdNbu(12499), msrpUsd: 79 },
  { id: 'ssd-512-p3', name: 'Kingston NV3 500GB NVMe PCIe 4.0', brand: 'Kingston', capacityGb: 512, interfaceType: 'NVMe PCIe 4.0', readMBs: 5000, priceUsd: uahToUsdNbu(5499), msrpUsd: 38 },
  { id: 'ssd-512-sata', name: 'Crucial BX500 480GB SATA III', brand: 'Crucial', capacityGb: 480, interfaceType: 'SATA III', readMBs: 540, priceUsd: uahToUsdNbu(3799), msrpUsd: 32 },
];

export const CASES: CaseUnit[] = [
  { id: 'case-flagship', name: 'ASUS ROG Hyperion GR701 / Lian Li O11', brand: 'ASUS', formFactor: 'Full-Tower', airflow: 'Ultra Airflow', priceUsd: uahToUsdNbu(9999), msrpUsd: 169 },
  { id: 'case-mid', name: 'ASUS TUF Gaming GT302 ARGB', brand: 'ASUS', formFactor: 'Mid-Tower', airflow: 'Ultra Airflow', priceUsd: uahToUsdNbu(5999), msrpUsd: 109 },
  { id: 'case-compact', name: 'ASUS PRIME AP201 Mesh mATX', brand: 'ASUS', formFactor: 'mATX Compact', airflow: 'High Airflow', priceUsd: uahToUsdNbu(3899), msrpUsd: 79 },
  { id: 'case-budget', name: 'Vinga Pillar Mesh mATX', brand: 'Vinga', formFactor: 'mATX Compact', airflow: 'Balanced', priceUsd: uahToUsdNbu(2199), msrpUsd: 39 },
];

export const BUILD_PRESETS: BuildPreset[] = [
  {
    id: 'preset-godmode-2026',
    nameRu: 'RTX 5090 FE + Ryzen 7 9850X3D',
    nameEn: 'RTX 5090 FE + Ryzen 7 9850X3D',
    tagRu: 'ФЛАГМАН 4K / AI',
    tagEn: '4K / AI FLAGSHIP',
    descriptionRu: 'NVIDIA RTX 5090 Founders Edition 32GB + Ryzen 7 9850X3D — абсолютный максимум.',
    descriptionEn: 'NVIDIA RTX 5090 Founders Edition 32GB + Ryzen 7 9850X3D — no-compromise flagship.',
    accent: '#10B981',
    cpuId: 'r7-9850x3d',
    gpuId: 'rtx-5090',
  },
  {
    id: 'preset-red-beast',
    nameRu: 'Radeon RX 9070 XT + 9800X3D',
    nameEn: 'Radeon RX 9070 XT + 9800X3D',
    tagRu: 'RDNA 4 • 1440P',
    tagEn: 'RDNA 4 SWEET SPOT',
    descriptionRu: 'Radeon RX 9070 XT 16GB + Ryzen 7 9800X3D — оптимальный баланс 1440p/4K.',
    descriptionEn: 'Radeon RX 9070 XT 16GB + Ryzen 7 9800X3D — top performance per dollar.',
    accent: '#F43F5E',
    cpuId: 'r7-9800x3d',
    gpuId: 'rx-9070-xt',
  },
  {
    id: 'preset-fe-5070ti',
    nameRu: 'RTX 5070 Ti FE + Core Ultra 7 265K',
    nameEn: 'RTX 5070 Ti FE + Core Ultra 7 265K',
    tagRu: 'WORK & 1440P RT',
    tagEn: 'CREATOR & 1440P RT',
    descriptionRu: 'RTX 5070 Ti Founders Edition 16GB + 20-ядерный Core Ultra 7 265K.',
    descriptionEn: 'RTX 5070 Ti Founders Edition 16GB + 20-core Intel Core Ultra 7 265K.',
    accent: '#38BDF8',
    cpuId: 'ultra-7-265k',
    gpuId: 'rtx-5070-ti',
  },
  {
    id: 'preset-arc-b580',
    nameRu: 'Intel Arc B580 12GB + Ryzen 5 7500F',
    nameEn: 'Intel Arc B580 12GB + Ryzen 5 7500F',
    tagRu: 'ХИТ БЮДЖЕТА 12GB',
    tagEn: '12GB VALUE KING',
    descriptionRu: 'Battlemage Arc B580 12GB + народный AM5 Ryzen 5 7500F.',
    descriptionEn: 'Intel Arc B580 12GB + AM5 Ryzen 5 7500F — modern budget sweet spot.',
    accent: '#0EA5E9',
    cpuId: 'r5-7500f',
    gpuId: 'arc-b580',
  },
  {
    id: 'preset-xeon-legend',
    nameRu: 'Xeon E5-2680 v4 + GTX 1080 Ti FE',
    nameEn: 'Xeon E5-2680 v4 + GTX 1080 Ti FE',
    tagRu: 'КЛАССИКА X99',
    tagEn: 'X99 CLASSIC LEGEND',
    descriptionRu: '14 ядер Xeon + 32GB ECC + легендарная GTX 1080 Ti FE 11GB.',
    descriptionEn: '14-core Xeon + 32GB ECC + iconic GTX 1080 Ti Founders Edition 11GB.',
    accent: '#F59E0B',
    cpuId: 'xeon-e5-2680v4',
    gpuId: 'gtx-1080-ti',
  },
  {
    id: 'preset-athlon-start',
    nameRu: 'Athlon 3000G + RX 580 8GB',
    nameEn: 'Athlon 3000G + RX 580 8GB',
    tagRu: 'УЛЬТРА-БЮДЖЕТ AM4',
    tagEn: 'ULTRA-BUDGET AM4',
    descriptionRu: 'Стартовый AM4 на Athlon 3000G + RX 580 8GB с апгрейдом до 5700X3D.',
    descriptionEn: 'Entry AM4 Athlon 3000G + RX 580 8GB with path to Ryzen 7 5700X3D.',
    accent: '#14B8A6',
    cpuId: 'athlon-3000g',
    gpuId: 'rx-580-8',
  },
];
