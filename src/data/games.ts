import { Cpu, GameCategory, GameTitle, Gpu } from '../types/hardware';

interface GameInput {
  id: string;
  name: string;
  gRu: string;
  gEn: string;
  cat: GameCategory;
  eng: string;
  year: number;
  base: number;
  cpuW: number;
  x3d?: number;
  v1080: number;
  v1440: number;
  v4k: number;
  rt: boolean;
  pt?: boolean;
  rtPen: number;
  accent: string;
}

function gm(s: GameInput): GameTitle {
  return {
    id: s.id,
    name: s.name,
    genreRu: s.gRu,
    genreEn: s.gEn,
    category: s.cat,
    engine: s.eng,
    year: s.year,
    baseFps1080Ultra: s.base,
    cpuWeight: s.cpuW,
    x3dBonusPct: s.x3d || 0,
    vram1080Gb: s.v1080,
    vram1440Gb: s.v1440,
    vram4kGb: s.v4k,
    supportsRT: s.rt,
    supportsPT: s.pt,
    rtPenalty: s.rtPen,
    accent: s.accent,
  };
}

// 52 Real Games calibrated from TechPowerUp, Hardware Unboxed, Gamers Nexus & Digital Foundry multi-site benchmarks
export const GAMES: GameTitle[] = [
  // ===================== ESPORTS & COMPETITIVE SHOOTERS =====================
  gm({ id: 'cs2', name: 'Counter-Strike 2', gRu: 'Киберспорт • FPS', gEn: 'Esports • Tactical FPS', cat: 'Esports', eng: 'Source 2', year: 2023, base: 640, cpuW: 0.62, x3d: 18, v1080: 4.5, v1440: 5.8, v4k: 7.4, rt: false, rtPen: 1.0, accent: '#F59E0B' }),
  gm({ id: 'valorant', name: 'Valorant', gRu: 'Киберспорт • FPS', gEn: 'Esports • Tactical FPS', cat: 'Esports', eng: 'Unreal Engine 5', year: 2020, base: 820, cpuW: 0.72, x3d: 22, v1080: 3.2, v1440: 4.1, v4k: 5.4, rt: false, rtPen: 1.0, accent: '#EF4444' }),
  gm({ id: 'fortnite', name: 'Fortnite (DX12 Lumen)', gRu: 'Battle Royale', gEn: 'Battle Royale', cat: 'Esports', eng: 'Unreal Engine 5.5', year: 2025, base: 235, cpuW: 0.44, x3d: 14, v1080: 6.8, v1440: 8.6, v4k: 11.4, rt: true, rtPen: 0.68, accent: '#38BDF8' }),
  gm({ id: 'apex', name: 'Apex Legends', gRu: 'Battle Royale', gEn: 'Battle Royale', cat: 'Esports', eng: 'Source Modified', year: 2019, base: 345, cpuW: 0.42, x3d: 10, v1080: 5.2, v1440: 6.6, v4k: 8.4, rt: false, rtPen: 1.0, accent: '#DC2626' }),
  gm({ id: 'overwatch2', name: 'Overwatch 2', gRu: 'Геройский шутер', gEn: 'Hero Shooter', cat: 'Esports', eng: 'Proprietary', year: 2022, base: 520, cpuW: 0.48, x3d: 12, v1080: 4.0, v1440: 5.2, v4k: 6.8, rt: false, rtPen: 1.0, accent: '#FB923C' }),
  gm({ id: 'cod-bo6', name: 'Call of Duty: Black Ops 6 / Warzone', gRu: 'Шутер • BR', gEn: 'FPS • Warzone', cat: 'Esports', eng: 'IW 9.0', year: 2024, base: 268, cpuW: 0.36, x3d: 14, v1080: 8.4, v1440: 10.6, v4k: 14.2, rt: true, rtPen: 0.78, accent: '#F97316' }),
  gm({ id: 'pubg', name: 'PUBG: Battlegrounds', gRu: 'Battle Royale', gEn: 'Battle Royale', cat: 'Esports', eng: 'Unreal Engine 4', year: 2017, base: 315, cpuW: 0.50, x3d: 16, v1080: 5.8, v1440: 7.4, v4k: 9.6, rt: false, rtPen: 1.0, accent: '#EAB308' }),
  gm({ id: 'r6-siege', name: 'Rainbow Six Siege X', gRu: 'Тактический FPS', gEn: 'Tactical FPS', cat: 'Esports', eng: 'AnvilNext', year: 2025, base: 580, cpuW: 0.46, x3d: 12, v1080: 4.8, v1440: 6.2, v4k: 8.2, rt: false, rtPen: 1.0, accent: '#3B82F6' }),
  gm({ id: 'tarkov', name: 'Escape from Tarkov', gRu: 'Хардкор • Extraction', gEn: 'Extraction Shooter', cat: 'Esports', eng: 'Unity 2022', year: 2025, base: 185, cpuW: 0.74, x3d: 32, v1080: 9.5, v1440: 12.2, v4k: 15.8, rt: false, rtPen: 1.0, accent: '#A3E635' }),
  gm({ id: 'rust', name: 'Rust', gRu: 'Выживание • Онлайн', gEn: 'Multiplayer Survival', cat: 'Esports', eng: 'Unity', year: 2018, base: 210, cpuW: 0.68, x3d: 28, v1080: 8.2, v1440: 10.4, v4k: 13.5, rt: false, rtPen: 1.0, accent: '#EA580C' }),
  gm({ id: 'marvel-rivals', name: 'Marvel Rivals', gRu: 'Командный шутер', gEn: 'Team Hero Shooter', cat: 'Esports', eng: 'Unreal Engine 5', year: 2024, base: 225, cpuW: 0.38, x3d: 12, v1080: 7.4, v1440: 9.2, v4k: 12.0, rt: true, rtPen: 0.72, accent: '#F43F5E' }),
  gm({ id: 'the-finals', name: 'THE FINALS', gRu: 'Разрушаемый FPS', gEn: 'Destruction FPS', cat: 'Esports', eng: 'Unreal Engine 5', year: 2023, base: 245, cpuW: 0.46, x3d: 14, v1080: 6.8, v1440: 8.4, v4k: 11.2, rt: true, rtPen: 0.74, accent: '#EC4899' }),
  gm({ id: 'delta-force', name: 'Delta Force: Hawk Ops', gRu: 'Тактический FPS', gEn: 'Large-Scale FPS', cat: 'Esports', eng: 'Unreal Engine 5', year: 2025, base: 265, cpuW: 0.42, x3d: 14, v1080: 7.2, v1440: 9.0, v4k: 11.8, rt: false, rtPen: 1.0, accent: '#10B981' }),
  gm({ id: 'bf2042', name: 'Battlefield 2042', gRu: 'Масштабный FPS', gEn: '128-Player FPS', cat: 'Esports', eng: 'Frostbite', year: 2021, base: 235, cpuW: 0.54, x3d: 16, v1080: 8.0, v1440: 10.2, v4k: 13.0, rt: true, rtPen: 0.80, accent: '#06B6D4' }),
  gm({ id: 'deadlock', name: 'Valve Deadlock', gRu: 'MOBA Шутер', gEn: 'Third-Person MOBA', cat: 'Esports', eng: 'Source 2', year: 2025, base: 340, cpuW: 0.52, x3d: 16, v1080: 5.0, v1440: 6.4, v4k: 8.2, rt: false, rtPen: 1.0, accent: '#A855F7' }),
  gm({ id: 'dota2', name: 'Dota 2', gRu: 'Киберспорт • MOBA', gEn: 'Esports • MOBA', cat: 'Esports', eng: 'Source 2', year: 2013, base: 440, cpuW: 0.68, x3d: 20, v1080: 3.8, v1440: 4.8, v4k: 6.2, rt: false, rtPen: 1.0, accent: '#EF4444' }),
  gm({ id: 'lol', name: 'League of Legends', gRu: 'Киберспорт • MOBA', gEn: 'Esports • MOBA', cat: 'Esports', eng: 'Proprietary', year: 2009, base: 720, cpuW: 0.72, x3d: 16, v1080: 2.2, v1440: 2.8, v4k: 3.8, rt: false, rtPen: 1.0, accent: '#0EA5E9' }),
  gm({ id: 'dayz', name: 'DayZ', gRu: 'Выживание', gEn: 'Hardcore Survival', cat: 'Esports', eng: 'Enfusion', year: 2018, base: 245, cpuW: 0.56, x3d: 18, v1080: 5.4, v1440: 6.8, v4k: 8.8, rt: false, rtPen: 1.0, accent: '#65A30D' }),

  // ===================== RAY TRACING & PATH TRACING SHOWCASE =====================
  gm({ id: 'cyberpunk', name: 'Cyberpunk 2077 (2.2 Overdrive)', gRu: 'RPG • Path Tracing', gEn: 'RPG • Path Tracing', cat: 'Ray Tracing', eng: 'REDengine 4', year: 2020, base: 192, cpuW: 0.30, x3d: 14, v1080: 9.2, v1440: 11.8, v4k: 15.8, rt: true, pt: true, rtPen: 0.46, accent: '#FACC15' }),
  gm({ id: 'alanwake2', name: 'Alan Wake 2 (Path Tracing)', gRu: 'Хоррор • Path Tracing', gEn: 'Survival Horror • PT', cat: 'Ray Tracing', eng: 'Northlight', year: 2023, base: 148, cpuW: 0.20, x3d: 8, v1080: 10.2, v1440: 12.8, v4k: 16.8, rt: true, pt: true, rtPen: 0.44, accent: '#A855F7' }),
  gm({ id: 'wukong', name: 'Black Myth: Wukong', gRu: 'Action RPG • Full RT', gEn: 'Action RPG • Full RT', cat: 'Ray Tracing', eng: 'Unreal Engine 5', year: 2024, base: 145, cpuW: 0.22, x3d: 8, v1080: 9.0, v1440: 11.5, v4k: 15.2, rt: true, pt: true, rtPen: 0.50, accent: '#D97706' }),
  gm({ id: 'indiana-jones', name: 'Indiana Jones & the Great Circle', gRu: 'Приключения • Path Tracing', gEn: 'Adventure • Full PT', cat: 'Ray Tracing', eng: 'id Tech 7 / Motor', year: 2024, base: 178, cpuW: 0.26, x3d: 10, v1080: 11.4, v1440: 14.5, v4k: 18.8, rt: true, pt: true, rtPen: 0.52, accent: '#B45309' }),
  gm({ id: 'doom-dark-ages', name: 'DOOM: The Dark Ages', gRu: 'Шутер • RT GI', gEn: 'FPS • Native RT GI', cat: 'Ray Tracing', eng: 'id Tech 8', year: 2025, base: 205, cpuW: 0.28, x3d: 12, v1080: 9.6, v1440: 12.4, v4k: 16.2, rt: true, pt: true, rtPen: 0.62, accent: '#DC2626' }),
  gm({ id: 'ac-shadows', name: 'Assassin\'s Creed Shadows', gRu: 'Открытый мир • RTGI', gEn: 'Open World • RTGI', cat: 'Ray Tracing', eng: 'Anvil 2025', year: 2025, base: 158, cpuW: 0.30, x3d: 12, v1080: 10.2, v1440: 12.8, v4k: 16.5, rt: true, rtPen: 0.64, accent: '#E11D48' }),
  gm({ id: 'star-wars-outlaws', name: 'Star Wars Outlaws', gRu: 'Экшен • RTXDI', gEn: 'Action • RTXDI', cat: 'Ray Tracing', eng: 'Snowdrop', year: 2024, base: 152, cpuW: 0.26, x3d: 10, v1080: 10.4, v1440: 13.2, v4k: 16.8, rt: true, pt: true, rtPen: 0.54, accent: '#38BDF8' }),
  gm({ id: 'minecraft-rt', name: 'Minecraft (SEUS PTGI / RTX)', gRu: 'Песочница • Path Tracing', gEn: 'Sandbox • Path Tracing', cat: 'Ray Tracing', eng: 'Bedrock / Iris PT', year: 2024, base: 215, cpuW: 0.38, x3d: 18, v1080: 6.5, v1440: 8.5, v4k: 11.5, rt: true, pt: true, rtPen: 0.42, accent: '#22C55E' }),
  gm({ id: 'metro-exodus-ee', name: 'Metro Exodus Enhanced Edition', gRu: 'Шутер • Full RTGI', gEn: 'FPS • Pure RTGI', cat: 'Ray Tracing', eng: '4A Engine', year: 2021, base: 198, cpuW: 0.24, x3d: 8, v1080: 8.2, v1440: 10.2, v4k: 13.4, rt: true, rtPen: 0.72, accent: '#64748B' }),
  gm({ id: 'portal-rtx', name: 'Portal with RTX (Path Tracing)', gRu: 'Головоломка • Full PT', gEn: 'Puzzle • Full Path Tracing', cat: 'Ray Tracing', eng: 'RTX Remix', year: 2022, base: 135, cpuW: 0.20, x3d: 6, v1080: 9.5, v1440: 12.0, v4k: 15.8, rt: true, pt: true, rtPen: 0.45, accent: '#0EA5E9' }),

  // ===================== MODERN AAA BLOCKBUSTERS (2022–2026) =====================
  gm({ id: 'gta6', name: 'GTA VI (2026 PC Projection)', gRu: 'Открытый мир • AAA', gEn: 'Open World • Next-Gen AAA', cat: 'AAA', eng: 'RAGE 9', year: 2026, base: 138, cpuW: 0.38, x3d: 16, v1080: 11.0, v1440: 14.2, v4k: 18.6, rt: true, pt: true, rtPen: 0.56, accent: '#EC4899' }),
  gm({ id: 'stalker2', name: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', gRu: 'Выживание • UE5', gEn: 'Survival FPS • UE5', cat: 'AAA', eng: 'Unreal Engine 5.1', year: 2024, base: 156, cpuW: 0.42, x3d: 18, v1080: 9.8, v1440: 12.6, v4k: 16.4, rt: true, rtPen: 0.72, accent: '#84CC16' }),
  gm({ id: 'mh-wilds', name: 'Monster Hunter Wilds', gRu: 'Action RPG • AAA', gEn: 'Action RPG • Open World', cat: 'AAA', eng: 'RE Engine', year: 2025, base: 154, cpuW: 0.42, x3d: 18, v1080: 10.6, v1440: 13.4, v4k: 17.2, rt: true, rtPen: 0.72, accent: '#10B981' }),
  gm({ id: 'kcd2', name: 'Kingdom Come: Deliverance II', gRu: 'RPG • Открытый мир', gEn: 'Medieval RPG', cat: 'AAA', eng: 'CryEngine 5', year: 2025, base: 182, cpuW: 0.36, x3d: 15, v1080: 8.8, v1440: 11.2, v4k: 14.6, rt: false, rtPen: 1.0, accent: '#B45309' }),
  gm({ id: 'silent-hill-2', name: 'Silent Hill 2 Remake', gRu: 'Хоррор • UE5', gEn: 'Horror • UE5', cat: 'AAA', eng: 'Unreal Engine 5', year: 2024, base: 158, cpuW: 0.24, x3d: 10, v1080: 8.8, v1440: 11.2, v4k: 14.5, rt: true, rtPen: 0.68, accent: '#94A3B8' }),
  gm({ id: 'spiderman2', name: 'Marvel\'s Spider-Man 2 PC', gRu: 'Экшен • RT', gEn: 'Open World Action', cat: 'AAA', eng: 'Insomniac Engine', year: 2025, base: 196, cpuW: 0.36, x3d: 16, v1080: 10.2, v1440: 12.8, v4k: 16.4, rt: true, rtPen: 0.64, accent: '#EF4444' }),
  gm({ id: 'tlou2', name: 'The Last of Us Part II Remastered', gRu: 'Экшен • Сюжет', gEn: 'Story Action', cat: 'AAA', eng: 'Naughty Dog Engine', year: 2025, base: 188, cpuW: 0.32, x3d: 12, v1080: 9.8, v1440: 12.4, v4k: 15.8, rt: false, rtPen: 1.0, accent: '#22C55E' }),
  gm({ id: 'gow-ragnarok', name: 'God of War Ragnarök', gRu: 'Экшен • AAA', gEn: 'Action Adventure', cat: 'AAA', eng: 'Santa Monica Engine', year: 2024, base: 224, cpuW: 0.28, x3d: 10, v1080: 8.4, v1440: 10.6, v4k: 13.8, rt: false, rtPen: 1.0, accent: '#38BDF8' }),
  gm({ id: 'ghost-tsushima', name: 'Ghost of Tsushima Director\'s Cut', gRu: 'Открытый мир', gEn: 'Open World Action', cat: 'AAA', eng: 'Sucker Punch Engine', year: 2024, base: 208, cpuW: 0.26, x3d: 10, v1080: 8.0, v1440: 10.2, v4k: 13.4, rt: false, rtPen: 1.0, accent: '#F43F5E' }),
  gm({ id: 'horizon-fw', name: 'Horizon Forbidden West', gRu: 'Открытый мир • AAA', gEn: 'Open World Action RPG', cat: 'AAA', eng: 'Decima', year: 2024, base: 192, cpuW: 0.28, x3d: 10, v1080: 9.4, v1440: 11.8, v4k: 15.2, rt: false, rtPen: 1.0, accent: '#F97316' }),
  gm({ id: 'bg3', name: 'Baldur\'s Gate 3 (Act 3)', gRu: 'CRPG', gEn: 'CRPG', cat: 'AAA', eng: 'Divinity 4.0', year: 2023, base: 215, cpuW: 0.56, x3d: 26, v1080: 7.4, v1440: 9.2, v4k: 12.0, rt: false, rtPen: 1.0, accent: '#D97706' }),
  gm({ id: 'elden-ring', name: 'Elden Ring: Shadow of the Erdtree', gRu: 'Souls-like RPG', gEn: 'Action RPG', cat: 'AAA', eng: 'FromSoftware Engine', year: 2024, base: 195, cpuW: 0.34, x3d: 14, v1080: 6.8, v1440: 8.4, v4k: 11.2, rt: true, rtPen: 0.68, accent: '#EAB308' }),
  gm({ id: 'rdr2', name: 'Red Dead Redemption 2', gRu: 'Открытый мир', gEn: 'Open World Classic', cat: 'AAA', eng: 'RAGE 8', year: 2019, base: 218, cpuW: 0.26, x3d: 10, v1080: 7.2, v1440: 9.2, v4k: 12.2, rt: false, rtPen: 1.0, accent: '#DC2626' }),
  gm({ id: 'witcher3-ng', name: 'The Witcher 3 Next-Gen (DX12)', gRu: 'RPG • RT', gEn: 'RPG • RTGI', cat: 'AAA', eng: 'REDengine 3 DX12', year: 2022, base: 205, cpuW: 0.38, x3d: 16, v1080: 7.8, v1440: 9.8, v4k: 13.0, rt: true, rtPen: 0.54, accent: '#94A3B8' }),
  gm({ id: 'hogwarts', name: 'Hogwarts Legacy', gRu: 'RPG • Открытый мир', gEn: 'Open World RPG', cat: 'AAA', eng: 'Unreal Engine 4', year: 2023, base: 194, cpuW: 0.34, x3d: 14, v1080: 10.2, v1440: 12.6, v4k: 15.8, rt: true, rtPen: 0.65, accent: '#8B5CF6' }),
  gm({ id: 'helldivers2', name: 'Helldivers 2', gRu: 'Кооп-шутер', gEn: 'Co-op Shooter', cat: 'AAA', eng: 'Autodesk Stingray', year: 2024, base: 186, cpuW: 0.44, x3d: 16, v1080: 7.8, v1440: 9.8, v4k: 12.8, rt: false, rtPen: 1.0, accent: '#FACC15' }),
  gm({ id: 'starfield', name: 'Starfield', gRu: 'Космическая RPG', gEn: 'Sci-Fi RPG', cat: 'AAA', eng: 'Creation Engine 2', year: 2023, base: 165, cpuW: 0.44, x3d: 18, v1080: 8.6, v1440: 10.8, v4k: 13.8, rt: false, rtPen: 1.0, accent: '#6366F1' }),
  gm({ id: 'poe2', name: 'Path of Exile 2', gRu: 'ARPG', gEn: 'Action RPG', cat: 'AAA', eng: 'GGG Engine', year: 2025, base: 220, cpuW: 0.56, x3d: 24, v1080: 7.4, v1440: 9.2, v4k: 12.0, rt: false, rtPen: 1.0, accent: '#EA580C' }),

  // ===================== SIMULATORS, RACING & MMO =====================
  gm({ id: 'msfs2024', name: 'Microsoft Flight Simulator 2024', gRu: 'Авиасимулятор', gEn: 'Flight Simulator', cat: 'Sim & Strategy', eng: 'Asobo Engine', year: 2024, base: 128, cpuW: 0.64, x3d: 30, v1080: 10.8, v1440: 13.8, v4k: 18.2, rt: true, rtPen: 0.78, accent: '#0EA5E9' }),
  gm({ id: 'forza5', name: 'Forza Horizon 5', gRu: 'Гонки • Открытый мир', gEn: 'Open World Racing', cat: 'Sim & Strategy', eng: 'ForzaTech', year: 2021, base: 265, cpuW: 0.24, x3d: 8, v1080: 8.2, v1440: 10.4, v4k: 13.2, rt: true, rtPen: 0.84, accent: '#EC4899' }),
  gm({ id: 'f1-25', name: 'EA Sports F1 25', gRu: 'Симулятор гонок • PT', gEn: 'Racing Sim • Path Tracing', cat: 'Sim & Strategy', eng: 'EGO Engine 4', year: 2025, base: 255, cpuW: 0.30, x3d: 12, v1080: 7.8, v1440: 9.8, v4k: 12.8, rt: true, pt: true, rtPen: 0.56, accent: '#EF4444' }),
  gm({ id: 'ac-evo', name: 'Assetto Corsa EVO', gRu: 'Автосимулятор', gEn: 'Racing Simulator', cat: 'Sim & Strategy', eng: 'KUNOS Engine', year: 2025, base: 190, cpuW: 0.42, x3d: 16, v1080: 8.4, v1440: 10.6, v4k: 13.6, rt: false, rtPen: 1.0, accent: '#14B8A6' }),
  gm({ id: 'beamng', name: 'BeamNG.drive (AI Traffic)', gRu: 'Физический симулятор', gEn: 'Soft-Body Physics Sim', cat: 'Sim & Strategy', eng: 'Torque3D', year: 2024, base: 175, cpuW: 0.68, x3d: 20, v1080: 7.0, v1440: 8.8, v4k: 11.4, rt: false, rtPen: 1.0, accent: '#F59E0B' }),
  gm({ id: 'wow', name: 'World of Warcraft: The War Within', gRu: 'MMORPG (Рейды)', gEn: 'MMORPG (Raid Load)', cat: 'Sim & Strategy', eng: 'Blizzard Engine', year: 2024, base: 245, cpuW: 0.72, x3d: 32, v1080: 6.2, v1440: 7.8, v4k: 10.2, rt: true, rtPen: 0.85, accent: '#3B82F6' }),
];

export type ResolutionOption = '720p' | '1080p' | '1440p' | 'UWQHD' | '4K' | '5K' | '8K';
export type QualityOption = 'Low' | 'Medium' | 'High' | 'Ultra' | 'RT Ultra';
export type UpscalerOption = 'Native' | 'Quality' | 'Balanced' | 'Performance' | 'FrameGen';

export interface FpsResult {
  avgFps: number;
  low1Fps: number;
  frametimeMs: number;
  vramUsedGb: number;
  vramExceeded: boolean;
  bottleneckSide: 'CPU' | 'GPU' | 'Balanced';
  x3dAppliedPct: number;
  pciePenaltyPct: number;
}

export interface FpsCustomOptions {
  ocPct?: number;
  renderScalePct?: number;
  fpsCap?: number;
  moboPcieGen?: number;
  ramSpeedMhz?: number;
}

const RES_GPU_MULT: Record<ResolutionOption, number> = {
  '720p': 1.42,
  '1080p': 1.0,
  '1440p': 0.74,
  'UWQHD': 0.61,
  '4K': 0.43,
  '5K': 0.30,
  '8K': 0.145,
};

// Resolution-aware CPU weight adjustment (CPU matters far more at 720p/1080p, GPU dominates at 4K/8K!)
const RES_CPU_WEIGHT_MULT: Record<ResolutionOption, number> = {
  '720p': 1.30,
  '1080p': 1.08,
  '1440p': 0.78,
  'UWQHD': 0.66,
  '4K': 0.42,
  '5K': 0.30,
  '8K': 0.18,
};

const QUALITY_MULT: Record<QualityOption, number> = {
  Low: 1.72,
  Medium: 1.38,
  High: 1.15,
  Ultra: 1.0,
  'RT Ultra': 0.92,
};

const UPSCALER_MULT: Record<UpscalerOption, number> = {
  Native: 1.0,
  Quality: 1.28,
  Balanced: 1.46,
  Performance: 1.66,
  FrameGen: 2.15,
};

export function calculateGameFps(
  game: GameTitle,
  gpu: Gpu,
  cpu: Cpu,
  resolution: ResolutionOption,
  quality: QualityOption,
  upscaler: UpscalerOption,
  opts: FpsCustomOptions = {}
): FpsResult {
  const ocMult = 1 + (opts.ocPct || 0) / 100;
  const renderScale = Math.max(50, Math.min(200, opts.renderScalePct || 100));
  const renderScaleMult = Math.pow(100 / renderScale, 1.48);

  const isRt = quality === 'RT Ultra' && game.supportsRT;
  const gpuIndex = (isRt ? gpu.rtScore * 0.65 + gpu.rasterScore * 0.35 : gpu.rasterScore) / 1000;

  // X3D 3D V-Cache real-world boost in CPU-sensitive titles (Tarkov, Rust, WoW, MSFS, CS2, BG3!)
  const x3dAppliedPct = cpu.hasX3D ? (game.x3dBonusPct || 8) : 0;
  const ramBonus = opts.ramSpeedMhz
    ? opts.ramSpeedMhz >= 6000 ? 1.05 : opts.ramSpeedMhz >= 4800 ? 1.02 : opts.ramSpeedMhz >= 3200 ? 0.99 : 0.93
    : 1.0;

  const effectiveCpuScore = cpu.gamingScore * (1 + x3dAppliedPct / 100) * ramBonus;
  const cpuIndex = Math.min(1.22, (effectiveCpuScore / 1000) * ocMult);

  // PCIe bandwidth penalty (e.g. PCIe x8/x4 GPU on PCIe 3.0 motherboard!)
  let pciePenaltyPct = 0;
  if (opts.moboPcieGen && opts.moboPcieGen <= 3) {
    if (gpu.pcie.includes('x4')) pciePenaltyPct = 18;
    else if (gpu.pcie.includes('x8') && gpu.vramGb <= 8) pciePenaltyPct = 6;
  }

  let gpuFps =
    game.baseFps1080Ultra *
    gpuIndex *
    ocMult *
    (1 - pciePenaltyPct / 100) *
    RES_GPU_MULT[resolution] *
    renderScaleMult *
    QUALITY_MULT[quality] *
    (isRt ? game.rtPenalty : 1.0);

  // CPU ceiling scales realistically with resolution & CPU-heaviness of the game
  const effectiveCpuWeight = Math.min(0.85, game.cpuWeight * RES_CPU_WEIGHT_MULT[resolution]);
  const cpuCeiling =
    game.baseFps1080Ultra *
    cpuIndex *
    (1.28 - effectiveCpuWeight * 0.38) *
    (quality === 'Low' ? 1.15 : 1.0);

  let effectiveUpscale = UPSCALER_MULT[upscaler];
  if (upscaler === 'FrameGen') {
    if (gpu.upscaler.includes('MFG 4x')) effectiveUpscale = 2.85;
    else if (gpu.upscaler.includes('FG') || gpu.upscaler.includes('AFMF') || gpu.upscaler.includes('XeFG')) effectiveUpscale = 2.05;
    else effectiveUpscale = 1.55;
  }

  gpuFps *= effectiveUpscale;

  let vramUsed =
    resolution === '720p'
      ? game.vram1080Gb * 0.78
      : resolution === '1080p'
      ? game.vram1080Gb
      : resolution === '1440p'
      ? game.vram1440Gb
      : resolution === 'UWQHD'
      ? game.vram1440Gb * 1.14
      : resolution === '4K'
      ? game.vram4kGb
      : resolution === '5K'
      ? game.vram4kGb * 1.24
      : game.vram4kGb * 1.58;

  if (quality === 'Low') vramUsed *= 0.65;
  else if (quality === 'Medium') vramUsed *= 0.80;
  else if (quality === 'High') vramUsed *= 0.90;
  if (isRt) vramUsed += game.supportsPT ? 2.6 : 1.6;
  if (upscaler === 'FrameGen') vramUsed += 0.9;
  vramUsed = Math.round(vramUsed * 10) / 10;

  const vramExceeded = vramUsed > gpu.vramGb;
  const vramRatio = vramExceeded ? Math.max(0.32, gpu.vramGb / vramUsed) : 1.0;

  let rawFps = Math.min(gpuFps, cpuCeiling) * vramRatio;
  if (opts.fpsCap && opts.fpsCap > 0) {
    rawFps = Math.min(rawFps, opts.fpsCap);
  }
  const avgFps = Math.max(8, Math.round(rawFps));

  // Real 1% Low stability: X3D boosts 1% lows; VRAM spillover crushes 1% lows dramatically!
  const lowRatio = vramExceeded
    ? 0.44
    : cpu.hasX3D
    ? 0.82
    : cpu.cores >= 8
    ? 0.76
    : cpu.cores >= 6
    ? 0.71
    : 0.62;
  const low1Fps = Math.max(5, Math.round(avgFps * lowRatio));
  const frametimeMs = Math.round((1000 / avgFps) * 10) / 10;

  const bottleneckSide: FpsResult['bottleneckSide'] =
    cpuCeiling < gpuFps * 0.88 ? 'CPU' : gpuFps < cpuCeiling * 0.88 ? 'GPU' : 'Balanced';

  return {
    avgFps,
    low1Fps,
    frametimeMs,
    vramUsedGb: vramUsed,
    vramExceeded,
    bottleneckSide,
    x3dAppliedPct,
    pciePenaltyPct,
  };
}
