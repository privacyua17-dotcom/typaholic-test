import { AvatarFrameId, AvatarId, Language, PlayerProfile } from '../types/game';

export const CUSTOM_AVATAR_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export const CUSTOM_AVATAR_STORAGE_MAX_LEN = 32000;
export const CUSTOM_AVATAR_LAN_MAX_LEN = 28000;

export function sanitizeCustomAvatarDataUrl(
  val: unknown,
  maxLen: number = CUSTOM_AVATAR_STORAGE_MAX_LEN
): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  if (!CUSTOM_AVATAR_REGEX.test(trimmed)) return null;
  return trimmed;
}

export interface AvatarBgSwatch {
  id: string;
  hex: string;
  label: Record<Language, string>;
}

export const AVATAR_BG_COLORS: AvatarBgSwatch[] = [
  { id: 'slate', hex: '#1B2030', label: { id: 'Abu Gelap', en: 'Dark Slate' } },
  { id: 'ocean', hex: '#122E3D', label: { id: 'Biru Laut', en: 'Ocean Teal' } },
  { id: 'plum', hex: '#2B1938', label: { id: 'Ungu Malam', en: 'Night Plum' } },
  { id: 'moss', hex: '#172E22', label: { id: 'Hijau Lumut', en: 'Studio Moss' } },
  { id: 'amber', hex: '#382510', label: { id: 'Cokelat Kayu', en: 'Warm Amber' } },
  { id: 'rose', hex: '#3A1926', label: { id: 'Mawar Senja', en: 'Dusk Rose' } },
];

export const VALID_AVATAR_BG_HEX = new Set(AVATAR_BG_COLORS.map((c) => c.hex.toLowerCase()));

export function sanitizeAvatarBgColor(val: unknown): string {
  if (typeof val === 'string') {
    const clean = val.trim().toLowerCase();
    if (VALID_AVATAR_BG_HEX.has(clean)) {
      return AVATAR_BG_COLORS.find((c) => c.hex.toLowerCase() === clean)?.hex || '#1B2030';
    }
  }
  return '#1B2030';
}

export interface AvatarMeta {
  id: AvatarId;
  name: Record<Language, string>;
  starter?: boolean;
  coinCost?: number;
  unlockHint: Record<Language, string>;
  checkUnlock?: (p: PlayerProfile) => boolean;
}

export const AVATAR_CATALOG: AvatarMeta[] = [
  {
    id: 'cat_cool',
    name: { id: 'Kucing Santai', en: 'Cool Cat' },
    starter: true,
    unlockHint: { id: 'Gratis (Bawaan)', en: 'Free Starter' },
  },
  {
    id: 'cat_happy',
    name: { id: 'Kucing Ceria', en: 'Happy Cat' },
    starter: true,
    unlockHint: { id: 'Gratis (Bawaan)', en: 'Free Starter' },
  },
  {
    id: 'penguin_king',
    name: { id: 'Raja Penguin', en: 'Penguin King' },
    starter: true,
    unlockHint: { id: 'Gratis (Bawaan)', en: 'Free Starter' },
  },
  {
    id: 'duck_code',
    name: { id: 'Bebek Koding', en: 'Code Duck' },
    coinCost: 40,
    unlockHint: { id: 'Capai 45+ WPM atau 40 Koin', en: '45+ WPM or 40 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 45,
  },
  {
    id: 'shiba_thock',
    name: { id: 'Shiba Thock', en: 'Thock Shiba' },
    coinCost: 55,
    unlockHint: { id: 'Menang 3 duel atau 55 Koin', en: '3 wins or 55 Coins' },
    checkUnlock: (p) => (p.totalWins || 0) >= 3,
  },
  {
    id: 'fox_cyber',
    name: { id: 'Rubah Neon', en: 'Cyber Fox' },
    coinCost: 70,
    unlockHint: { id: 'Capai 60+ WPM atau 70 Koin', en: '60+ WPM or 70 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 60,
  },
  {
    id: 'owl_night',
    name: { id: 'Burung Hantu', en: 'Night Owl' },
    coinCost: 65,
    unlockHint: { id: 'Tembus Stage 3+ atau 65 Koin', en: 'Stage 3+ or 65 Coins' },
    checkUnlock: (p) => (p.bestEndlessStage || 0) >= 3,
  },
  {
    id: 'bot_solder',
    name: { id: 'Robot Solder', en: 'Solder Bot' },
    coinCost: 80,
    unlockHint: { id: 'Rakit 3 Hybrid atau 80 Koin', en: '3 Hybrids or 80 Coins' },
    checkUnlock: (p) => (p.discoveredMerges?.length || 0) >= 3,
  },
  {
    id: 'cat_glitch',
    name: { id: 'Kucing Glitch', en: 'Glitch Cat' },
    coinCost: 95,
    unlockHint: { id: 'Capai 75+ WPM atau 95 Koin', en: '75+ WPM or 95 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 75,
  },
  {
    id: 'dragon_switch',
    name: { id: 'Naga Switch', en: 'Switch Dragon' },
    coinCost: 110,
    unlockHint: { id: 'Tembus Stage 5+ atau 110 Koin', en: 'Stage 5+ or 110 Coins' },
    checkUnlock: (p) => (p.bestEndlessStage || 0) >= 5,
  },
  {
    id: 'knight_cherry',
    name: { id: 'Ksatria Cherry', en: 'Cherry Knight' },
    coinCost: 120,
    unlockHint: { id: 'Menang 10 duel atau 120 Koin', en: '10 wins or 120 Coins' },
    checkUnlock: (p) => (p.totalWins || 0) >= 10,
  },
  {
    id: 'crown_endgame',
    name: { id: 'Mahkota Endgame', en: 'Endgame Crown' },
    coinCost: 160,
    unlockHint: { id: '95+ WPM, Stage 8+, atau 160 Koin', en: '95+ WPM, Stage 8+, or 160 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 95 || (p.bestEndlessStage || 0) >= 8,
  },
];

export const VALID_AVATAR_IDS = new Set<AvatarId>(AVATAR_CATALOG.map((a) => a.id));
export const STARTER_AVATAR_IDS: AvatarId[] = AVATAR_CATALOG.filter((a) => a.starter).map(
  (a) => a.id
);

export interface AvatarFrameMeta {
  id: AvatarFrameId;
  name: Record<Language, string>;
  starter?: boolean;
  coinCost?: number;
  accentColor: string;
  unlockHint: Record<Language, string>;
  checkUnlock?: (p: PlayerProfile) => boolean;
}

export const AVATAR_FRAMES: AvatarFrameMeta[] = [
  {
    id: 'frame_basic',
    name: { id: 'Polos Klasik', en: 'Classic Matte' },
    starter: true,
    accentColor: '#64748B',
    unlockHint: { id: 'Gratis (Bawaan)', en: 'Free Starter' },
  },
  {
    id: 'frame_cyan_led',
    name: { id: 'LED Cyan', en: 'Cyan LED' },
    coinCost: 35,
    accentColor: '#57DCE0',
    unlockHint: { id: 'Capai Level 2 atau 35 Koin', en: 'Level 2 or 35 Coins' },
    checkUnlock: (p) => (p.level || 1) >= 2,
  },
  {
    id: 'frame_brass_pcb',
    name: { id: 'Jalur PCB Emas', en: 'Brass PCB' },
    coinCost: 60,
    accentColor: '#F5C84C',
    unlockHint: { id: 'Rakit 2 Hybrid atau 60 Koin', en: '2 Hybrids or 60 Coins' },
    checkUnlock: (p) => (p.discoveredMerges?.length || 0) >= 2,
  },
  {
    id: 'frame_cat_ears',
    name: { id: 'Telinga Kucing', en: 'Cat Ears' },
    coinCost: 75,
    accentColor: '#FF9159',
    unlockHint: { id: 'Menang 3 duel atau 75 Koin', en: '3 wins or 75 Coins' },
    checkUnlock: (p) => (p.totalWins || 0) >= 3,
  },
  {
    id: 'frame_sakura_blossom',
    name: { id: 'Kelopak Sakura', en: 'Sakura Blossom' },
    coinCost: 85,
    accentColor: '#FF91B5',
    unlockHint: { id: 'Capai 55+ WPM atau 85 Koin', en: '55+ WPM or 85 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 55,
  },
  {
    id: 'frame_cyber_glitch',
    name: { id: 'Glitch Neon', en: 'Cyber Glitch' },
    coinCost: 110,
    accentColor: '#A98BEF',
    unlockHint: { id: 'Capai 75+ WPM atau 110 Koin', en: '75+ WPM or 110 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 75,
  },
  {
    id: 'frame_rank_sync',
    name: { id: 'Bingkai Rank', en: 'Rank Sync' },
    coinCost: 90,
    accentColor: '#8CCF8A',
    unlockHint: { id: 'Menang 1 Ranked atau 90 Koin', en: '1 Ranked win or 90 Coins' },
    checkUnlock: (p) => (p.rankedWins || 0) >= 1,
  },
  {
    id: 'frame_endgame_prismatic',
    name: { id: 'Prismatik Endgame', en: 'Prismatic Endgame' },
    coinCost: 180,
    accentColor: '#F5C84C',
    unlockHint: { id: '90+ WPM, Stage 8+, atau 180 Koin', en: '90+ WPM, Stage 8+, or 180 Coins' },
    checkUnlock: (p) => (p.bestWpm || 0) >= 90 || (p.bestEndlessStage || 0) >= 8,
  },
];

export const VALID_AVATAR_FRAME_IDS = new Set<AvatarFrameId>(AVATAR_FRAMES.map((f) => f.id));
export const STARTER_FRAME_IDS: AvatarFrameId[] = ['frame_basic'];

export function evaluateAvatarAndFrameUnlocks(profile: PlayerProfile): {
  unlockedAvatars: AvatarId[];
  unlockedAvatarFrames: AvatarFrameId[];
  newlyUnlockedAvatars: AvatarId[];
  newlyUnlockedFrames: AvatarFrameId[];
} {
  const avSet = new Set<AvatarId>([
    ...STARTER_AVATAR_IDS,
    ...((profile.unlockedAvatars || []).filter((id) => VALID_AVATAR_IDS.has(id))),
  ]);
  const frSet = new Set<AvatarFrameId>([
    ...STARTER_FRAME_IDS,
    ...((profile.unlockedAvatarFrames || []).filter((id) => VALID_AVATAR_FRAME_IDS.has(id))),
  ]);

  const newlyUnlockedAvatars: AvatarId[] = [];
  for (const av of AVATAR_CATALOG) {
    if (!avSet.has(av.id) && av.checkUnlock?.(profile)) {
      avSet.add(av.id);
      newlyUnlockedAvatars.push(av.id);
    }
  }

  const newlyUnlockedFrames: AvatarFrameId[] = [];
  for (const fr of AVATAR_FRAMES) {
    if (!frSet.has(fr.id) && fr.checkUnlock?.(profile)) {
      frSet.add(fr.id);
      newlyUnlockedFrames.push(fr.id);
    }
  }

  return {
    unlockedAvatars: Array.from(avSet),
    unlockedAvatarFrames: Array.from(frSet),
    newlyUnlockedAvatars,
    newlyUnlockedFrames,
  };
}
