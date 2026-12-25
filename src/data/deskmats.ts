import type { CSSProperties } from 'react';
import {
  ArenaBackground,
  ArenaBackgroundId,
  DeskmatMaterialArchetype,
  DeskmatMaterialMods,
  DeskmatRarity,
  Language,
} from '../types/game';

export interface DeskmatTheme extends ArenaBackground {
  surfaceBg: string;
  gridColor: string;
  borderColor: string;
  stitchColor: string;
  badgeText: string;
}

export const DESKMAT_RARITY_STYLES: Record<
  DeskmatRarity,
  {
    label: string;
    labelEn: string;
    borderColor: string;
    pillBg: string;
    pillText: string;
    cardStyle: CSSProperties;
    hasSheen?: boolean;
    hasSparkle?: boolean;
  }
> = {
  BIASA: {
    label: 'BIASA',
    labelEn: 'COMMON',
    borderColor: '#64748B',
    pillBg: '#64748B',
    pillText: '#FFFFFF',
    cardStyle: {
      background: '#263042',
      borderColor: '#64748B',
    },
  },
  JARANG: {
    label: 'JARANG',
    labelEn: 'UNCOMMON',
    borderColor: '#8CCF8A',
    pillBg: '#8CCF8A',
    pillText: '#14261C',
    cardStyle: {
      background: '#153829',
      borderColor: '#8CCF8A',
    },
  },
  LANGKA: {
    label: 'LANGKA',
    labelEn: 'RARE',
    borderColor: '#A98BEF',
    pillBg: '#A98BEF',
    pillText: '#181426',
    cardStyle: {
      background:
        'linear-gradient(135deg, #2B1C4C 0%, #372563 45%, #2B1C4C 55%, #231640 100%)',
      borderColor: '#A98BEF',
    },
    hasSheen: true,
  },
  LEGENDARIS: {
    label: 'LEGENDARIS',
    labelEn: 'LEGENDARY',
    borderColor: '#F5C84C',
    pillBg: '#F5C84C',
    pillText: '#2A1806',
    cardStyle: {
      background: 'linear-gradient(135deg, #4A2E0E 0%, #4C2119 52%, #4D1623 100%)',
      borderColor: '#F5C84C',
    },
    hasSparkle: true,
  },
};

export const ARCHETYPE_LABELS: Record<DeskmatMaterialArchetype, Record<Language, string>> = {
  balanced: { id: 'SEIMBANG', en: 'BALANCED' },
  speed: { id: 'CEPAT', en: 'SPEED' },
  control: { id: 'KENDALI', en: 'CONTROL' },
  heavy: { id: 'KOKOH', en: 'HEAVY' },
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
  // =========================================================================
  // BIASA (Starter & Classic Materials — 0–35 Koin)
  // =========================================================================
  {
    id: 'polos_hitam',
    rarity: 'BIASA',
    name: { id: 'Meja Hitam Polos', en: 'Matte Black Deskmat' },
    tagline: {
      id: 'Alas meja karet hitam polos tanpa motif yang menenangkan mata',
      en: 'Clean pattern-free matte black rubber deskmat built for calm focus',
    },
    cost: 0,
    cssClass: 'deskmat-polos-hitam',
    previewColor: '#14161E',
    accentColor: '#57DCE0',
    surfaceBg: '#14161E',
    gridColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: '#2E3446',
    stitchColor: '#252938',
    badgeText: 'PLAIN BLACK',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
  {
    id: 'polos_putih_mint',
    rarity: 'BIASA',
    name: { id: 'Meja Mint Putih Polos', en: 'Clean Mint Studio Mat' },
    tagline: {
      id: 'Alas meja studio putih-mint polos yang bersih dan lembut dipandang',
      en: 'Crisp pattern-free studio mint-white deskmat for clean contrast',
    },
    cost: 0,
    cssClass: 'deskmat-polos-putih-mint',
    previewColor: '#DCE8E4',
    accentColor: '#35C98B',
    surfaceBg: '#DCE8E4',
    gridColor: 'rgba(24, 34, 32, 0.04)',
    borderColor: '#9BBDB2',
    stitchColor: '#8FB2A7',
    badgeText: 'PLAIN MINT',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
  {
    id: 'polos_abu_studio',
    rarity: 'BIASA',
    name: { id: 'Meja Felt Abu Polos', en: 'Charcoal Wool Felt' },
    tagline: {
      id: 'Alas wol abu-abu polos lembut dengan kontrol tameng ekstra stabil',
      en: 'Smooth pattern-free charcoal wool felt deskmat with steady shield control',
    },
    cost: 15,
    cssClass: 'deskmat-polos-abu',
    previewColor: '#2C303A',
    accentColor: '#8CCF8A',
    surfaceBg: '#2C303A',
    gridColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: '#5B6275',
    stitchColor: '#454B59',
    badgeText: 'WOOL FELT',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'cutting_mat_senja',
    rarity: 'BIASA',
    name: { id: 'Cutting Mat Senja', en: 'Sunset Cutting Mat' },
    tagline: {
      id: 'Mat arsitek jingga senja, garis 45°, bayangan tirai & motto bengkel',
      en: 'Burnt-orange cutting mat with ruler ticks, 45° lines & sunlit blinds',
    },
    cost: 25,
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
    id: 'kayu_walnut',
    rarity: 'BIASA',
    name: { id: 'Kayu Walnut Gelap', en: 'Dark Walnut Woodgrain' },
    tagline: {
      id: 'Serat kayu walnut tua hangat dengan pin kuningan bengkel di sudut',
      en: 'Warm dark walnut hardwood veneer with recessed brass bench pins',
    },
    cost: 30,
    cssClass: 'deskmat-walnut',
    previewColor: '#3A2519',
    accentColor: '#D9A05B',
    surfaceBg: '#2B1B12',
    gridColor: 'rgba(217, 160, 91, 0.1)',
    borderColor: '#8B5A38',
    stitchColor: '#593822',
    badgeText: 'WALNUT',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'warnet_2005',
    rarity: 'BIASA',
    name: { id: 'Warnet 2005', en: 'Net Cafe 2005' },
    tagline: {
      id: 'Meja kayu nostalgia, noda cangkir kopi & stiker billing',
      en: 'Nostalgic wood grain, coffee cup ring stain & billing sticker',
    },
    cost: 35,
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

  // =========================================================================
  // JARANG (Artisanal & Studio Editions — 40–60 Koin)
  // =========================================================================
  {
    id: 'glasspad_frost',
    rarity: 'JARANG',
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
    rarity: 'JARANG',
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
    rarity: 'JARANG',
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
    id: 'kopi_latte',
    rarity: 'JARANG',
    name: { id: 'Kopi Latte Bengkel', en: 'Workshop Coffee Latte' },
    tagline: {
      id: 'Espresso krem lembut dengan rosetta latte art hangat di sudut kanan',
      en: 'Creamy espresso matte mat with warm rosetta latte art in the corner',
    },
    cost: 45,
    cssClass: 'deskmat-latte',
    previewColor: '#4A3426',
    accentColor: '#E5C399',
    surfaceBg: '#3B281D',
    gridColor: 'rgba(229, 195, 153, 0.12)',
    borderColor: '#D6AE80',
    stitchColor: '#6E4C37',
    badgeText: 'ESPRESSO',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'taman_zen_pasir',
    rarity: 'JARANG',
    name: { id: 'Taman Zen Pasir', en: 'Zen Sand Garden' },
    tagline: {
      id: 'Goresan pasir batu tenang karesansui dengan ranting daun bambu',
      en: 'Tranquil raked karesansui zen sand ripples with river stone & bamboo',
    },
    cost: 50,
    cssClass: 'deskmat-zen',
    previewColor: '#3B3A32',
    accentColor: '#B5D99C',
    surfaceBg: '#2F2E27',
    gridColor: 'rgba(232, 224, 200, 0.1)',
    borderColor: '#A8B899',
    stitchColor: '#5D6652',
    badgeText: 'ZEN SAND',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'terrazzo_kafe',
    rarity: 'JARANG',
    name: { id: 'Terrazzo Kafe', en: 'Cafe Terrazzo' },
    tagline: {
      id: 'Krem hangat dengan taburan batu mint, koral & mustard',
      en: 'Warm cream terrazzo stone speckles in mint, coral & mustard',
    },
    cost: 55,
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
    rarity: 'JARANG',
    name: { id: 'Sakura Kelopak', en: 'Sakura Petals' },
    tagline: {
      id: 'Kelopak bunga sakura pastel lembut di meja bengkel',
      en: 'Soft pastel sakura blossoms floating across the deskmat',
    },
    cost: 55,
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
    id: 'batik_parang',
    rarity: 'JARANG',
    name: { id: 'Batik Parang Klasik', en: 'Classic Batik Parang' },
    tagline: {
      id: 'Motif parang sogan Nusantara dengan canting & cap emas hangat',
      en: 'Heritage Nusantara parang diagonal pattern with warm sogan gold border',
    },
    cost: 60,
    cssClass: 'deskmat-batik',
    previewColor: '#2D1D14',
    accentColor: '#E8B647',
    surfaceBg: '#23160F',
    gridColor: 'rgba(232, 182, 71, 0.13)',
    borderColor: '#E8B647',
    stitchColor: '#6B4822',
    badgeText: 'BATIK',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
  {
    id: 'topografi_kontur',
    rarity: 'JARANG',
    name: { id: 'Topografi Kontur', en: 'Obsidian Topo' },
    tagline: {
      id: 'Garis elevasi obsidian gelap dengan aksen jingga menyala',
      en: 'Dark obsidian topographic elevation lines with bright orange accents',
    },
    cost: 60,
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

  // =========================================================================
  // LANGKA (Signature Illustrator & Collector Series — 65–85 Koin)
  // =========================================================================
  {
    id: 'komik_manga',
    rarity: 'LANGKA',
    name: { id: 'Komik Manga', en: 'Manga Ink Panel' },
    tagline: {
      id: 'Pola halftone B&W klasik dengan garis kecepatan di pinggir mat',
      en: 'Crisp B&W manga halftone screentone with dramatic edge speed lines',
    },
    cost: 65,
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
    id: 'astro_luar_angkasa',
    rarity: 'LANGKA',
    name: { id: 'Kosmos Orbit', en: 'Orbit Cosmos' },
    tagline: {
      id: 'Galaksi nebula indigo gelap dengan planet bercincin & rasi bintang',
      en: 'Deep indigo cosmos with ringed gas giant, orbit arcs & constellations',
    },
    cost: 65,
    cssClass: 'deskmat-astro',
    previewColor: '#10142B',
    accentColor: '#A98BEF',
    surfaceBg: '#0D1024',
    gridColor: 'rgba(169, 139, 239, 0.14)',
    borderColor: '#A98BEF',
    stitchColor: '#3B346E',
    badgeText: 'COSMOS',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'karbon_balap',
    rarity: 'LANGKA',
    name: { id: 'Serat Karbon Balap', en: 'Forged Carbon Weave' },
    tagline: {
      id: 'Anyaman serat karbon motorsport dengan strip apex merah menyala',
      en: 'Motorsport twill carbon weave with crimson apex racing stripe',
    },
    cost: 70,
    cssClass: 'deskmat-karbon',
    previewColor: '#17191F',
    accentColor: '#FF5559',
    surfaceBg: '#13151B',
    gridColor: 'rgba(255, 85, 89, 0.14)',
    borderColor: '#FF5559',
    stitchColor: '#522228',
    badgeText: 'CARBON GT',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'marmer_zamrud',
    rarity: 'LANGKA',
    name: { id: 'Marmer Zamrud', en: 'Emerald Marble' },
    tagline: {
      id: 'Pusaran batu zamrud gelap dengan urat foil emas',
      en: 'Deep emerald liquid marble swirls with gold foil veins',
    },
    cost: 70,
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
    rarity: 'LANGKA',
    name: { id: 'Marmer Tembaga', en: 'Copper Marble' },
    tagline: {
      id: 'Marmer cair terakota tembaga hangat berurat emas',
      en: 'Warm burnt terracotta copper liquid marble with gold veins',
    },
    cost: 70,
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
    id: 'terminal_crt_1984',
    rarity: 'LANGKA',
    name: { id: 'Terminal CRT 1984', en: '1984 Phosphor Terminal' },
    tagline: {
      id: 'Layar fosfor hijau retro scanline lengkap dengan prompt sudut CRT',
      en: 'Retro green phosphor CRT scanlines with vintage corner terminal prompt',
    },
    cost: 70,
    cssClass: 'deskmat-crt',
    previewColor: '#0A1C12',
    accentColor: '#5CE082',
    surfaceBg: '#08170F',
    gridColor: 'rgba(92, 224, 130, 0.14)',
    borderColor: '#5CE082',
    stitchColor: '#1E5434',
    badgeText: 'CRT 1984',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'mecha_hangar',
    rarity: 'LANGKA',
    name: { id: 'Hanggar Mecha 01', en: 'Mecha Hangar Bay' },
    tagline: {
      id: 'Pelat baja industri dengan garis peringatan kuning-hitam & paku keling',
      en: 'Heavy armor deck plate with hazard chevron stripes & corner rivets',
    },
    cost: 75,
    cssClass: 'deskmat-mecha',
    previewColor: '#232833',
    accentColor: '#F5C84C',
    surfaceBg: '#1D222B',
    gridColor: 'rgba(245, 200, 76, 0.14)',
    borderColor: '#F5C84C',
    stitchColor: '#595026',
    badgeText: 'HANGAR 01',
    material: 'heavy',
    materialLabel: ARCHETYPE_LABELS.heavy,
    materialEffect: EFFECT_HEAVY_DMG,
    materialMods: MOD_HEAVY_DMG,
  },
  {
    id: 'synthwave_horizon',
    rarity: 'LANGKA',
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
    id: 'neon_tokyo_hujan',
    rarity: 'LANGKA',
    name: { id: 'Gang Neon Hujan', en: 'Neon Rain Alley' },
    tagline: {
      id: 'Aspal hujan malam dengan lentera kanji & pantulan neon cyan-magenta',
      en: 'Rain-slick night asphalt with glowing lantern sign & cyan-pink reflections',
    },
    cost: 80,
    cssClass: 'deskmat-tokyo',
    previewColor: '#141328',
    accentColor: '#57DCE0',
    surfaceBg: '#100F21',
    gridColor: 'rgba(87, 220, 224, 0.14)',
    borderColor: '#57DCE0',
    stitchColor: '#3B285C',
    badgeText: 'NEON RAIN',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'save_room_mansion',
    rarity: 'LANGKA',
    name: { id: 'Save Room 1996', en: 'Save Room 1996' },
    tagline: {
      id: 'Beludru merah tua tenang dengan segel pita tinta emas',
      en: 'Deep crimson velvet safe room mat with gold ink-ribbon seal',
    },
    cost: 80,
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
    rarity: 'LANGKA',
    name: { id: 'Ombak Ukiyoe', en: 'Ukiyoe Wave' },
    tagline: {
      id: 'Pola ombak indigo Jepang dengan matahari merah & gerbang torii',
      en: 'Deep indigo Japanese wave pattern with crimson sun & torii emblem',
    },
    cost: 85,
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

  // =========================================================================
  // LEGENDARIS (Masterwork Collector Editions — 90–120 Koin)
  // =========================================================================
  {
    id: 'kolam_koi',
    rarity: 'LEGENDARIS',
    name: { id: 'Kolam Koi Teratai', en: 'Lotus Koi Pond' },
    tagline: {
      id: 'Air kolam zamrud tenang dengan ikan koi kembar & daun teratai',
      en: 'Serene teal pond water with twin painted koi fish & floating lotus pad',
    },
    cost: 90,
    cssClass: 'deskmat-koi',
    previewColor: '#0F2E33',
    accentColor: '#FF9159',
    surfaceBg: '#0C2529',
    gridColor: 'rgba(92, 224, 164, 0.14)',
    borderColor: '#5CE0A4',
    stitchColor: '#28645C',
    badgeText: 'KOI POND',
    material: 'control',
    materialLabel: ARCHETYPE_LABELS.control,
    materialEffect: EFFECT_CONTROL,
    materialMods: MOD_CONTROL,
  },
  {
    id: 'perpus_klasik',
    rarity: 'LEGENDARIS',
    name: { id: 'Perpustakaan Tua', en: 'Grand Library Study' },
    tagline: {
      id: 'Kulit hijau gelap meja pustaka dengan bingkai emas filigri & stempel lilin',
      en: 'Dark emerald leather study desk with gold filigree corner & wax seal',
    },
    cost: 95,
    cssClass: 'deskmat-perpus',
    previewColor: '#172A21',
    accentColor: '#F5C84C',
    surfaceBg: '#12211A',
    gridColor: 'rgba(245, 200, 76, 0.15)',
    borderColor: '#F5C84C',
    stitchColor: '#4D421B',
    badgeText: 'ARCHIVE',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
  {
    id: 'kuarsa_aurora',
    rarity: 'LEGENDARIS',
    name: { id: 'Aurora Borealis', en: 'Boreal Aurora Wave' },
    tagline: {
      id: 'Pita cahaya aurora zamrud-violet di atas siluet puncak salju',
      en: 'Luminous emerald-violet aurora ribbons sweeping over snowy mountain peaks',
    },
    cost: 100,
    cssClass: 'deskmat-aurora',
    previewColor: '#101F2E',
    accentColor: '#57DCE0',
    surfaceBg: '#0D1926',
    gridColor: 'rgba(87, 220, 224, 0.14)',
    borderColor: '#57DCE0',
    stitchColor: '#29576B',
    badgeText: 'AURORA',
    material: 'speed',
    materialLabel: ARCHETYPE_LABELS.speed,
    materialEffect: EFFECT_SPEED,
    materialMods: MOD_SPEED,
  },
  {
    id: 'marmer_emas',
    rarity: 'LEGENDARIS',
    name: { id: 'Marmer Emas', en: 'Molten Gold Marble' },
    tagline: {
      id: 'Aliran emas cair mewah dengan garis kontur gelap',
      en: 'Rich molten liquid gold marbling with dark contour lines',
    },
    cost: 105,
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
    rarity: 'LEGENDARIS',
    name: { id: 'Sirkuit Emas', en: 'Gold Circuit' },
    tagline: {
      id: 'PCB hitam matte dengan jalur tembaga lapis emas presisi',
      en: 'Matte black PCB with precision gold-plated copper traces',
    },
    cost: 110,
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
  {
    id: 'prismatik_holo',
    rarity: 'LEGENDARIS',
    name: { id: 'Prisma Holografik', en: 'Holographic Prism' },
    tagline: {
      id: 'Kilau prisma holografik tipis di atas dasar obsidian elegan',
      en: 'Subtle iridescent holographic prism sheen on a deep obsidian base',
    },
    cost: 120,
    cssClass: 'deskmat-prismatik',
    previewColor: '#191826',
    accentColor: '#F5C84C',
    surfaceBg: '#151421',
    gridColor: 'rgba(169, 139, 239, 0.16)',
    borderColor: '#F5C84C',
    stitchColor: '#594C80',
    badgeText: 'PRISM HOLO',
    material: 'balanced',
    materialLabel: ARCHETYPE_LABELS.balanced,
    materialEffect: EFFECT_BALANCED,
    materialMods: MOD_BALANCED,
  },
];

const LEGACY_DESKMAT_MAP: Record<string, ArenaBackgroundId> = {
  bengkel_klasik: 'cutting_mat_senja',
  kamar_hujan: 'terrazzo_kafe',
  cyber_lab: 'topografi_kontur',
  arcade_90s: 'synthwave_horizon',
};

export function normalizeDeskmatId(id?: string | null): ArenaBackgroundId {
  if (!id) return 'polos_hitam';
  if (LEGACY_DESKMAT_MAP[id]) return LEGACY_DESKMAT_MAP[id];
  const found = DESKMATS.find((d) => d.id === id);
  return found ? found.id : 'polos_hitam';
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
