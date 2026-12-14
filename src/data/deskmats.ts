import {
  ArenaBackground,
  ArenaBackgroundId,
  DeskmatMaterialArchetype,
  DeskmatMaterialMods,
  Language,
} from '../types/game';

export interface DeskmatTheme extends ArenaBackground {
  surfaceBg: string;
  gridColor: string;
  borderColor: string;
  stitchColor: string;
  badgeText: string;
}

const ARCHETYPE_LABELS: Record<DeskmatMaterialArchetype, Record<Language, string>> = {
  balanced: { id: 'BALANCED', en: 'BALANCED' },
  speed: { id: 'SPEED', en: 'SPEED' },
  control: { id: 'CONTROL', en: 'CONTROL' },
  heavy: { id: 'HEAVY', en: 'HEAVY' },
};

const ARCHETYPE_BADGE_STYLES: Record<
  DeskmatMaterialArchetype,
  { bg: string; text: string; border: string }
> = {
  balanced: { bg: '#252B3D', text: '#F4EBDD', border: '#8E9BB5' },
  speed: { bg: '#13313A', text: '#57DCE0', border: '#57DCE0' },
  control: { bg: '#173326', text: '#8CCF8A', border: '#8CCF8A' },
  heavy: { bg: '#382419', text: '#FF9159', border: '#FF9159' },
};

const MOD_BALANCED: DeskmatMaterialMods = {
  archetype: 'balanced',
  jurusGainMult: 1.0,
  shieldCapMult: 1.0,
  serangCooldownDeltaMs: 0,
  longWordDmgMult: 1.0,
  cashPerPhaseBonus: 0,
  mainHpMult: 1.0,
};

const MOD_SPEED: DeskmatMaterialMods = {
  archetype: 'speed',
  jurusGainMult: 1.1,
  shieldCapMult: 0.9,
  serangCooldownDeltaMs: 0,
  longWordDmgMult: 1.0,
  cashPerPhaseBonus: 0,
  mainHpMult: 1.0,
};

const MOD_CONTROL: DeskmatMaterialMods = {
  archetype: 'control',
  jurusGainMult: 1.0,
  shieldCapMult: 1.12,
  serangCooldownDeltaMs: 200,
  longWordDmgMult: 1.0,
  cashPerPhaseBonus: 0,
  mainHpMult: 1.0,
};

const MOD_HEAVY_DMG: DeskmatMaterialMods = {
  archetype: 'heavy',
  jurusGainMult: 1.0,
  shieldCapMult: 1.0,
  serangCooldownDeltaMs: 0,
  longWordDmgMult: 1.1,
  cashPerPhaseBonus: 0,
  mainHpMult: 0.95,
};

const MOD_HEAVY_CASH: DeskmatMaterialMods = {
  archetype: 'heavy',
  jurusGainMult: 1.0,
  shieldCapMult: 1.0,
  serangCooldownDeltaMs: 0,
  longWordDmgMult: 1.0,
  cashPerPhaseBonus: 1,
  mainHpMult: 0.95,
};

const EFFECT_BALANCED: Record<Language, string> = {
  id: 'Standar Turnamen (0% Pengubah Stat)',
  en: 'Standard Tournament Balance (0% Mod)',
};

const EFFECT_SPEED: Record<Language, string> = {
  id: '+10% Isi Bar Jurus · -10% Kapasitas Tameng',
  en: '+10% Ult Bar Fill · -10% Shield Cap',
};

const EFFECT_CONTROL: Record<Language, string> = {
  id: '+12% Kapasitas Tameng · +0.2d CD Serang',
  en: '+12% Shield Cap · +0.2s Attack CD',
};

const EFFECT_HEAVY_DMG: Record<Language, string> = {
  id: '+10% DMG Kata 6+ Huruf · -5% HP PCB Utama',
  en: '+10% DMG 6+ Letter Words · -5% Main PCB HP',
};

const EFFECT_HEAVY_CASH: Record<Language, string> = {
  id: '+$1 Uang Bengkel/Fase · -5% HP PCB Utama',
  en: '+$1 Workshop Cash/Phase · -5% Main PCB HP',
};

export const DESKMATS: DeskmatTheme[] = [
  {
    id: 'cutting_mat_senja',
    name: { id: 'Cutting Mat Senja', en: 'Sunset Cutting Mat' },
    tagline: {
      id: 'Mat arsitek jingga senja, garis 45°, bayangan tirai & motto bengkel',
      en: 'Burnt-orange cutting mat with ruler ticks, 45° lines & sunlit blinds',
    },
    cost: 0,
    cssClass: 'deskmat-cutting-senja',
    previewColor: '#7A381C',
    accentColor: '#F5C84C',
    surfaceBg: '#6B3017',
    gridColor: 'rgba(244, 235, 221, 0.16)',
    borderColor: '#F4EBDD',
    stitchColor: '#B85A32',
    badgeText: 'CUTTING MAT',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
  {
    id: 'glasspad_frost',
    name: { id: 'Glasspad Frost', en: 'Frost Glasspad' },
    tagline: {
      id: 'Kaca tempered es buram ultra-licin dengan kristal sudut',
      en: 'Ultra-slick frosted tempered ice glass with faceted corner crystals',
    },
    cost: 40,
    cssClass: 'deskmat-glasspad',
    previewColor: '#163244',
    accentColor: '#7BE8F5',
    surfaceBg: '#122938',
    gridColor: 'rgba(123, 232, 245, 0.16)',
    borderColor: '#7BE8F5',
    stitchColor: '#3A7994',
    badgeText: 'GLASS PAD',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'hutan_pixel',
    name: { id: 'Hutan Pixel RPG', en: 'Pixel Forest Camp' },
    tagline: {
      id: 'Lumut piksel hijau rimbun dengan api unggun hangat di sudut',
      en: 'Lush pixel-art forest moss mat with a cozy glowing corner campfire',
    },
    cost: 40,
    cssClass: 'deskmat-hutan',
    previewColor: '#172E1E',
    accentColor: '#8CCF8A',
    surfaceBg: '#152A1B',
    gridColor: 'rgba(140, 207, 138, 0.14)',
    borderColor: '#8CCF8A',
    stitchColor: '#3D6E48',
    badgeText: 'PIXEL CAMP',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'cetak_biru_switch',
    name: { id: 'Cetak Biru Switch', en: 'Switch Blueprint' },
    tagline: {
      id: 'Cetak biru insinyur dengan diagram terurai switch mekanik',
      en: 'Engineer cyanotype blueprint with exploded mechanical switch schematic',
    },
    cost: 40,
    cssClass: 'deskmat-blueprint',
    previewColor: '#102B4C',
    accentColor: '#57DCE0',
    surfaceBg: '#0E2642',
    gridColor: 'rgba(154, 219, 255, 0.18)',
    borderColor: '#8EDBFF',
    stitchColor: '#2B6299',
    badgeText: 'BLUEPRINT',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_CASH,
    materialMods: MOD_HEAVY_CASH,
  },
  {
    id: 'warnet_2005',
    name: { id: 'Warnet 2005', en: 'Net Cafe 2005' },
    tagline: {
      id: 'Meja kayu nostalgia, noda cangkir kopi & stiker billing',
      en: 'Nostalgic wood grain, coffee cup ring stain & billing sticker',
    },
    cost: 45,
    cssClass: 'deskmat-warnet',
    previewColor: '#2E2218',
    accentColor: '#57DCE0',
    surfaceBg: '#271D15',
    gridColor: 'rgba(87, 220, 224, 0.12)',
    borderColor: '#57DCE0',
    stitchColor: '#543D29',
    badgeText: 'BILLING 05',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_CASH,
    materialMods: MOD_HEAVY_CASH,
  },
  {
    id: 'marmer_zamrud',
    name: { id: 'Marmer Zamrud', en: 'Emerald Marble' },
    tagline: {
      id: 'Pusaran batu zamrud gelap dengan urat foil emas',
      en: 'Deep emerald liquid marble swirls with gold foil veins',
    },
    cost: 55,
    cssClass: 'deskmat-marmer-zamrud',
    previewColor: '#0F3328',
    accentColor: '#5CE0A4',
    surfaceBg: '#0E2D24',
    gridColor: 'rgba(245, 200, 76, 0.14)',
    borderColor: '#5CE0A4',
    stitchColor: '#25614B',
    badgeText: 'EMERALD',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'marmer_tembaga',
    name: { id: 'Marmer Tembaga', en: 'Copper Marble' },
    tagline: {
      id: 'Marmer cair terakota tembaga hangat berurat emas',
      en: 'Warm burnt terracotta copper liquid marble with gold veins',
    },
    cost: 55,
    cssClass: 'deskmat-marmer-tembaga',
    previewColor: '#4A2218',
    accentColor: '#FF9159',
    surfaceBg: '#3D1C14',
    gridColor: 'rgba(255, 194, 120, 0.14)',
    borderColor: '#FF9159',
    stitchColor: '#80412B',
    badgeText: 'COPPER',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_DMG,
    materialMods: MOD_HEAVY_DMG,
  },
  {
    id: 'terrazzo_kafe',
    name: { id: 'Terrazzo Kafe', en: 'Cafe Terrazzo' },
    tagline: {
      id: 'Krem hangat dengan taburan batu mint, koral & mustard',
      en: 'Warm cream terrazzo stone speckles in mint, coral & mustard',
    },
    cost: 60,
    cssClass: 'deskmat-terrazzo',
    previewColor: '#4E473D',
    accentColor: '#8CCF8A',
    surfaceBg: '#464037',
    gridColor: 'rgba(244, 235, 221, 0.12)',
    borderColor: '#E5D6BF',
    stitchColor: '#8D816E',
    badgeText: 'TERRAZZO',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'sakura_kelopak',
    name: { id: 'Sakura Kelopak', en: 'Sakura Petals' },
    tagline: {
      id: 'Kelopak bunga sakura pastel lembut di meja bengkel',
      en: 'Soft pastel sakura blossoms floating across the deskmat',
    },
    cost: 60,
    cssClass: 'deskmat-sakura',
    previewColor: '#2C1E2C',
    accentColor: '#FF91B5',
    surfaceBg: '#2A1D2B',
    gridColor: 'rgba(255, 145, 181, 0.15)',
    borderColor: '#FF91B5',
    stitchColor: '#663856',
    badgeText: 'SAKURA',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'topografi_kontur',
    name: { id: 'Topografi Kontur', en: 'Obsidian Topo' },
    tagline: {
      id: 'Garis elevasi obsidian gelap dengan aksen jingga menyala',
      en: 'Dark obsidian topographic elevation lines with bright orange accents',
    },
    cost: 65,
    cssClass: 'deskmat-topografi',
    previewColor: '#12151E',
    accentColor: '#FF7A33',
    surfaceBg: '#12151E',
    gridColor: 'rgba(255, 122, 51, 0.15)',
    borderColor: '#FF7A33',
    stitchColor: '#3A2820',
    badgeText: 'TOPO MAP',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
  {
    id: 'komik_manga',
    name: { id: 'Komik Manga', en: 'Manga Ink Panel' },
    tagline: {
      id: 'Pola halftone B&W klasik dengan garis kecepatan di pinggir mat',
      en: 'Crisp B&W manga halftone screentone with dramatic edge speed lines',
    },
    cost: 70,
    cssClass: 'deskmat-manga',
    previewColor: '#24262E',
    accentColor: '#F4EBDD',
    surfaceBg: '#1B1D24',
    gridColor: 'rgba(244, 235, 221, 0.14)',
    borderColor: '#F4EBDD',
    stitchColor: '#63687A',
    badgeText: 'MANGA INK',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'synthwave_horizon',
    name: { id: 'Synthwave Horizon', en: 'Synthwave Horizon' },
    tagline: {
      id: 'Matahari terbenam neon bergaris & grid perspektif ungu',
      en: 'Retro striped neon sunset horizon + violet perspective grid',
    },
    cost: 75,
    cssClass: 'deskmat-synthwave',
    previewColor: '#1B1130',
    accentColor: '#FF66B3',
    surfaceBg: '#1B1130',
    gridColor: 'rgba(169, 139, 239, 0.18)',
    borderColor: '#FF66B3',
    stitchColor: '#4E2A78',
    badgeText: 'SYNTHWAVE',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'save_room_mansion',
    name: { id: 'Save Room 1996', en: 'Save Room 1996' },
    tagline: {
      id: 'Beludru merah tua tenang dengan segel pita tinta emas',
      en: 'Deep crimson velvet safe room mat with gold ink-ribbon seal',
    },
    cost: 75,
    cssClass: 'deskmat-saveroom',
    previewColor: '#2A1217',
    accentColor: '#FF5559',
    surfaceBg: '#261116',
    gridColor: 'rgba(245, 200, 76, 0.12)',
    borderColor: '#C93A46',
    stitchColor: '#66242E',
    badgeText: 'SAVE ROOM',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_CASH,
    materialMods: MOD_HEAVY_CASH,
  },
  {
    id: 'ombak_ukiyoe',
    name: { id: 'Ombak Ukiyoe', en: 'Ukiyoe Wave' },
    tagline: {
      id: 'Pola ombak indigo Jepang dengan matahari merah & gerbang torii',
      en: 'Deep indigo Japanese wave pattern with crimson sun & torii emblem',
    },
    cost: 80,
    cssClass: 'deskmat-ukiyoe',
    previewColor: '#13203B',
    accentColor: '#FF5559',
    surfaceBg: '#13203B',
    gridColor: 'rgba(244, 235, 221, 0.12)',
    borderColor: '#FF5559',
    stitchColor: '#2B4270',
    badgeText: 'UKIYOE',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_DMG,
    materialMods: MOD_HEAVY_DMG,
  },
  {
    id: 'marmer_emas',
    name: { id: 'Marmer Emas', en: 'Molten Gold Marble' },
    tagline: {
      id: 'Aliran emas cair mewah dengan garis kontur gelap',
      en: 'Rich molten liquid gold marbling with dark contour lines',
    },
    cost: 85,
    cssClass: 'deskmat-marmer-emas',
    previewColor: '#473612',
    accentColor: '#F5C84C',
    surfaceBg: '#34270C',
    gridColor: 'rgba(245, 200, 76, 0.2)',
    borderColor: '#F5C84C',
    stitchColor: '#8C6C22',
    badgeText: 'MOLTEN AU',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_DMG,
    materialMods: MOD_HEAVY_DMG,
  },
  {
    id: 'sirkuit_emas',
    name: { id: 'Sirkuit Emas', en: 'Gold Circuit' },
    tagline: {
      id: 'PCB hitam matte dengan jalur tembaga lapis emas presisi',
      en: 'Matte black PCB with precision gold-plated copper traces',
    },
    cost: 95,
    cssClass: 'deskmat-emas',
    previewColor: '#141310',
    accentColor: '#F5C84C',
    surfaceBg: '#141310',
    gridColor: 'rgba(245, 200, 76, 0.16)',
    borderColor: '#F5C84C',
    stitchColor: '#5C4A1E',
    badgeText: 'GOLD PCB',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
];

const LEGACY_DESKMAT_MAP: Record<string, ArenaBackgroundId> = {
  bengkel_klasik: 'cutting_mat_senja',
  kamar_hujan: 'terrazzo_kafe',
  cyber_lab: 'topografi_kontur',
  arcade_90s: 'synthwave_horizon',
};

export function normalizeDeskmatId(id?: string | null): ArenaBackgroundId {
  if (!id) return 'cutting_mat_senja';
  if (LEGACY_DESKMAT_MAP[id]) return LEGACY_DESKMAT_MAP[id];
  const found = DESKMATS.find((d) => d.id === id);
  return found ? found.id : 'cutting_mat_senja';
}

export function getDeskmatById(id?: ArenaBackgroundId | string): DeskmatTheme {
  const normalized = normalizeDeskmatId(id);
  return DESKMATS.find((d) => d.id === normalized) || DESKMATS[0];
}

export function getDeskmatByCssClass(cssClass?: string): DeskmatTheme {
  if (cssClass === 'deskmat-bengkel') return DESKMATS[0];
  return DESKMATS.find((d) => d.cssClass === cssClass) || DESKMATS[0];
}

export function getDeskmatMaterialMods(id?: ArenaBackgroundId | string): DeskmatMaterialMods {
  return getDeskmatById(id).materialMods;
}

export function getDeskmatMaterialBadgeStyle(archetype: DeskmatMaterialArchetype): {
  bg: string;
  text: string;
  border: string;
} {
  return ARCHETYPE_BADGE_STYLES[archetype];
}
