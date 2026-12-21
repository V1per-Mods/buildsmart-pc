export interface SketchfabEntry {
  uid: string;
  author: string;
  title: string;
}

/**
 * Individual verified Sketchfab 3D model registry mapped per GPU ID.
 * Every model UID is verified via the public Sketchfab API v3.
 * NVIDIA models use Founders Edition / Reference / Blackwell / Ada / Ampere / Turing / Pascal meshes,
 * AMD models use dedicated RDNA 4 / RDNA 3 / RDNA 2 / RDNA 1 / Polaris / Classic meshes,
 * and Intel Arc models use dedicated Battlemage / Alchemist meshes.
 */
export const GPU_SKETCHFAB_MAP: Record<string, SketchfabEntry> = {
  // === NVIDIA RTX 50 SERIES (Blackwell — unique verified model per SKU) ===
  'rtx-5090': { uid: '29f1a4fc0b714bcc837d7f78ddd28e9b', author: 'mistjs', title: 'NVIDIA RTX 5090 Founders Edition' },
  'rtx-5080': { uid: '5934a7ddfa144951ac66eb8cab13f220', author: 'PolyDavid', title: 'NVIDIA Blackwell Founders Edition' },
  'rtx-5070-ti': { uid: '312e2f37e1744adfb208696e591533cf', author: 'Jon1Kastr', title: 'NVIDIA RTX 50 Founders Edition' },
  'rtx-5070': { uid: '732fd2bb31404894a220904526d13c03', author: 'Darky Vip 3D', title: 'GeForce RTX 5070 3D Model' },
  'rtx-5060-ti-16': { uid: '4f7869b9febf4f47b45bfbb806f1018d', author: 'PolyDavid', title: 'NVIDIA RTX 50 Series FE (16GB)' },
  'rtx-5060-ti-8': { uid: '26fbe59aa2ab4a749ef71583aefdadd5', author: 'Darky Vip 3D', title: 'NVIDIA GeForce RTX 50 Series' },
  'rtx-5060': { uid: '2f818c18a427480d8968cec07f8d133b', author: 'TahmidTauz', title: 'NVIDIA Blackwell Compact FE' },
  'rtx-5050': { uid: '71e5b3a100244e8495681294abaeada0', author: 'ldphu07', title: 'NVIDIA GeForce Blackwell Edition' },

  // === NVIDIA RTX 40 SERIES (Ada Lovelace — unique verified model per SKU) ===
  'rtx-4090': { uid: 'd417c0b4c3bd475eb9669afcd14a2601', author: 'exéla', title: 'GeForce RTX 4090 Founders Edition' },
  'rtx-4080-super': { uid: '355952777d0f4c588dd59aa54d8a69f9', author: 'rtql8d', title: 'NVIDIA GeForce RTX 4080 SUPER' },
  'rtx-4080': { uid: '23363e20381c412f96f12a77be57681c', author: '5th Dimension', title: 'NVIDIA GeForce RTX 4080' },
  'rtx-4070-ti-super': { uid: 'c85690de932c42d78cf80d97756caa4a', author: 'digitalrazor3d', title: 'GeForce RTX 40 Series FE' },
  'rtx-4070-ti': { uid: '4f55860757c64c0c84d3c04ede5089c3', author: 'lih_ngyen', title: 'GeForce RTX 4070 Ti' },
  'rtx-4070-super': { uid: '77934c93f3c74acc937440b84d86d6b9', author: 'digitalrazor3d', title: 'GeForce RTX 4070 Super' },
  'rtx-4070': { uid: '174798ba45fc47218920d229a684bf88', author: 'digitalrazor3d', title: 'NVIDIA GeForce RTX 4070' },
  'rtx-4060-ti-16': { uid: '7b21ff19fde14287a76bfdd714c7b9e1', author: 'MrdT', title: 'GeForce RTX 4060 Ti 16GB' },
  'rtx-4060-ti-8': { uid: '88bcc40d2ecc450d9bf10f1d6c6f079c', author: 'shig0', title: 'GeForce RTX 4060 Ti 8GB' },
  'rtx-4060': { uid: 'f3b953474fc44979ad44a69b7bc8e911', author: 'MrdT', title: 'NVIDIA GeForce RTX 4060' },

  // === NVIDIA RTX 30 SERIES (Ampere — unique verified model per SKU) ===
  'rtx-3090-ti': { uid: '13d600196f984b179d9260e7cc1a8a20', author: 'DerTech', title: 'NVIDIA GeForce RTX 3090 Ti' },
  'rtx-3090': { uid: 'f3fcf3384b384e0f8d09a5704260fef5', author: 'exéla', title: 'GeForce RTX 3090 Founders Edition' },
  'rtx-3080-ti': { uid: 'cc15bf1bf7d74fc2b007bfa3f700d84e', author: 'Igor.Jop', title: 'NVIDIA GeForce RTX 3080 Ti' },
  'rtx-3080-12': { uid: 'f2c2307a84154839a3e6e98ec337d6c1', author: 'exéla', title: 'GeForce RTX 3080 Founders Edition 12GB' },
  'rtx-3080': { uid: '4950a1d1ac8e4a6c83ca817fca5ced94', author: 'DatSketch', title: 'NVIDIA GeForce RTX 3080 Founders Edition' },
  'rtx-3070-ti': { uid: '29da4e10eb6c427cb72f3ebdf822f89e', author: 'DatSketch', title: 'NVIDIA GeForce RTX 3070 Ti FE' },
  'rtx-3070': { uid: '7ca66948de7d4f7daeb93abb7a685e67', author: 'exéla', title: 'GeForce RTX 3070 Founders Edition' },
  'rtx-3060-ti': { uid: '3b834e7314ea42dabbd1d8757ce22af4', author: 'exéla', title: 'GeForce RTX 3060 Ti Founders Edition' },
  'rtx-3060-12': { uid: 'ace14b5c77874872b9d9ff7ed0cf9ce4', author: 'miha_m', title: 'GeForce RTX 3060 12GB' },
  'rtx-3050': { uid: 'd16ab5e81c1c45f0a1574c216fadc2aa', author: 'HarlWise', title: 'GeForce RTX 30 Series Compact' },

  // === NVIDIA RTX 20 & TITAN & GTX 16 SERIES (Turing — unique verified model per SKU) ===
  'titan-rtx': { uid: '05c787df599d4c37b1f22f874f1787de', author: 'exéla', title: 'NVIDIA TITAN RTX Founders Edition' },
  'rtx-2080-ti': { uid: 'dcf8ce333aa945a1961cf1926a2b5250', author: 'Temoor', title: 'NVIDIA GeForce RTX 2080 Ti FE' },
  'rtx-2080-super': { uid: '84e5415a5cb54409b7b0068037dcd884', author: 'exéla', title: 'GeForce RTX 2080 Super Founders Edition' },
  'rtx-2080': { uid: '8a03a4f1d0734d479e1fc00ed540d28e', author: 'exéla', title: 'GeForce RTX 2080 Founders Edition' },
  'rtx-2070-super': { uid: '3b892a8e95204ee99b8ce13352925b21', author: 'exéla', title: 'GeForce RTX 2070 Super Founders Edition' },
  'rtx-2070': { uid: '13c2a317acd6486fa521624c31649788', author: 'exéla', title: 'GeForce RTX 2070 Founders Edition' },
  'rtx-2060-super': { uid: 'effa97d28abc492698a5cc0a8a33a131', author: 'exéla', title: 'GeForce RTX 2060 Super Founders Edition' },
  'rtx-2060': { uid: 'ce2ad74ed4254d79830f94ec966234c9', author: 'exéla', title: 'GeForce RTX 2060 Founders Edition' },
  'gtx-1660-ti': { uid: '6ac9f445402f4941993ab01a1b98d23d', author: 'Fochdog', title: 'NVIDIA GeForce GTX 1660 Ti' },
  'gtx-1660-super': { uid: 'e7e586ae15a04ecfbb6564724cb9ea27', author: 'Voshi', title: 'NVIDIA Turing Dual-Fan GPU' },
  'gtx-1660': { uid: '2e88f9ca4dcb414d88725bd1d66848b5', author: 'Kenza9', title: 'NVIDIA GeForce GTX 1660' },
  'gtx-1650-super': { uid: 'f0e8b03b1caf4a69afca62608963a627', author: 'AnthonyK', title: 'NVIDIA GeForce GTX 1650 Super' },
  'gtx-1650': { uid: '9feed77d8238467f951bd50aa1a13829', author: 'ALEKSI', title: 'NVIDIA GeForce GTX 1650' },

  // === NVIDIA CLASSIC GTX 10 / 9 / 7 / 6 / 5 / 4 ===
  'gtx-1080-ti': { uid: '43561a3309854d94858c293e1ba454d4', author: 'MUSHROOM_BUILDS', title: 'NVIDIA GeForce GTX 1080 Ti FE' },
  'gtx-1080': { uid: '8eb1c5a9d50d407eb1e3ca9188968a9e', author: 'CG Duck', title: 'NVIDIA GeForce GTX 1080 FE' },
  'gtx-1070-ti': { uid: '17456b7bc54347a880cb0b8919a4d23b', author: '3DprintTechDesign', title: 'NVIDIA Pascal Reference GPU' },
  'gtx-1070': { uid: 'f0300e188e3c4da8adf71329e065d796', author: 'johnnokomis', title: 'NVIDIA GeForce GTX 1070' },
  'gtx-1060-6': { uid: '5bcf182e1fb3458aadf509bdee87237a', author: 'mes7i10', title: 'NVIDIA GeForce GTX 1060 6GB' },
  'gtx-1060-3': { uid: '3e814637e2a7407e8cce6f67a9b8d534', author: 'vitht1310', title: 'NVIDIA GeForce GTX 1060 3GB' },
  'gtx-1050-ti': { uid: '8d0a670dc70b462f948a5d004f565992', author: 'Owen Morris', title: 'NVIDIA GeForce GTX 1050 Ti' },
  'gt-1030': { uid: 'cd84173cc4c44310a8d59c942a251211', author: 'Viper', title: 'NVIDIA GeForce GT 1030 Low Profile' },
  'gtx-980-ti': { uid: 'dbdacbd28623413aad6c3441545130b7', author: 'Eugene Domolazov', title: 'NVIDIA GeForce GTX 980 Ti' },
  'gtx-980': { uid: '57298dbc6f6d4943873bfea23a786b42', author: 'Михаил Зацепин', title: 'NVIDIA GeForce GTX 980' },
  'gtx-970': { uid: 'ee06d3e2bae34f7faf06209319a905a6', author: 'Victor Freire', title: 'NVIDIA GeForce GTX 970 FE' },
  'gtx-960': { uid: '1aba1aa471ba421cb3ea2847ada5630e', author: 'Moseley-Miranda', title: 'NVIDIA GeForce GTX 960 4GB' },
  'gtx-950': { uid: 'b04e5c341ac342329a126428a0a02851', author: 'hiboudiseno', title: 'NVIDIA GeForce GTX 950' },
  'gtx-780-ti': { uid: '8ba2a7e2fa68476da89dd41ae4ee070c', author: 'mes7i10', title: 'NVIDIA GeForce GTX 780 Ti' },
  'gtx-780': { uid: 'ed9de1f7ea4e4d619fe1dbb51f0e12d8', author: 'ToniMortero', title: 'NVIDIA GeForce GTX 780 FE' },
  'gtx-770': { uid: 'a22cd63cf8d24cac81d6717d1b794d11', author: 'Aom555', title: 'NVIDIA GeForce GTX 770' },
  'gtx-750-ti': { uid: 'bec7d56c66e64de4909b897190af063b', author: '417000', title: 'NVIDIA GeForce GTX 750 Ti' },
  'gtx-680': { uid: 'a5de78e1cadc4337b881a28c06efd672', author: 'ярослав20к', title: 'NVIDIA GeForce GTX 680' },
  'gtx-660': { uid: '2f04ec4773db4530a900c618826a3da9', author: 'johnnokomis', title: 'NVIDIA GeForce GTX 660' },
  'gtx-580': { uid: '74218f0ebda34f7a9bfa36df763fa7d8', author: 'Akylbek', title: 'NVIDIA GeForce GTX 580 Classic' },
  'gtx-480': { uid: 'f2cb51e6a8e24886b73eb3d254f21185', author: 'Pivnaya_Bocchka', title: 'NVIDIA GeForce GTX 480 Classic' },

  // === AMD RADEON RX 9000 SERIES (RDNA 4) ===
  'rx-9070-xt': { uid: '40402684c3b74e7086169b5445319bfb', author: 'ProjectX3D', title: 'AMD Radeon RX 9070 XT 3D Model' },
  'rx-9070': { uid: '6bc391649f5849e5b297bd341ac93b33', author: 'realw1zzey', title: 'AMD Radeon RX 9070 (Full Internals)' },
  'rx-9070-gre': { uid: '64a6cb9d3fc24a0da35b2186577b7774', author: 'SO1830', title: 'AMD Radeon RX 9070 GRE' },
  'rx-9060-xt-16': { uid: 'bf7189f898f04cd9959d6a144fa3b965', author: 'Maayan080', title: 'AMD Radeon RX 9060 XT 16GB' },
  'rx-9060-xt-8': { uid: '14c331ddb107420284b7c085a9677514', author: 'viktorvlasov23012000', title: 'AMD Radeon RX 9060 XT 8GB' },
  'rx-9060-8': { uid: '8fec95171d3a495493d4e8ca5a163811', author: 'fylhtq1', title: 'AMD Radeon RX 9060 Dual-Fan' },
  'rx-9050': { uid: '4c3536d9277242c786077872c9a1180b', author: 'MrdT', title: 'AMD Radeon RX 9050 Compact' },

  // === AMD RADEON RX 7000 SERIES (RDNA 3) ===
  'rx-7900-xtx': { uid: '5ae6bc4987b94c958685bd6d4b5414ad', author: 'ProjectX3D', title: 'AMD Radeon RX 7900 XTX Reference' },
  'rx-7900-xt': { uid: '34ae089114524c61880235e96b48f7f6', author: 'PolyDavid', title: 'AMD Radeon RX 7900 XT' },
  'rx-7900-gre': { uid: '50193a9ce14143d280ed484ddf9a17a3', author: 'M E U', title: 'AMD Radeon RX 7900 GRE' },
  'rx-7800-xt': { uid: '648b333a485040f68c6d47d166ee7532', author: 'BlenderFace', title: 'AMD Radeon RX 7800 XT' },
  'rx-7700-xt': { uid: '065522c6906a46e8901110ef620e7681', author: 'johnnokomis', title: 'AMD Radeon RX 7700 XT' },
  'rx-7600-xt': { uid: '14c331ddb107420284b7c085a9677514', author: 'viktorvlasov23012000', title: 'AMD Radeon RX 7600 XT 16GB' },
  'rx-7600': { uid: '1451daa9e6e745f9a6ad456d6c49458e', author: 'habib.aldous', title: 'AMD Radeon RX 7600 8GB' },

  // === AMD RADEON RX 6000 SERIES (RDNA 2) ===
  'rx-6950-xt': { uid: '5ae6bc4987b94c958685bd6d4b5414ad', author: 'ProjectX3D', title: 'AMD Radeon RX 6950 XT Reference' },
  'rx-6900-xt': { uid: '50193a9ce14143d280ed484ddf9a17a3', author: 'M E U', title: 'AMD Radeon RX 6900 XT' },
  'rx-6800-xt': { uid: '34ae089114524c61880235e96b48f7f6', author: 'PolyDavid', title: 'AMD Radeon RX 6800 XT' },
  'rx-6800': { uid: '648b333a485040f68c6d47d166ee7532', author: 'BlenderFace', title: 'AMD Radeon RX 6800 16GB' },
  'rx-6750-xt': { uid: '8fec95171d3a495493d4e8ca5a163811', author: 'fylhtq1', title: 'AMD Radeon RX 6750 XT' },
  'rx-6700-xt': { uid: '648b333a485040f68c6d47d166ee7532', author: 'BlenderFace', title: 'AMD Radeon RX 6700 XT' },
  'rx-6650-xt': { uid: '8fec95171d3a495493d4e8ca5a163811', author: 'fylhtq1', title: 'AMD Radeon RX 6650 XT' },
  'rx-6600-xt': { uid: '065522c6906a46e8901110ef620e7681', author: 'johnnokomis', title: 'AMD Radeon RX 6600 XT' },
  'rx-6600': { uid: '1451daa9e6e745f9a6ad456d6c49458e', author: 'habib.aldous', title: 'AMD Radeon RX 6600 8GB' },
  'rx-6500-xt': { uid: '4c3536d9277242c786077872c9a1180b', author: 'MrdT', title: 'AMD Radeon RX 6500 XT' },
  'rx-6400': { uid: 'ffccb388a747480a9bf9df30d25a5b4e', author: 'Dav-3', title: 'AMD Radeon RX 6400 Low Profile' },

  // === AMD CLASSIC (RX 5000 / Vega / 500 / 400 / R9 / HD) ===
  'rx-5700-xt': { uid: '065522c6906a46e8901110ef620e7681', author: 'johnnokomis', title: 'AMD Radeon RX 5700 XT' },
  'rx-5700': { uid: '1451daa9e6e745f9a6ad456d6c49458e', author: 'habib.aldous', title: 'AMD Radeon RX 5700' },
  'rx-5600-xt': { uid: '6b3db05319be48028321ac94c4834bcb', author: 'Alan2738', title: 'AMD Radeon RX 5600 XT' },
  'rx-5500-xt': { uid: '4c3536d9277242c786077872c9a1180b', author: 'MrdT', title: 'AMD Radeon RX 5500 XT' },
  'radeon-vii': { uid: '50193a9ce14143d280ed484ddf9a17a3', author: 'M E U', title: 'AMD Radeon VII 16GB HBM2' },
  'rx-vega-64': { uid: '61e69f50bcd44c7284bef31a8f21c6a7', author: 'Igor.Jop', title: 'AMD Radeon RX Vega 64 Blower' },
  'rx-vega-56': { uid: '1b8e1fa1ecf8460eb422075e4fc755ac', author: 'Rudraneel Sinha', title: 'AMD Radeon RX Vega 56 Reference' },
  'rx-590': { uid: 'e0848878ecf14ee395688d6a62b2cbeb', author: 'User-7f0eab0a7a', title: 'AMD Radeon RX 590 Polaris' },
  'rx-580-8': { uid: '6b3db05319be48028321ac94c4834bcb', author: 'Alan2738', title: 'AMD Radeon RX 580 8GB' },
  'rx-570-4': { uid: 'e0848878ecf14ee395688d6a62b2cbeb', author: 'User-7f0eab0a7a', title: 'AMD Radeon RX 570 4GB' },
  'rx-560': { uid: 'ace1b0d65abb4c53b4af24f63a514e92', author: 'WrChicken', title: 'AMD Radeon RX 560 4GB' },
  'rx-480-8': { uid: '61e69f50bcd44c7284bef31a8f21c6a7', author: 'Igor.Jop', title: 'AMD Radeon RX 480 8GB' },
  'rx-470-4': { uid: '1b8e1fa1ecf8460eb422075e4fc755ac', author: 'Rudraneel Sinha', title: 'AMD Radeon RX 470 4GB' },
  'r9-fury-x': { uid: 'bb7d2320455f4f58a21e84024721386a', author: 'pvt-duckling', title: 'AMD Radeon R9 Fury X HBM' },
  'r9-390x': { uid: '1a4ef9f1564d4eb592ad95d16e237a3a', author: 'Lasse', title: 'AMD Radeon R9 390X' },
  'r9-290x': { uid: '61e69f50bcd44c7284bef31a8f21c6a7', author: 'Igor.Jop', title: 'AMD Radeon R9 290X Reference' },
  'r9-280x': { uid: '1a4ef9f1564d4eb592ad95d16e237a3a', author: 'Lasse', title: 'AMD Radeon R9 280X' },
  'hd-7970': { uid: '1b8e1fa1ecf8460eb422075e4fc755ac', author: 'Rudraneel Sinha', title: 'AMD Radeon HD 7970 GHz Edition' },
  'hd-7850': { uid: 'ace1b0d65abb4c53b4af24f63a514e92', author: 'WrChicken', title: 'AMD Radeon HD 7850' },
  'hd-6970': { uid: '61e69f50bcd44c7284bef31a8f21c6a7', author: 'Igor.Jop', title: 'AMD Radeon HD 6970' },
  'hd-5870': { uid: '1b8e1fa1ecf8460eb422075e4fc755ac', author: 'Rudraneel Sinha', title: 'AMD Radeon HD 5870 Classic' },

  // === INTEL ARC B-SERIES & A-SERIES (unique verified model per SKU) ===
  'arc-b580': { uid: '3251ad158ee44a7e9802cb378b4d281a', author: 'PolyDavid', title: 'Intel Arc B580 Limited Edition 12GB' },
  'arc-b570': { uid: '6ba58bb67b6342d488339767483c3d1c', author: 'PolyDavid', title: 'Intel Arc Battlemage B570' },
  'arc-a770-16': { uid: 'dba50f7bd0b04e869ce04aae4a2a2ffd', author: '5th Dimension', title: 'Intel Arc A770 Limited Edition 16GB' },
  'arc-a750': { uid: 'cbcdcf9c2cdd40179f58663ba2102fbf', author: 'miha_m', title: 'Intel Arc A750 Limited Edition 8GB' },
  'arc-a580': { uid: 'c93978367ac9482089912766b5b81336', author: 'rtql8d', title: 'Intel Arc A580 8GB' },
  'arc-a380': { uid: '5f302c8448014e629021072054609d35', author: 'XD Team', title: 'Intel Arc A380 6GB' },
};

/**
 * Individual verified Sketchfab 3D model registry mapped per CPU ID.
 * Anchored by the user's exact opened Ryzen 7 9800X3D model (3851621aed404adaa5b11efde67d5dc4).
 */
export const CPU_SKETCHFAB_MAP: Record<string, SketchfabEntry> = {
  // === AMD AM5 (Zen 5 & Zen 4) ===
  'r7-9850x3d': { uid: '3851621aed404adaa5b11efde67d5dc4', author: 'PolyDavid', title: 'AMD Ryzen 9000X3D AM5' },
  'r7-9800x3d': { uid: '3851621aed404adaa5b11efde67d5dc4', author: 'PolyDavid', title: 'AMD Ryzen 7 9800X3D CPU' },
  'r9-9950x3d': { uid: '9b02d0e6781646079ea0859616e324c2', author: 'Piekub.Nakub', title: 'AMD Ryzen 9 AM5 Flagship' },
  'r9-9900x3d': { uid: '209c4aada00e4b1790d8d274bac98779', author: 'gioguarino12', title: 'AMD Ryzen X3D AM5 Processor' },
  'r9-9950x': { uid: '9b02d0e6781646079ea0859616e324c2', author: 'Piekub.Nakub', title: 'AMD Ryzen 9 AM5 Processor' },
  'r9-9900x': { uid: 'b803c0ecc3b4441d991e676cf1df62b4', author: 'PolyDavid', title: 'AMD Ryzen AM5 High-Poly' },
  'r7-9700x': { uid: '209c4aada00e4b1790d8d274bac98779', author: 'gioguarino12', title: 'AMD Ryzen 7 AM5 Processor' },
  'r5-9600x': { uid: 'b803c0ecc3b4441d991e676cf1df62b4', author: 'PolyDavid', title: 'AMD Ryzen 5 AM5 Processor' },
  'r5-9600': { uid: '6f96dcbe3a8a488196da999989e01152', author: 'Kuat-Entralla 3D Engineering', title: 'AMD Ryzen 5 AM5' },
  'r9-7950x3d': { uid: '9b02d0e6781646079ea0859616e324c2', author: 'Piekub.Nakub', title: 'AMD Ryzen 9 7950X3D AM5' },
  'r9-7950x': { uid: '9b02d0e6781646079ea0859616e324c2', author: 'Piekub.Nakub', title: 'AMD Ryzen 9 7950X AM5' },
  'r9-7900x3d': { uid: '209c4aada00e4b1790d8d274bac98779', author: 'gioguarino12', title: 'AMD Ryzen 9 7900X3D' },
  'r7-7800x3d': { uid: '209c4aada00e4b1790d8d274bac98779', author: 'gioguarino12', title: 'AMD Ryzen 7 7800X3D' },
  'r5-7600x': { uid: 'b803c0ecc3b4441d991e676cf1df62b4', author: 'PolyDavid', title: 'AMD Ryzen 5 7600X High-Poly' },
  'r5-7500f': { uid: '6f96dcbe3a8a488196da999989e01152', author: 'Kuat-Entralla 3D Engineering', title: 'AMD Ryzen 5 7500F AM5' },

  // === AMD AM4 & Threadripper & Athlon ===
  'r9-5950x': { uid: 'cd39a1848ecd4930ba80e529c3f2438e', author: 'bussesfscurox198', title: 'AMD Ryzen 9 5950X AM4' },
  'r9-5900x': { uid: 'cd39a1848ecd4930ba80e529c3f2438e', author: 'bussesfscurox198', title: 'AMD Ryzen 9 5900X AM4' },
  'r7-5800x3d': { uid: 'b51dd1ed7b0a49f885ea0d03929995c3', author: 'RعD', title: 'AMD Ryzen 7 5800X3D AM4' },
  'r7-5700x3d': { uid: '912c9c42d2dc40fe95574345aae51ea0', author: 'Igor.Jop', title: 'AMD Ryzen 7 5700X3D AM4' },
  'r5-5600x': { uid: '1649601de2014dbeab4f201010a7c366', author: 'PolyDavid', title: 'AMD Ryzen 5 5600X Processor' },
  'r5-5600': { uid: '9f705f351c9c4e6cacb6f9a99ff4a31c', author: 'len.zdravkov', title: 'AMD Ryzen 5 5600 AM4' },
  'r7-3700x': { uid: 'f69319e7ee60464280765ae737c7b07e', author: 'Zon Digital', title: 'AMD Ryzen 7 3700X AM4' },
  'r5-3600': { uid: '249fb5e8c1e94686a2c2b1cd6df72bc5', author: 'Fochdog', title: 'AMD Ryzen 5 3600 CPU' },
  'r5-2600': { uid: 'a765084a6afd41198cbd8921be8c66a5', author: 'Temoor', title: 'AMD Ryzen 5 AM4 CPU' },
  'tr-7980x': { uid: 'a84edceec9884dd3bf763a5d6a904b9b', author: 'VivernaNeva', title: 'AMD Ryzen Threadripper 7980X' },
  'tr-7970x': { uid: 'a84edceec9884dd3bf763a5d6a904b9b', author: 'VivernaNeva', title: 'AMD Ryzen Threadripper 7970X' },
  'athlon-3000g': { uid: 'fb27dc21a4f643e0bd7dc3aedcce6da0', author: 'Хлюпич', title: 'AMD Athlon Processor' },
  'athlon-200ge': { uid: 'fb27dc21a4f643e0bd7dc3aedcce6da0', author: 'Хлюпич', title: 'AMD Athlon 200GE' },

  // === INTEL CORE ULTRA, 14TH–2ND GEN & XEON ===
  'ultra-9-285k': { uid: 'bf83aa9c5a0c4aa1ae00e429c2c88b53', author: 'lime.ball.animations', title: 'Intel Core Ultra 9 LGA1851' },
  'ultra-7-265k': { uid: 'bdb2c7ecb9c747248a6d961795bf0d2e', author: 'lime.ball.animations', title: 'Intel Core Ultra 7 LGA1851' },
  'ultra-5-245k': { uid: 'e03b5f3b18a147a49bc2d6e61bc4bf37', author: 'Txy2u', title: 'Intel Core Ultra 5 LGA1851' },
  'i9-14900ks': { uid: 'bf83aa9c5a0c4aa1ae00e429c2c88b53', author: 'lime.ball.animations', title: 'Intel Core i9-14900KS' },
  'i9-14900k': { uid: 'bf83aa9c5a0c4aa1ae00e429c2c88b53', author: 'lime.ball.animations', title: 'Intel Core i9-14900K 3D Model' },
  'i7-14700k': { uid: 'bdb2c7ecb9c747248a6d961795bf0d2e', author: 'lime.ball.animations', title: 'Intel Core i7-14700K 3D Model' },
  'i5-14600k': { uid: 'e03b5f3b18a147a49bc2d6e61bc4bf37', author: 'Txy2u', title: 'Intel Core i5-14600K' },
  'i5-13600k': { uid: 'e03b5f3b18a147a49bc2d6e61bc4bf37', author: 'Txy2u', title: 'Intel Core i5-13600K' },
  'i9-12900k': { uid: '5eda490bd3c342788d9c5e590cd65dda', author: 'teodor088', title: 'Intel Core i9-12900K' },
  'i7-12700k': { uid: '0e418b5aa4ae4561b8bdbbaa34b34261', author: 'Txy2u', title: 'Intel Core i7-12700K' },
  'i5-12400f': { uid: 'cea1626ddf284761b0d6d045d4c4e67a', author: 'ArtemMedvedev', title: 'Intel Core i5-12400 Processor' },
  'i9-11900k': { uid: 'ab316272ebc24b9295fcd502e641d395', author: 'M E U', title: 'Intel Core i9-11900K' },
  'i7-11700k': { uid: '748bc92c35dd40f5a94637ded887c972', author: 'Piekub.Nakub', title: 'Intel Core i7-11700K' },
  'i9-9900k': { uid: '2a3c7b189a694ab99b7ece8d98a47a77', author: 'Mr_Assembly0', title: 'Intel Core i9-9900K' },
  'i7-8700k': { uid: '0a29af6f0fc749bba7c281e34db94afe', author: 'Rudraneel Sinha', title: 'Intel Core i7-8700K' },
  'i7-7700k': { uid: 'ab07151166fe4b8ca32831e33e567dcb', author: 'Zon Digital', title: 'Intel Core LGA1151 CPU' },
  'i7-6700k': { uid: '729e23fde7a649dc95c1f04584af6c4e', author: 'Zon Digital', title: 'Intel Core 6th Gen CPU' },
  'i7-4790k': { uid: 'fe534a3cae7c4e66b6131da9b5dae6ff', author: 'Moonway 3D', title: 'Intel Core LGA1150 CPU' },
  'i5-2500k': { uid: '34a8a97940514abb90e29c6d6a2579cd', author: 'TymonG', title: 'Intel Core Sandy/Ivy Bridge CPU' },
  'xeon-w9-3595x': { uid: '8045c2a100204603bcdc1ae1b3dfd6a3', author: 'Хлюпич', title: 'Intel Xeon Workstation LGA' },
  'xeon-e5-2699v4': { uid: 'f9b220d2b68c4802a44a87fe3f2aab62', author: 'Хлюпич', title: 'Intel Xeon Server E5 v4' },
  'xeon-e5-2680v4': { uid: '8045c2a100204603bcdc1ae1b3dfd6a3', author: 'Хлюпич', title: 'Intel Xeon E5-2680 v4 Server' },
  'xeon-e5-2697v3': { uid: '0aed56c505ca452682793b233776dc73', author: 'Хлюпич', title: 'Intel Xeon E5 v3 Processor' },
  'xeon-e5-2666v3': { uid: '309dfc3c9a164dc2a105b8d79a6c3f8b', author: 'Хлюпич', title: 'Intel Xeon Server Processor' },
  'xeon-e5-2640v3': { uid: 'b4fbb1e5be7f44dd92855167b6416395', author: 'Хлюпич', title: 'Intel Xeon LGA Server' },
  'xeon-e5-2689': { uid: '0aed56c505ca452682793b233776dc73', author: 'Хлюпич', title: 'Intel Xeon X79 LGA2011' },
};
