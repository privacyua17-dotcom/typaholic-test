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
} from '../types/game';

export const CATEGORY_LABELS: Record<SkillCategory, { tag: string; label: Record<Language, string>; color: string }> = {
  SWITCH: {
    tag: 'SWITCH',
    label: { id: 'Switch', en: 'Switch' },
    color: '#57DCE0',
  },
  MOD_PCB: {
    tag: 'MOD PCB',
    label: { id: 'Mod PCB', en: 'PCB Mod' },
    color: '#8CCF8A',
  },
  AKSESORI: {
    tag: 'AKSESORI',
    label: { id: 'Aksesori', en: 'Accessory' },
    color: '#FF91B5',
  },
  MOD_KEYCAP: {
    tag: 'MOD KEYCAP',
    label: { id: 'Mod Keycap', en: 'Keycap Mod' },
    color: '#A98BEF',
  },
  HYBRID: {
    tag: 'HYBRID',
    label: { id: 'Hybrid Merge', en: 'Hybrid Merge' },
    color: '#F5C84C',
  },
};

export const RARITY_STYLES: Record<
  SkillRarity,
  {
    label: string;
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
      id: 'Kata pendek (3–4 huruf) mendapat +1.5 pengali DMG.',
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
      id: 'Kata berawalan K, S, P, atau C mendapat +1.5 pengali DMG.',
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
];

export const DISRUPTION_INFO: Record<
  DisruptionType,
  { name: string; badge: string; desc: Record<Language, string> }
> = {
  blind_spot: {
    name: 'Tinta Buta',
    badge: 'TINTA',
    desc: {
      id: '1 huruf tengah tampil "?" selama 4.5 detik (tetap diketik normal).',
      en: '1 middle letter displays as "?" for 4.5s (still typed normally).',
    },
  },
  overheat: {
    name: 'Panas Berlebih',
    badge: 'PANAS',
    desc: {
      id: 'Typo membakar 4 HP PCB selama 4.5 detik.',
      en: 'Typos burn 4 PCB HP for 4.5s.',
    },
  },
  glare: {
    name: 'Silau',
    badge: 'SILAU',
    desc: {
      id: 'Paket non-target meredup ke opasitas 40% selama 3 detik.',
      en: 'Non-targeted packets dim to 40% opacity for 3s.',
    },
  },
};

export const BOSS_BLINDS: BossBlind[] = [
  {
    id: 'rattling_spacebar',
    name: 'Spasi Longgar',
    badge: 'SPASI',
    description: {
      id: 'Acak Kata (SPASI) memotong -$2 Dana tiap dipakai.',
      en: 'Reroll Words (SPACE) costs -$2 Cash per use.',
    },
  },
  {
    id: 'cat_on_keeb',
    name: 'Kucing Oren Naik Meja',
    badge: 'MEONG',
    description: {
      id: '1 kartu aksi tertutup cakar kucing sampai kamu menghancurkan 1 paket.',
      en: '1 action card is covered by a cat paw until you destroy 1 packet.',
    },
  },
  {
    id: 'the_coda',
    name: 'Kunci Jalur',
    badge: 'KUNCI',
    description: {
      id: 'Pindah fokus kartu manual (tombol 1–2) dinonaktifkan.',
      en: 'Manual card focus switching (keys 1–2) is disabled.',
    },
  },
  {
    id: 'lamp_flicker',
    name: 'Lampu Bengkel Kedip',
    badge: 'KEDIP',
    description: {
      id: 'Tiap 7 detik lampu bengkel meredup 1.2 detik (kata tetap terbaca).',
      en: 'Every 7s the workshop lights dim for 1.2s (target words stay glowing).',
    },
  },
  {
    id: 'kopi_tumpah',
    name: 'Kopi Tumpah',
    badge: 'KOPI',
    description: {
      id: 'Paket dengan >= 3 huruf vokal melaju 15% lebih cepat.',
      en: 'Packets containing >= 3 vowels travel 15% faster.',
    },
  },
  {
    id: 'overheat_boss',
    name: 'Ruang Server Panas',
    badge: 'PANAS+',
    description: {
      id: 'Setiap typo yang tidak tertahan membakar 4 HP PCB Utama.',
      en: 'Every unshielded typo burns 4 Main PCB HP.',
    },
  },
];

export const KEYBOARD_SKINS: KeyboardSkin[] = [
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
    id: 'gaming_65_oled',
    name: 'Gaming 65% OLED',
    isStarter: true,
    cost: 0,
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
      en: '+20% Shield cap (60%) & 50% Counter reflect. (-10% SERANG DMG)',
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
      en: '×1.15 faster Jurus charge per word. (1 Word Reroll/phase)',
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
      en: '+$1 Cash per destroyed enemy packet. (-10% Jurus charge rate)',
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
  is2v2 = false
): { leftMax: number; mainMax: number; rightMax: number } {
  const s = Math.max(1, stage);
  const mult =
    Math.pow(PLAYER_HP_BASE.stageGrowth, s - 1) *
    baseHpMod *
    (hasKonslet ? 0.8 : 1.0) *
    (1 + maxHpBonusPct);
  const baseSide = is2v2 ? PLAYER_HP_BASE.side2v2 : PLAYER_HP_BASE.side1v1;
  const baseMain = is2v2 ? PLAYER_HP_BASE.main2v2 : PLAYER_HP_BASE.main1v1;
  const side = Math.max(40, Math.round(baseSide * mult));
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
