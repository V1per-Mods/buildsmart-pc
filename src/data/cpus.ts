import { Cpu, CpuBrand, MemoryType, SocketType } from '../types/hardware';
import { uahToUsdNbu } from './currencies';

interface CpuInput {
  id: string;
  name: string;
  brand: CpuBrand;
  family: string;
  socket: SocketType;
  mem: MemoryType;
  year: number;
  c: number;
  t: number;
  base: number;
  boost: number;
  l3: number;
  tdp: number;
  uah: number;
  msrp: number;
  game: number;
  prod: number;
  x3d?: boolean;
  legend?: boolean;
  tier: Cpu['tier'];
}

function c(s: CpuInput): Cpu {
  return {
    id: s.id,
    name: s.name,
    brand: s.brand,
    family: s.family,
    socket: s.socket,
    memoryType: s.mem,
    year: s.year,
    cores: s.c,
    threads: s.t,
    baseGhz: s.base,
    boostGhz: s.boost,
    l3CacheMb: s.l3,
    tdpW: s.tdp,
    rozetkaUah: s.uah,
    priceUsd: uahToUsdNbu(s.uah),
    msrpUsd: s.msrp,
    gamingScore: s.game,
    productivityScore: s.prod,
    cinebenchST: Math.round(45 + s.game * 0.105),
    cinebenchMT: Math.round(120 + s.prod * 2.55),
    geekbenchST: Math.round(900 + s.game * 2.55),
    geekbenchMT: Math.round(3200 + s.prod * 22.8),
    hasX3D: s.x3d,
    isBudgetLegend: s.legend,
    tier: s.tier,
  };
}

// Complete CPU Catalog (80+ CPUs): Every AMD Ryzen, Threadripper, Athlon, FX & Intel Core Ultra, 14th–2nd Gen, Xeon, Pentium!
// Official Rozetka prices for current-gen CPUs (UAH converted via NBU 45.22)
export const CPUS: Cpu[] = [
  // ===================== AMD RYZEN 9000 SERIES (Zen 5 — AM5) =====================
  c({ id: 'r7-9850x3d', name: 'AMD Ryzen 7 9850X3D', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2026, c: 8, t: 16, base: 4.9, boost: 5.6, l3: 96, tdp: 120, uah: 28999, msrp: 529, game: 1000, prod: 620, x3d: true, tier: 'Flagship' }),
  c({ id: 'r7-9800x3d', name: 'AMD Ryzen 7 9800X3D', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2024, c: 8, t: 16, base: 4.7, boost: 5.2, l3: 96, tdp: 120, uah: 24499, msrp: 479, game: 968, prod: 590, x3d: true, tier: 'Flagship' }),
  c({ id: 'r9-9950x3d', name: 'AMD Ryzen 9 9950X3D', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2025, c: 16, t: 32, base: 4.3, boost: 5.7, l3: 128, tdp: 170, uah: 36999, msrp: 699, game: 978, prod: 965, x3d: true, tier: 'Flagship' }),
  c({ id: 'r9-9900x3d', name: 'AMD Ryzen 9 9900X3D', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2025, c: 12, t: 24, base: 4.4, boost: 5.5, l3: 128, tdp: 120, uah: 29999, msrp: 599, game: 930, prod: 810, x3d: true, tier: 'Enthusiast' }),
  c({ id: 'r9-9950x', name: 'AMD Ryzen 9 9950X', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2024, c: 16, t: 32, base: 4.3, boost: 5.7, l3: 64, tdp: 170, uah: 28499, msrp: 649, game: 855, prod: 955, tier: 'Enthusiast' }),
  c({ id: 'r9-9900x', name: 'AMD Ryzen 9 9900X', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2024, c: 12, t: 24, base: 4.4, boost: 5.6, l3: 64, tdp: 120, uah: 21499, msrp: 499, game: 830, prod: 790, tier: 'High-End' }),
  c({ id: 'r7-9700x', name: 'AMD Ryzen 7 9700X', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2024, c: 8, t: 16, base: 3.8, boost: 5.5, l3: 32, tdp: 65, uah: 15999, msrp: 359, game: 815, prod: 565, tier: 'High-End' }),
  c({ id: 'r5-9600x', name: 'AMD Ryzen 5 9600X', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2024, c: 6, t: 12, base: 3.9, boost: 5.4, l3: 32, tdp: 65, uah: 11499, msrp: 279, game: 775, prod: 440, tier: 'Mid-Range' }),
  c({ id: 'r5-9600', name: 'AMD Ryzen 5 9600', brand: 'AMD', family: 'Ryzen 9000 (Zen 5)', socket: 'AM5', mem: 'DDR5', year: 2025, c: 6, t: 12, base: 3.8, boost: 5.2, l3: 32, tdp: 65, uah: 9999, msrp: 229, game: 750, prod: 420, tier: 'Mid-Range' }),

  // ===================== INTEL CORE ULTRA 200S (Arrow Lake — LGA1851) =====================
  c({ id: 'ultra-9-285k', name: 'Intel Core Ultra 9 285K', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2024, c: 24, t: 24, base: 3.7, boost: 5.7, l3: 36, tdp: 125, uah: 19999, msrp: 589, game: 848, prod: 960, tier: 'Flagship' }),
  c({ id: 'ultra-9-285', name: 'Intel Core Ultra 9 285', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2025, c: 24, t: 24, base: 2.5, boost: 5.6, l3: 36, tdp: 65, uah: 18499, msrp: 549, game: 820, prod: 880, tier: 'Enthusiast' }),
  c({ id: 'ultra-7-265k', name: 'Intel Core Ultra 7 265K', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2024, c: 20, t: 20, base: 3.9, boost: 5.5, l3: 30, tdp: 125, uah: 14999, msrp: 394, game: 825, prod: 825, tier: 'High-End' }),
  c({ id: 'ultra-7-265kf', name: 'Intel Core Ultra 7 265KF', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2024, c: 20, t: 20, base: 3.9, boost: 5.5, l3: 30, tdp: 125, uah: 13999, msrp: 379, game: 825, prod: 825, tier: 'High-End' }),
  c({ id: 'ultra-5-245k', name: 'Intel Core Ultra 5 245K', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2024, c: 14, t: 14, base: 4.2, boost: 5.2, l3: 24, tdp: 125, uah: 11499, msrp: 309, game: 785, prod: 620, tier: 'Mid-Range' }),
  c({ id: 'ultra-5-235', name: 'Intel Core Ultra 5 235', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2025, c: 14, t: 14, base: 3.4, boost: 5.0, l3: 24, tdp: 65, uah: 9999, msrp: 247, game: 750, prod: 560, tier: 'Mid-Range' }),
  c({ id: 'ultra-5-225', name: 'Intel Core Ultra 5 225', brand: 'Intel', family: 'Core Ultra 200S', socket: 'LGA1851', mem: 'DDR5', year: 2025, c: 10, t: 10, base: 3.3, boost: 4.9, l3: 20, tdp: 65, uah: 8499, msrp: 210, game: 705, prod: 430, tier: 'Budget' }),

  // ===================== AMD RYZEN 7000 & 8000 SERIES (Zen 4 — AM5) =====================
  c({ id: 'r9-7950x3d', name: 'AMD Ryzen 9 7950X3D', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2023, c: 16, t: 32, base: 4.2, boost: 5.7, l3: 128, tdp: 120, uah: 27999, msrp: 699, game: 910, prod: 890, x3d: true, tier: 'Enthusiast' }),
  c({ id: 'r9-7950x', name: 'AMD Ryzen 9 7950X', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2022, c: 16, t: 32, base: 4.5, boost: 5.7, l3: 64, tdp: 170, uah: 22999, msrp: 699, game: 810, prod: 880, tier: 'High-End' }),
  c({ id: 'r9-7900x3d', name: 'AMD Ryzen 9 7900X3D', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2023, c: 12, t: 24, base: 4.4, boost: 5.6, l3: 128, tdp: 120, uah: 21499, msrp: 599, game: 870, prod: 720, x3d: true, tier: 'High-End' }),
  c({ id: 'r9-7900x', name: 'AMD Ryzen 9 7900X', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2022, c: 12, t: 24, base: 4.7, boost: 5.6, l3: 64, tdp: 170, uah: 16999, msrp: 549, game: 790, prod: 710, tier: 'High-End' }),
  c({ id: 'r7-7800x3d', name: 'AMD Ryzen 7 7800X3D', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2023, c: 8, t: 16, base: 4.2, boost: 5.0, l3: 96, tdp: 120, uah: 19499, msrp: 449, game: 912, prod: 515, x3d: true, tier: 'Enthusiast' }),
  c({ id: 'r7-7700x', name: 'AMD Ryzen 7 7700X', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2022, c: 8, t: 16, base: 4.5, boost: 5.4, l3: 32, tdp: 105, uah: 12999, msrp: 399, game: 775, prod: 525, tier: 'Mid-Range' }),
  c({ id: 'r7-7700', name: 'AMD Ryzen 7 7700', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2023, c: 8, t: 16, base: 3.8, boost: 5.3, l3: 32, tdp: 65, uah: 10999, msrp: 329, game: 760, prod: 510, tier: 'Mid-Range' }),
  c({ id: 'r5-7600x3d', name: 'AMD Ryzen 5 7600X3D', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2024, c: 6, t: 12, base: 4.1, boost: 4.7, l3: 96, tdp: 65, uah: 13999, msrp: 299, game: 855, prod: 395, x3d: true, tier: 'High-End' }),
  c({ id: 'r5-7600x', name: 'AMD Ryzen 5 7600X', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2022, c: 6, t: 12, base: 4.7, boost: 5.3, l3: 32, tdp: 105, uah: 9499, msrp: 299, game: 745, prod: 410, tier: 'Mid-Range' }),
  c({ id: 'r5-7600', name: 'AMD Ryzen 5 7600', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2023, c: 6, t: 12, base: 3.8, boost: 5.1, l3: 32, tdp: 65, uah: 8499, msrp: 229, game: 725, prod: 395, tier: 'Mid-Range' }),
  c({ id: 'r5-7500f', name: 'AMD Ryzen 5 7500F', brand: 'AMD', family: 'Ryzen 7000 (Zen 4)', socket: 'AM5', mem: 'DDR5', year: 2023, c: 6, t: 12, base: 3.7, boost: 5.0, l3: 32, tdp: 65, uah: 6899, msrp: 179, game: 718, prod: 388, legend: true, tier: 'Budget' }),
  c({ id: 'r7-8700g', name: 'AMD Ryzen 7 8700G (Radeon 780M)', brand: 'AMD', family: 'Ryzen 8000G APU', socket: 'AM5', mem: 'DDR5', year: 2024, c: 8, t: 16, base: 4.2, boost: 5.1, l3: 16, tdp: 65, uah: 13499, msrp: 329, game: 680, prod: 475, tier: 'Mid-Range' }),
  c({ id: 'r5-8600g', name: 'AMD Ryzen 5 8600G (Radeon 760M)', brand: 'AMD', family: 'Ryzen 8000G APU', socket: 'AM5', mem: 'DDR5', year: 2024, c: 6, t: 12, base: 4.3, boost: 5.0, l3: 16, tdp: 65, uah: 8999, msrp: 229, game: 645, prod: 365, tier: 'Budget' }),

  // ===================== INTEL 14TH, 13TH & 12TH GEN (LGA1700) =====================
  c({ id: 'i9-14900ks', name: 'Intel Core i9-14900KS', brand: 'Intel', family: '14th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2024, c: 24, t: 32, base: 3.2, boost: 6.2, l3: 36, tdp: 150, uah: 28999, msrp: 689, game: 895, prod: 930, tier: 'Flagship' }),
  c({ id: 'i9-14900k', name: 'Intel Core i9-14900K', brand: 'Intel', family: '14th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2023, c: 24, t: 32, base: 3.2, boost: 6.0, l3: 36, tdp: 125, uah: 20999, msrp: 589, game: 882, prod: 915, tier: 'Enthusiast' }),
  c({ id: 'i7-14700k', name: 'Intel Core i7-14700K', brand: 'Intel', family: '14th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2023, c: 20, t: 28, base: 3.4, boost: 5.6, l3: 33, tdp: 125, uah: 16499, msrp: 409, game: 855, prod: 810, tier: 'High-End' }),
  c({ id: 'i5-14600k', name: 'Intel Core i5-14600K', brand: 'Intel', family: '14th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2023, c: 14, t: 20, base: 3.5, boost: 5.3, l3: 24, tdp: 125, uah: 11299, msrp: 319, game: 805, prod: 625, tier: 'Mid-Range' }),
  c({ id: 'i5-14400f', name: 'Intel Core i5-14400F', brand: 'Intel', family: '14th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2024, c: 10, t: 16, base: 2.5, boost: 4.7, l3: 20, tdp: 65, uah: 6899, msrp: 196, game: 680, prod: 445, tier: 'Budget' }),
  c({ id: 'i3-14100f', name: 'Intel Core i3-14100F', brand: 'Intel', family: '14th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR4', year: 2024, c: 4, t: 8, base: 3.5, boost: 4.7, l3: 12, tdp: 58, uah: 4199, msrp: 109, game: 540, prod: 245, tier: 'Budget' }),
  c({ id: 'i9-13900k', name: 'Intel Core i9-13900K', brand: 'Intel', family: '13th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2022, c: 24, t: 32, base: 3.0, boost: 5.8, l3: 36, tdp: 125, uah: 18499, msrp: 589, game: 862, prod: 890, tier: 'High-End' }),
  c({ id: 'i7-13700k', name: 'Intel Core i7-13700K', brand: 'Intel', family: '13th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2022, c: 16, t: 24, base: 3.4, boost: 5.4, l3: 30, tdp: 125, uah: 13999, msrp: 409, game: 825, prod: 730, tier: 'High-End' }),
  c({ id: 'i5-13600k', name: 'Intel Core i5-13600K', brand: 'Intel', family: '13th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2022, c: 14, t: 20, base: 3.5, boost: 5.1, l3: 24, tdp: 125, uah: 10499, msrp: 319, game: 790, prod: 605, tier: 'Mid-Range' }),
  c({ id: 'i5-13400f', name: 'Intel Core i5-13400F', brand: 'Intel', family: '13th Gen (Raptor Lake)', socket: 'LGA1700', mem: 'DDR4', year: 2023, c: 10, t: 16, base: 2.5, boost: 4.6, l3: 20, tdp: 65, uah: 6299, msrp: 196, game: 660, prod: 425, tier: 'Budget' }),
  c({ id: 'i9-12900k', name: 'Intel Core i9-12900K', brand: 'Intel', family: '12th Gen (Alder Lake)', socket: 'LGA1700', mem: 'DDR5', year: 2021, c: 16, t: 24, base: 3.2, boost: 5.2, l3: 30, tdp: 125, uah: 12999, msrp: 589, game: 760, prod: 670, tier: 'Mid-Range' }),
  c({ id: 'i7-12700k', name: 'Intel Core i7-12700K', brand: 'Intel', family: '12th Gen (Alder Lake)', socket: 'LGA1700', mem: 'DDR4', year: 2021, c: 12, t: 20, base: 3.6, boost: 5.0, l3: 25, tdp: 125, uah: 9999, msrp: 409, game: 735, prod: 575, tier: 'Mid-Range' }),
  c({ id: 'i5-12600k', name: 'Intel Core i5-12600K', brand: 'Intel', family: '12th Gen (Alder Lake)', socket: 'LGA1700', mem: 'DDR4', year: 2021, c: 10, t: 16, base: 3.7, boost: 4.9, l3: 20, tdp: 125, uah: 7499, msrp: 289, game: 705, prod: 465, tier: 'Budget' }),
  c({ id: 'i5-12400f', name: 'Intel Core i5-12400F', brand: 'Intel', family: '12th Gen (Alder Lake)', socket: 'LGA1700', mem: 'DDR4', year: 2022, c: 6, t: 12, base: 2.5, boost: 4.4, l3: 18, tdp: 65, uah: 4999, msrp: 167, game: 625, prod: 345, legend: true, tier: 'Budget' }),
  c({ id: 'i3-12100f', name: 'Intel Core i3-12100F', brand: 'Intel', family: '12th Gen (Alder Lake)', socket: 'LGA1700', mem: 'DDR4', year: 2022, c: 4, t: 8, base: 3.3, boost: 4.3, l3: 12, tdp: 58, uah: 3299, msrp: 97, game: 510, prod: 225, legend: true, tier: 'Ultra-Budget' }),

  // ===================== AMD RYZEN 5000 / 3000 / 2000 / 1000 (AM4) =====================
  c({ id: 'r9-5950x', name: 'AMD Ryzen 9 5950X', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2020, c: 16, t: 32, base: 3.4, boost: 4.9, l3: 64, tdp: 105, uah: 13999, msrp: 799, game: 660, prod: 715, tier: 'Mid-Range' }),
  c({ id: 'r9-5900x', name: 'AMD Ryzen 9 5900X', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2020, c: 12, t: 24, base: 3.7, boost: 4.8, l3: 64, tdp: 105, uah: 10499, msrp: 549, game: 655, prod: 590, tier: 'Mid-Range' }),
  c({ id: 'r7-5800x3d', name: 'AMD Ryzen 7 5800X3D', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2022, c: 8, t: 16, base: 3.4, boost: 4.5, l3: 96, tdp: 105, uah: 13499, msrp: 449, game: 790, prod: 425, x3d: true, tier: 'High-End' }),
  c({ id: 'r7-5700x3d', name: 'AMD Ryzen 7 5700X3D', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2024, c: 8, t: 16, base: 3.0, boost: 4.1, l3: 96, tdp: 105, uah: 9499, msrp: 249, game: 760, prod: 405, x3d: true, legend: true, tier: 'Mid-Range' }),
  c({ id: 'r7-5800x', name: 'AMD Ryzen 7 5800X', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2020, c: 8, t: 16, base: 3.8, boost: 4.7, l3: 32, tdp: 105, uah: 7499, msrp: 449, game: 645, prod: 430, tier: 'Budget' }),
  c({ id: 'r7-5700x', name: 'AMD Ryzen 7 5700X', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2022, c: 8, t: 16, base: 3.4, boost: 4.6, l3: 32, tdp: 65, uah: 6699, msrp: 299, game: 635, prod: 420, tier: 'Budget' }),
  c({ id: 'r5-5600x', name: 'AMD Ryzen 5 5600X', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2020, c: 6, t: 12, base: 3.7, boost: 4.6, l3: 32, tdp: 65, uah: 5299, msrp: 299, game: 625, prod: 335, tier: 'Budget' }),
  c({ id: 'r5-5600', name: 'AMD Ryzen 5 5600', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2022, c: 6, t: 12, base: 3.5, boost: 4.4, l3: 32, tdp: 65, uah: 4599, msrp: 199, game: 612, prod: 325, legend: true, tier: 'Budget' }),
  c({ id: 'r5-5500', name: 'AMD Ryzen 5 5500', brand: 'AMD', family: 'Ryzen 5000 (Zen 3)', socket: 'AM4', mem: 'DDR4', year: 2022, c: 6, t: 12, base: 3.6, boost: 4.2, l3: 16, tdp: 65, uah: 3599, msrp: 159, game: 530, prod: 300, tier: 'Ultra-Budget' }),
  c({ id: 'r5-5600g', name: 'AMD Ryzen 5 5600G (Vega 7)', brand: 'AMD', family: 'Ryzen 5000G APU', socket: 'AM4', mem: 'DDR4', year: 2021, c: 6, t: 12, base: 3.9, boost: 4.4, l3: 16, tdp: 65, uah: 5199, msrp: 259, game: 535, prod: 305, tier: 'Budget' }),
  c({ id: 'r9-3950x', name: 'AMD Ryzen 9 3950X', brand: 'AMD', family: 'Ryzen 3000 (Zen 2)', socket: 'AM4', mem: 'DDR4', year: 2019, c: 16, t: 32, base: 3.5, boost: 4.7, l3: 64, tdp: 105, uah: 8999, msrp: 749, game: 540, prod: 590, tier: 'Budget' }),
  c({ id: 'r9-3900x', name: 'AMD Ryzen 9 3900X', brand: 'AMD', family: 'Ryzen 3000 (Zen 2)', socket: 'AM4', mem: 'DDR4', year: 2019, c: 12, t: 24, base: 3.8, boost: 4.6, l3: 64, tdp: 105, uah: 6499, msrp: 499, game: 535, prod: 495, tier: 'Budget' }),
  c({ id: 'r7-3700x', name: 'AMD Ryzen 7 3700X', brand: 'AMD', family: 'Ryzen 3000 (Zen 2)', socket: 'AM4', mem: 'DDR4', year: 2019, c: 8, t: 16, base: 3.6, boost: 4.4, l3: 32, tdp: 65, uah: 4299, msrp: 329, game: 515, prod: 355, tier: 'Ultra-Budget' }),
  c({ id: 'r5-3600', name: 'AMD Ryzen 5 3600', brand: 'AMD', family: 'Ryzen 3000 (Zen 2)', socket: 'AM4', mem: 'DDR4', year: 2019, c: 6, t: 12, base: 3.6, boost: 4.2, l3: 32, tdp: 65, uah: 2999, msrp: 199, game: 495, prod: 275, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'r7-2700x', name: 'AMD Ryzen 7 2700X', brand: 'AMD', family: 'Ryzen 2000 (Zen+)', socket: 'AM4', mem: 'DDR4', year: 2018, c: 8, t: 16, base: 3.7, boost: 4.3, l3: 16, tdp: 105, uah: 2799, msrp: 329, game: 430, prod: 295, tier: 'Ultra-Budget' }),
  c({ id: 'r5-2600', name: 'AMD Ryzen 5 2600', brand: 'AMD', family: 'Ryzen 2000 (Zen+)', socket: 'AM4', mem: 'DDR4', year: 2018, c: 6, t: 12, base: 3.4, boost: 3.9, l3: 16, tdp: 65, uah: 1999, msrp: 199, game: 405, prod: 225, tier: 'Ultra-Budget' }),
  c({ id: 'r7-1700', name: 'AMD Ryzen 7 1700', brand: 'AMD', family: 'Ryzen 1000 (Zen)', socket: 'AM4', mem: 'DDR4', year: 2017, c: 8, t: 16, base: 3.0, boost: 3.7, l3: 16, tdp: 65, uah: 1899, msrp: 329, game: 365, prod: 255, tier: 'Ultra-Budget' }),
  c({ id: 'r5-1600', name: 'AMD Ryzen 5 1600', brand: 'AMD', family: 'Ryzen 1000 (Zen)', socket: 'AM4', mem: 'DDR4', year: 2017, c: 6, t: 12, base: 3.2, boost: 3.6, l3: 16, tdp: 65, uah: 1499, msrp: 219, game: 345, prod: 195, tier: 'Ultra-Budget' }),

  // ===================== WORKSTATION HEDT (AMD Threadripper & Intel Xeon W) =====================
  c({ id: 'tr-7980x', name: 'AMD Ryzen Threadripper 7980X (64C)', brand: 'AMD', family: 'Threadripper 7000', socket: 'sTR5', mem: 'DDR5', year: 2023, c: 64, t: 128, base: 3.2, boost: 5.1, l3: 256, tdp: 350, uah: 229999, msrp: 4999, game: 790, prod: 1000, tier: 'Flagship' }),
  c({ id: 'tr-7970x', name: 'AMD Ryzen Threadripper 7970X (32C)', brand: 'AMD', family: 'Threadripper 7000', socket: 'sTR5', mem: 'DDR5', year: 2023, c: 32, t: 64, base: 4.0, boost: 5.3, l3: 128, tdp: 350, uah: 114999, msrp: 2499, game: 795, prod: 990, tier: 'Flagship' }),
  c({ id: 'xeon-w9-3595x', name: 'Intel Xeon w9-3595X (60C Workstation)', brand: 'Intel', family: 'Xeon W-3500', socket: 'LGA4677', mem: 'DDR5', year: 2024, c: 60, t: 120, base: 2.0, boost: 4.8, l3: 112, tdp: 385, uah: 249999, msrp: 5889, game: 720, prod: 995, tier: 'Flagship' }),

  // ===================== INTEL 11TH–2ND GEN CLASSIC CORE =====================
  c({ id: 'i9-11900k', name: 'Intel Core i9-11900K', brand: 'Intel', family: '11th Gen (Rocket Lake)', socket: 'LGA1200', mem: 'DDR4', year: 2021, c: 8, t: 16, base: 3.5, boost: 5.3, l3: 16, tdp: 125, uah: 8999, msrp: 539, game: 615, prod: 395, tier: 'Budget' }),
  c({ id: 'i7-11700k', name: 'Intel Core i7-11700K', brand: 'Intel', family: '11th Gen (Rocket Lake)', socket: 'LGA1200', mem: 'DDR4', year: 2021, c: 8, t: 16, base: 3.6, boost: 5.0, l3: 16, tdp: 125, uah: 7499, msrp: 399, game: 595, prod: 375, tier: 'Budget' }),
  c({ id: 'i5-11400f', name: 'Intel Core i5-11400F', brand: 'Intel', family: '11th Gen (Rocket Lake)', socket: 'LGA1200', mem: 'DDR4', year: 2021, c: 6, t: 12, base: 2.6, boost: 4.4, l3: 12, tdp: 65, uah: 4299, msrp: 157, game: 540, prod: 295, tier: 'Ultra-Budget' }),
  c({ id: 'i9-10900k', name: 'Intel Core i9-10900K', brand: 'Intel', family: '10th Gen (Comet Lake)', socket: 'LGA1200', mem: 'DDR4', year: 2020, c: 10, t: 20, base: 3.7, boost: 5.3, l3: 20, tdp: 125, uah: 8499, msrp: 488, game: 610, prod: 445, tier: 'Budget' }),
  c({ id: 'i7-10700k', name: 'Intel Core i7-10700K', brand: 'Intel', family: '10th Gen (Comet Lake)', socket: 'LGA1200', mem: 'DDR4', year: 2020, c: 8, t: 16, base: 3.8, boost: 5.1, l3: 16, tdp: 125, uah: 6499, msrp: 374, game: 580, prod: 365, tier: 'Budget' }),
  c({ id: 'i5-10400f', name: 'Intel Core i5-10400F', brand: 'Intel', family: '10th Gen (Comet Lake)', socket: 'LGA1200', mem: 'DDR4', year: 2020, c: 6, t: 12, base: 2.9, boost: 4.3, l3: 12, tdp: 65, uah: 3599, msrp: 157, game: 500, prod: 260, tier: 'Ultra-Budget' }),
  c({ id: 'i9-9900k', name: 'Intel Core i9-9900K', brand: 'Intel', family: '9th Gen (Coffee Lake)', socket: 'LGA1151', mem: 'DDR4', year: 2018, c: 8, t: 16, base: 3.6, boost: 5.0, l3: 16, tdp: 95, uah: 6299, msrp: 488, game: 550, prod: 345, tier: 'Ultra-Budget' }),
  c({ id: 'i7-8700k', name: 'Intel Core i7-8700K', brand: 'Intel', family: '8th Gen (Coffee Lake)', socket: 'LGA1151', mem: 'DDR4', year: 2017, c: 6, t: 12, base: 3.7, boost: 4.7, l3: 12, tdp: 95, uah: 3999, msrp: 359, game: 495, prod: 265, tier: 'Ultra-Budget' }),
  c({ id: 'i7-7700k', name: 'Intel Core i7-7700K', brand: 'Intel', family: '7th Gen (Kaby Lake)', socket: 'LGA1151', mem: 'DDR4', year: 2017, c: 4, t: 8, base: 4.2, boost: 4.5, l3: 8, tdp: 91, uah: 2999, msrp: 339, game: 390, prod: 175, tier: 'Ultra-Budget' }),
  c({ id: 'i7-6700k', name: 'Intel Core i7-6700K', brand: 'Intel', family: '6th Gen (Skylake)', socket: 'LGA1151', mem: 'DDR4', year: 2015, c: 4, t: 8, base: 4.0, boost: 4.2, l3: 8, tdp: 91, uah: 2299, msrp: 339, game: 355, prod: 160, tier: 'Ultra-Budget' }),
  c({ id: 'i7-4790k', name: 'Intel Core i7-4790K', brand: 'Intel', family: '4th Gen (Devil\'s Canyon)', socket: 'LGA1150', mem: 'DDR3', year: 2014, c: 4, t: 8, base: 4.0, boost: 4.4, l3: 8, tdp: 88, uah: 1999, msrp: 339, game: 315, prod: 140, tier: 'Ultra-Budget' }),
  c({ id: 'i5-2500k', name: 'Intel Core i5-2500K', brand: 'Intel', family: '2nd Gen (Sandy Bridge)', socket: 'LGA1155', mem: 'DDR3', year: 2011, c: 4, t: 4, base: 3.3, boost: 3.7, l3: 6, tdp: 95, uah: 899, msrp: 216, game: 195, prod: 85, legend: true, tier: 'Ultra-Budget' }),

  // ===================== BUDGET LEGENDS: INTEL XEON, PENTIUM, AMD ATHLON & FX =====================
  c({ id: 'xeon-e5-2699v4', name: 'Intel Xeon E5-2699 v4 (22C/44T)', brand: 'Intel', family: 'Xeon E5 v4', socket: 'LGA2011-3', mem: 'DDR4-ECC', year: 2016, c: 22, t: 44, base: 2.2, boost: 3.6, l3: 55, tdp: 145, uah: 5999, msrp: 4115, game: 430, prod: 560, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'xeon-e5-2680v4', name: 'Intel Xeon E5-2680 v4 (14C/28T)', brand: 'Intel', family: 'Xeon E5 v4', socket: 'LGA2011-3', mem: 'DDR4-ECC', year: 2016, c: 14, t: 28, base: 2.4, boost: 3.3, l3: 35, tdp: 120, uah: 1150, msrp: 1745, game: 415, prod: 425, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'xeon-e5-2697v3', name: 'Intel Xeon E5-2697 v3 (14C/28T)', brand: 'Intel', family: 'Xeon E5 v3', socket: 'LGA2011-3', mem: 'DDR4-ECC', year: 2014, c: 14, t: 28, base: 2.6, boost: 3.6, l3: 35, tdp: 145, uah: 1499, msrp: 2702, game: 425, prod: 430, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'xeon-e5-2666v3', name: 'Intel Xeon E5-2666 v3 (10C/20T)', brand: 'Intel', family: 'Xeon E5 v3', socket: 'LGA2011-3', mem: 'DDR4-ECC', year: 2014, c: 10, t: 20, base: 2.9, boost: 3.5, l3: 25, tdp: 135, uah: 999, msrp: 1200, game: 420, prod: 355, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'xeon-e5-2640v3', name: 'Intel Xeon E5-2640 v3 (8C/16T)', brand: 'Intel', family: 'Xeon E5 v3', socket: 'LGA2011-3', mem: 'DDR4-ECC', year: 2014, c: 8, t: 16, base: 2.6, boost: 3.4, l3: 20, tdp: 90, uah: 699, msrp: 939, game: 375, prod: 275, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'xeon-e5-2689', name: 'Intel Xeon E5-2689 (8C/16T X79)', brand: 'Intel', family: 'Xeon E5 v1', socket: 'LGA2011', mem: 'DDR3', year: 2012, c: 8, t: 16, base: 2.6, boost: 3.6, l3: 20, tdp: 115, uah: 599, msrp: 1100, game: 305, prod: 215, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'pentium-g7400', name: 'Intel Pentium Gold G7400', brand: 'Intel', family: 'Pentium Gold', socket: 'LGA1700', mem: 'DDR4', year: 2022, c: 2, t: 4, base: 3.7, boost: 3.7, l3: 6, tdp: 46, uah: 2499, msrp: 64, game: 310, prod: 125, tier: 'Ultra-Budget' }),
  c({ id: 'athlon-3000g', name: 'AMD Athlon 3000G (Vega 3)', brand: 'AMD', family: 'Athlon (AM4)', socket: 'AM4', mem: 'DDR4', year: 2019, c: 2, t: 4, base: 3.5, boost: 3.5, l3: 4, tdp: 35, uah: 1799, msrp: 49, game: 220, prod: 95, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'athlon-200ge', name: 'AMD Athlon 200GE (Vega 3)', brand: 'AMD', family: 'Athlon (AM4)', socket: 'AM4', mem: 'DDR4', year: 2018, c: 2, t: 4, base: 3.2, boost: 3.2, l3: 4, tdp: 35, uah: 1399, msrp: 55, game: 195, prod: 85, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'athlon-x4-860k', name: 'AMD Athlon X4 860K (FM2+)', brand: 'AMD', family: 'Athlon X4', socket: 'FM2+', mem: 'DDR3', year: 2014, c: 4, t: 4, base: 3.7, boost: 4.0, l3: 4, tdp: 95, uah: 799, msrp: 79, game: 155, prod: 72, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'fx-8350', name: 'AMD FX-8350 Black Edition (8C AM3+)', brand: 'AMD', family: 'AMD FX (Vishera)', socket: 'AM3', mem: 'DDR3', year: 2012, c: 8, t: 8, base: 4.0, boost: 4.2, l3: 8, tdp: 125, uah: 1199, msrp: 195, game: 210, prod: 135, legend: true, tier: 'Ultra-Budget' }),
  c({ id: 'fx-6300', name: 'AMD FX-6300 (6C AM3+)', brand: 'AMD', family: 'AMD FX (Vishera)', socket: 'AM3', mem: 'DDR3', year: 2012, c: 6, t: 6, base: 3.5, boost: 4.1, l3: 8, tdp: 95, uah: 849, msrp: 132, game: 175, prod: 105, legend: true, tier: 'Ultra-Budget' }),
];
