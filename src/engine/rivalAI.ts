import { LEAGUE_PACKET_DMG_MULT, PACKET_BASE_DAMAGE } from '../data/balance';
import { ARTISANS, enemyDamageScale } from '../data/catalog';
import { getLexicon } from '../data/lexicon';
import {
  ArtisanItem,
  DisruptionType,
  GameMode,
  Language,
  LeagueId,
} from '../types/game';

export interface RivalProfile {
  name: string;
  baseWpm: number;
  typoChance: number;
  parryChance: number;
  disruptionChance: number;
}

const RIVAL_NAMES_PVP = [
  'KuroSwitch',
  'VortexPBT',
  'TactileRex',
  'ClickyQueen',
  'Overclocked',
];

const BOSS_NAMES_SOLO = [
  'Barista Bot 60%',
  'Spacebar Ghost',
  'Mochi The Cat',
  'Warnet Kid 2008',
  'Typewriter Curator',
  'Metronome X',
  'Solder Master',
  'Grand Artisan',
  'Coda Sovereign',
];

export function getRivalProfile(
  round: number,
  mode: GameMode,
  league: LeagueId = 'standard',
  rankedOverride?: { name: string; targetWpm: number } | null
): RivalProfile {
  const stage = Math.max(1, round);
  // Smooth asymptotic progression [0..1] across infinite stages without exceeding league WPM caps
  const progress = Math.min(1, 1 - Math.exp(-0.22 * (stage - 1)));

  if (mode === 'ranked_1v1' && rankedOverride) {
    const wpm = Math.max(20, rankedOverride.targetWpm);
    const norm = Math.min(1, Math.max(0, (wpm - 22) / 83));
    return {
      name: rankedOverride.name,
      baseWpm: wpm,
      typoChance: Math.max(0.02, 0.11 - norm * 0.08),
      parryChance: Math.min(0.45, 0.12 + norm * 0.28),
      disruptionChance: 0.14 + norm * 0.16,
    };
  }

  let minWpm = 48;
  let maxWpm = 75;
  let typoBase = 0.08;
  let parryBase = 0.22;

  if (league === 'beginner') {
    minWpm = 24;
    maxWpm = 40;
    typoBase = 0.12;
    parryBase = 0.12;
  } else if (league === 'pro') {
    minWpm = 78;
    maxWpm = 105;
    typoBase = 0.04;
    parryBase = 0.34;
  }

  const baseWpm = Math.min(
    maxWpm,
    Math.round(minWpm + (maxWpm - minWpm) * progress)
  );

  return {
    name:
      mode === 'solo_roguelike'
        ? BOSS_NAMES_SOLO[(stage - 1) % BOSS_NAMES_SOLO.length]
        : RIVAL_NAMES_PVP[(stage - 1) % RIVAL_NAMES_PVP.length],
    baseWpm,
    typoChance: Math.max(0.02, typoBase - progress * 0.04),
    parryChance: Math.min(0.55, parryBase + progress * 0.18),
    disruptionChance: (league === 'beginner' ? 0.14 : 0.22) + progress * 0.1,
  };
}

export interface Squad2v2Profiles {
  partner: RivalProfile;
  rival1: RivalProfile;
  rival2: RivalProfile;
}

export function get2v2SquadProfiles(
  round: number,
  league: LeagueId = 'standard'
): Squad2v2Profiles {
  const base = getRivalProfile(round, 'pvp_duel', league);
  return {
    partner: {
      ...base,
      name: 'KanaSplit (AI)',
      baseWpm: Math.max(24, Math.round(base.baseWpm * 0.92)),
    },
    rival1: {
      ...base,
      name: RIVAL_NAMES_PVP[(round - 1) % RIVAL_NAMES_PVP.length],
    },
    rival2: {
      ...base,
      name: RIVAL_NAMES_PVP[round % RIVAL_NAMES_PVP.length],
      baseWpm: Math.max(22, Math.round(base.baseWpm * 0.9)),
    },
  };
}

export function getSiegeSpawnMs(
  league: LeagueId,
  round: number,
  is2v2: boolean,
  phase = 1,
  overtimeStartPhase = 4
): number {
  const effectiveRound = Math.max(round, phase);
  const baseMs =
    league === 'beginner'
      ? Math.max(2500, 3900 - effectiveRound * 110)
      : league === 'pro'
      ? Math.max(1550, 2400 - effectiveRound * 90)
      : Math.max(1950, 3050 - effectiveRound * 100);

  // Overtime escalation tightens spawn pacing slightly (Phase 3+ PvP/Ranked, Phase 4+ Solo)
  const overtimeScale =
    phase >= overtimeStartPhase
      ? Math.max(0.68, 1 - (phase - (overtimeStartPhase - 1)) * 0.07)
      : 1.0;

  // In 2v2, 2 rivals pressure 2 players at ~85% pacing per player (~0.59x combined interval)
  const modeScale = is2v2 ? 1 / (2 * 0.85) : 1.0;
  return Math.max(950, Math.round(baseMs * modeScale * overtimeScale));
}

export function draftRivalArtisans(round: number): ArtisanItem[] {
  const count = Math.min(5, Math.max(0, Math.floor((round - 1) / 1.5)));
  const pool = ARTISANS.filter(
    (a) =>
      a.id !== 'solderan_konslet' &&
      a.id !== 'kabel_konslet' &&
      a.id !== 'outemu_blue'
  );
  return pool.slice(0, count);
}

const DISRUPTION_POOL: DisruptionType[] = [
  'blind_spot',
  'overheat',
  'glare',
];

export type SiegeLaneId = 'left' | 'main' | 'right';
export type SiegePacketKind =
  | 'standard'
  | 'rush'
  | 'doubleshot'
  | 'jammer'
  | 'giant'
  | 'gold_keycap';

export interface SpawnedSiegePacket {
  lane: SiegeLaneId;
  kind: SiegePacketKind;
  word: string;
  nextWord?: string;
  damage: number;
  speedMultiplier: number;
  disruption?: DisruptionType;
}

export function pickSiegeEnemyPacket(
  round: number,
  lang: Language,
  league: LeagueId,
  forcedKind?: SiegePacketKind,
  forcedLane?: SiegeLaneId,
  existingFirstLetters: Set<string> = new Set()
): SpawnedSiegePacket {
  const lexicon = getLexicon(lang, league);
  const scaleMult = enemyDamageScale(round);
  const leagueDmgMod = LEAGUE_PACKET_DMG_MULT[league];

  const lanes: SiegeLaneId[] = ['left', 'main', 'right'];
  const lane = forcedLane || lanes[Math.floor(Math.random() * lanes.length)];

  let kind: SiegePacketKind = forcedKind || 'standard';
  if (!forcedKind) {
    const roll = Math.random();
    if (roll < 0.09) kind = 'gold_keycap';
    else if (roll < 0.24) kind = 'rush';
    else if (roll < 0.37) kind = 'jammer';
    else if (roll < 0.49 && round >= 2) kind = 'doubleshot';
    else if (roll < 0.58 && (round >= 2 || league === 'pro')) kind = 'giant';
    else kind = 'standard';
  }

  const pickDistinctWord = (pool: { word: string }[]) => {
    const valid = pool.filter((e) => !existingFirstLetters.has(e.word[0].toUpperCase()));
    if (valid.length > 0) {
      return valid[Math.floor(Math.random() * valid.length)].word.toUpperCase();
    }
    const lexValid = lexicon.filter((e) => !existingFirstLetters.has(e.word[0].toUpperCase()));
    if (lexValid.length > 0) {
      return lexValid[Math.floor(Math.random() * lexValid.length)].word.toUpperCase();
    }
    const src = pool.length > 0 ? pool : lexicon;
    return src[Math.floor(Math.random() * src.length)].word.toUpperCase();
  };

  if (kind === 'gold_keycap') {
    const shorts = lexicon.filter((w) => w.word.length <= 5);
    const word = pickDistinctWord(shorts);
    return {
      lane: 'main',
      kind: 'gold_keycap',
      word,
      damage: PACKET_BASE_DAMAGE.gold_keycap,
      speedMultiplier: 1.2,
    };
  }

  if (kind === 'rush') {
    const minLen = league === 'standard' ? 4 : 3;
    const rushPool = lexicon.filter((w) => w.word.length >= minLen && w.word.length <= 4);
    const word = pickDistinctWord(rushPool);
    return {
      lane,
      kind: 'rush',
      word,
      damage: Math.round(PACKET_BASE_DAMAGE.rush * scaleMult * leagueDmgMod),
      speedMultiplier: 1.35,
    };
  }

  if (kind === 'doubleshot') {
    const minLen = league === 'standard' ? 4 : 3;
    const layerPool = lexicon.filter((w) => w.word.length >= minLen && w.word.length <= 5);
    const word1 = pickDistinctWord(layerPool);
    const word2 = pickDistinctWord(layerPool.filter((w) => w.word !== word1));
    return {
      lane,
      kind: 'doubleshot',
      word: word1,
      nextWord: word2,
      damage: Math.round(PACKET_BASE_DAMAGE.doubleshot * scaleMult * leagueDmgMod),
      speedMultiplier: 1.0,
    };
  }

  if (kind === 'jammer') {
    const maxLen = league === 'beginner' ? 5 : 6;
    const jamPool = lexicon.filter((w) => w.word.length >= 4 && w.word.length <= maxLen);
    const word = pickDistinctWord(jamPool);
    const disruption = DISRUPTION_POOL[Math.floor(Math.random() * DISRUPTION_POOL.length)];
    return {
      lane,
      kind: 'jammer',
      word,
      damage: Math.round(PACKET_BASE_DAMAGE.jammer * scaleMult * leagueDmgMod),
      speedMultiplier: 1.0,
      disruption,
    };
  }

  if (kind === 'giant') {
    const giantPool =
      league === 'beginner'
        ? lexicon.filter((w) => w.word.length === 5)
        : league === 'standard'
        ? lexicon.filter((w) => w.word.length >= 6 && w.word.length <= 7)
        : lexicon.filter((w) => w.word.length >= 7 && w.word.length <= 10);
    const word = pickDistinctWord(giantPool);
    return {
      lane,
      kind: 'giant',
      word,
      damage: Math.round(PACKET_BASE_DAMAGE.giant * scaleMult * leagueDmgMod),
      speedMultiplier: 0.72,
    };
  }

  // standard (strictly inside league bounds)
  const maxStdLen = league === 'beginner' ? 5 : 6;
  const stdPool = lexicon.filter((w) => w.word.length >= 4 && w.word.length <= maxStdLen);
  const word = pickDistinctWord(stdPool);
  return {
    lane,
    kind: 'standard',
    word,
    damage: Math.round(PACKET_BASE_DAMAGE.standard * scaleMult * leagueDmgMod),
    speedMultiplier: 1.0,
  };
}
