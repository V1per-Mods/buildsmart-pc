# BuildSmart — Smart PC Builder, FPS Simulator & 3D Hardware Lab (December 2026)

**BuildSmart** is a modern, richly animated PC configurator, hardware comparison suite, game FPS simulator, and interactive 3D hardware disassembly lab built for December 2026 hardware.

## Highlights

- **December 2026 Hardware Database**
  - **GPUs (42+ models)**: NVIDIA GeForce RTX 50 Series (RTX 5090, 5080, 5070 Ti, 5070, 5060 Ti, 5060, 5050), RTX 40 / 30 / 20 / GTX 16 & 10 Series, AMD Radeon RX 9000 Series (RX 9070 XT, 9070, 9070 GRE, 9060 XT, 9060, 9050), RX 7000 / 6000 / 5000 / RX 500 classics.
  - **CPUs (38+ models)**: AMD Ryzen 9000 / 9000X3D (9950X3D, 9800X3D), Intel Core Ultra 200S (LGA1851), Intel 14th–10th Gen, **Intel Xeon** (E5-2680 v4, E5-2699 v4, E5-2666 v3, E5-2689, Xeon W), and **AMD Athlon** (3000G, Gold 3150G, 200GE, X4 860K, Athlon II).
- **Auto-Match Platform Engine**: Automatically matches exact socket motherboards (AM5, AM4, LGA1851, LGA1700, LGA1200, LGA2011-3, LGA2011, LGA4677, FM2+, AM3), memory type (DDR5 / DDR4 / DDR4 ECC / DDR3), ATX 3.1 PSU wattage, CPU cooler, NVMe/SATA SSD, and case.
- **Multi-Store & Multi-Currency Prices**: Instant switching between `₽ RUB`, `$ USD`, `€ EUR`, and `₴ UAH` with store links (DNS, Ситилинк, Регард, Ozon, Amazon, Newegg, Micro Center).
- **14-Game FPS & Frametime Simulator**: CS2, Cyberpunk 2077, S.T.A.L.K.E.R. 2, Black Myth: Wukong, GTA V Enhanced, Alan Wake 2, Valorant, Fortnite, Dota 2, Warzone, Apex, Elden Ring, Forza Horizon 5, RDR2 — with 1080p/1440p/4K, Ray Tracing, DLSS 4 / FSR 4 / Frame Gen, VRAM overflow detection, and live frametime chart.
- **Head-to-Head Comparator & Global Tier List**: Radar charts, 3DMark Time Spy / Steel Nomad, Blender, AI TOPS, Cinebench 2024, Geekbench 6, and Value-per-Dollar rankings.
- **3D Hardware Disassembly Lab (BuildSmart Desktop `.exe` Exclusive)**:
  - 5 NVIDIA GPU prototypes + 5 AMD GPU prototypes + 6 CPU prototypes (including Xeon & Athlon with real 3D gold PGA pins).
  - Full 360° orbit, exploded view, adjustable fan RPM, peeling factory warranty seals, removable shroud/fans/heatsink/backplate/IHS delidding, thermal vision mode, CAD wireframe mode, and live local host PC telemetry.

## Run Locally

```bash
npm install
npm run dev
```

## Build Desktop `.exe` (Windows x64)

```bash
npm run electron:build
```
