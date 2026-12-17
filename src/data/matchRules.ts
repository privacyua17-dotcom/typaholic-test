import {
  LanTeamBlockSnapshot,
  Language,
  MatchCustomSettings,
  MatchFormatMode,
  RoundEndRule,
} from '../types/game';

export const DEFAULT_MATCH_CUSTOM_SETTINGS: MatchCustomSettings = {
  formatMode: 'best_of',
  roundLimit: 3,
  roundSeconds: 45,
  buySeconds: 20,
  endRule: 'timer_score',
  hpScalePct: 100,
  startingCash: 6,
  allowDisruptions: true,
  allowCharPassives: true,
};

const VALID_ROUND_SECONDS = new Set<number>([30, 45, 60, 90]);
const VALID_BUY_SECONDS = new Set<number>([0, 15, 20, 30]);
const VALID_HP_SCALES = new Set<number>([75, 100, 140]);
const VALID_STARTING_CASH = new Set<number>([4, 6, 10, 15]);

export function normalizeMatchCustomSettings(raw?: unknown): MatchCustomSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_MATCH_CUSTOM_SETTINGS };
  }
  const r = raw as Record<string, unknown>;

  const formatMode: MatchFormatMode =
    r.formatMode === 'first_to' ? 'first_to' : 'best_of';

  const rawLimit = Number(r.roundLimit);
  const roundLimit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(9, Math.round(rawLimit)))
    : DEFAULT_MATCH_CUSTOM_SETTINGS.roundLimit;

  const rawRoundSec = Number(r.roundSeconds);
  const roundSeconds = VALID_ROUND_SECONDS.has(rawRoundSec)
    ? (rawRoundSec as MatchCustomSettings['roundSeconds'])
    : DEFAULT_MATCH_CUSTOM_SETTINGS.roundSeconds;

  const rawBuySec = Number(r.buySeconds);
  const buySeconds = VALID_BUY_SECONDS.has(rawBuySec)
    ? (rawBuySec as MatchCustomSettings['buySeconds'])
    : DEFAULT_MATCH_CUSTOM_SETTINGS.buySeconds;

  const endRule: RoundEndRule =
    r.endRule === 'until_ko' ? 'until_ko' : 'timer_score';

  const rawHpScale = Number(r.hpScalePct);
  const hpScalePct = VALID_HP_SCALES.has(rawHpScale)
    ? (rawHpScale as MatchCustomSettings['hpScalePct'])
    : DEFAULT_MATCH_CUSTOM_SETTINGS.hpScalePct;

  const rawCash = Number(r.startingCash);
  const startingCash = VALID_STARTING_CASH.has(rawCash)
    ? (rawCash as MatchCustomSettings['startingCash'])
    : DEFAULT_MATCH_CUSTOM_SETTINGS.startingCash;

  const allowDisruptions =
    typeof r.allowDisruptions === 'boolean'
      ? r.allowDisruptions
      : DEFAULT_MATCH_CUSTOM_SETTINGS.allowDisruptions;

  const allowCharPassives =
    typeof r.allowCharPassives === 'boolean'
      ? r.allowCharPassives
      : DEFAULT_MATCH_CUSTOM_SETTINGS.allowCharPassives;

  return {
    formatMode,
    roundLimit,
    roundSeconds,
    buySeconds,
    endRule,
    hpScalePct,
    startingCash,
    allowDisruptions,
    allowCharPassives,
  };
}

export function computeMatchWinLimits(settings: MatchCustomSettings): {
  winsNeeded: number;
  maxRounds: number;
} {
  const limit = Math.max(1, Math.min(9, Math.round(settings.roundLimit || 3)));
  if (settings.formatMode === 'first_to') {
    return {
      winsNeeded: limit,
      maxRounds: limit * 2 - 1,
    };
  }
  return {
    winsNeeded: Math.floor(limit / 2) + 1,
    maxRounds: limit,
  };
}

export function getCharacterHpMult(
  characterId?: string,
  allowCharPassives = true
): number {
  if (!allowCharPassives) return 1.0;
  if (characterId === 'laptop_chiclet_75') return 0.92;
  if (characterId === 'gaming_65_oled') return 0.9;
  if (characterId === 'antique_typewriter_1910') return 0.85;
  return 1.0;
}

export function getCharacterSideHpMult(
  characterId?: string,
  allowCharPassives = true
): number {
  if (!allowCharPassives) return 1.0;
  if (characterId === 'vintage_full_104') return 1.1;
  return 1.0;
}

export function computeLanTeamBlocks(
  teamMode: '1v1' | '2v2',
  charIds: string[],
  settings: MatchCustomSettings
): LanTeamBlockSnapshot {
  const baseSide = teamMode === '2v2' ? 120 : 110;
  const baseMain = teamMode === '2v2' ? 360 : 240;
  const mults =
    charIds.length > 0
      ? charIds.map((id) => getCharacterHpMult(id, settings.allowCharPassives))
      : [1.0];
  const sideMults =
    charIds.length > 0
      ? charIds.map((id) => getCharacterSideHpMult(id, settings.allowCharPassives))
      : [1.0];
  const avgCharMult = mults.reduce((sum, m) => sum + m, 0) / mults.length;
  const avgSideMult = sideMults.reduce((sum, m) => sum + m, 0) / sideMults.length;
  const totalScale = avgCharMult * (settings.hpScalePct / 100);
  const side = Math.max(25, Math.round(baseSide * totalScale * avgSideMult));
  const main = Math.max(40, Math.round(baseMain * totalScale));
  return {
    left: side,
    leftMax: side,
    main,
    mainMax: main,
    right: side,
    rightMax: side,
    guard: 0,
    guardCap: Math.round(main * 0.6),
    overdrive: 0,
  };
}

export function resolveRoundByBlocks(
  aqua: {
    left: number;
    leftMax: number;
    main: number;
    mainMax: number;
    right: number;
    rightMax: number;
  },
  coral: {
    left: number;
    leftMax: number;
    main: number;
    mainMax: number;
    right: number;
    rightMax: number;
  }
): { winningTeam: 'aqua' | 'coral'; losingTeam: 'aqua' | 'coral' } {
  const aquaIntact =
    (aqua.left > 0 ? 1 : 0) + (aqua.main > 0 ? 1 : 0) + (aqua.right > 0 ? 1 : 0);
  const coralIntact =
    (coral.left > 0 ? 1 : 0) + (coral.main > 0 ? 1 : 0) + (coral.right > 0 ? 1 : 0);

  if (aquaIntact !== coralIntact) {
    return aquaIntact > coralIntact
      ? { winningTeam: 'aqua', losingTeam: 'coral' }
      : { winningTeam: 'coral', losingTeam: 'aqua' };
  }

  const aquaPct =
    (aqua.left + aqua.main + aqua.right) /
    Math.max(1, aqua.leftMax + aqua.mainMax + aqua.rightMax);
  const coralPct =
    (coral.left + coral.main + coral.right) /
    Math.max(1, coral.leftMax + coral.mainMax + coral.rightMax);

  return aquaPct >= coralPct
    ? { winningTeam: 'aqua', losingTeam: 'coral' }
    : { winningTeam: 'coral', losingTeam: 'aqua' };
}

export function formatMatchFormatShort(
  settings: MatchCustomSettings,
  lang: Language
): string {
  if (settings.formatMode === 'first_to') {
    return lang === 'id' ? `FT${settings.roundLimit}` : `FT${settings.roundLimit}`;
  }
  return `Bo${settings.roundLimit}`;
}

export function formatMatchRuleExplanation(
  settings: MatchCustomSettings,
  lang: Language
): string {
  const { winsNeeded, maxRounds } = computeMatchWinLimits(settings);
  if (settings.formatMode === 'first_to') {
    return lang === 'id'
      ? `Kejar ${winsNeeded} Menang: Menang ${winsNeeded} ronde duluan · Maksimal ${maxRounds} ronde`
      : `First to ${winsNeeded}: First to win ${winsNeeded} rounds · Max ${maxRounds} rounds`;
  }
  return lang === 'id'
    ? `Best of ${settings.roundLimit}: Menang ${winsNeeded} ronde duluan · Maksimal ${maxRounds} ronde`
    : `Best of ${settings.roundLimit}: First to ${winsNeeded} wins · Max ${maxRounds} rounds`;
}
