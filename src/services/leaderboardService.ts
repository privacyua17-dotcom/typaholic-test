import {
  CUSTOM_AVATAR_LAN_MAX_LEN,
  VALID_AVATAR_FRAME_IDS,
  VALID_AVATAR_IDS,
  sanitizeAvatarBgColor,
  sanitizeCustomAvatarDataUrl,
} from '../data/avatars';
import { DEFAULT_RANK_POINTS, getRankedTier } from '../data/ranked';
import { getTitleLabelById } from '../data/titles';
import { AvatarFrameId, AvatarId, Language, PlayerProfile } from '../types/game';
import { generateGuestLeaderboardId } from '../utils/profileStorage';
import { CloudUserSession, getSupabaseClient, isCloudSupabaseConfigured } from './cloudSave';

export type LeaderboardSortKey = 'rank_points' | 'best_wpm' | 'best_endless_stage';

export interface LeaderboardEntry {
  playerKey: string;
  username: string;
  avatarId: AvatarId;
  avatarFrameId: AvatarFrameId;
  avatarBgColor: string;
  customAvatarDataUrl: string | null;
  titleId: string;
  level: number;
  rankPoints: number;
  rankedWins: number;
  rankedLosses: number;
  bestWpm: number;
  bestEndlessStage: number;
  updatedAt: number;
  isCurrentUser?: boolean;
  isLocalBenchmark?: boolean;
}

export interface LeaderboardFetchResult {
  entries: LeaderboardEntry[];
  source: 'global_live' | 'local_fallback';
  fetchedAt: number;
}

const LEADERBOARD_TABLE = 'public_leaderboard';
const LOCAL_CACHE_KEY = 'typaholic_leaderboard_cache_v1';

function sanitizeAvatarId(val: unknown): AvatarId {
  if (typeof val === 'string' && VALID_AVATAR_IDS.has(val as AvatarId)) {
    return val as AvatarId;
  }
  return 'cat_cool';
}

function sanitizeAvatarFrameId(val: unknown): AvatarFrameId {
  if (typeof val === 'string' && VALID_AVATAR_FRAME_IDS.has(val as AvatarFrameId)) {
    return val as AvatarFrameId;
  }
  return 'frame_basic';
}

function sanitizeUsername(val: unknown): string {
  const cleaned = String(val || '')
    .replace(/[\r\n\t<>]/g, '')
    .trim()
    .slice(0, 20);
  return cleaned || 'Montir';
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function resolvePlayerLeaderboardKey(
  profile: PlayerProfile,
  cloudSession?: CloudUserSession | null
): string {
  if (cloudSession?.userId) return cloudSession.userId.slice(0, 64);
  if (profile.guestLeaderboardId && profile.guestLeaderboardId.trim()) {
    return profile.guestLeaderboardId.trim().slice(0, 64);
  }
  return generateGuestLeaderboardId();
}

export function buildLeaderboardEntryFromProfile(
  profile: PlayerProfile,
  cloudSession?: CloudUserSession | null
): LeaderboardEntry {
  return {
    playerKey: resolvePlayerLeaderboardKey(profile, cloudSession),
    username: sanitizeUsername(profile.username),
    avatarId: sanitizeAvatarId(profile.avatarId || profile.avatarVariant),
    avatarFrameId: sanitizeAvatarFrameId(profile.avatarFrameId),
    avatarBgColor: sanitizeAvatarBgColor(profile.avatarBgColor),
    customAvatarDataUrl: sanitizeCustomAvatarDataUrl(
      profile.customAvatarDataUrl,
      CUSTOM_AVATAR_LAN_MAX_LEN
    ),
    titleId: String(profile.titleId || profile.title || 'novice_tinkerer').slice(0, 48),
    level: clampInt(profile.level, 1, 999, 1),
    rankPoints: clampInt(profile.rankPoints, 0, 99999, DEFAULT_RANK_POINTS),
    rankedWins: clampInt(profile.rankedWins, 0, 99999, 0),
    rankedLosses: clampInt(profile.rankedLosses, 0, 99999, 0),
    bestWpm: clampInt(profile.bestWpm, 0, 400, 0),
    bestEndlessStage: clampInt(profile.bestEndlessStage, 0, 999, 0),
    updatedAt: Date.now(),
    isCurrentUser: true,
  };
}

// Calibrated seasonal reference entries shown ONLY in offline/local fallback mode
const SEASONAL_BENCHMARKS: Omit<LeaderboardEntry, 'updatedAt' | 'isCurrentUser'>[] = [
  {
    playerKey: 'bench_01',
    username: 'KuroThock',
    avatarId: 'crown_endgame',
    avatarFrameId: 'frame_endgame_prismatic',
    avatarBgColor: '#2B1938',
    customAvatarDataUrl: null,
    titleId: 'endgame_archon',
    level: 28,
    rankPoints: 1820,
    rankedWins: 64,
    rankedLosses: 14,
    bestWpm: 142,
    bestEndlessStage: 15,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_02',
    username: 'NadiaLubed',
    avatarId: 'dragon_switch',
    avatarFrameId: 'frame_cyber_glitch',
    avatarBgColor: '#122E3D',
    customAvatarDataUrl: null,
    titleId: 'lubed_veteran',
    level: 24,
    rankPoints: 1645,
    rankedWins: 51,
    rankedLosses: 16,
    bestWpm: 131,
    bestEndlessStage: 13,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_03',
    username: 'RakaCherry',
    avatarId: 'knight_cherry',
    avatarFrameId: 'frame_brass_pcb',
    avatarBgColor: '#3A1926',
    customAvatarDataUrl: null,
    titleId: 'gasket_master',
    level: 21,
    rankPoints: 1490,
    rankedWins: 43,
    rankedLosses: 17,
    bestWpm: 124,
    bestEndlessStage: 12,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_04',
    username: 'SoraGasket',
    avatarId: 'fox_cyber',
    avatarFrameId: 'frame_sakura_blossom',
    avatarBgColor: '#2B1938',
    customAvatarDataUrl: null,
    titleId: 'keycap_artisan',
    level: 19,
    rankPoints: 1340,
    rankedWins: 37,
    rankedLosses: 15,
    bestWpm: 118,
    bestEndlessStage: 11,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_05',
    username: 'BimaTactile',
    avatarId: 'cat_glitch',
    avatarFrameId: 'frame_cyan_led',
    avatarBgColor: '#122E3D',
    customAvatarDataUrl: null,
    titleId: 'switch_collector',
    level: 17,
    rankPoints: 1210,
    rankedWins: 32,
    rankedLosses: 18,
    bestWpm: 111,
    bestEndlessStage: 9,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_06',
    username: 'TessaKeycap',
    avatarId: 'owl_night',
    avatarFrameId: 'frame_rank_sync',
    avatarBgColor: '#172E22',
    customAvatarDataUrl: null,
    titleId: 'speed_typist',
    level: 15,
    rankPoints: 1080,
    rankedWins: 27,
    rankedLosses: 16,
    bestWpm: 104,
    bestEndlessStage: 8,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_07',
    username: 'DimasSolder',
    avatarId: 'bot_solder',
    avatarFrameId: 'frame_brass_pcb',
    avatarBgColor: '#382510',
    customAvatarDataUrl: null,
    titleId: 'workshop_regular',
    level: 13,
    rankPoints: 960,
    rankedWins: 22,
    rankedLosses: 15,
    bestWpm: 96,
    bestEndlessStage: 7,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_08',
    username: 'HanaMint',
    avatarId: 'shiba_thock',
    avatarFrameId: 'frame_cat_ears',
    avatarBgColor: '#3A1926',
    customAvatarDataUrl: null,
    titleId: 'combo_spark',
    level: 11,
    rankPoints: 845,
    rankedWins: 18,
    rankedLosses: 14,
    bestWpm: 89,
    bestEndlessStage: 6,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_09',
    username: 'ZakiLinear',
    avatarId: 'duck_code',
    avatarFrameId: 'frame_cyan_led',
    avatarBgColor: '#122E3D',
    customAvatarDataUrl: null,
    titleId: 'home_row_adept',
    level: 9,
    rankPoints: 730,
    rankedWins: 14,
    rankedLosses: 12,
    bestWpm: 82,
    bestEndlessStage: 5,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_10',
    username: 'MikaStab',
    avatarId: 'penguin_king',
    avatarFrameId: 'frame_basic',
    avatarBgColor: '#1B2030',
    customAvatarDataUrl: null,
    titleId: 'novice_tinkerer',
    level: 7,
    rankPoints: 620,
    rankedWins: 10,
    rankedLosses: 11,
    bestWpm: 74,
    bestEndlessStage: 4,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_11',
    username: 'ArifFilm',
    avatarId: 'cat_cool',
    avatarFrameId: 'frame_basic',
    avatarBgColor: '#172E22',
    customAvatarDataUrl: null,
    titleId: 'novice_tinkerer',
    level: 5,
    rankPoints: 495,
    rankedWins: 6,
    rankedLosses: 9,
    bestWpm: 63,
    bestEndlessStage: 3,
    isLocalBenchmark: true,
  },
  {
    playerKey: 'bench_12',
    username: 'LinaClack',
    avatarId: 'cat_happy',
    avatarFrameId: 'frame_basic',
    avatarBgColor: '#382510',
    customAvatarDataUrl: null,
    titleId: 'novice_tinkerer',
    level: 4,
    rankPoints: 360,
    rankedWins: 3,
    rankedLosses: 7,
    bestWpm: 51,
    bestEndlessStage: 2,
    isLocalBenchmark: true,
  },
];

function sortEntries(entries: LeaderboardEntry[], sortBy: LeaderboardSortKey): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (sortBy === 'best_wpm') {
      return (
        b.bestWpm - a.bestWpm ||
        b.rankPoints - a.rankPoints ||
        b.bestEndlessStage - a.bestEndlessStage
      );
    }
    if (sortBy === 'best_endless_stage') {
      return (
        b.bestEndlessStage - a.bestEndlessStage ||
        b.bestWpm - a.bestWpm ||
        b.rankPoints - a.rankPoints
      );
    }
    return (
      b.rankPoints - a.rankPoints ||
      b.rankedWins - a.rankedWins ||
      b.bestWpm - a.bestWpm
    );
  });
}

function readLocalCache(sortBy: LeaderboardSortKey): LeaderboardEntry[] | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_CACHE_KEY}_${sortBy}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed.slice(0, 50) as LeaderboardEntry[];
  } catch {
    return null;
  }
}

function writeLocalCache(sortBy: LeaderboardSortKey, entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(`${LOCAL_CACHE_KEY}_${sortBy}`, JSON.stringify(entries.slice(0, 50)));
  } catch {
    // ignore quota errors
  }
}

interface RemoteLeaderboardRow {
  player_key?: string;
  username?: string;
  avatar_id?: string;
  avatar_frame_id?: string;
  avatar_bg_color?: string;
  custom_avatar_url?: string | null;
  title_id?: string;
  level?: number;
  rank_points?: number;
  ranked_wins?: number;
  ranked_losses?: number;
  best_wpm?: number;
  best_endless_stage?: number;
  updated_at?: string;
}

function rowToEntry(row: RemoteLeaderboardRow, currentKey: string): LeaderboardEntry {
  const key = String(row.player_key || '');
  return {
    playerKey: key,
    username: sanitizeUsername(row.username),
    avatarId: sanitizeAvatarId(row.avatar_id),
    avatarFrameId: sanitizeAvatarFrameId(row.avatar_frame_id),
    avatarBgColor: sanitizeAvatarBgColor(row.avatar_bg_color),
    customAvatarDataUrl: sanitizeCustomAvatarDataUrl(
      row.custom_avatar_url,
      CUSTOM_AVATAR_LAN_MAX_LEN
    ),
    titleId: String(row.title_id || 'novice_tinkerer').slice(0, 48),
    level: clampInt(row.level, 1, 999, 1),
    rankPoints: clampInt(row.rank_points, 0, 99999, DEFAULT_RANK_POINTS),
    rankedWins: clampInt(row.ranked_wins, 0, 99999, 0),
    rankedLosses: clampInt(row.ranked_losses, 0, 99999, 0),
    bestWpm: clampInt(row.best_wpm, 0, 400, 0),
    bestEndlessStage: clampInt(row.best_endless_stage, 0, 999, 0),
    updatedAt: row.updated_at ? Date.parse(row.updated_at) || Date.now() : Date.now(),
    isCurrentUser: key === currentKey,
  };
}

export async function submitToLeaderboard(
  profile: PlayerProfile,
  cloudSession?: CloudUserSession | null
): Promise<boolean> {
  if (!isCloudSupabaseConfigured()) return false;
  const client = getSupabaseClient();
  if (!client) return false;

  const entry = buildLeaderboardEntryFromProfile(profile, cloudSession);
  try {
    const { error } = await client.from(LEADERBOARD_TABLE).upsert(
      {
        player_key: entry.playerKey,
        username: entry.username,
        avatar_id: entry.avatarId,
        avatar_frame_id: entry.avatarFrameId,
        avatar_bg_color: entry.avatarBgColor,
        custom_avatar_url: entry.customAvatarDataUrl,
        title_id: entry.titleId,
        level: entry.level,
        rank_points: entry.rankPoints,
        ranked_wins: entry.rankedWins,
        ranked_losses: entry.rankedLosses,
        best_wpm: entry.bestWpm,
        best_endless_stage: entry.bestEndlessStage,
        updated_at: new Date(entry.updatedAt).toISOString(),
      },
      { onConflict: 'player_key' }
    );
    if (error) return false;
    return true;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(
  sortBy: LeaderboardSortKey,
  currentProfile: PlayerProfile,
  cloudSession?: CloudUserSession | null,
  limit: number = 50
): Promise<LeaderboardFetchResult> {
  const safeLimit = Math.max(10, Math.min(100, Math.floor(limit)));
  const currentEntry = buildLeaderboardEntryFromProfile(currentProfile, cloudSession);

  if (isCloudSupabaseConfigured()) {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { data, error } = await client
          .from(LEADERBOARD_TABLE)
          .select(
            'player_key, username, avatar_id, avatar_frame_id, avatar_bg_color, custom_avatar_url, title_id, level, rank_points, ranked_wins, ranked_losses, best_wpm, best_endless_stage, updated_at'
          )
          .order(sortBy, { ascending: false })
          .limit(safeLimit);

        if (!error && Array.isArray(data) && data.length > 0) {
          const remoteEntries = (data as RemoteLeaderboardRow[]).map((row) =>
            rowToEntry(row, currentEntry.playerKey)
          );
          const hasSelf = remoteEntries.some((e) => e.playerKey === currentEntry.playerKey);
          const merged = hasSelf
            ? remoteEntries.map((e) =>
                e.playerKey === currentEntry.playerKey
                  ? { ...currentEntry, updatedAt: Math.max(e.updatedAt, currentEntry.updatedAt) }
                  : e
              )
            : remoteEntries;
          const sorted = sortEntries(merged, sortBy).slice(0, safeLimit);
          writeLocalCache(sortBy, sorted);
          return {
            entries: sorted,
            source: 'global_live',
            fetchedAt: Date.now(),
          };
        }
      } catch {
        // Fall through cleanly to cached / local benchmark fallback
      }
    }
  }

  const cached = readLocalCache(sortBy);
  if (cached && cached.length > 0) {
    const withoutSelf = cached.filter((e) => e.playerKey !== currentEntry.playerKey);
    const merged = sortEntries([...withoutSelf, currentEntry], sortBy).slice(0, safeLimit);
    return {
      entries: merged,
      source: 'local_fallback',
      fetchedAt: Date.now(),
    };
  }

  const fallbackPool: LeaderboardEntry[] = [
    ...SEASONAL_BENCHMARKS.map((b) => ({
      ...b,
      updatedAt: Date.now() - 86400000,
      isCurrentUser: false,
    })),
    currentEntry,
  ];

  return {
    entries: sortEntries(fallbackPool, sortBy).slice(0, safeLimit),
    source: 'local_fallback',
    fetchedAt: Date.now(),
  };
}

export function formatLeaderboardTitle(titleId: string, lang: Language): string {
  return getTitleLabelById(titleId, lang) || (lang === 'id' ? 'Montir Pemula' : 'Novice Tinkerer');
}

export function getLeaderboardTierMeta(rankPoints: number) {
  return getRankedTier(rankPoints);
}
