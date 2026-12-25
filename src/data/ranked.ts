import { DESKMATS } from './deskmats';
import { KEYBOARD_CHARACTERS } from './catalog';
import { Language, LeagueId, RankedOpponent } from '../types/game';

export type RankedTierId =
  | 'membran'
  | 'outemu_perunggu'
  | 'cherry_perak'
  | 'gateron_emas'
  | 'artisan_zamrud'
  | 'endgame_grandmaster';

export interface RankedTierSpec {
  id: RankedTierId;
  name: string;
  shortLabel: string;
  label: Record<Language, string>;
  shortLabelI18n: Record<Language, string>;
  minRp: number;
  maxRp: number | null; // null = uncapped top tier
  color: string;
  bgColor: string;
  borderColor: string;
  botMinWpm: number;
  botMaxWpm: number;
  league: LeagueId;
  desc: Record<Language, string>;
}

export const DEFAULT_RANK_POINTS = 150;

export const RANKED_TIERS: RankedTierSpec[] = [
  {
    id: 'membran',
    name: 'Membran',
    shortLabel: 'MEMBRAN',
    label: { id: 'Membran', en: 'Membrane' },
    shortLabelI18n: { id: 'MEMBRAN', en: 'MEMBRANE' },
    minRp: 0,
    maxRp: 299,
    color: '#A6A8B8',
    bgColor: '#252634',
    borderColor: '#7B7E91',
    botMinWpm: 22,
    botMaxWpm: 34,
    league: 'beginner',
    desc: {
      id: 'Tier pemula · Perlindungan 0 RP hilang saat kalah',
      en: 'Starter tier · 0 RP loss protection on defeat',
    },
  },
  {
    id: 'outemu_perunggu',
    name: 'Outemu Perunggu',
    shortLabel: 'PERUNGGU',
    label: { id: 'Outemu Perunggu', en: 'Outemu Bronze' },
    shortLabelI18n: { id: 'PERUNGGU', en: 'BRONZE' },
    minRp: 300,
    maxRp: 599,
    color: '#E09257',
    bgColor: '#2E2019',
    borderColor: '#C4713B',
    botMinWpm: 35,
    botMaxWpm: 46,
    league: 'beginner',
    desc: {
      id: 'Ritme awal mantap · Kalibrasi Bot 35–46 WPM',
      en: 'Steady rhythm · Bot calibrated 35–46 WPM',
    },
  },
  {
    id: 'cherry_perak',
    name: 'Cherry Perak',
    shortLabel: 'PERAK',
    label: { id: 'Cherry Perak', en: 'Cherry Silver' },
    shortLabelI18n: { id: 'PERAK', en: 'SILVER' },
    minRp: 600,
    maxRp: 999,
    color: '#CBE1EC',
    bgColor: '#1E2834',
    borderColor: '#8FB2C9',
    botMinWpm: 47,
    botMaxWpm: 60,
    league: 'standard',
    desc: {
      id: 'Laju taktil menengah · Kalibrasi Bot 47–60 WPM',
      en: 'Mid-tier tactile pace · Bot calibrated 47–60 WPM',
    },
  },
  {
    id: 'gateron_emas',
    name: 'Gateron Emas',
    shortLabel: 'EMAS',
    label: { id: 'Gateron Emas', en: 'Gateron Gold' },
    shortLabelI18n: { id: 'EMAS', en: 'GOLD' },
    minRp: 1000,
    maxRp: 1499,
    color: '#F5C84C',
    bgColor: '#312814',
    borderColor: '#F5C84C',
    botMinWpm: 61,
    botMaxWpm: 74,
    league: 'standard',
    desc: {
      id: 'Duel cepat kompetitif · Kalibrasi Bot 61–74 WPM',
      en: 'Fast competitive duels · Bot calibrated 61–74 WPM',
    },
  },
  {
    id: 'artisan_zamrud',
    name: 'Artisan Zamrud',
    shortLabel: 'ZAMRUD',
    label: { id: 'Artisan Zamrud', en: 'Artisan Emerald' },
    shortLabelI18n: { id: 'ZAMRUD', en: 'EMERALD' },
    minRp: 1500,
    maxRp: 2099,
    color: '#5CE0A4',
    bgColor: '#122E24',
    borderColor: '#35C98B',
    botMinWpm: 75,
    botMaxWpm: 88,
    league: 'pro',
    desc: {
      id: 'Presisi tinggi · Kalibrasi Bot 75–88 WPM',
      en: 'High precision · Bot calibrated 75–88 WPM',
    },
  },
  {
    id: 'endgame_grandmaster',
    name: 'Endgame',
    shortLabel: 'ENDGAME',
    label: { id: 'Endgame', en: 'Endgame' },
    shortLabelI18n: { id: 'ENDGAME', en: 'ENDGAME' },
    minRp: 2100,
    maxRp: null,
    color: '#FF70A6',
    bgColor: '#34162A',
    borderColor: '#F5C84C',
    botMinWpm: 89,
    botMaxWpm: 105,
    league: 'pro',
    desc: {
      id: 'Puncak bengkel mekanikal · Kalibrasi Bot 89–105 WPM',
      en: 'Workshop apex · Bot calibrated 89–105 WPM',
    },
  },
];

export function getRankedTier(rp: number): RankedTierSpec {
  const safe = Math.max(0, Math.round(rp));
  for (let i = RANKED_TIERS.length - 1; i >= 0; i--) {
    if (safe >= RANKED_TIERS[i].minRp) {
      return RANKED_TIERS[i];
    }
  }
  return RANKED_TIERS[0];
}

export function getNextRankedTier(rp: number): RankedTierSpec | null {
  const cur = getRankedTier(rp);
  const idx = RANKED_TIERS.findIndex((t) => t.id === cur.id);
  if (idx >= 0 && idx < RANKED_TIERS.length - 1) {
    return RANKED_TIERS[idx + 1];
  }
  return null;
}

export function getTierProgressPct(rp: number): number {
  const safe = Math.max(0, Math.round(rp));
  const cur = getRankedTier(safe);
  const next = getNextRankedTier(safe);
  if (!next) return 100;
  const span = Math.max(1, next.minRp - cur.minRp);
  return Math.max(0, Math.min(100, Math.round(((safe - cur.minRp) / span) * 100)));
}

export function computeRankedRpDelta(
  currentRp: number,
  won: boolean,
  wonByKo: boolean,
  accuracy: number
): {
  nextRp: number;
  delta: number;
  bonusReason: 'ko' | 'accuracy' | 'membran_shield' | null;
} {
  const safeRp = Math.max(0, Math.round(currentRp));
  const tier = getRankedTier(safeRp);
  if (won) {
    const hasKoOrAccBonus = wonByKo || accuracy >= 95;
    const delta = 25 + (hasKoOrAccBonus ? 5 : 0);
    return {
      nextRp: safeRp + delta,
      delta,
      bonusReason: wonByKo ? 'ko' : accuracy >= 95 ? 'accuracy' : null,
    };
  }
  if (tier.id === 'membran') {
    return {
      nextRp: safeRp,
      delta: 0,
      bonusReason: 'membran_shield',
    };
  }
  const nextRp = Math.max(0, safeRp - 14);
  return {
    nextRp,
    delta: nextRp - safeRp,
    bonusReason: null,
  };
}

const RANKED_BOT_NAMES = [
  'GasketPro',
  'LinearZero',
  'SolderAce',
  'TactileVex',
  'Lubed205',
  'BrassPlate',
  'KeycapKuro',
  'Spring67g',
  'PolyCarb',
  'ThockSora',
  'StabilizerX',
  'EndgameKai',
];

export function generateRankedBotOpponent(playerRp: number): RankedOpponent {
  const safeRp = Math.max(0, Math.round(playerRp));
  const tier = getRankedTier(safeRp);
  const rpOffset = Math.floor(Math.random() * 121) - 60; // +/- 60 RP
  const oppRp = Math.max(0, safeRp + rpOffset);
  const oppTier = getRankedTier(oppRp);

  // Calibrate bot WPM smoothly inside the player's tier range
  const spanRp = oppTier.maxRp ? oppTier.maxRp - oppTier.minRp : 500;
  const tierPos = Math.min(1, Math.max(0, (oppRp - oppTier.minRp) / Math.max(1, spanRp)));
  const wpmSpan = tier.botMaxWpm - tier.botMinWpm;
  const jitter = Math.floor(Math.random() * 5) - 2;
  const targetWpm = Math.max(
    tier.botMinWpm,
    Math.min(tier.botMaxWpm, Math.round(tier.botMinWpm + wpmSpan * tierPos) + jitter)
  );

  const char = KEYBOARD_CHARACTERS[Math.floor(Math.random() * KEYBOARD_CHARACTERS.length)];
  const deskmat = DESKMATS[Math.floor(Math.random() * DESKMATS.length)];
  const name = RANKED_BOT_NAMES[Math.floor(Math.random() * RANKED_BOT_NAMES.length)];

  return {
    name,
    rp: oppRp,
    characterId: char.id,
    skinId: char.skinId,
    backgroundId: deskmat.id,
    targetWpm,
    league: tier.league,
  };
}
