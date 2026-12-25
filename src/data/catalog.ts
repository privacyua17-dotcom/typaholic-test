import type { CSSProperties } from 'react';
import {
  CHARACTER_BALANCE,
  DISRUPTION_TIMERS,
  LEAGUE_HP_MULT,
  PACKET_DMG_STAGE_GROWTH,
  PLAYER_HP_BASE,
  RIVAL_HP_BASE,
} from './balance';
import { DESKMATS } from './deskmats';
import {
  ArenaBackground,
  ArtisanItem,
  BossBlind,
  DisruptionType,
  KeyboardCategory,
  KeyboardCharacter,
  KeyboardSkin,
  KeycapEnhancement,
  Language,
  LeagueId,
  MergeRecipe,
  ORingClip,
  SkillCategory,
  SkillRarity,
  SkinId,
  WordTier,
} from '../types/game';

export const CATEGORY_LABELS: Record<
  SkillCategory,
  { tag: string; tagEn: string; label: Record<Language, string>; color: string }
> = {
  SWITCH: {
    tag: 'SWITCH',
    tagEn: 'SWITCH',
    label: { id: 'Switch', en: 'Switch' },
    color: '#57DCE0',
  },
  MOD_PCB: {
    tag: 'MOD PCB',
    tagEn: 'PCB MOD',
    label: { id: 'Mod PCB', en: 'PCB Mod' },
    color: '#8CCF8A',
  },
  AKSESORI: {
    tag: 'AKSESORI',
    tagEn: 'ACCESSORY',
    label: { id: 'Aksesori', en: 'Accessory' },
    color: '#FF91B5',
  },
  MOD_KEYCAP: {
    tag: 'MOD KEYCAP',
    tagEn: 'KEYCAP MOD',
    label: { id: 'Mod Keycap', en: 'Keycap Mod' },
    color: '#A98BEF',
  },
  HYBRID: {
    tag: 'HYBRID',
    tagEn: 'HYBRID',
    label: { id: 'Hybrid Merge', en: 'Hybrid Merge' },
    color: '#F5C84C',
  },
};

export const WORD_TIER_LABELS: Record<WordTier, Record<Language, string>> = {
  short: { id: 'pendek', en: 'short' },
  standard: { id: 'sedang', en: 'standard' },
  complex: { id: 'sulit', en: 'complex' },
  giant: { id: 'raksasa', en: 'giant' },
  palindrome: { id: 'palindrom', en: 'palindrome' },
};

export const LEAGUE_LABELS: Record<LeagueId, Record<Language, string>> = {
  beginner: { id: 'PEMULA', en: 'BEGINNER' },
  standard: { id: 'MENENGAH', en: 'STANDARD' },
  pro: { id: 'PRO', en: 'PRO' },
};

export const KEYBOARD_CATEGORY_LABELS: Record<
  KeyboardCategory,
  Record<Language, string>
> = {
  classic: { id: 'Klasik & Kantor', en: 'Classic & Office' },
  custom: { id: 'Custom & Ergo', en: 'Custom & Ergo' },
  vintage: { id: 'Mesin Tik & Unik', en: 'Vintage & Novelty' },
};

export const RARITY_STYLES: Record<
  SkillRarity,
  {
    label: string;
    labelEn: string;
    cardStyle: CSSProperties;
    borderColor: string;
    pillBg: string;
    pillText: string;
    hasSheen?: boolean;
    hasSparkle?: boolean;
  }
> = {
  BIASA: {
    label: 'BIASA',
    labelEn: 'COMMON',
    cardStyle: {
      background: '#263042',
      borderColor: '#64748B',
    },
    borderColor: '#64748B',
    pillBg: '#64748B',
    pillText: '#FFFFFF',
  },
  JARANG: {
    label: 'JARANG',
    labelEn: 'UNCOMMON',
    cardStyle: {
      background: '#153829',
      borderColor: '#8CCF8A',
    },
    borderColor: '#8CCF8A',
    pillBg: '#8CCF8A',
    pillText: '#14261C',
  },
  LANGKA: {
    label: 'LANGKA',
    labelEn: 'RARE',
    cardStyle: {
      background:
        'linear-gradient(135deg, #2B1C4C 0%, #372563 45%, #2B1C4C 55%, #231640 100%)',
      borderColor: '#A98BEF',
    },
    borderColor: '#A98BEF',
    pillBg: '#A98BEF',
    pillText: '#181426',
    hasSheen: true,
  },
  HYBRID: {
    label: 'HYBRID',
    labelEn: 'HYBRID',
    cardStyle: {
      background: 'linear-gradient(135deg, #143A42 0%, #24362B 52%, #3D2F10 100%)',
      borderColor: '#57DCE0',
    },
    borderColor: '#57DCE0',
    pillBg: '#57DCE0',
    pillText: '#14262B',
  },
  LEGENDARIS: {
    label: 'LEGENDARIS',
    labelEn: 'LEGENDARY',
    cardStyle: {
      background: 'linear-gradient(135deg, #4A2E0E 0%, #4C2119 52%, #4D1623 100%)',
      borderColor: '#F5C84C',
    },
    borderColor: '#F5C84C',
    pillBg: '#F5C84C',
    pillText: '#2A1806',
    hasSparkle: true,
  },
};

export const ARTISANS: ArtisanItem[] = [
  {
    id: 'krytox_205g0',
    name: 'Kuas Pelumas Krytox',
    category: 'MOD_PCB',
    rarity: 'BIASA',
    cost: 4,
    badgeCode: 'LUBE',
    accentColor: '#57DCE0',
    description: {
      id: 'Kata pendek (3–4 huruf) beri +1.5 pengali DMG.',
      en: 'Short words (3–4 letters) gain +1.5 DMG multiplier.',
    },
  },
  {
    id: 'brass_plate',
    name: 'Pelat Kuningan',
    category: 'MOD_PCB',
    rarity: 'BIASA',
    cost: 4,
    badgeCode: 'BRSS',
    accentColor: '#F5C84C',
    description: {
      id: 'Setiap huruf vokal (A/I/U/E/O) memberi +4 DMG dasar.',
      en: 'Every vowel (A/I/U/E/O) adds +4 base DMG.',
    },
  },
  {
    id: 'tempest_tape',
    name: 'Tempest Tape Mod',
    category: 'MOD_PCB',
    rarity: 'BIASA',
    cost: 4,
    badgeCode: 'TAPE',
    accentColor: '#F5C84C',
    description: {
      id: 'Jalur PCB Utama ×1.15 DMG & +5% Jurus; RISIKO: 3 typo dalam 1 fase = PCB -6 HP (sekali/fase).',
      en: 'Center PCB lane ×1.15 DMG & +5% Ultimate; RISK: 3 typos in 1 phase = PCB -6 HP (once/phase).',
    },
  },
  {
    id: 'linear_red_card',
    name: 'Switch Linear Merah',
    category: 'SWITCH',
    rarity: 'BIASA',
    cost: 4,
    badgeCode: 'RED',
    accentColor: '#FF5559',
    description: {
      id: '+10 DMG dasar di semua serangan; bahan baku Creamy Butter Linear.',
      en: '+10 base DMG on all shots; ingredient for Creamy Butter Linear.',
    },
  },
  {
    id: 'outemu_blue',
    name: 'Switch Klik Biru',
    category: 'SWITCH',
    rarity: 'BIASA',
    cost: 3,
    badgeCode: 'BLUE',
    accentColor: '#169DB6',
    description: {
      id: '+1.5 pengali DMG; peluang 1 dari 6 patah saat tahap selesai.',
      en: '+1.5 DMG mult; 1 in 6 chance to crack when stage completes.',
    },
  },
  {
    id: 'poron_foam',
    name: 'Busa Poron Lembut',
    category: 'MOD_PCB',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'PORN',
    accentColor: '#8CCF8A',
    description: {
      id: 'Memaafkan 2 typo pertama tiap fase (kombo Mulus & Keycap Kaca tetap aman).',
      en: 'Forgives the first 2 typos per phase (Clean streak & Glass Keycaps stay safe).',
    },
  },
  {
    id: 'pe_foam',
    name: 'PE Foam Mod',
    category: 'MOD_PCB',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'FOAM',
    accentColor: '#F4EBDD',
    description: {
      id: 'Kata tanpa typo: Bar Jurus terisi +30% lebih cepat (total maks ×1.60).',
      en: 'Clean words fill the Ultimate Bar +30% faster (total cap ×1.60).',
    },
  },
  {
    id: 'holee_mod',
    name: 'Holee Mod',
    category: 'MOD_PCB',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'HOLE',
    accentColor: '#FF91B5',
    description: {
      id: 'TANGKIS memberi +10 Tameng ekstra & +1 jatah Acak Kata [SPASI] tiap fase.',
      en: 'PARRY grants +10 extra Shield & +1 Word Shuffle [SPACE] per phase.',
    },
  },
  {
    id: 'coiled_aviator',
    name: 'Kabel Coiled Aviator',
    category: 'AKSESORI',
    rarity: 'JARANG',
    cost: 6,
    badgeCode: 'COIL',
    accentColor: '#A98BEF',
    description: {
      id: 'Kata berawalan K, S, P, atau C beri +1.5 pengali DMG.',
      en: 'Words starting with K, S, P, or C gain +1.5 DMG multiplier.',
    },
  },
  {
    id: 'lucky_cat',
    name: 'Kucing Oren Keberuntungan',
    category: 'AKSESORI',
    rarity: 'JARANG',
    cost: 6,
    badgeCode: 'NEKO',
    accentColor: '#FF91B5',
    description: {
      id: '×(1 + 0.12 per kata mulus beruntun), maks ×1.6 (reset saat typo).',
      en: '×(1 + 0.12 per consecutive clean word), max ×1.6 (resets on typo).',
    },
  },
  {
    id: 'thock_master',
    name: 'Switch Master Thock',
    category: 'SWITCH',
    rarity: 'JARANG',
    cost: 6,
    badgeCode: 'THOK',
    accentColor: '#8CCF8A',
    description: {
      id: 'Kata panjang (7+ huruf): +18 DMG dasar & 1.25x tembus Tameng.',
      en: 'Long words (7+ letters): +18 base DMG & 1.25x Shield break.',
    },
  },
  {
    id: 'kopi_susu',
    name: 'Es Kopi Susu',
    category: 'AKSESORI',
    rarity: 'LANGKA',
    cost: 7,
    badgeCode: 'KOPI',
    accentColor: '#F5C84C',
    description: {
      id: 'Kata >= 75 WPM: total serangan dikali ×1.45.',
      en: 'Word speed >= 75 WPM: total attack damage ×1.45.',
    },
  },
  {
    id: 'gateron_oil_king',
    name: 'Switch Oil King',
    category: 'SWITCH',
    rarity: 'LANGKA',
    cost: 8,
    badgeCode: 'OILK',
    accentColor: '#F5C84C',
    description: {
      id: 'Kata >= 70 WPM: total serangan dikali ×1.35.',
      en: 'Word speed >= 70 WPM: total attack damage ×1.35.',
    },
  },
  {
    id: 'double_shot_pbt',
    name: 'Keycap Double-Shot PBT',
    category: 'MOD_KEYCAP',
    rarity: 'LANGKA',
    cost: 8,
    badgeCode: 'DSPB',
    accentColor: '#57DCE0',
    description: {
      id: 'Saat Jurus aktif: tembakan percikan 45% DMG ikut memukul Blok Kiri & Kanan.',
      en: 'When Ultimate fires: splash shots deal 45% DMG to Left & Right blocks.',
    },
  },
  {
    id: 'solderan_konslet',
    name: 'Pita Tinta Save Room',
    category: 'AKSESORI',
    rarity: 'LEGENDARIS',
    cost: 10,
    badgeCode: 'TINTA',
    accentColor: '#F5C84C',
    description: {
      id: 'Sekali per run: saat PCB Utama akan jadi 0 HP, bertahan di 1 HP, semua paket hancur, kebal 2 detik, lalu kartu habis.',
      en: 'Once per run: when Main PCB would hit 0 HP, survive at 1 HP, clear all packets, 2s invulnerability, then consume card.',
    },
  },
  {
    id: 'kabel_konslet',
    name: 'Kabel Konslet',
    category: 'AKSESORI',
    rarity: 'LEGENDARIS',
    cost: 10,
    badgeCode: 'KABL',
    accentColor: '#FF5559',
    description: {
      id: 'Semua serangan ×1.6 DMG, namun Max HP -20%; jika dijual, lawan +30 Tameng di tahap berikutnya.',
      en: 'All attacks ×1.6 DMG, but Max HP -20%; if sold, rival gains +30 Shield next stage.',
    },
  },
  {
    id: 'gateron_speed_silver',
    name: 'Switch Speed Silver',
    category: 'SWITCH',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'SILV',
    accentColor: '#57DCE0',
    description: {
      id: 'Kata selesai <= 1.2 detik mendapat ×1.30 DMG.',
      en: 'Words finished <= 1.2s gain ×1.30 DMG.',
    },
  },
  {
    id: 'gasket_mount_poron',
    name: 'Gasket Mount Poron',
    category: 'MOD_PCB',
    rarity: 'JARANG',
    cost: 6,
    badgeCode: 'GSKT',
    accentColor: '#8CCF8A',
    description: {
      id: 'Saat Tameng > 0: +10% DMG semua tembakan & Tangkis Balik pantul +10% lebih kuat.',
      en: 'While Shield > 0: +10% DMG on all shots & Counter-Parry reflects +10% harder.',
    },
  },
  {
    id: 'tactile_panda_raw',
    name: 'Switch Panda Tactile',
    category: 'SWITCH',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'PAND',
    accentColor: '#FF9159',
    description: {
      id: 'Tiap Tangkis Balik sukses memberi +8 DMG permanen sepanjang match (bahan Holy Panda).',
      en: 'Each Counter-Parry grants +8 permanent DMG for the match (Holy Panda ingredient).',
    },
  },
  {
    id: 'spring_67g',
    name: 'Per Emas 67g',
    category: 'AKSESORI',
    rarity: 'BIASA',
    cost: 4,
    badgeCode: '67G',
    accentColor: '#F5C84C',
    description: {
      id: 'Kata 6+ huruf mendapat +12 DMG dasar & 1.10x tembus Tameng.',
      en: '6+ letter words gain +12 base DMG & 1.10x Shield break.',
    },
  },
  {
    id: 'cherry_mx_black',
    name: 'Switch Cherry Hitam',
    category: 'SWITCH',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'BLCK',
    accentColor: '#94A3B8',
    description: {
      id: 'Kata tanpa typo +1.2 pengali DMG & 1.20x tembus Tameng (bahan Black Cherry Pie).',
      en: 'Clean words gain +1.2 DMG mult & 1.20x Shield break (Black Cherry Pie ingredient).',
    },
  },
  {
    id: 'macro_pad_usb',
    name: 'Macropad Tambahan',
    category: 'AKSESORI',
    rarity: 'LANGKA',
    cost: 7,
    badgeCode: 'MCRO',
    accentColor: '#57DCE0',
    description: {
      id: 'Cooldown SERANG -0.5 detik & Bar Jurus terisi +20% lebih cepat.',
      en: 'ATTACK cooldown -0.5s & Ultimate Bar charges +20% faster.',
    },
  },
  {
    id: 'artisan_koi',
    name: 'Keycap Artisan Koi',
    category: 'MOD_KEYCAP',
    rarity: 'LANGKA',
    cost: 8,
    badgeCode: 'KOI',
    accentColor: '#FF9159',
    description: {
      id: 'Keycap Emas atau kata Jalur Kanan memberi +$2 Dana & pulihkan +6 HP PCB Utama.',
      en: 'Gold Keycaps or Right-lane words grant +$2 Cash & heal +6 Main PCB HP.',
    },
  },
  {
    id: 'stabilizer_krytox',
    name: 'Stabilizer Krytox Tune',
    category: 'MOD_PCB',
    rarity: 'JARANG',
    cost: 5,
    badgeCode: 'STAB',
    accentColor: '#8CCF8A',
    description: {
      id: 'Acak Kata [SPASI] memberi +15 Tameng instan & +1 jatah Acak Kata tiap fase.',
      en: 'Word Shuffle [SPACE] grants +15 Shield instantly & +1 Shuffle charge per phase.',
    },
  },
];

export const MERGE_RECIPES: MergeRecipe[] = [
  {
    id: 'silent_clicky_hybrid',
    ingredientA: 'outemu_blue',
    ingredientB: 'poron_foam',
    resultId: 'silent_clicky_hybrid',
    result: {
      id: 'silent_clicky_hybrid',
      name: 'Silent Clicky Hybrid',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 10,
      badgeCode: 'SLNT',
      accentColor: '#57DCE0',
      description: {
        id: '+22 DMG dasar, anti-patah permanen, & memaafkan 2 typo tiap fase.',
        en: '+22 base DMG, never cracks, & forgives 2 typos per phase.',
      },
    },
  },
  {
    id: 'creamy_butter_linear',
    ingredientA: 'linear_red_card',
    ingredientB: 'krytox_205g0',
    resultId: 'creamy_butter_linear',
    result: {
      id: 'creamy_butter_linear',
      name: 'Creamy Butter Linear',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 10,
      badgeCode: 'BUTR',
      accentColor: '#F5C84C',
      description: {
        id: 'Kata tanpa typo: ×1.2 DMG & +15% pengisian Bar Jurus.',
        en: 'Clean words: ×1.2 DMG & +15% Ultimate charge.',
      },
    },
  },
  {
    id: 'poppy_acoustic_board',
    ingredientA: 'tempest_tape',
    ingredientB: 'pe_foam',
    resultId: 'poppy_acoustic_board',
    result: {
      id: 'poppy_acoustic_board',
      name: 'Poppy Acoustic Board',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 11,
      badgeCode: 'POPY',
      accentColor: '#57DCE0',
      description: {
        id: '+22 DMG dasar, +20% isi Bar Jurus, & MENGHAPUS risiko statis Tempest Tape.',
        en: '+22 base DMG, +20% Ultimate charge, & REMOVES Tempest Tape static self-damage.',
      },
    },
  },
  {
    id: 'tanker_brass_build',
    ingredientA: 'brass_plate',
    ingredientB: 'holee_mod',
    resultId: 'tanker_brass_build',
    result: {
      id: 'tanker_brass_build',
      name: 'Tanker Brass Build',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 11,
      badgeCode: 'TANK',
      accentColor: '#F5C84C',
      description: {
        id: 'Kapasitas Tameng +30%, TANGKIS +12 Tameng ekstra, & Acak Kata [SPASI] pulihkan +12 HP PCB.',
        en: '+30% Shield cap, PARRY +12 extra Shield, & SPACE Shuffle heals +12 Main PCB HP.',
      },
    },
  },
  {
    id: 'kucing_begadang',
    ingredientA: 'lucky_cat',
    ingredientB: 'kopi_susu',
    resultId: 'kucing_begadang',
    result: {
      id: 'kucing_begadang',
      name: 'Kucing Begadang',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 14,
      badgeCode: 'KUCG',
      accentColor: '#FF91B5',
      description: {
        id: '×(1 + 0.12/kata mulus, maks ×1.6) & tiap 3 kata mulus +$2 + Tinta Buta ke lawan.',
        en: '×(1 + 0.12/clean word, max ×1.6) & every 3 clean words +$2 + Ink Blindspot to rival.',
      },
    },
  },
  {
    id: 'holy_panda',
    ingredientA: 'tactile_panda_raw',
    ingredientB: 'poron_foam',
    resultId: 'holy_panda',
    result: {
      id: 'holy_panda',
      name: 'Holy Panda',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 12,
      badgeCode: 'HPND',
      accentColor: '#FF9159',
      description: {
        id: '+2.5 pengali DMG, +15% Jurus, & tiap Tangkis Balik memberi +12 DMG permanen sepanjang match.',
        en: '+2.5 DMG mult, +15% Ult charge, & each Counter-Parry grants +12 permanent DMG for the match.',
      },
    },
  },
  {
    id: 'black_cherry_pie',
    ingredientA: 'cherry_mx_black',
    ingredientB: 'linear_red_card',
    resultId: 'black_cherry_pie',
    result: {
      id: 'black_cherry_pie',
      name: 'Black Cherry Pie',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 13,
      badgeCode: 'BCP',
      accentColor: '#FF5559',
      description: {
        id: 'Kata 6+ huruf ×1.65 DMG (lainnya ×1.55) & semua serangan 1.35x tembus Tameng.',
        en: '6+ letter words ×1.65 DMG (others ×1.55) & all attacks gain 1.35x Shield break.',
      },
    },
  },
  {
    id: 'command_deck_overdrive',
    ingredientA: 'macro_pad_usb',
    ingredientB: 'pe_foam',
    resultId: 'command_deck_overdrive',
    result: {
      id: 'command_deck_overdrive',
      name: 'Command Deck Overdrive',
      category: 'HYBRID',
      rarity: 'HYBRID',
      cost: 14,
      badgeCode: 'CMD',
      accentColor: '#57DCE0',
      description: {
        id: 'Cooldown SERANG -0.7 detik & Bar Jurus terisi +40% lebih cepat.',
        en: 'ATTACK cooldown -0.7s & Ultimate Bar charges +40% faster.',
      },
    },
  },
];

export const FRANKEN_SWITCHES: ArtisanItem[] = MERGE_RECIPES.map((r) => r.result);

export const ALL_CATALOG_SKILLS: ArtisanItem[] = [...ARTISANS, ...FRANKEN_SWITCHES];

export const KEYCAP_ENHANCEMENTS: KeycapEnhancement[] = [
  {
    id: 'gold',
    name: 'Keycap Emas',
    cost: 4,
    color: '#F5C84C',
    shortTag: 'EMAS',
    description: {
      id: '+$3 Dana saat kata diketik tanpa typo.',
      en: '+$3 Cash when typed cleanly without typos.',
    },
  },
  {
    id: 'glass',
    name: 'Keycap Kaca',
    cost: 4,
    color: '#57DCE0',
    shortTag: 'KACA',
    description: {
      id: '×1.75 DMG pada kata ini; pecah permanen saat typo (aman jika Poron aktif).',
      en: '×1.75 DMG on this word; shatters permanently on typo (safe while Poron is active).',
    },
  },
  {
    id: 'steel',
    name: 'Keycap Baja',
    cost: 3,
    color: '#94A3B8',
    shortTag: 'BAJA',
    description: {
      id: '+14 DMG dasar & +8 Tameng saat kata selesai.',
      en: '+14 base DMG & +8 Shield on word completion.',
    },
  },
  {
    id: 'ceramic',
    name: 'Keycap Keramik',
    cost: 3,
    color: '#F4EBDD',
    shortTag: 'KRMIK',
    description: {
      id: '+$3 Dana saat selesai; pecah jika total pengali > 10.',
      en: '+$3 Cash on finish; shatters if total multiplier > 10.',
    },
  },
  {
    id: 'bandaged',
    name: 'Balsem Jari Pegal',
    cost: 3,
    color: '#FF91B5',
    shortTag: 'BALSEM',
    description: {
      id: '+10 HP PCB Utama saat selesai; peluang 1/5 habis saat tahap selesai.',
      en: '+10 Main PCB HP on finish; 1/5 chance to wear off after stage.',
    },
  },
  {
    id: 'soaked',
    name: 'Keycap Basah',
    cost: 3,
    color: '#169DB6',
    shortTag: 'BASAH',
    description: {
      id: '+6 DMG dasar per kata aktif lain di layar (paket + kartu aksi).',
      en: '+6 base DMG per other active word on screen (packets + action cards).',
    },
  },
  {
    id: 'obsidian',
    name: 'Keycap Obsidian',
    cost: 4,
    color: '#A98BEF',
    shortTag: 'OBSD',
    description: {
      id: 'Kata 6+ huruf beri pengali ×1.5 DMG.',
      en: '6+ letter words gain ×1.5 DMG multiplier.',
    },
  },
  {
    id: 'vampire',
    name: 'Keycap Vampir',
    cost: 4,
    color: '#FF5559',
    shortTag: 'VMPR',
    description: {
      id: 'Pulihkan +6 HP PCB Utama saat kata selesai tanpa typo.',
      en: 'Heal +6 Main PCB HP when completed cleanly without typos.',
    },
  },
];

export const ORING_CLIPS: ORingClip[] = [
  {
    id: 'red',
    name: 'Klip O-Ring Merah',
    cost: 3,
    color: '#FF5559',
    shortTag: 'MERAH',
    description: {
      id: '+1.5 pengali jika kata selesai <= 1.5 detik setelah kata mulus sebelumnya (rantai).',
      en: '+1.5 DMG mult if finished <= 1.5s after previous clean word (chain).',
    },
  },
  {
    id: 'blue',
    name: 'Klip O-Ring Biru',
    cost: 3,
    color: '#57DCE0',
    shortTag: 'BIRU',
    description: {
      id: '+15% Jurus saat kata diketik tanpa typo.',
      en: '+15% Ultimate charge when typed cleanly without typos.',
    },
  },
  {
    id: 'black',
    name: 'Klip O-Ring Hitam',
    cost: 4,
    color: '#3F3F52',
    shortTag: 'HITAM',
    description: {
      id: 'Serangan 2× jika TANGKIS sedang siap (tidak cooldown).',
      en: 'Strikes 2× if PARRY is currently ready (off cooldown).',
    },
  },
  {
    id: 'gold',
    name: 'Klip O-Ring Emas',
    cost: 4,
    color: '#F5C84C',
    shortTag: 'EMAS',
    description: {
      id: '+$1 Dana setiap kali kartu ini atau kartu ber-klip lain yang aktif selesai.',
      en: '+$1 Cash whenever this or another active clipped card completes.',
    },
  },
  {
    id: 'violet',
    name: 'Klip O-Ring Ungu',
    cost: 3,
    color: '#A98BEF',
    shortTag: 'UNGU',
    description: {
      id: 'Kata tanpa typo: +15% Jurus & kirim Tinta Buta ke lawan.',
      en: 'Clean word: +15% Ultimate charge & sends Blind Spot ink to rival.',
    },
  },
  {
    id: 'emerald',
    name: 'Klip O-Ring Zamrud',
    cost: 4,
    color: '#8CCF8A',
    shortTag: 'ZMRD',
    description: {
      id: '+12 Tameng instan setiap kali kata selesai.',
      en: '+12 Shield instantly whenever word completes.',
    },
  },
];

export interface BuildArchetypeDef {
  id: 'kilat' | 'benteng' | 'meriam' | 'ekonomi';
  name: Record<Language, string>;
  color: string;
  summary: Record<Language, string>;
  cardIds: string[];
}

export const BUILD_ARCHETYPES: BuildArchetypeDef[] = [
  {
    id: 'kilat',
    name: { id: 'Build Kilat (Speed)', en: 'Speed Rush Build' },
    color: '#57DCE0',
    summary: {
      id: 'Ledakkan DPS lewat kecepatan ketik, pengisian Jurus cepat, & cooldown SERANG singkat.',
      en: 'Burst DPS with high WPM scaling, fast Ultimate charge, & rapid ATTACK cooldown.',
    },
    cardIds: [
      'gateron_speed_silver',
      'kopi_susu',
      'gateron_oil_king',
      'pe_foam',
      'macro_pad_usb',
      'command_deck_overdrive',
      'creamy_butter_linear',
      'krytox_205g0',
    ],
  },
  {
    id: 'benteng',
    name: { id: 'Build Benteng & Pantul', en: 'Fortress & Parry Build' },
    color: '#8CCF8A',
    summary: {
      id: 'Tumpuk Tameng tebal, maaf typo, & hukum serangan kritis dengan Tangkis Balik.',
      en: 'Stack deep Shield, typo forgiveness, & punish incoming packets with Counter-Parries.',
    },
    cardIds: [
      'poron_foam',
      'gasket_mount_poron',
      'holee_mod',
      'stabilizer_krytox',
      'tactile_panda_raw',
      'holy_panda',
      'tanker_brass_build',
      'silent_clicky_hybrid',
    ],
  },
  {
    id: 'meriam',
    name: { id: 'Build Meriam Panjang', en: 'Heavy Cannon Build' },
    color: '#FF5559',
    summary: {
      id: 'Hancurkan Tameng lawan memakai kata 6–7+ huruf & daya tembus tinggi.',
      en: 'Shatter rival Shield with 6–7+ letter power words & armor-piercing strikes.',
    },
    cardIds: [
      'thock_master',
      'spring_67g',
      'cherry_mx_black',
      'black_cherry_pie',
      'double_shot_pbt',
      'kabel_konslet',
      'brass_plate',
      'tempest_tape',
    ],
  },
  {
    id: 'ekonomi',
    name: { id: 'Build Ekonomi & Kombo', en: 'Economy & Streak Build' },
    color: '#F5C84C',
    summary: {
      id: 'Cetak Dana $ di tengah duel, jaga streak tanpa typo, & mendominasi lewat belanja Bengkel.',
      en: 'Print mid-match Cash $, guard clean streaks, & snowball through Workshop upgrades.',
    },
    cardIds: [
      'artisan_koi',
      'lucky_cat',
      'kucing_begadang',
      'coiled_aviator',
      'outemu_blue',
      'linear_red_card',
      'poppy_acoustic_board',
      'solderan_konslet',
    ],
  },
];

export function getActiveBuildSynergies(
  artisans: ArtisanItem[]
): Array<BuildArchetypeDef & { count: number }> {
  const owned = new Set(artisans.map((a) => a.id));
  return BUILD_ARCHETYPES.map((arch) => ({
    ...arch,
    count: arch.cardIds.filter((id) => owned.has(id)).length,
  }))
    .filter((entry) => entry.count >= 2)
    .sort((a, b) => b.count - a.count);
}

export const DISRUPTION_INFO: Record<
  DisruptionType,
  { name: Record<Language, string>; badge: Record<Language, string>; desc: Record<Language, string> }
> = {
  blind_spot: {
    name: { id: 'Tinta Buta', en: 'Blind Spot' },
    badge: { id: 'TINTA', en: 'BLIND' },
    desc: {
      id: '1 huruf tengah tampil "?" selama 4.5 detik (tetap diketik normal).',
      en: '1 middle letter displays as "?" for 4.5s (still typed normally).',
    },
  },
  overheat: {
    name: { id: 'Panas Berlebih', en: 'Overheat' },
    badge: { id: 'PANAS', en: 'HEAT' },
    desc: {
      id: 'Typo membakar 4 HP PCB selama 4.5 detik.',
      en: 'Typos burn 4 PCB HP for 4.5s.',
    },
  },
  glare: {
    name: { id: 'Silau', en: 'Glare' },
    badge: { id: 'SILAU', en: 'GLARE' },
    desc: {
      id: 'Paket non-target meredup ke opasitas 40% selama 3 detik.',
      en: 'Non-targeted packets dim to 40% opacity for 3s.',
    },
  },
};

export const BOSS_BLINDS: BossBlind[] = [
  {
    id: 'rattling_spacebar',
    name: { id: 'Spasi Longgar', en: 'Rattling Spacebar' },
    badge: { id: 'SPASI', en: 'SPACE' },
    description: {
      id: 'Acak Kata (SPASI) memotong -$2 Dana tiap dipakai.',
      en: 'Reroll Words (SPACE) costs -$2 Cash per use.',
    },
  },
  {
    id: 'cat_on_keeb',
    name: { id: 'Kucing di Keyboard', en: 'Cat on Keyboard' },
    badge: { id: 'MEONG', en: 'MEOW' },
    description: {
      id: '1 kartu aksi tertutup cakar kucing sampai kamu menghancurkan 1 paket.',
      en: '1 action card is covered by a cat paw until you destroy 1 packet.',
    },
  },
  {
    id: 'the_coda',
    name: { id: 'Keycap Rusak', en: 'Locked Keycaps' },
    badge: { id: 'KUNCI', en: 'LOCK' },
    description: {
      id: 'Pindah fokus kartu manual (tombol 1–2) dinonaktifkan.',
      en: 'Manual card focus switching (keys 1–2) is disabled.',
    },
  },
  {
    id: 'lamp_flicker',
    name: { id: 'Lampu Bengkel Kedip', en: 'Flickering Lamp' },
    badge: { id: 'KEDIP', en: 'BLINK' },
    description: {
      id: 'Tiap 7 detik lampu bengkel meredup 1.2 detik (kata tetap terbaca).',
      en: 'Every 7s the workshop lights dim for 1.2s (target words stay glowing).',
    },
  },
  {
    id: 'kopi_tumpah',
    name: { id: 'Kopi Tumpah', en: 'Spilled Coffee' },
    badge: { id: 'KOPI', en: 'COFFEE' },
    description: {
      id: 'Paket dengan >= 3 huruf vokal melaju 15% lebih cepat.',
      en: 'Packets containing >= 3 vowels travel 15% faster.',
    },
  },
  {
    id: 'overheat_boss',
    name: { id: 'Ruang Server Panas', en: 'Overheated Server' },
    badge: { id: 'PANAS+', en: 'HEAT+' },
    description: {
      id: 'Setiap typo yang tidak tertahan membakar 4 HP PCB Utama.',
      en: 'Every unshielded typo burns 4 Main PCB HP.',
    },
  },
];

export const KEYBOARD_SKINS: KeyboardSkin[] = [
  // 0a. Classic Office TKL (3 plain no-RGB skins)
  {
    id: 'office_matte_black',
    ownerCharacterId: 'classic_office_tkl',
    characterId: 'classic_office_tkl',
    name: 'Kantor Hitam Polos',
    tagline: 'Office TKL Matte Black · Zero RGB',
    cost: 0,
    recommendedSwitch: 'tactile_brown',
    caseBg: '#1C1E24',
    caseBorder: '#121318',
    plateBg: '#14161B',
    alphaKeyBg: '#2B2E36',
    alphaKeyText: '#F2F4F8',
    modKeyBg: '#23262E',
    modKeyText: '#C2C8D4',
    accentKeyBg: '#3A3F4B',
    accentKeyText: '#FFFFFF',
    underglowColor: 'transparent',
    deskmatAccent: '#57DCE0',
    finisherColor: '#57DCE0',
    vfx: { accentColor: '#57DCE0', trailStyle: 'spark' },
  },
  {
    id: 'office_classic_white',
    ownerCharacterId: 'classic_office_tkl',
    characterId: 'classic_office_tkl',
    name: 'Kantor Putih Klasik',
    tagline: 'Office TKL Clean White · Zero RGB',
    cost: 0,
    recommendedSwitch: 'tactile_brown',
    caseBg: '#ECEEEB',
    caseBorder: '#181822',
    plateBg: '#D4D7D2',
    alphaKeyBg: '#FFFFFF',
    alphaKeyText: '#1D2129',
    modKeyBg: '#DFE2DD',
    modKeyText: '#333945',
    accentKeyBg: '#4A5262',
    accentKeyText: '#FFFFFF',
    underglowColor: 'transparent',
    deskmatAccent: '#8CCF8A',
    finisherColor: '#E2E8F0',
    vfx: { accentColor: '#E2E8F0', trailStyle: 'spark' },
  },
  {
    id: 'office_slate_cream',
    ownerCharacterId: 'classic_office_tkl',
    characterId: 'classic_office_tkl',
    name: 'Abu Kantoran 90an',
    tagline: 'Office TKL Warm 90s Gray · Zero RGB',
    cost: 20,
    recommendedSwitch: 'tactile_brown',
    caseBg: '#D8D3C8',
    caseBorder: '#181822',
    plateBg: '#B8B2A6',
    alphaKeyBg: '#F4F0E6',
    alphaKeyText: '#22242B',
    modKeyBg: '#A6A196',
    modKeyText: '#1D2026',
    accentKeyBg: '#3A537A',
    accentKeyText: '#FFFFFF',
    underglowColor: 'transparent',
    deskmatAccent: '#F4EBDD',
    finisherColor: '#57DCE0',
    vfx: { accentColor: '#CBD5E1', trailStyle: 'spark' },
  },

  // 0b. Laptop Chiclet 75% (3 clean minimal skins)
  {
    id: 'chiclet_silver_white',
    ownerCharacterId: 'laptop_chiclet_75',
    characterId: 'laptop_chiclet_75',
    name: 'Perak Putih Studio',
    tagline: 'Laptop 75% Brushed Silver & Black Keys',
    cost: 0,
    recommendedSwitch: 'linear_red',
    caseBg: '#D9DDE3',
    caseBorder: '#69707D',
    plateBg: '#BFC5CE',
    alphaKeyBg: '#1F2229',
    alphaKeyText: '#F8FAFC',
    modKeyBg: '#2A2E38',
    modKeyText: '#D5DCE6',
    accentKeyBg: '#3D4452',
    accentKeyText: '#FFFFFF',
    underglowColor: '#CBD5E1',
    deskmatAccent: '#E2E8F0',
    finisherColor: '#E2E8F0',
    vfx: { accentColor: '#E2E8F0', trailStyle: 'bolt' },
  },
  {
    id: 'chiclet_space_gray',
    ownerCharacterId: 'laptop_chiclet_75',
    characterId: 'laptop_chiclet_75',
    name: 'Space Gray Hitam',
    tagline: 'Laptop 75% Matte Graphite Unibody',
    cost: 20,
    recommendedSwitch: 'linear_red',
    caseBg: '#464B55',
    caseBorder: '#181822',
    plateBg: '#32363F',
    alphaKeyBg: '#1B1E24',
    alphaKeyText: '#EEF2F6',
    modKeyBg: '#252830',
    modKeyText: '#AEB8C7',
    accentKeyBg: '#57DCE0',
    accentKeyText: '#181822',
    underglowColor: '#94A3B8',
    deskmatAccent: '#94A3B8',
    finisherColor: '#57DCE0',
    vfx: { accentColor: '#94A3B8', trailStyle: 'bolt' },
  },
  {
    id: 'chiclet_milk_white',
    ownerCharacterId: 'laptop_chiclet_75',
    characterId: 'laptop_chiclet_75',
    name: 'Putih Susu Minimalis',
    tagline: 'Laptop 75% Pure Milk White',
    cost: 25,
    recommendedSwitch: 'linear_red',
    caseBg: '#F4F6F8',
    caseBorder: '#8D96A5',
    plateBg: '#E1E5EA',
    alphaKeyBg: '#FFFFFF',
    alphaKeyText: '#232730',
    modKeyBg: '#EAEEF2',
    modKeyText: '#434A57',
    accentKeyBg: '#232730',
    accentKeyText: '#FFFFFF',
    underglowColor: '#E2E8F0',
    deskmatAccent: '#F8FAFC',
    finisherColor: '#F8FAFC',
    vfx: { accentColor: '#F8FAFC', trailStyle: 'spark' },
  },

  // 0c. Vintage Full-Size 104 (3 classic full-size skins)
  {
    id: 'full_104_cream',
    ownerCharacterId: 'vintage_full_104',
    characterId: 'vintage_full_104',
    name: 'Krem Klasik 1998',
    tagline: 'Full 104-Key Classic Cream & Pebble',
    cost: 0,
    recommendedSwitch: 'clicky_blue',
    caseBg: '#E3DDD0',
    caseBorder: '#181822',
    plateBg: '#C4BDB0',
    alphaKeyBg: '#F7F3E9',
    alphaKeyText: '#202229',
    modKeyBg: '#B9B2A5',
    modKeyText: '#181822',
    accentKeyBg: '#3D7A5A',
    accentKeyText: '#FFFFFF',
    underglowColor: '#8CCF8A',
    deskmatAccent: '#8CCF8A',
    finisherColor: '#8CCF8A',
    vfx: { accentColor: '#8CCF8A', trailStyle: 'spark' },
  },
  {
    id: 'full_104_black',
    ownerCharacterId: 'vintage_full_104',
    characterId: 'vintage_full_104',
    name: 'Hitam Polos 104',
    tagline: 'Full 104-Key Plain Matte Black',
    cost: 20,
    recommendedSwitch: 'clicky_blue',
    caseBg: '#1D1F26',
    caseBorder: '#111217',
    plateBg: '#15171C',
    alphaKeyBg: '#2C3039',
    alphaKeyText: '#F1F5F9',
    modKeyBg: '#22252D',
    modKeyText: '#BAC3D0',
    accentKeyBg: '#475569',
    accentKeyText: '#FFFFFF',
    underglowColor: '#8CCF8A',
    deskmatAccent: '#94A3B8',
    finisherColor: '#8CCF8A',
    vfx: { accentColor: '#8CCF8A', trailStyle: 'bolt' },
  },
  {
    id: 'full_104_white',
    ownerCharacterId: 'vintage_full_104',
    characterId: 'vintage_full_104',
    name: 'Putih Kantor 104',
    tagline: 'Full 104-Key Crisp Office White',
    cost: 25,
    recommendedSwitch: 'clicky_blue',
    caseBg: '#F1F3F5',
    caseBorder: '#181822',
    plateBg: '#D8DCE2',
    alphaKeyBg: '#FFFFFF',
    alphaKeyText: '#1C2026',
    modKeyBg: '#E1E5EB',
    modKeyText: '#323842',
    accentKeyBg: '#1E293B',
    accentKeyText: '#FFFFFF',
    underglowColor: '#57DCE0',
    deskmatAccent: '#E2E8F0',
    finisherColor: '#57DCE0',
    vfx: { accentColor: '#57DCE0', trailStyle: 'spark' },
  },

  // 1. Gaming 65% OLED (3 exclusive skins)
  {
    id: 'cyberpunk_neon',
    ownerCharacterId: 'gaming_65_oled',
    characterId: 'gaming_65_oled',
    name: 'Aqua Overdrive',
    tagline: '65% OLED Frame · Cyan Glow',
    cost: 0,
    caseBg: '#1E2130',
    caseBorder: '#57DCE0',
    plateBg: '#12141E',
    alphaKeyBg: '#2B3044',
    alphaKeyText: '#F4EBDD',
    modKeyBg: '#1B1F2E',
    modKeyText: '#57DCE0',
    accentKeyBg: '#FF91B5',
    accentKeyText: '#292936',
    underglowColor: '#57DCE0',
    deskmatAccent: '#57DCE0',
    finisherColor: '#57DCE0',
    vfx: { accentColor: '#57DCE0', trailStyle: 'bolt' },
  },
  {
    id: 'keychron_88',
    ownerCharacterId: 'gaming_65_oled',
    characterId: 'gaming_65_oled',
    name: 'Keychron Orange 88',
    tagline: '65% OLED Collab · Orange ESC',
    cost: -1,
    promoCode: 'KEYCHRON-88',
    caseBg: '#22242A',
    caseBorder: '#FF7043',
    plateBg: '#16181D',
    alphaKeyBg: '#4A4E59',
    alphaKeyText: '#FFFFFF',
    modKeyBg: '#2D3038',
    modKeyText: '#D0D4DF',
    accentKeyBg: '#FF7043',
    accentKeyText: '#FFFFFF',
    underglowColor: '#FF7043',
    deskmatAccent: '#FF7043',
    finisherColor: '#FF7043',
    vfx: { accentColor: '#FF7043', trailStyle: 'spark' },
  },
  {
    id: 'oled_aurora',
    ownerCharacterId: 'gaming_65_oled',
    characterId: 'gaming_65_oled',
    name: 'Bubble Dragon',
    tagline: '65% OLED Frame · Coral Flame & Aqua',
    cost: 55,
    caseBg: '#132838',
    caseBorder: '#FF784F',
    plateBg: '#0C1B26',
    alphaKeyBg: '#1F3F54',
    alphaKeyText: '#E9FFF8',
    modKeyBg: '#163142',
    modKeyText: '#57DCE0',
    accentKeyBg: '#FF784F',
    accentKeyText: '#181822',
    underglowColor: '#FF784F',
    deskmatAccent: '#57DCE0',
    finisherColor: '#FF784F',
    vfx: { accentColor: '#FF784F', trailStyle: 'spark' },
  },

  // 2. True Split RGB (3 exclusive skins)
  {
    id: 'industrial_metal',
    ownerCharacterId: 'true_split_rgb',
    characterId: 'true_split_rgb',
    name: 'Industrial Steel',
    tagline: 'True Split Dual-Half · Safety Amber',
    cost: 50,
    caseBg: '#3D424E',
    caseBorder: '#181822',
    plateBg: '#242830',
    alphaKeyBg: '#525866',
    alphaKeyText: '#F4EBDD',
    modKeyBg: '#333842',
    modKeyText: '#F5C84C',
    accentKeyBg: '#F5C84C',
    accentKeyText: '#292936',
    underglowColor: '#F5C84C',
    deskmatAccent: '#8CCF8A',
    finisherColor: '#F5C84C',
    vfx: { accentColor: '#F5C84C', trailStyle: 'spark' },
  },
  {
    id: 'warnet_2008',
    ownerCharacterId: 'true_split_rgb',
    characterId: 'true_split_rgb',
    name: 'Warnet 2008',
    tagline: 'True Split · Billing Hijau 2008',
    cost: 75,
    promoCode: 'WARNET-05',
    caseBg: '#2A333E',
    caseBorder: '#8CCF8A',
    plateBg: '#1B222A',
    alphaKeyBg: '#3A4654',
    alphaKeyText: '#E2FCE0',
    modKeyBg: '#232C36',
    modKeyText: '#8CCF8A',
    accentKeyBg: '#FF5559',
    accentKeyText: '#FFFFFF',
    underglowColor: '#8CCF8A',
    deskmatAccent: '#8CCF8A',
    finisherColor: '#8CCF8A',
    vfx: { accentColor: '#8CCF8A', trailStyle: 'bolt' },
  },
  {
    id: 'split_glacier',
    ownerCharacterId: 'true_split_rgb',
    characterId: 'true_split_rgb',
    name: 'Cyber Split Magenta',
    tagline: 'True Split · Neon Magenta & Cyan',
    cost: 60,
    caseBg: '#241633',
    caseBorder: '#FF4FB3',
    plateBg: '#150C20',
    alphaKeyBg: '#331F47',
    alphaKeyText: '#FFEAF7',
    modKeyBg: '#221332',
    modKeyText: '#57DCE0',
    accentKeyBg: '#FF4FB3',
    accentKeyText: '#181822',
    underglowColor: '#FF4FB3',
    deskmatAccent: '#FF4FB3',
    finisherColor: '#FF4FB3',
    vfx: { accentColor: '#FF4FB3', trailStyle: 'bolt' },
  },

  // 3. Ergo Wave (3 exclusive skins)
  {
    id: 'sakura_pastel',
    ownerCharacterId: 'ergo_wave',
    characterId: 'ergo_wave',
    name: 'Sakura Wave',
    tagline: 'Ergo Wave Curve · Blossom Mint',
    cost: 40,
    caseBg: '#F9D6E2',
    caseBorder: '#292936',
    plateBg: '#E6B3C5',
    alphaKeyBg: '#FFF8FA',
    alphaKeyText: '#292936',
    modKeyBg: '#FF91B5',
    modKeyText: '#292936',
    accentKeyBg: '#8CCF8A',
    accentKeyText: '#292936',
    underglowColor: '#FF91B5',
    deskmatAccent: '#FF91B5',
    finisherColor: '#FF91B5',
    vfx: { accentColor: '#FF91B5', trailStyle: 'petal' },
  },
  {
    id: 'bubblegum',
    ownerCharacterId: 'ergo_wave',
    characterId: 'ergo_wave',
    name: 'Bubblegum Wave',
    tagline: 'Ergo Wave Deck · Violet Pop',
    cost: 45,
    caseBg: '#57DCE0',
    caseBorder: '#292936',
    plateBg: '#169DB6',
    alphaKeyBg: '#FFFFFF',
    alphaKeyText: '#292936',
    modKeyBg: '#A98BEF',
    modKeyText: '#FFFFFF',
    accentKeyBg: '#FF5559',
    accentKeyText: '#FFFFFF',
    underglowColor: '#A98BEF',
    deskmatAccent: '#A98BEF',
    finisherColor: '#A98BEF',
    vfx: { accentColor: '#A98BEF', trailStyle: 'petal' },
  },
  {
    id: 'ergo_botanical',
    ownerCharacterId: 'ergo_wave',
    characterId: 'ergo_wave',
    name: 'Matcha Wave',
    tagline: 'Ergo Wave · Matcha Leaf & Cream',
    cost: 55,
    caseBg: '#274436',
    caseBorder: '#8CCF8A',
    plateBg: '#1A3025',
    alphaKeyBg: '#EEF2E6',
    alphaKeyText: '#1A3025',
    modKeyBg: '#467058',
    modKeyText: '#EEF2E6',
    accentKeyBg: '#8CCF8A',
    accentKeyText: '#181822',
    underglowColor: '#8CCF8A',
    deskmatAccent: '#8CCF8A',
    finisherColor: '#8CCF8A',
    vfx: { accentColor: '#8CCF8A', trailStyle: 'petal' },
  },

  // 4. Maltron 3D (3 exclusive skins)
  {
    id: 'gold_edition',
    ownerCharacterId: 'maltron_3d',
    characterId: 'maltron_3d',
    name: 'Maltron Brass Gold',
    tagline: 'Maltron 3D Sculpted · Obsidian Gold',
    cost: 80,
    caseBg: '#D4A838',
    caseBorder: '#292936',
    plateBg: '#8F6F1E',
    alphaKeyBg: '#292936',
    alphaKeyText: '#F5C84C',
    modKeyBg: '#3D3D4E',
    modKeyText: '#F4EBDD',
    accentKeyBg: '#F5C84C',
    accentKeyText: '#292936',
    underglowColor: '#F5C84C',
    deskmatAccent: '#F5C84C',
    finisherColor: '#F5C84C',
    vfx: { accentColor: '#F5C84C', trailStyle: 'gold' },
  },
  {
    id: 'noir_keeb',
    ownerCharacterId: 'maltron_3d',
    characterId: 'maltron_3d',
    name: 'Noir Stealth 3D',
    tagline: 'Maltron 3D Stealth · Collab Code',
    cost: -1,
    promoCode: 'NOIR-KEEB',
    caseBg: '#121216',
    caseBorder: '#F4EBDD',
    plateBg: '#0B0B0E',
    alphaKeyBg: '#1F1F26',
    alphaKeyText: '#F4EBDD',
    modKeyBg: '#2C2C36',
    modKeyText: '#A98BEF',
    accentKeyBg: '#F4EBDD',
    accentKeyText: '#121216',
    underglowColor: '#A98BEF',
    deskmatAccent: '#F4EBDD',
    finisherColor: '#A98BEF',
    vfx: { accentColor: '#A98BEF', trailStyle: 'bolt' },
  },
  {
    id: 'maltron_emerald',
    ownerCharacterId: 'maltron_3d',
    characterId: 'maltron_3d',
    name: 'Lab Ivory',
    tagline: 'Maltron 3D · Clinical Ivory & Teal',
    cost: 65,
    caseBg: '#ECE7DC',
    caseBorder: '#2B5B56',
    plateBg: '#C8C2B6',
    alphaKeyBg: '#FFFFFF',
    alphaKeyText: '#1D2927',
    modKeyBg: '#D5CFC3',
    modKeyText: '#2B5B56',
    accentKeyBg: '#57DCE0',
    accentKeyText: '#181822',
    underglowColor: '#57DCE0',
    deskmatAccent: '#57DCE0',
    finisherColor: '#57DCE0',
    vfx: { accentColor: '#57DCE0', trailStyle: 'spark' },
  },

  // 5. Retro Typewriter 1985 (3 exclusive skins)
  {
    id: 'ibm_model_m',
    ownerCharacterId: 'retro_typewriter_1985',
    characterId: 'retro_typewriter_1985',
    name: 'IBM Model M 1985',
    tagline: 'Vintage Typewriter · Buckling Spring',
    cost: 90,
    recommendedSwitch: 'clicky_blue',
    caseBg: '#C8C4BA',
    caseBorder: '#2B2B2B',
    plateBg: '#8A867E',
    alphaKeyBg: '#EDEBE4',
    alphaKeyText: '#222222',
    modKeyBg: '#A8A39A',
    modKeyText: '#1D1D1D',
    accentKeyBg: '#2F5AA8',
    accentKeyText: '#FFFFFF',
    underglowColor: '#2F5AA8',
    deskmatAccent: '#2F5AA8',
    finisherColor: '#2F5AA8',
    vfx: { accentColor: '#57DCE0', trailStyle: 'ink' },
  },
  {
    id: 'retro_beige',
    ownerCharacterId: 'retro_typewriter_1985',
    characterId: 'retro_typewriter_1985',
    name: 'Retro Beige 1989',
    tagline: 'PBT Cream · Vintage Typewriter Wedge',
    cost: 0,
    caseBg: '#D9CFC1',
    caseBorder: '#292936',
    plateBg: '#A69C8E',
    alphaKeyBg: '#F4EBDD',
    alphaKeyText: '#292936',
    modKeyBg: '#C4B7A6',
    modKeyText: '#292936',
    accentKeyBg: '#FF5559',
    accentKeyText: '#FFFFFF',
    underglowColor: '#F5C84C',
    deskmatAccent: '#57DCE0',
    finisherColor: '#F5C84C',
    vfx: { accentColor: '#F5C84C', trailStyle: 'ink' },
  },
  {
    id: 'vintage_cobalt_1985',
    ownerCharacterId: 'retro_typewriter_1985',
    characterId: 'retro_typewriter_1985',
    name: 'Brotherhood Red-Black',
    tagline: 'Vintage Typewriter · Crimson Carbon',
    cost: 70,
    recommendedSwitch: 'clicky_blue',
    caseBg: '#1D1A1C',
    caseBorder: '#D9383A',
    plateBg: '#121011',
    alphaKeyBg: '#2D272A',
    alphaKeyText: '#F4EBDD',
    modKeyBg: '#422024',
    modKeyText: '#FF91B5',
    accentKeyBg: '#D9383A',
    accentKeyText: '#FFFFFF',
    underglowColor: '#D9383A',
    deskmatAccent: '#D9383A',
    finisherColor: '#D9383A',
    vfx: { accentColor: '#D9383A', trailStyle: 'ink' },
  },

  // 6. Antique Typewriter 1910 (3 exclusive skins)
  {
    id: 'save_room_typewriter',
    ownerCharacterId: 'antique_typewriter_1910',
    characterId: 'antique_typewriter_1910',
    name: 'Save Room 1996',
    tagline: 'Mansion Typewriter · Ink Ribbon 1996',
    cost: 120,
    promoCode: 'SAVEROOM-96',
    recommendedSwitch: 'typewriter_classic',
    caseBg: '#232024',
    caseBorder: '#8B2635',
    plateBg: '#141215',
    alphaKeyBg: '#E6DEC8',
    alphaKeyText: '#1A1719',
    modKeyBg: '#5C1B24',
    modKeyText: '#F4EBDD',
    accentKeyBg: '#B8333D',
    accentKeyText: '#FFFFFF',
    underglowColor: '#B8333D',
    deskmatAccent: '#B8333D',
    finisherColor: '#F5C84C',
    vfx: { accentColor: '#F5C84C', trailStyle: 'ink' },
  },
  {
    id: 'mansion_ivory_brass',
    ownerCharacterId: 'antique_typewriter_1910',
    characterId: 'antique_typewriter_1910',
    name: 'Royal Ivory & Brass',
    tagline: 'Mansion Typewriter · Royal Cream Brass',
    cost: 95,
    recommendedSwitch: 'typewriter_classic',
    caseBg: '#EAE0CE',
    caseBorder: '#B88928',
    plateBg: '#C4B399',
    alphaKeyBg: '#FFFFFF',
    alphaKeyText: '#1F1B18',
    modKeyBg: '#998468',
    modKeyText: '#FFFFFF',
    accentKeyBg: '#8CCF8A',
    accentKeyText: '#181822',
    underglowColor: '#F5C84C',
    deskmatAccent: '#F5C84C',
    finisherColor: '#F5C84C',
    vfx: { accentColor: '#F5C84C', trailStyle: 'gold' },
  },
  {
    id: 'mansion_mahogany_1910',
    ownerCharacterId: 'antique_typewriter_1910',
    characterId: 'antique_typewriter_1910',
    name: 'Obsidian Filigree',
    tagline: 'Mansion Typewriter · Engraved Charcoal',
    cost: 85,
    recommendedSwitch: 'typewriter_classic',
    caseBg: '#18161A',
    caseBorder: '#D4A838',
    plateBg: '#0E0D10',
    alphaKeyBg: '#29242C',
    alphaKeyText: '#F4EBDD',
    modKeyBg: '#3D3542',
    modKeyText: '#F5C84C',
    accentKeyBg: '#D4A838',
    accentKeyText: '#181822',
    underglowColor: '#D4A838',
    deskmatAccent: '#F5C84C',
    finisherColor: '#D4A838',
    vfx: { accentColor: '#F5C84C', trailStyle: 'gold' },
  },

  // 7. Kalkulator Kasir 2005 (3 exclusive skins)
  {
    id: 'kalkulator_raksasa',
    ownerCharacterId: 'calc_2005',
    characterId: 'calc_2005',
    name: 'Kasir Klasik 2005',
    tagline: 'Calculator Chassis · Solar Display',
    cost: 65,
    caseBg: '#3D4442',
    caseBorder: '#181822',
    plateBg: '#292F2D',
    alphaKeyBg: '#F4EBDD',
    alphaKeyText: '#181822',
    modKeyBg: '#5C6662',
    modKeyText: '#FFFFFF',
    accentKeyBg: '#FF8B3D',
    accentKeyText: '#181822',
    underglowColor: '#FF8B3D',
    deskmatAccent: '#FF8B3D',
    finisherColor: '#FF8B3D',
    vfx: { accentColor: '#FF8B3D', trailStyle: 'gold' },
  },
  {
    id: 'calc_solar_mint',
    ownerCharacterId: 'calc_2005',
    characterId: 'calc_2005',
    name: 'Mint Retro LCD',
    tagline: 'Calculator Chassis · Mint Register',
    cost: 45,
    caseBg: '#3A7D6C',
    caseBorder: '#8CCF8A',
    plateBg: '#265448',
    alphaKeyBg: '#F2FFF9',
    alphaKeyText: '#142B24',
    modKeyBg: '#4FA38D',
    modKeyText: '#FFFFFF',
    accentKeyBg: '#F5C84C',
    accentKeyText: '#181822',
    underglowColor: '#8CCF8A',
    deskmatAccent: '#8CCF8A',
    finisherColor: '#8CCF8A',
    vfx: { accentColor: '#8CCF8A', trailStyle: 'gold' },
  },
  {
    id: 'calc_clear_90s',
    ownerCharacterId: 'calc_2005',
    characterId: 'calc_2005',
    name: 'Kasir Sultan Emas',
    tagline: 'Calculator Chassis · Brushed Bullion',
    cost: 55,
    caseBg: '#3B2B14',
    caseBorder: '#F5C84C',
    plateBg: '#24190A',
    alphaKeyBg: '#FFF4D2',
    alphaKeyText: '#2A1B08',
    modKeyBg: '#8A6724',
    modKeyText: '#FFF8E1',
    accentKeyBg: '#F5C84C',
    accentKeyText: '#181822',
    underglowColor: '#F5C84C',
    deskmatAccent: '#F5C84C',
    finisherColor: '#F5C84C',
    vfx: { accentColor: '#F5C84C', trailStyle: 'gold' },
  },
];

export const ARENA_BACKGROUNDS: ArenaBackground[] = DESKMATS;

export const KEYBOARD_CHARACTERS: KeyboardCharacter[] = [
  {
    id: 'classic_office_tkl',
    name: 'Keyboard Kantor TKL Klasik',
    shortName: 'Kantor TKL',
    category: 'classic',
    isStarter: true,
    cost: 0,
    skinId: 'office_matte_black',
    shape: 'office_tkl',
    switchName: 'Standard Tactile',
    switchFreqLabel: '100Hz',
    switchProfile: 'tactile_brown',
    traitTitle: {
      id: 'Standar Turnamen 100%',
      en: '100% Tournament Baseline',
    },
    traitDesc: {
      id: 'Keyboard TKL polos tanpa lampu RGB; 100% stat standar tanpa penalti HP, Jurus, maupun Tameng.',
      en: 'Clean RGB-free TKL office board; 100% baseline stats with zero HP, Ult, or Shield penalties.',
    },
    pros: CHARACTER_BALANCE.classic_office_tkl.pros,
    cons: CHARACTER_BALANCE.classic_office_tkl.cons,
    shotStyle: {
      id: 'Proyektil keycap presisi',
      en: 'Crisp keycap projectiles',
    },
    shieldName: {
      id: 'Standard ABS Cover',
      en: 'Standard ABS Cover',
    },
  },
  {
    id: 'laptop_chiclet_75',
    name: 'Keyboard Laptop Tipis 75%',
    shortName: 'Laptop 75%',
    category: 'classic',
    cost: 25,
    skinId: 'chiclet_silver_white',
    shape: 'laptop_chiclet',
    switchName: 'Scissor Chiclet',
    switchFreqLabel: '85Hz',
    switchProfile: 'linear_red',
    traitTitle: {
      id: 'Ketik Cepat Scissor',
      en: 'Snappy Scissor Travel',
    },
    traitDesc: {
      id: 'Tombol datar ultra-responsif: +12% DMG untuk kata pendek 3–4 huruf. (-8% Max HP)',
      en: 'Low-travel flat keys: +12% DMG on 3–4 letter short words. (-8% Max HP)',
    },
    pros: CHARACTER_BALANCE.laptop_chiclet_75.pros,
    cons: CHARACTER_BALANCE.laptop_chiclet_75.cons,
    shotStyle: {
      id: 'Bilah chiclet tipis cepat',
      en: 'Sleek chiclet blades',
    },
    shieldName: {
      id: 'Aluminum Unibody Shield',
      en: 'Aluminum Unibody Shield',
    },
  },
  {
    id: 'vintage_full_104',
    name: 'Keyboard Jadul Full-Size 104',
    shortName: 'Jadul 104',
    category: 'classic',
    cost: 35,
    skinId: 'full_104_cream',
    shape: 'full_104',
    switchName: 'Classic Clicky 104',
    switchFreqLabel: '165Hz',
    switchProfile: 'clicky_blue',
    traitTitle: {
      id: 'Rangka Baja 104-Tombol',
      en: '104-Key Steel Frame',
    },
    traitDesc: {
      id: 'Bodi kantor penuh dengan Numpad: +10% Max HP Blok Kiri & Kanan. (-10% kecepatan isi Jurus)',
      en: 'Full-size chassis with Numpad: +10% Max HP on Left & Right Blocks. (-10% Ult fill rate)',
    },
    pros: CHARACTER_BALANCE.vintage_full_104.pros,
    cons: CHARACTER_BALANCE.vintage_full_104.cons,
    shotStyle: {
      id: 'Blok Numpad solid',
      en: 'Solid Numpad blocks',
    },
    shieldName: {
      id: 'Steel Backplate Shield',
      en: 'Steel Backplate Shield',
    },
  },
  {
    id: 'gaming_65_oled',
    name: 'Gaming 65% OLED',
    shortName: 'Gaming 65%',
    category: 'custom',
    cost: 35,
    skinId: 'cyberpunk_neon',
    shape: 'oled_65',
    switchName: 'Creamy Linear',
    switchFreqLabel: '120Hz',
    switchProfile: 'linear_red',
    traitTitle: {
      id: 'Layar OLED Pintar',
      en: 'Built-in WPM OLED',
    },
    traitDesc: {
      id: 'Menampilkan WPM & kombo langsung; tiap 5 kata mulus memberi +25% DMG. (-10% Max HP)',
      en: 'Live WPM & combo OLED; every 5 clean words deal +25% DMG. (-10% Max HP)',
    },
    pros: CHARACTER_BALANCE.gaming_65_oled.pros,
    cons: CHARACTER_BALANCE.gaming_65_oled.cons,
    shotStyle: {
      id: 'Peluru panah piksel',
      en: 'Pixel arrow bolts',
    },
    shieldName: {
      id: 'Neon Acrylic Shield',
      en: 'Neon Acrylic Shield',
    },
  },
  {
    id: 'true_split_rgb',
    name: 'True Split RGB',
    shortName: 'True Split',
    category: 'custom',
    cost: 50,
    skinId: 'industrial_metal',
    shape: 'true_split',
    switchName: 'Clacky Tactile',
    switchFreqLabel: '155Hz',
    switchProfile: 'tactile_brown',
    traitTitle: {
      id: 'Belah Dua Ergonomis',
      en: 'Dual Split Crossfire',
    },
    traitDesc: {
      id: 'Bodi terpisah kiri-kanan; +18% DMG di Blok Kiri & Kanan. (Cap Tameng 35%)',
      en: 'Dual halves; +18% DMG on Left & Right Blocks. (35% Shield cap)',
    },
    pros: CHARACTER_BALANCE.true_split_rgb.pros,
    cons: CHARACTER_BALANCE.true_split_rgb.cons,
    shotStyle: {
      id: 'Tembakan silang ganda',
      en: 'Dual crossfire shots',
    },
    shieldName: {
      id: 'Magnetic Center Shield',
      en: 'Magnetic Center Shield',
    },
  },
  {
    id: 'ergo_wave',
    name: 'Ergo Wave',
    shortName: 'Ergo Wave',
    category: 'custom',
    cost: 40,
    skinId: 'sakura_pastel',
    shape: 'ergo_wave',
    switchName: 'Silent Thock',
    switchFreqLabel: '95Hz',
    switchProfile: 'linear_red',
    traitTitle: {
      id: 'Benteng Gelombang',
      en: 'Cushion Deflector',
    },
    traitDesc: {
      id: 'Kapasitas Tameng +20% (cap 60%) & Tangkis Balik pantul 50%. (-10% DMG SERANG)',
      en: '+20% Shield cap (60%) & 50% Counter reflect. (-10% ATTACK DMG)',
    },
    pros: CHARACTER_BALANCE.ergo_wave.pros,
    cons: CHARACTER_BALANCE.ergo_wave.cons,
    shotStyle: {
      id: 'Gelombang energi simetris',
      en: 'Symmetric wave shots',
    },
    shieldName: {
      id: 'Cushioned Shield',
      en: 'Cushioned Shield',
    },
  },
  {
    id: 'maltron_3d',
    name: 'Maltron 3D',
    shortName: 'Maltron 3D',
    category: 'custom',
    cost: 80,
    promoCode: 'MALTRON-3D',
    skinId: 'gold_edition',
    shape: 'maltron_3d',
    switchName: 'Poppy Marble',
    switchFreqLabel: '175Hz',
    switchProfile: 'tactile_brown',
    traitTitle: {
      id: 'Trackball Tengah',
      en: 'Sculpted Trackball Core',
    },
    traitDesc: {
      id: 'Bar Jurus terisi ×1.15 lebih cepat di tiap kata. (Jatah Acak Kata 1x/fase)',
      en: '×1.15 faster Ult charge per word. (1 Word Reroll/phase)',
    },
    pros: CHARACTER_BALANCE.maltron_3d.pros,
    cons: CHARACTER_BALANCE.maltron_3d.cons,
    shotStyle: {
      id: 'Peluru trackball berputar',
      en: 'Spinning trackball shots',
    },
    shieldName: {
      id: 'Concave Shield',
      en: 'Concave Shield',
    },
  },
  {
    id: 'retro_typewriter_1985',
    name: 'Mesin Tik Retro 1985',
    shortName: 'Retro 1985',
    category: 'vintage',
    cost: 90,
    skinId: 'ibm_model_m',
    shape: 'typewriter_vintage',
    switchName: 'Buckling Spring',
    switchFreqLabel: '210Hz',
    switchProfile: 'clicky_blue',
    traitTitle: {
      id: 'Pegas Klasik 1985',
      en: 'Buckling Spring Ledger',
    },
    traitDesc: {
      id: '+$1 Dana per paket musuh hancur. (-10% kecepatan isi Bar Jurus)',
      en: '+$1 Cash per destroyed enemy packet. (-10% Ult charge rate)',
    },
    pros: CHARACTER_BALANCE.retro_typewriter_1985.pros,
    cons: CHARACTER_BALANCE.retro_typewriter_1985.cons,
    shotStyle: {
      id: 'Gumpalan kertas & pita tinta',
      en: 'Crumpled paper & ribbon shots',
    },
    shieldName: {
      id: 'Clear Plastic Dust Cover',
      en: 'Clear Plastic Dust Cover',
    },
  },
  {
    id: 'antique_typewriter_1910',
    name: 'Mesin Tik Antik 1910',
    shortName: 'Antik 1910',
    category: 'vintage',
    cost: 120,
    promoCode: 'SAVEROOM-96',
    skinId: 'save_room_typewriter',
    shape: 'typewriter_mansion',
    switchName: 'Iron Typebar + "TING!"',
    switchFreqLabel: 'Bel Besi',
    switchProfile: 'typewriter_classic',
    traitTitle: {
      id: 'Hentakan Tuas Besi',
      en: 'Heavy Typebar Strike',
    },
    traitDesc: {
      id: 'Kata panjang 7+ huruf: +40% DMG & suara bel besi. (-15% Max HP)',
      en: '7+ letter words deal +40% DMG with iron bell chime. (-15% Max HP)',
    },
    pros: CHARACTER_BALANCE.antique_typewriter_1910.pros,
    cons: CHARACTER_BALANCE.antique_typewriter_1910.cons,
    shotStyle: {
      id: 'Stempel tinta besi',
      en: 'Iron ink stamp shots',
    },
    shieldName: {
      id: 'Vintage Brass Cage Shield',
      en: 'Vintage Brass Cage Shield',
    },
  },
  {
    id: 'calc_2005',
    name: 'Kalkulator Kasir 2005',
    shortName: 'Kasir 2005',
    category: 'vintage',
    cost: 65,
    skinId: 'kalkulator_raksasa',
    shape: 'calculator',
    switchName: 'Rubber Keypad',
    switchFreqLabel: '130Hz',
    switchProfile: 'linear_red',
    traitTitle: {
      id: 'Buku Kas Bengkel',
      en: 'Cashier Ledger Bonus',
    },
    traitDesc: {
      id: 'Mulai dengan +$4 Dana ($10 awal) & maks bunga +$7. (Tangkis Balik 30%)',
      en: 'Start with $10 Cash (+$4) & +$7 max interest. (30% Parry reflect)',
    },
    pros: CHARACTER_BALANCE.calc_2005.pros,
    cons: CHARACTER_BALANCE.calc_2005.cons,
    shotStyle: {
      id: 'Struk belanja & koin piksel',
      en: 'Receipt & coin shots',
    },
    shieldName: {
      id: 'Glass Register Cover',
      en: 'Glass Register Cover',
    },
  },
];

export function getCharacterShortName(char: KeyboardCharacter): string {
  return char.shortName || char.name;
}

export const PROMO_CODES: Record<
  string,
  { skinId: SkinId; characterId?: KeyboardCharacter['id']; bonusCoins: number; label: string }
> = {
  'SAVEROOM-96': {
    skinId: 'save_room_typewriter',
    characterId: 'antique_typewriter_1910',
    bonusCoins: 25,
    label: 'Mesin Tik Antik 1910 + 25 Koin Bengkel',
  },
  'MALTRON-3D': {
    skinId: 'gold_edition',
    characterId: 'maltron_3d',
    bonusCoins: 25,
    label: 'Maltron 3D + 25 Koin Bengkel',
  },
  'NOIR-KEEB': {
    skinId: 'noir_keeb',
    bonusCoins: 20,
    label: 'Noir Stealth Edition + 20 Koin Bengkel',
  },
  'WARNET-05': {
    skinId: 'warnet_2008',
    bonusCoins: 30,
    label: 'Warnet Keramat 2008 + 30 Koin Bengkel',
  },
  'KEYCHRON-88': {
    skinId: 'keychron_88',
    bonusCoins: 20,
    label: 'Keychron 88 Edition + 20 Koin Bengkel',
  },
};

export function enemyMaxHp(stage: number, league: LeagueId = 'standard'): number {
  const s = Math.max(1, stage);
  const bossMult = s % 3 === 0 ? RIVAL_HP_BASE.bossMult : 1.0;
  return Math.round(
    RIVAL_HP_BASE.main *
      Math.pow(RIVAL_HP_BASE.stageGrowth, s - 1) *
      LEAGUE_HP_MULT[league] *
      bossMult
  );
}

export function rivalBlockHps(
  stage: number,
  league: LeagueId = 'standard',
  is2v2 = false
): {
  leftMax: number;
  mainMax: number;
  rightMax: number;
} {
  const s = Math.max(1, stage);
  const bossMult = s % 3 === 0 ? RIVAL_HP_BASE.bossMult : 1.0;
  const modeMult = is2v2 ? RIVAL_HP_BASE.is2v2Mult : 1.0;
  const leagueMult = LEAGUE_HP_MULT[league];
  const growth = Math.pow(RIVAL_HP_BASE.stageGrowth, s - 1);
  const side = Math.round(RIVAL_HP_BASE.side * growth * leagueMult * bossMult * modeMult);
  const main = Math.round(RIVAL_HP_BASE.main * growth * leagueMult * bossMult * modeMult);
  return { leftMax: side, mainMax: main, rightMax: side };
}

export function playerMaxHpFormula(
  stage: number,
  baseHpMod: number,
  hasKonslet: boolean,
  maxHpBonusPct = 0
): number {
  const s = Math.max(1, stage);
  return Math.max(
    80,
    Math.round(
      PLAYER_HP_BASE.main1v1 *
        Math.pow(PLAYER_HP_BASE.stageGrowth, s - 1) *
        baseHpMod *
        (hasKonslet ? 0.8 : 1.0) *
        (1 + maxHpBonusPct)
    )
  );
}

export function playerBlockHps(
  stage: number,
  baseHpMod: number,
  hasKonslet: boolean,
  maxHpBonusPct = 0,
  is2v2 = false,
  sideHpMod = 1.0
): { leftMax: number; mainMax: number; rightMax: number } {
  const s = Math.max(1, stage);
  const mult =
    Math.pow(PLAYER_HP_BASE.stageGrowth, s - 1) *
    baseHpMod *
    (hasKonslet ? 0.8 : 1.0) *
    (1 + maxHpBonusPct);
  const baseSide = is2v2 ? PLAYER_HP_BASE.side2v2 : PLAYER_HP_BASE.side1v1;
  const baseMain = is2v2 ? PLAYER_HP_BASE.main2v2 : PLAYER_HP_BASE.main1v1;
  const side = Math.max(40, Math.round(baseSide * mult * sideHpMod));
  const main = Math.max(80, Math.round(baseMain * mult));
  return { leftMax: side, mainMax: main, rightMax: side };
}

export function enemyDamageScale(stage: number): number {
  return Math.pow(PACKET_DMG_STAGE_GROWTH, Math.max(0, stage - 1));
}

export function getPacketTravelMs(league: LeagueId): number {
  if (league === 'beginner') return 9000;
  if (league === 'pro') return 4800;
  return 6500;
}

export function getWordTravelMs(
  wordLength: number,
  league: LeagueId
): number {
  const len = Math.max(2, wordLength);
  if (league === 'beginner') return 6500 + len * 550;
  if (league === 'pro') return 3500 + len * 300;
  return 4800 + len * 400;
}

export function getStageLabel(stage: number, lang: Language): string {
  const s = Math.max(1, stage);
  const sector = Math.ceil(s / 3);
  const sub = ((s - 1) % 3) + 1;
  if (sub === 3) {
    return lang === 'id' ? `Babak ${sector} · Boss 3/3` : `Sector ${sector} · Boss 3/3`;
  }
  return lang === 'id'
    ? `Babak ${sector} · Tahap ${sub}/3`
    : `Sector ${sector} · Stage ${sub}/3`;
}

export const MAX_SKILL_SLOTS = 4;
export const ROUND_DURATION_SECONDS = 45;
export const BUY_PHASE_SECONDS = 20;
export const TEAM_2V2_MAIN_HP = PLAYER_HP_BASE.main2v2;
export const PROJECTILE_TRAVEL_MS = 850;
export const DISRUPTION_DURATION_MS = DISRUPTION_TIMERS.blind_spot;
export const DISRUPTION_IMMUNITY_MS = DISRUPTION_TIMERS.immunityMs;
export const GUARD_DECAY_INTERVAL_MS = 2500;
export const GUARD_DECAY_AMOUNT = 2;
