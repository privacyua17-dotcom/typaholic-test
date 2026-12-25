import {
  STARTER_AVATAR_IDS,
  STARTER_FRAME_IDS,
  VALID_AVATAR_FRAME_IDS,
  VALID_AVATAR_IDS,
  evaluateAvatarAndFrameUnlocks,
  sanitizeAvatarBgColor,
  sanitizeCustomAvatarDataUrl,
} from '../data/avatars';
import { KEYBOARD_CHARACTERS, KEYBOARD_SKINS } from '../data/catalog';
import { normalizeDeskmatId } from '../data/deskmats';
import { generateDailyMissions } from '../data/missions';
import { DEFAULT_RANK_POINTS } from '../data/ranked';
import {
  ArenaBackgroundId,
  AvatarFrameId,
  AvatarId,
  BgmPreset,
  KeyboardCharacterId,
  MatchHistoryEntry,
  PlayerProfile,
  SkinId,
} from '../types/game';
import { mergeKeyConfidenceMaps, normalizeKeyConfidenceMap } from './adaptiveTyping';
import { getTodayDateKey } from './seededRandom';

export const PROFILE_STORAGE_KEY = 'typaholic_player_profile_v2';
export const SAVE_CODE_PREFIX = 'TYPA1:';

const VALID_CHAR_IDS = new Set<string>(KEYBOARD_CHARACTERS.map((c) => c.id));
const VALID_SKIN_IDS = new Set<string>(KEYBOARD_SKINS.map((s) => s.id));
const VALID_BGM_PRESETS = new Set<BgmPreset>([
  'lofi_warnet',
  'arcade_16bit',
  'synthwave_cyber',
  'cyber_breakbeat',
  'bossa_workshop',
  'chiptune_jazz',
  'asmr_only',
]);
const VALID_AVATARS = new Set<string>(VALID_AVATAR_IDS);

export const DEFAULT_PROFILE: PlayerProfile = {
  xp: 0,
  level: 1,
  keebCoins: 50,
  rankPoints: DEFAULT_RANK_POINTS,
  unlockedCharacters: ['classic_office_tkl'],
  equippedCharacter: 'classic_office_tkl',
  equippedSkinId: 'office_matte_black',
  equippedSkinByCharacter: {
    classic_office_tkl: 'office_matte_black',
    gaming_65_oled: 'cyberpunk_neon',
    retro_typewriter_1985: 'retro_beige',
  },
  equippedBackgroundId: 'polos_hitam',
  unlockedSkins: ['office_matte_black', 'office_classic_white'],
  unlockedBackgrounds: ['polos_hitam', 'polos_putih_mint'],
  claimedCodes: [],
  claimedAchievements: [],
  discoveredItems: [],
  discoveredMerges: [],
  bestDuelDamage: 0,
  bestEndlessStage: 0,
  bestWpm: 0,
  totalWins: 0,
  bgmPreset: 'lofi_warnet',
  bgmVolume: 70,
  sfxVolume: 85,
  lang: 'id',
  layoutMode: 'horizontal',
  mobileKeyboardMode: 'web_pad',
  dailyMissionsDate: '',
  dailyMissions: [],
  dailyRerollsLeft: 1,
  matchHistory: [],
  dailyBestDate: '',
  dailyBestStage: 0,
  dailyBestWpm: 0,
  username: 'Montir Keeb',
  avatarId: 'cat_cool',
  avatarVariant: 'cat_cool',
  unlockedAvatars: [...STARTER_AVATAR_IDS],
  avatarFrameId: 'frame_basic',
  unlockedAvatarFrames: [...STARTER_FRAME_IDS],
  avatarBgColor: '#1B2030',
  customAvatarDataUrl: null,
  title: 'montir_baru',
  titleId: 'montir_baru',
  rankedWins: 0,
  rankedLosses: 0,
  matchesPlayed: 0,
  ownerUserId: null,
  guestLeaderboardId: '',
  hasCompletedOnboarding: false,
  dailyPracticeBonusDate: '',
  masteredWords: [],
  updatedAt: 0,
};

export function generateGuestLeaderboardId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `guest_${rand}`;
}

export function ensureDailyMissionsOnProfile(profile: PlayerProfile): PlayerProfile {
  const today = getTodayDateKey();
  if (
    profile.dailyMissionsDate === today &&
    Array.isArray(profile.dailyMissions) &&
    profile.dailyMissions.length === 3
  ) {
    return profile;
  }
  return {
    ...profile,
    dailyMissionsDate: today,
    dailyMissions: generateDailyMissions(today),
    dailyRerollsLeft: 1,
  };
}

function clampInt(val: unknown, fallback: number, min = 0, max = 1_000_000_000): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function uniqueStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(
    new Set(val.filter((item): item is string => typeof item === 'string' && item.length > 0))
  );
}

export function normalizePlayerProfile(rawObj: Partial<PlayerProfile>): PlayerProfile {
  const today = getTodayDateKey();
  const parsed = rawObj || {};

  const hasLegacyProgress = Boolean(
    (parsed.xp ?? 0) > 0 ||
      (parsed.matchesPlayed ?? 0) > 0 ||
      (parsed.level ?? 1) > 1 ||
      parsed.hasCompletedOnboarding ||
      parsed.equippedCharacter === 'gaming_65_oled'
  );

  const filteredChars = uniqueStringArray(parsed.unlockedCharacters).filter((id) =>
    VALID_CHAR_IDS.has(id)
  ) as KeyboardCharacterId[];
  const unlockedCharacters: KeyboardCharacterId[] =
    filteredChars.length > 0
      ? filteredChars
      : [...DEFAULT_PROFILE.unlockedCharacters];
  if (!unlockedCharacters.includes('classic_office_tkl')) {
    unlockedCharacters.unshift('classic_office_tkl');
  }
  if (hasLegacyProgress && !unlockedCharacters.includes('gaming_65_oled')) {
    unlockedCharacters.push('gaming_65_oled');
  }

  const equippedCharacter: KeyboardCharacterId =
    typeof parsed.equippedCharacter === 'string' &&
    unlockedCharacters.includes(parsed.equippedCharacter as KeyboardCharacterId)
      ? (parsed.equippedCharacter as KeyboardCharacterId)
      : unlockedCharacters[0];

  const filteredSkins = uniqueStringArray(parsed.unlockedSkins).filter((id) =>
    VALID_SKIN_IDS.has(id)
  ) as SkinId[];
  const legacyStarterSkins: SkinId[] = hasLegacyProgress
    ? ['cyberpunk_neon', 'retro_beige']
    : [];
  const unlockedSkins: SkinId[] = Array.from(
    new Set([...DEFAULT_PROFILE.unlockedSkins, ...legacyStarterSkins, ...filteredSkins])
  );

  const rawBackgrounds = uniqueStringArray(parsed.unlockedBackgrounds).map((bg) =>
    normalizeDeskmatId(bg)
  );
  const legacyStarterBgs: ArenaBackgroundId[] = hasLegacyProgress
    ? ['cutting_mat_senja']
    : [];
  const unlockedBackgrounds: ArenaBackgroundId[] = Array.from(
    new Set([...DEFAULT_PROFILE.unlockedBackgrounds, ...legacyStarterBgs, ...rawBackgrounds])
  );

  const equippedCharObj =
    KEYBOARD_CHARACTERS.find((c) => c.id === equippedCharacter) || KEYBOARD_CHARACTERS[0];
  if (!unlockedSkins.includes(equippedCharObj.skinId)) {
    unlockedSkins.push(equippedCharObj.skinId);
  }

  const rawMap =
    parsed.equippedSkinByCharacter && typeof parsed.equippedSkinByCharacter === 'object'
      ? parsed.equippedSkinByCharacter
      : {};
  const equippedSkinByCharacter: Partial<Record<KeyboardCharacterId, SkinId>> = {};
  for (const ch of KEYBOARD_CHARACTERS) {
    const mapped = rawMap[ch.id];
    const validMapped =
      mapped &&
      unlockedSkins.includes(mapped) &&
      KEYBOARD_SKINS.some((s) => s.id === mapped && s.ownerCharacterId === ch.id);
    equippedSkinByCharacter[ch.id] = validMapped ? mapped : ch.skinId;
  }

  const parsedSkinValid =
    typeof parsed.equippedSkinId === 'string' &&
    unlockedSkins.includes(parsed.equippedSkinId as SkinId) &&
    KEYBOARD_SKINS.some(
      (s) => s.id === parsed.equippedSkinId && s.ownerCharacterId === equippedCharacter
    );
  const equippedSkinId: SkinId = parsedSkinValid
    ? (parsed.equippedSkinId as SkinId)
    : equippedSkinByCharacter[equippedCharacter] || equippedCharObj.skinId;
  equippedSkinByCharacter[equippedCharacter] = equippedSkinId;

  const normalizedEquippedBg =
    typeof parsed.equippedBackgroundId === 'string'
      ? normalizeDeskmatId(parsed.equippedBackgroundId)
      : unlockedBackgrounds[0];
  const equippedBackgroundId = unlockedBackgrounds.includes(normalizedEquippedBg)
    ? normalizedEquippedBg
    : unlockedBackgrounds[0];

  const legacyBest = clampInt(
    (parsed as { bestRoguelikeAnte?: number }).bestRoguelikeAnte,
    0
  );
  const bestEndlessStage = Math.max(clampInt(parsed.bestEndlessStage, 0), legacyBest);
  const isSameDaily = parsed.dailyMissionsDate === today;

  const avatarRaw = parsed.avatarId || parsed.avatarVariant;
  const safeAvatar: AvatarId =
    typeof avatarRaw === 'string' && VALID_AVATARS.has(avatarRaw)
      ? (avatarRaw as AvatarId)
      : 'cat_cool';

  const rawUnlockedAvatars = Array.isArray(parsed.unlockedAvatars)
    ? parsed.unlockedAvatars.filter(
        (id): id is AvatarId => typeof id === 'string' && VALID_AVATAR_IDS.has(id as AvatarId)
      )
    : [];
  const rawUnlockedFrames = Array.isArray(parsed.unlockedAvatarFrames)
    ? parsed.unlockedAvatarFrames.filter(
        (id): id is AvatarFrameId =>
          typeof id === 'string' && VALID_AVATAR_FRAME_IDS.has(id as AvatarFrameId)
      )
    : [];
  const safeBgColor = sanitizeAvatarBgColor(parsed.avatarBgColor);
  const safeCustomAvatar = sanitizeCustomAvatarDataUrl(parsed.customAvatarDataUrl);

  const safeTitle =
    typeof (parsed.title || parsed.titleId) === 'string' &&
    (parsed.title || parsed.titleId)!.trim().length > 0
      ? (parsed.title || parsed.titleId)!.trim().slice(0, 32)
      : DEFAULT_PROFILE.title;

  const safeUsername =
    typeof parsed.username === 'string' && parsed.username.trim().length > 0
      ? parsed.username.trim().slice(0, 18)
      : DEFAULT_PROFILE.username;

  const safeBgmPreset: BgmPreset =
    typeof parsed.bgmPreset === 'string' &&
    VALID_BGM_PRESETS.has(parsed.bgmPreset as BgmPreset)
      ? (parsed.bgmPreset as BgmPreset)
      : DEFAULT_PROFILE.bgmPreset;

  const safeHistory: MatchHistoryEntry[] = Array.isArray(parsed.matchHistory)
    ? parsed.matchHistory
        .filter(
          (entry): entry is MatchHistoryEntry =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof entry.id === 'string' &&
            typeof entry.playedAt === 'number'
        )
        .map((entry) => ({
          ...entry,
          missedWords: Array.isArray(entry.missedWords)
            ? entry.missedWords
                .filter(
                  (m) =>
                    Boolean(m) &&
                    typeof m.word === 'string' &&
                    typeof m.typos === 'number' &&
                    Number.isFinite(m.typos)
                )
                .slice(0, 12)
            : undefined,
          missedTargetChars:
            entry.missedTargetChars && typeof entry.missedTargetChars === 'object'
              ? entry.missedTargetChars
              : undefined,
          missedKeyPairs: Array.isArray(entry.missedKeyPairs)
            ? entry.missedKeyPairs
                .filter(
                  (p) =>
                    Boolean(p) &&
                    typeof p.expected === 'string' &&
                    typeof p.typed === 'string' &&
                    typeof p.count === 'number'
                )
                .slice(0, 20)
            : undefined,
          buildSkillIds: Array.isArray(entry.buildSkillIds)
            ? entry.buildSkillIds.filter((s): s is string => typeof s === 'string')
            : undefined,
        }))
        .slice(0, 20)
    : [];

  const normalized = ensureDailyMissionsOnProfile({
    ...DEFAULT_PROFILE,
    ...parsed,
    xp: clampInt(parsed.xp, 0),
    level: clampInt(parsed.level, 1, 1, 9999),
    keebCoins: clampInt(parsed.keebCoins, DEFAULT_PROFILE.keebCoins),
    rankPoints:
      typeof parsed.rankPoints === 'number' && Number.isFinite(parsed.rankPoints)
        ? clampInt(parsed.rankPoints, DEFAULT_RANK_POINTS)
        : DEFAULT_RANK_POINTS,
    unlockedCharacters,
    equippedCharacter,
    equippedSkinId,
    equippedSkinByCharacter,
    equippedBackgroundId,
    unlockedSkins,
    unlockedBackgrounds,
    claimedCodes: uniqueStringArray(parsed.claimedCodes),
    claimedAchievements: uniqueStringArray(parsed.claimedAchievements),
    discoveredItems: uniqueStringArray(parsed.discoveredItems),
    discoveredMerges: uniqueStringArray(parsed.discoveredMerges),
    masteredWords: uniqueStringArray(parsed.masteredWords),
    bestDuelDamage: clampInt(parsed.bestDuelDamage, 0),
    bestEndlessStage,
    bestWpm: clampInt(parsed.bestWpm, 0, 0, 500),
    totalWins: clampInt(parsed.totalWins, 0),
    rankedWins: clampInt(parsed.rankedWins, 0),
    rankedLosses: clampInt(parsed.rankedLosses, 0),
    matchesPlayed: clampInt(parsed.matchesPlayed, 0),
    ownerUserId:
      typeof parsed.ownerUserId === 'string' && parsed.ownerUserId.trim().length > 0
        ? parsed.ownerUserId.trim()
        : null,
    guestLeaderboardId:
      typeof parsed.guestLeaderboardId === 'string' &&
      /^guest_[a-zA-Z0-9_-]{6,48}$/.test(parsed.guestLeaderboardId.trim())
        ? parsed.guestLeaderboardId.trim()
        : generateGuestLeaderboardId(),
    bgmPreset: safeBgmPreset,
    bgmVolume: clampInt(parsed.bgmVolume, DEFAULT_PROFILE.bgmVolume, 0, 100),
    sfxVolume: clampInt(parsed.sfxVolume, DEFAULT_PROFILE.sfxVolume, 0, 100),
    matchHistory: safeHistory,
    dailyMissionsDate: isSameDaily ? today : today,
    dailyMissions:
      isSameDaily && Array.isArray(parsed.dailyMissions) && parsed.dailyMissions.length === 3
        ? parsed.dailyMissions
        : generateDailyMissions(today),
    dailyRerollsLeft: isSameDaily
      ? clampInt(parsed.dailyRerollsLeft, 1, 0, 5)
      : 1,
    dailyBestDate: parsed.dailyBestDate === today ? today : '',
    dailyBestStage: parsed.dailyBestDate === today ? clampInt(parsed.dailyBestStage, 0) : 0,
    dailyBestWpm: parsed.dailyBestDate === today ? clampInt(parsed.dailyBestWpm, 0, 0, 500) : 0,
    username: safeUsername,
    avatarId: safeAvatar,
    avatarVariant: safeAvatar,
    unlockedAvatars: Array.from(new Set([...STARTER_AVATAR_IDS, ...rawUnlockedAvatars])),
    avatarFrameId:
      typeof parsed.avatarFrameId === 'string' &&
      VALID_AVATAR_FRAME_IDS.has(parsed.avatarFrameId as AvatarFrameId)
        ? (parsed.avatarFrameId as AvatarFrameId)
        : 'frame_basic',
    unlockedAvatarFrames: Array.from(new Set([...STARTER_FRAME_IDS, ...rawUnlockedFrames])),
    avatarBgColor: safeBgColor,
    customAvatarDataUrl: safeCustomAvatar,
    title: safeTitle,
    titleId: safeTitle,
    lang: parsed.lang === 'en' ? 'en' : 'id',
    layoutMode: 'horizontal',
    mobileKeyboardMode:
      parsed.mobileKeyboardMode === 'device_keyboard' ? 'device_keyboard' : 'web_pad',
    hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
    dailyPracticeBonusDate:
      typeof parsed.dailyPracticeBonusDate === 'string' ? parsed.dailyPracticeBonusDate : '',
    keyConfidence: normalizeKeyConfidenceMap(parsed.keyConfidence),
    updatedAt: clampInt(parsed.updatedAt, 0),
  });
  const unlockedEval = evaluateAvatarAndFrameUnlocks(normalized);
  return {
    ...normalized,
    unlockedAvatars: unlockedEval.unlockedAvatars,
    unlockedAvatarFrames: unlockedEval.unlockedAvatarFrames,
  };
}

export const migrateProfile = normalizePlayerProfile;

export function hasMeaningfulGuestProgress(profile: PlayerProfile | null | undefined): boolean {
  if (!profile) return false;
  return (
    (profile.matchesPlayed || 0) > 0 ||
    (Array.isArray(profile.matchHistory) && profile.matchHistory.length > 0) ||
    (profile.totalWins || 0) > 0 ||
    (profile.rankedLosses || 0) > 0
  );
}

export function createCleanGuestProfile(prev?: Partial<PlayerProfile> | null): PlayerProfile {
  return ensureDailyMissionsOnProfile({
    ...DEFAULT_PROFILE,
    lang: prev?.lang === 'en' ? 'en' : 'id',
    bgmPreset:
      prev?.bgmPreset && VALID_BGM_PRESETS.has(prev.bgmPreset)
        ? prev.bgmPreset
        : DEFAULT_PROFILE.bgmPreset,
    bgmVolume: clampInt(prev?.bgmVolume, DEFAULT_PROFILE.bgmVolume, 0, 100),
    sfxVolume: clampInt(prev?.sfxVolume, DEFAULT_PROFILE.sfxVolume, 0, 100),
    hasCompletedOnboarding: true,
    ownerUserId: null,
    matchesPlayed: 0,
    updatedAt: Date.now(),
  });
}

export function loadPlayerProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return normalizePlayerProfile(parsed as Partial<PlayerProfile>);
      }
    }
  } catch {
    // ignore storage read errors
  }
  return ensureDailyMissionsOnProfile({ ...DEFAULT_PROFILE, updatedAt: Date.now() });
}

export function savePlayerProfileLocal(profile: PlayerProfile): PlayerProfile {
  const normalized = ensureDailyMissionsOnProfile(profile);
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage write errors
  }
  return normalized;
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToUtf8(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function encodePortableSaveCode(profile: PlayerProfile): string {
  const normalized = normalizePlayerProfile({
    ...profile,
    updatedAt: profile.updatedAt || Date.now(),
  });
  const payload = {
    v: 1,
    app: 'typaholic',
    exportedAt: Date.now(),
    profile: normalized,
  };
  return `${SAVE_CODE_PREFIX}${utf8ToBase64(JSON.stringify(payload))}`;
}

export function validateParsedProfileObject(
  candidate: unknown
): { ok: true; profile: PlayerProfile } | { ok: false; reason: 'invalid_schema' } {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return { ok: false, reason: 'invalid_schema' };
  }
  const obj = candidate as Record<string, unknown>;
  // Unwrap either `{ v, app, profile }` backup envelope or raw `PlayerProfile`
  const rawProfile: unknown =
    obj.profile && typeof obj.profile === 'object' && !Array.isArray(obj.profile)
      ? obj.profile
      : obj;

  if (!rawProfile || typeof rawProfile !== 'object' || Array.isArray(rawProfile)) {
    return { ok: false, reason: 'invalid_schema' };
  }

  const p = rawProfile as Record<string, unknown>;
  const hasCoreField =
    typeof p.level === 'number' &&
    Number.isFinite(p.level) &&
    p.level >= 1 &&
    typeof p.keebCoins === 'number' &&
    Number.isFinite(p.keebCoins) &&
    p.keebCoins >= 0 &&
    Array.isArray(p.unlockedCharacters) &&
    Array.isArray(p.unlockedSkins) &&
    Array.isArray(p.unlockedBackgrounds);

  if (!hasCoreField) {
    return { ok: false, reason: 'invalid_schema' };
  }

  return {
    ok: true,
    profile: normalizePlayerProfile({
      ...(p as Partial<PlayerProfile>),
      updatedAt:
        typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt) && p.updatedAt > 0
          ? p.updatedAt
          : Date.now(),
    }),
  };
}

export function decodePortableSaveCode(
  rawInput: string
):
  | { ok: true; profile: PlayerProfile }
  | { ok: false; reason: 'empty' | 'bad_prefix' | 'corrupt_encoding' | 'invalid_schema' } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, reason: 'empty' };
  }
  if (!trimmed.startsWith(SAVE_CODE_PREFIX)) {
    return { ok: false, reason: 'bad_prefix' };
  }
  const encodedBody = trimmed.slice(SAVE_CODE_PREFIX.length);
  if (!encodedBody) {
    return { ok: false, reason: 'corrupt_encoding' };
  }
  try {
    const jsonText = base64ToUtf8(encodedBody);
    const parsed = JSON.parse(jsonText) as unknown;
    const validated = validateParsedProfileObject(parsed);
    if (!validated.ok) {
      return { ok: false, reason: 'invalid_schema' };
    }
    return { ok: true, profile: validated.profile };
  } catch {
    return { ok: false, reason: 'corrupt_encoding' };
  }
}

export function parseProfileJsonBackup(
  jsonText: string
): { ok: true; profile: PlayerProfile } | { ok: false; reason: 'corrupt_json' | 'invalid_schema' } {
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    const validated = validateParsedProfileObject(parsed);
    if (!validated.ok) {
      return { ok: false, reason: 'invalid_schema' };
    }
    return { ok: true, profile: validated.profile };
  } catch {
    return { ok: false, reason: 'corrupt_json' };
  }
}

export function buildProfileBackupJson(profile: PlayerProfile): string {
  const normalized = normalizePlayerProfile({
    ...profile,
    updatedAt: profile.updatedAt || Date.now(),
  });
  return JSON.stringify(
    {
      v: 1,
      app: 'typaholic',
      exportedAt: new Date().toISOString(),
      profile: normalized,
    },
    null,
    2
  );
}

export function mergePlayerProfiles(
  guestRaw: PlayerProfile,
  cloudRaw: PlayerProfile
): PlayerProfile {
  const guest = normalizePlayerProfile(guestRaw);
  const cloud = normalizePlayerProfile(cloudRaw);

  const guestUpdated = guest.updatedAt || 0;
  const cloudUpdated = cloud.updatedAt || 0;
  const preferCloud =
    cloudUpdated !== guestUpdated
      ? cloudUpdated > guestUpdated
      : cloud.level !== guest.level
      ? cloud.level > guest.level
      : cloud.bestEndlessStage !== guest.bestEndlessStage
      ? cloud.bestEndlessStage > guest.bestEndlessStage
      : cloud.bestWpm >= guest.bestWpm;

  const primary = preferCloud ? cloud : guest;
  const secondary = preferCloud ? guest : cloud;

  const unlockedCharacters = Array.from(
    new Set([...guest.unlockedCharacters, ...cloud.unlockedCharacters])
  );
  const unlockedSkins = Array.from(
    new Set([...guest.unlockedSkins, ...cloud.unlockedSkins])
  );
  const unlockedBackgrounds = Array.from(
    new Set([...guest.unlockedBackgrounds, ...cloud.unlockedBackgrounds])
  );
  const discoveredItems = Array.from(
    new Set([...guest.discoveredItems, ...cloud.discoveredItems])
  );
  const discoveredMerges = Array.from(
    new Set([...guest.discoveredMerges, ...cloud.discoveredMerges])
  );
  const claimedCodes = Array.from(
    new Set([...guest.claimedCodes, ...cloud.claimedCodes])
  );
  const claimedAchievements = Array.from(
    new Set([...(guest.claimedAchievements || []), ...(cloud.claimedAchievements || [])])
  );

  // Pick higher (level, xp) progression
  const cloudXpTotal = cloud.level * 1_000_000 + cloud.xp;
  const guestXpTotal = guest.level * 1_000_000 + guest.xp;
  const higherXpOwner = cloudXpTotal >= guestXpTotal ? cloud : guest;

  // Union match history by id, keep latest 20
  const historyMap = new Map<string, MatchHistoryEntry>();
  for (const item of [...(secondary.matchHistory || []), ...(primary.matchHistory || [])]) {
    if (item && item.id) {
      historyMap.set(item.id, item);
    }
  }
  const matchHistory = Array.from(historyMap.values())
    .sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0))
    .slice(0, 20);

  const mergedSkinMap: Partial<Record<KeyboardCharacterId, SkinId>> = {
    ...(secondary.equippedSkinByCharacter || {}),
    ...(primary.equippedSkinByCharacter || {}),
  };

  const today = getTodayDateKey();
  const dailyBestStage =
    guest.dailyBestDate === today || cloud.dailyBestDate === today
      ? Math.max(
          guest.dailyBestDate === today ? guest.dailyBestStage || 0 : 0,
          cloud.dailyBestDate === today ? cloud.dailyBestStage || 0 : 0
        )
      : 0;
  const dailyBestWpm =
    guest.dailyBestDate === today || cloud.dailyBestDate === today
      ? Math.max(
          guest.dailyBestDate === today ? guest.dailyBestWpm || 0 : 0,
          cloud.dailyBestDate === today ? cloud.dailyBestWpm || 0 : 0
        )
      : 0;

  const guestRankPts = guest.rankPoints ?? DEFAULT_RANK_POINTS;
  const cloudRankPts = cloud.rankPoints ?? DEFAULT_RANK_POINTS;
  const guestRankedGames = (guest.rankedWins || 0) + (guest.rankedLosses || 0);
  const cloudRankedGames = (cloud.rankedWins || 0) + (cloud.rankedLosses || 0);
  const mergedRankPoints =
    cloudRankedGames !== guestRankedGames
      ? cloudRankedGames > guestRankedGames
        ? cloudRankPts
        : guestRankPts
      : Math.max(guestRankPts, cloudRankPts);

  const unlockedAvatars = Array.from(
    new Set([
      ...STARTER_AVATAR_IDS,
      ...(guest.unlockedAvatars || []),
      ...(cloud.unlockedAvatars || []),
    ])
  );
  const unlockedAvatarFrames = Array.from(
    new Set([
      ...STARTER_FRAME_IDS,
      ...(guest.unlockedAvatarFrames || []),
      ...(cloud.unlockedAvatarFrames || []),
    ])
  );
  const safeCustomAvatarDataUrl =
    sanitizeCustomAvatarDataUrl(primary.customAvatarDataUrl) ??
    sanitizeCustomAvatarDataUrl(secondary.customAvatarDataUrl);

  const mergedBase = normalizePlayerProfile({
    ...primary,
    guestLeaderboardId: primary.guestLeaderboardId || secondary.guestLeaderboardId || generateGuestLeaderboardId(),
    level: higherXpOwner.level,
    xp: higherXpOwner.xp,
    keebCoins: Math.max(guest.keebCoins, cloud.keebCoins),
    bestWpm: Math.max(guest.bestWpm, cloud.bestWpm),
    bestEndlessStage: Math.max(guest.bestEndlessStage, cloud.bestEndlessStage),
    bestDuelDamage: Math.max(guest.bestDuelDamage, cloud.bestDuelDamage),
    totalWins: Math.max(guest.totalWins, cloud.totalWins),
    rankPoints: mergedRankPoints,
    rankedWins: Math.max(guest.rankedWins || 0, cloud.rankedWins || 0),
    rankedLosses: Math.max(guest.rankedLosses || 0, cloud.rankedLosses || 0),
    unlockedCharacters,
    unlockedSkins,
    unlockedBackgrounds,
    unlockedAvatars,
    unlockedAvatarFrames,
    avatarFrameId: primary.avatarFrameId || secondary.avatarFrameId || 'frame_basic',
    avatarBgColor: sanitizeAvatarBgColor(primary.avatarBgColor || secondary.avatarBgColor),
    customAvatarDataUrl: safeCustomAvatarDataUrl,
    discoveredItems,
    discoveredMerges,
    claimedCodes,
    claimedAchievements,
    equippedSkinByCharacter: mergedSkinMap,
    matchHistory,
    dailyBestDate: dailyBestStage > 0 || dailyBestWpm > 0 ? today : '',
    dailyBestStage,
    dailyBestWpm,
    dailyPracticeBonusDate:
      guest.dailyPracticeBonusDate === today || cloud.dailyPracticeBonusDate === today
        ? today
        : primary.dailyPracticeBonusDate || '',
    mobileKeyboardMode:
      primary.mobileKeyboardMode === 'device_keyboard'
        ? 'device_keyboard'
        : secondary.mobileKeyboardMode === 'device_keyboard'
        ? 'device_keyboard'
        : 'web_pad',
    hasCompletedOnboarding: Boolean(
      guest.hasCompletedOnboarding || cloud.hasCompletedOnboarding
    ),
    keyConfidence: mergeKeyConfidenceMaps(guest.keyConfidence, cloud.keyConfidence),
    updatedAt: Date.now(),
  });
  const unlockedEval = evaluateAvatarAndFrameUnlocks(mergedBase);
  return {
    ...mergedBase,
    unlockedAvatars: unlockedEval.unlockedAvatars,
    unlockedAvatarFrames: unlockedEval.unlockedAvatarFrames,
  };
}
