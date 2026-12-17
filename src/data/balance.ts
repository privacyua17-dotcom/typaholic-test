import {
  BossBlindId,
  KeyboardCharacterId,
  Language,
  LeagueId,
} from '../types/game';
import type { SiegePacketKind } from '../engine/rivalAI';

export const LEAGUE_HP_MULT: Record<LeagueId, number> = {
  beginner: 1.0,
  standard: 1.25,
  pro: 1.5,
};

export const LEAGUE_PACKET_DMG_MULT: Record<LeagueId, number> = {
  beginner: 0.78,
  standard: 1.0,
  pro: 1.12,
};

export const RIVAL_HP_BASE = {
  side: 100,
  main: 220,
  stageGrowth: 1.22,
  bossMult: 1.15,
  is2v2Mult: 1.25,
} as const;

export const PLAYER_HP_BASE = {
  side1v1: 110,
  main1v1: 240,
  side2v2: 120,
  main2v2: 360,
  stageGrowth: 1.15,
} as const;

export const PACKET_BASE_DAMAGE: Record<SiegePacketKind, number> = {
  standard: 18,
  rush: 14,
  jammer: 15,
  doubleshot: 22,
  giant: 30,
  gold_keycap: 0,
};

export const PACKET_DMG_STAGE_GROWTH = 1.18;

export const RIVAL_GUARD_CHANCE = 0.2;
export const RIVAL_GUARD_RATIO = 0.08;
export const RIVAL_GUARD_CAP_RATIO = 0.5;

export const JURUS_GAUGE = {
  short: 6,
  shortClean: 8,
  standard: 10,
  standardClean: 13,
  complex: 16,
  complexClean: 20,
  tangkis: 5,
  parryBonus: 18,
  overheatTypoPenalty: 5,
  aiActionGain: 9,
  maltronMult: 1.15,
  max: 100,
} as const;

export const JURUS_COOLDOWN_MS = 12000;
export const TANGKIS_COOLDOWN_MS = 5000;
export const TANGKIS_PARRY_COOLDOWN_MS = 3500;

export const SIGNATURE_JURUS_NAMES: Record<KeyboardCharacterId, Record<Language, string>> = {
  classic_office_tkl: { id: 'BARISAN TOMBOL KANTOR', en: 'TKL OFFICE VOLLEY' },
  laptop_chiclet_75: { id: 'SAYATAN CHICLET KILAT', en: 'CHICLET HYPER SLASH' },
  vintage_full_104: { id: 'GELOMBANG NUMPAD 104', en: '104 NUMPAD SURGE' },
  gaming_65_oled: { id: 'LASER NEON TRIPLE', en: 'NEON TRIPLE LASER' },
  true_split_rgb: { id: 'TEMBAKAN SILANG SPLIT', en: 'CROSSFIRE SPLIT BEAM' },
  ergo_wave: { id: 'GELOMBANG SONIK ERGO', en: 'ERGO WAVE ARC' },
  maltron_3d: { id: 'TRACKBALL TURBO 3D!', en: 'TRACKBALL TURBO!' },
  retro_typewriter_1985: { id: 'MANUSKRIP TING! 1985', en: '1985 CARRIAGE TING!' },
  antique_typewriter_1910: { id: 'GELOMBANG TINTA 1910', en: '1910 INK MANUSCRIPT' },
  calc_2005: { id: 'BADAI STRUK 9999!', en: '9999! RECEIPT STORM' },
};

export const JURUS_DAMAGE = {
  avgCount: 5,
  mult: 2.0,
  minBase: 45,
  stageGrowth: 1.18,
  guardBreak: 1.35,
  duoOverclockMult: 1.25,
} as const;

export const SERANG_COOLDOWN_MS = 2500;
export const TYPO_IFRAME_MS = 180;

export const SHOT_TRAVEL_MS = {
  serang: 1100,
  packetCounter: 600,
  reflect: 600,
} as const;

export const BOT_INTERCEPT = {
  wpmOffset: 20,
  wpmDiv: 200,
  minChance: 0.05,
  maxChance: 0.35,
  longWordThreshold: 6,
  longWordChanceScale: 0.6,
  rivalJurusGain: 9,
} as const;

export const DISRUPTION_TIMERS = {
  blind_spot: 4500,
  overheat: 4500,
  glare: 3000,
  immunityMs: 3500,
} as const;

export const BOSS_CYCLE: BossBlindId[] = [
  'rattling_spacebar',
  'cat_on_keeb',
  'the_coda',
  'lamp_flicker',
  'kopi_tumpah',
  'overheat_boss',
];

export interface CharacterBalanceSpec {
  id: KeyboardCharacterId;
  hpMult: number;
  sideHpMult: number;
  maxFlushes: number;
  shieldCapRatio: number;
  parryReflectRatio: number;
  jurusGainMult: number;
  serangDmgMult: number;
  shortWordDmgMult: number;
  longWordMult: number;
  sideLaneMult: number;
  streak5Mult: number;
  packetKillCash: number;
  startingCash: number;
  interestCap: number;
  pros: Record<Language, string>;
  cons: Record<Language, string>;
}

export const DEFAULT_PARRY_REFLECT_RATIO = 0.4;
export const DEFAULT_SHIELD_CAP_RATIO = 0.5;
export const DEFAULT_MAX_FLUSHES = 2;

export const CHARACTER_BALANCE: Record<KeyboardCharacterId, CharacterBalanceSpec> = {
  classic_office_tkl: {
    id: 'classic_office_tkl',
    hpMult: 1.0,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: 1.0,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Standar Turnamen 100% · Tanpa penalti HP, Jurus, maupun Tameng',
      en: '100% Pure Baseline · Zero tradeoffs on HP, Ultimate, or Shield cap',
    },
    cons: {
      id: 'Tidak ada bonus pasif khusus — murni adu kecepatan & akurasi',
      en: 'No special passive gimmick — pure typing speed & accuracy',
    },
  },
  laptop_chiclet_75: {
    id: 'laptop_chiclet_75',
    hpMult: 0.92,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: 1.0,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.12,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Tombol Scissor Datar: +12% DMG untuk kata pendek 3–4 huruf',
      en: 'Flat Scissor Keys: +12% DMG on snappy 3–4 letter short words',
    },
    cons: {
      id: 'Bodi aluminium ultra-tipis: Max HP seluruh blok -8%',
      en: 'Ultra-thin aluminum chassis: -8% Max HP across all blocks',
    },
  },
  vintage_full_104: {
    id: 'vintage_full_104',
    hpMult: 1.0,
    sideHpMult: 1.1,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: 0.9,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Rangka Baja 104-Tombol + Numpad: +10% Max HP Blok Kiri & Kanan',
      en: 'Full-Size 104 Steel Frame: +10% Max HP on Left & Right Blocks',
    },
    cons: {
      id: 'Tata letak kantor berat: Pengisian Bar Jurus -10% lebih pelan',
      en: 'Heavy full-size chassis: -10% slower Ultimate Bar charge rate',
    },
  },
  gaming_65_oled: {
    id: 'gaming_65_oled',
    hpMult: 0.9,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: 1.0,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.25,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Layar OLED WPM langsung · Tiap 5 kata mulus beruntun memberi +25% DMG',
      en: 'Live WPM OLED screen · Every 5th consecutive clean word deals +25% DMG',
    },
    cons: {
      id: 'Bodi 65% ringkas: Max HP seluruh blok -10%',
      en: 'Compact 65% chassis: -10% Max HP across all blocks',
    },
  },
  true_split_rgb: {
    id: 'true_split_rgb',
    hpMult: 1.0,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.35,
    parryReflectRatio: 0.4,
    jurusGainMult: 1.0,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.18,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Bodi terbelah kiri-kanan: +18% DMG di jalur Blok Kiri & Blok Kanan',
      en: 'Dual split halves: +18% DMG on Left & Right Block lanes',
    },
    cons: {
      id: 'Tanpa rangka tengah: Kapasitas Tameng maksimal turun ke 35% (standar 50%)',
      en: 'No center stabilizer: Max Shield cap reduced to 35% (standard 50%)',
    },
  },
  ergo_wave: {
    id: 'ergo_wave',
    hpMult: 1.0,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.6,
    parryReflectRatio: 0.5,
    jurusGainMult: 1.0,
    serangDmgMult: 0.9,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Kapasitas Tameng +20% (cap 60%) & Tangkis Balik memantul 50% (standar 40%)',
      en: '+20% Shield cap (60% max) & Counter-Parry reflects 50% DMG (std 40%)',
    },
    cons: {
      id: 'Fokus ergonomis bertahan: Damage kartu SERANG -10%',
      en: 'Defensive posture: SERANG action card damage -10%',
    },
  },
  maltron_3d: {
    id: 'maltron_3d',
    hpMult: 1.0,
    sideHpMult: 1.0,
    maxFlushes: 1,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: JURUS_GAUGE.maltronMult,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Trackball tengah: Bar Jurus terisi ×1.15 lebih cepat di tiap kata',
      en: 'Center trackball: Ultimate Bar charges ×1.15 faster on every word',
    },
    cons: {
      id: 'Tata letak 3D cekung: Jatah Acak Kata [SPASI] hanya 1x per fase (standar 2x)',
      en: 'Deep sculpted layout: Only 1 Word Reroll [SPACE] per phase (std 2)',
    },
  },
  retro_typewriter_1985: {
    id: 'retro_typewriter_1985',
    hpMult: 1.0,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: 0.9,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 1,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Pegas Klasik 1985: +$1 Dana ekstra setiap menghancurkan paket musuh',
      en: '1985 Buckling Spring: +$1 bonus Cash per destroyed enemy packet',
    },
    cons: {
      id: 'Pegas berat mekanik: Pengisian Bar Jurus -10% lebih pelan',
      en: 'Heavy vintage springs: -10% slower Ultimate Bar charge rate',
    },
  },
  antique_typewriter_1910: {
    id: 'antique_typewriter_1910',
    hpMult: 0.85,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.4,
    jurusGainMult: 1.0,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.4,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 6,
    interestCap: 5,
    pros: {
      id: 'Tuas Besi + Bel "TING!": Kata panjang 7+ huruf memberi +40% bonus DMG',
      en: 'Iron Typebar + Bell "TING!": 7+ letter words deal +40% bonus DMG',
    },
    cons: {
      id: 'Rangka antik 1910: Max HP seluruh blok -15%',
      en: 'Antique 1910 chassis: -15% Max HP across all blocks',
    },
  },
  calc_2005: {
    id: 'calc_2005',
    hpMult: 1.0,
    sideHpMult: 1.0,
    maxFlushes: 2,
    shieldCapRatio: 0.5,
    parryReflectRatio: 0.3,
    jurusGainMult: 1.0,
    serangDmgMult: 1.0,
    shortWordDmgMult: 1.0,
    longWordMult: 1.0,
    sideLaneMult: 1.0,
    streak5Mult: 1.0,
    packetKillCash: 0,
    startingCash: 10,
    interestCap: 7,
    pros: {
      id: 'Buku Kas Bengkel: Mulai dengan $10 Dana (+$4) & batas bunga tinggi (maks +$7)',
      en: 'Cashier Ledger: Start with $10 Cash (+$4) & higher interest cap (+$7 max)',
    },
    cons: {
      id: 'Tombol karet kasir: Pantulan Tangkis Balik hanya 30% (standar 40%)',
      en: 'Soft rubber keypad: Counter-Parry reflects only 30% (standard 40%)',
    },
  },
};

export function getCharacterBalance(id?: KeyboardCharacterId): CharacterBalanceSpec {
  if (id && CHARACTER_BALANCE[id]) return CHARACTER_BALANCE[id];
  return CHARACTER_BALANCE.classic_office_tkl;
}
