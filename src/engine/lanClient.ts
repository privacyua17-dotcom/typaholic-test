import { getLexicon } from '../data/lexicon';
import {
  computeLanTeamBlocks,
  computeMatchWinLimits,
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  normalizeMatchCustomSettings,
  resolveRoundByBlocks,
} from '../data/matchRules';
import {
  VALID_AVATAR_FRAME_IDS,
  VALID_AVATAR_IDS,
  sanitizeAvatarBgColor,
  sanitizeCustomAvatarDataUrl,
  CUSTOM_AVATAR_LAN_MAX_LEN,
} from '../data/avatars';
import {
  ArenaBackgroundId,
  AvatarFrameId,
  DisruptionType,
  KeyboardCharacterId,
  LanAvatarId,
  LanEmoteId,
  LanTeamBlockSnapshot,
  LaneType,
  Language,
  LeagueId,
  MatchCustomSettings,
  RoundOption,
  SkinId,
} from '../types/game';
import { isLanLocalAddress } from '../utils/roomLink';

export interface ServerStats {
  onlineCount: number;
  rankedQueueCount: number;
  connected: boolean;
}

export interface RankedQueueJoinPayload {
  username: string;
  rankPoints: number;
  level: number;
  title: string;
  avatarId: LanAvatarId;
  avatarFrameId?: AvatarFrameId;
  avatarBgColor?: string;
  customAvatarDataUrl?: string | null;
  characterId: KeyboardCharacterId;
  skinId: SkinId;
  backgroundId: ArenaBackgroundId;
  lang: Language;
  bestWpm: number;
  totalWins: number;
}

export interface RankedMatchFoundOpponent {
  id: string;
  name: string;
  username: string;
  avatarId: LanAvatarId;
  avatarFrameId?: AvatarFrameId;
  avatarBgColor?: string;
  customAvatarDataUrl?: string | null;
  title: string;
  level: number;
  rankPoints: number;
  bestWpm: number;
  totalWins: number;
  characterId: KeyboardCharacterId;
  skinId: SkinId;
  backgroundId: ArenaBackgroundId;
}

export type WsConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';
export type LanTransportKind = 'local_ws' | 'supabase_realtime';

export interface OpenRoomSummary {
  roomCode: string;
  hostName: string;
  teamMode?: '1v1' | '2v2';
  playerCount?: number;
  maxPlayers?: number;
  league: LeagueId;
  lang: Language;
  targetWins: number;
  totalRounds: number;
  customSettings?: MatchCustomSettings;
  characterId?: KeyboardCharacterId;
  skinId?: SkinId;
  keyboardShape?: string;
  backgroundId?: ArenaBackgroundId;
  createdAt: number;
}

export interface LanRoomMemberSnapshot {
  id: string;
  name: string;
  username?: string;
  avatarId?: LanAvatarId;
  avatarFrameId?: AvatarFrameId;
  avatarBgColor?: string;
  customAvatarDataUrl?: string | null;
  title?: string;
  level?: number;
  rankPoints?: number;
  bestWpm?: number;
  totalWins?: number;
  team: 'aqua' | 'coral';
  slotIndex: number;
  ready: boolean;
  shopReady: boolean;
  connected?: boolean;
  characterId?: KeyboardCharacterId;
  skinId?: SkinId;
  keyboardShape?: string;
  backgroundId?: ArenaBackgroundId;
}

export interface AuthoritativeTeamSnapshot {
  left: number;
  leftMax: number;
  main: number;
  mainMax: number;
  right: number;
  rightMax: number;
  guard: number;
  guardCap: number;
  overdrive: number;
}

export interface NeutralPacketSeedPayload {
  packetId: string;
  lane: 'left' | 'main' | 'right';
  kind: 'standard' | 'rush' | 'doubleshot' | 'jammer' | 'giant' | 'gold_keycap';
  word: string;
  nextWord?: string;
  damage: number;
  speedMultiplier?: number;
  disruption?: DisruptionType;
}

export type LanServerEvent =
  | { type: 'ROOMS_LIST'; rooms: OpenRoomSummary[] }
  | { type: 'ROOMS_UPDATED'; rooms: OpenRoomSummary[] }
  | {
      type: 'ROOM_CREATED';
      roomCode: string;
      playerId?: string;
      role: 'host';
      teamMode?: '1v1' | '2v2';
      myTeam?: 'aqua' | 'coral';
      mySlotIndex?: number;
    }
  | {
      type: 'ROOM_JOINED';
      roomCode: string;
      playerId?: string;
      role: 'guest';
      teamMode?: '1v1' | '2v2';
      myTeam?: 'aqua' | 'coral';
      mySlotIndex?: number;
      league: LeagueId;
      lang: Language;
      totalRounds: RoundOption;
      targetWins?: number;
      customSettings?: MatchCustomSettings;
    }
  | {
      type: 'REJOIN_ACCEPTED';
      roomCode: string;
      playerId: string;
      role: 'host' | 'guest';
      teamMode: '1v1' | '2v2';
      myTeam: 'aqua' | 'coral';
      mySlotIndex: number;
      league: LeagueId;
      lang: Language;
      totalRounds: RoundOption;
      targetWins: number;
      customSettings?: MatchCustomSettings;
      round: number;
      phase: number;
      timerMode: 'combat' | 'buy' | 'stage_shop';
      combatSecondsLeft: number;
      buySecondsLeft: number;
      aqua: AuthoritativeTeamSnapshot;
      coral: AuthoritativeTeamSnapshot;
    }
  | {
      type: 'ROOM_STATE';
      roomCode: string;
      teamMode?: '1v1' | '2v2';
      league: LeagueId;
      lang: Language;
      totalRounds: RoundOption;
      targetWins?: number;
      customSettings?: MatchCustomSettings;
      round: number;
      status?: 'waiting' | 'playing';
      players?: LanRoomMemberSnapshot[];
      host: {
        name: string;
        username?: string;
        avatarId?: LanAvatarId;
        avatarFrameId?: AvatarFrameId;
        avatarBgColor?: string;
        customAvatarDataUrl?: string | null;
        title?: string;
        level?: number;
        rankPoints?: number;
        bestWpm?: number;
        totalWins?: number;
        ready: boolean;
        shopReady: boolean;
        characterId?: KeyboardCharacterId;
        skinId?: SkinId;
        keyboardShape?: string;
        backgroundId?: ArenaBackgroundId;
      };
      guest: {
        name: string;
        username?: string;
        avatarId?: LanAvatarId;
        avatarFrameId?: AvatarFrameId;
        avatarBgColor?: string;
        customAvatarDataUrl?: string | null;
        title?: string;
        level?: number;
        rankPoints?: number;
        bestWpm?: number;
        totalWins?: number;
        ready: boolean;
        shopReady: boolean;
        characterId?: KeyboardCharacterId;
        skinId?: SkinId;
        keyboardShape?: string;
        backgroundId?: ArenaBackgroundId;
      } | null;
    }
  | {
      type: 'START_MATCH';
      round: number;
      teamMode?: '1v1' | '2v2';
      league: LeagueId;
      lang: Language;
      totalRounds: RoundOption;
      targetWins?: number;
      customSettings?: MatchCustomSettings;
      aqua?: AuthoritativeTeamSnapshot;
      coral?: AuthoritativeTeamSnapshot;
    }
  | {
      type: 'START_ROUND';
      round: number;
      teamMode?: '1v1' | '2v2';
      league: LeagueId;
      lang: Language;
      totalRounds: RoundOption;
      targetWins?: number;
      customSettings?: MatchCustomSettings;
      aqua?: AuthoritativeTeamSnapshot;
      coral?: AuthoritativeTeamSnapshot;
    }
  | {
      type: 'TIMER_SYNC';
      mode: 'combat' | 'buy' | 'stage_shop';
      combatSecondsLeft: number;
      buySecondsLeft: number;
      phase: number;
      round: number;
    }
  | { type: 'ENTER_BUY_PHASE'; phase: number; buySecondsLeft: number }
  | { type: 'START_PHASE'; phase: number }
  | {
      type: 'TEAM_STATE';
      aqua: AuthoritativeTeamSnapshot;
      coral: AuthoritativeTeamSnapshot;
      reason?: string;
    }
  | {
      type: 'PAUSE_SYNC';
      paused: boolean;
      reason: 'RECONNECTING' | 'RECONNECTED';
      playerName: string;
      playerId?: string;
      graceMs?: number;
      expiresAt?: number;
    }
  | ({ type: 'NEUTRAL_PACKET' } & NeutralPacketSeedPayload)
  | ({ type: 'AMBIENT_PACKET' } & NeutralPacketSeedPayload)
  | {
      type: 'CLAIM_RESULT';
      ok: boolean;
      packetId: string;
      claimedBy: string;
      claimedByName: string;
      claimedByTeam?: 'aqua' | 'coral';
      slotIndex?: number;
    }
  | {
      type: 'RELEASE_CLAIM';
      packetId: string;
      releasedBy: string;
    }
  | {
      type: 'COMPLETE_PACKET';
      packetId: string;
      completedBy: string;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | {
      type: 'SHOP_PICK_EVENT';
      playerId?: string;
      playerName: string;
      itemLabel: string;
      isReady?: boolean;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | {
      type: 'EMOTE';
      emoteId: LanEmoteId;
      fromPlayerId?: string;
      fromName?: string;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | { type: 'KEY_TAP'; key: string; fromTeam?: 'aqua' | 'coral'; fromSlot?: number }
  | {
      type: 'SPAWN_PACKET';
      lane: 'left' | 'main' | 'right';
      kind: 'standard' | 'rush' | 'doubleshot' | 'jammer' | 'giant' | 'gold_keycap';
      word: string;
      nextWord?: string;
      damage: number;
      speedMultiplier?: number;
      disruption?: DisruptionType;
      parried?: boolean;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | {
      type: 'PACKET_EVENT';
      lane: 'left' | 'main' | 'right';
      kind: 'standard' | 'rush' | 'doubleshot' | 'jammer' | 'giant' | 'gold_keycap';
      word: string;
      nextWord?: string;
      damage: number;
      speedMultiplier?: number;
      disruption?: DisruptionType;
      parried?: boolean;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | {
      type: 'PACKET_LOCK';
      word: string;
      lockedBy: 'P1' | 'P2' | null;
      fromTeam?: 'aqua' | 'coral';
    }
  | {
      type: 'TEAM_ULTIMATE';
      fromTeam: 'aqua' | 'coral';
      fromSlot: number;
      timestamp: number;
    }
  | {
      type: 'BLOCK_HP_SYNC';
      left: number;
      leftMax: number;
      main: number;
      mainMax: number;
      right: number;
      rightMax: number;
      guard: number;
      overdrive: number;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | {
      type: 'SHIELD_SYNC';
      guard: number;
      overdrive: number;
      fromTeam?: 'aqua' | 'coral';
      fromSlot?: number;
    }
  | { type: 'DISRUPTION'; disruption: DisruptionType; fromTeam?: 'aqua' | 'coral' }
  | { type: 'DISRUPTION_EVENT'; disruption: DisruptionType; fromTeam?: 'aqua' | 'coral' }
  | {
      type: 'WORD_COMPLETE';
      lane: LaneType;
      word: string;
      damage: number;
      guardBreakMultiplier: number;
      guardGain: number;
      disruption?: DisruptionType;
      fromTeam?: 'aqua' | 'coral';
    }
  | { type: 'PARRY_TRIGGER'; reflectedDamage: number; fromTeam?: 'aqua' | 'coral' }
  | { type: 'DISRUPTION_APPLIED'; disruption: DisruptionType; fromTeam?: 'aqua' | 'coral' }
  | { type: 'HP_SYNC'; hp: number; guard: number; overdrive: number; fromTeam?: 'aqua' | 'coral' }
  | {
      type: 'ROUND_RESULT';
      lostByKo: boolean;
      reason?: 'KO' | 'TIMER_HP' | 'SURRENDER';
      winningTeam?: 'aqua' | 'coral';
      losingTeam?: 'aqua' | 'coral';
      surrenderedBy?: string;
      aquaWins?: number;
      coralWins?: number;
      matchOver?: boolean;
      matchWinnerTeam?: 'aqua' | 'coral';
    }
  | { type: 'PONG'; ts: number }
  | { type: 'SERVER_STATS'; onlineCount: number; rankedQueueCount: number }
  | {
      type: 'RANKED_MATCH_FOUND';
      roomCode: string;
      role: 'host' | 'guest';
      myTeam: 'aqua' | 'coral';
      mySlotIndex: number;
      league: LeagueId;
      lang: Language;
      totalRounds: RoundOption;
      customSettings?: MatchCustomSettings;
      initialAqua?: AuthoritativeTeamSnapshot;
      initialCoral?: AuthoritativeTeamSnapshot;
      opponent: RankedMatchFoundOpponent;
    }
  | { type: 'OPPONENT_LEFT'; slotIndex?: number; name?: string; reason?: string }
  | { type: 'LAN_ERROR'; message: string };

type Listener = (evt: LanServerEvent) => void;
type StatusListener = (status: WsConnectionStatus) => void;
type TransportListener = (transport: LanTransportKind) => void;
type ServerStatsListener = (stats: ServerStats) => void;

const PLAYER_ID_STORAGE_KEY = 'typaholic_lan_player_id';
const ROOM_CODE_STORAGE_KEY = 'typaholic_lan_room_code';
const LOBBY_TOPIC = 'realtime:typa_lobby';
const GLOBAL_PRESENCE_TOPIC = 'realtime:typa_global_presence';
const RANKED_QUEUE_TOPIC = 'realtime:typa_ranked_queue';
const KEY_TAP_THROTTLE_MS = 80;
const EMOTE_COOLDOWN_MS = 3000;

interface SupaTeamState extends AuthoritativeTeamSnapshot {
  fuseUsedLeft: boolean;
  fuseUsedRight: boolean;
}

interface SupaPlayerRecord extends LanRoomMemberSnapshot {
  lastEmoteAt: number;
}

interface SupaNeutralPacket extends NeutralPacketSeedPayload {
  claimedBy: string | null;
  claimedByName: string | null;
  claimedByTeam: 'aqua' | 'coral' | null;
  slotIndex: number | null;
  spawnedAt: number;
}

interface SupaHostRoomState {
  code: string;
  teamMode: '1v1' | '2v2';
  league: LeagueId;
  lang: Language;
  totalRounds: number;
  targetWins: number;
  settings: MatchCustomSettings;
  aquaWins: number;
  coralWins: number;
  round: number;
  phase: number;
  status: 'waiting' | 'playing';
  timerMode: 'combat' | 'buy' | 'stage_shop';
  combatSecondsLeft: number;
  buySecondsLeft: number;
  stageShopSecondsLeft: number;
  stageShopTimer: ReturnType<typeof setTimeout> | null;
  neutralWaveCounter: number;
  activeNeutralPackets: Map<string, SupaNeutralPacket>;
  processedEvents: Set<string>;
  processedEventQueue: string[];
  teamStates: {
    aqua: SupaTeamState;
    coral: SupaTeamState;
  };
  createdAt: number;
  isRanked?: boolean;
  players: SupaPlayerRecord[];
}

interface PhoenixEnvelope {
  topic?: string;
  event?: string;
  payload?: Record<string, unknown>;
  ref?: string | null;
}

function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') {
    return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }
  try {
    const existing = window.sessionStorage.getItem(PLAYER_ID_STORAGE_KEY);
    if (existing && existing.length >= 6) return existing;
    const created = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(PLAYER_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }
}

function getSupabaseRealtimeConfig(): { url: string; anonKey: string; wsUrl: string } | null {
  const url =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_SUPABASE_URL || '').trim()
      : '';
  const anonKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
      : '';
  if (!url || !anonKey || !/^https?:\/\//i.test(url)) return null;
  const clean = url.replace(/\/+$/, '');
  const wsBase = clean.startsWith('https://')
    ? `wss://${clean.slice('https://'.length)}`
    : `ws://${clean.slice('http://'.length)}`;
  return {
    url: clean,
    anonKey,
    wsUrl: `${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(anonKey)}&vsn=1.0.0`,
  };
}

function sanitizeAvatarId(val: unknown): LanAvatarId {
  if (typeof val === 'string' && VALID_AVATAR_IDS.has(val as LanAvatarId)) {
    return val as LanAvatarId;
  }
  return 'cat_cool';
}

function sanitizeAvatarFrameId(val: unknown): AvatarFrameId {
  if (typeof val === 'string' && VALID_AVATAR_FRAME_IDS.has(val as AvatarFrameId)) {
    return val as AvatarFrameId;
  }
  return 'frame_basic';
}

function sanitizeLanPhoto(val: unknown): string | null {
  return sanitizeCustomAvatarDataUrl(val, CUSTOM_AVATAR_LAN_MAX_LEN);
}

function resolveRankedLeagueFromRp(rp: number): LeagueId {
  if (rp >= 1500) return 'pro';
  if (rp >= 700) return 'standard';
  return 'beginner';
}

function sanitizeFiniteInt(val: unknown, fallback: number, min = 0, max = 999999): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function generateSupaRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function createSupaTeamState(
  teamMode: '1v1' | '2v2',
  players: SupaPlayerRecord[],
  team: 'aqua' | 'coral',
  settings: MatchCustomSettings = DEFAULT_MATCH_CUSTOM_SETTINGS
): SupaTeamState {
  const charIds = players
    .filter((p) => p.team === team)
    .map((p) => p.characterId || 'classic_office_tkl');
  const snap: LanTeamBlockSnapshot = computeLanTeamBlocks(teamMode, charIds, settings);
  return {
    ...snap,
    fuseUsedLeft: false,
    fuseUsedRight: false,
  };
}

function serializeTeamSnapshot(ts: SupaTeamState): AuthoritativeTeamSnapshot {
  return {
    left: ts.left,
    leftMax: ts.leftMax,
    main: ts.main,
    mainMax: ts.mainMax,
    right: ts.right,
    rightMax: ts.rightMax,
    guard: ts.guard,
    guardCap: ts.guardCap,
    overdrive: ts.overdrive,
  };
}

function seededRandom(seedNum: number): number {
  const x = Math.sin(seedNum * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

class LanClient {
  private ws: WebSocket | null = null;
  private listeners = new Set<Listener>();
  private statusListeners = new Set<StatusListener>();
  private transportListeners = new Set<TransportListener>();
  private serverStatsListeners = new Set<ServerStatsListener>();
  private serverStats: ServerStats = { onlineCount: 0, rankedQueueCount: 0, connected: false };
  private status: WsConnectionStatus = 'disconnected';
  private transport: LanTransportKind = 'local_ws';
  private detectedTransport: LanTransportKind | null = null;
  private detectPromise: Promise<LanTransportKind> | null = null;
  private shouldAutoReconnect = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private connectPromise: Promise<void> | null = null;
  private playerId: string = getOrCreatePlayerId();
  private activeRoomCode: string | null = null;

  // Supabase Realtime Phoenix state
  private phxRefCounter = 1;
  private phxHeartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private joinedTopics = new Set<string>();
  private joinCallbacks = new Map<string, Array<(ok: boolean) => void>>();
  private pendingJoinRefs = new Map<string, string>();
  private lobbyPresenceMap = new Map<string, OpenRoomSummary>();
  private globalPresenceMap = new Map<string, { status?: string }>();
  private rankedQueuePresenceMap = new Map<
    string,
    RankedQueueJoinPayload & { playerId: string; joinedAt: number }
  >();
  private activeRankedQueuePayload: (RankedQueueJoinPayload & { playerId: string; joinedAt: number }) | null = null;
  private supaRankedMatcherTimer: ReturnType<typeof setInterval> | null = null;
  private currentRoomTopic: string | null = null;
  private myRoleInRoom: 'host' | 'guest' | null = null;
  private myTeamInRoom: 'aqua' | 'coral' = 'aqua';
  private mySlotInRoom = 0;
  private hostRoom: SupaHostRoomState | null = null;
  private hostClockTimer: ReturnType<typeof setInterval> | null = null;
  private rankedHostStartTimer: ReturnType<typeof setTimeout> | null = null;
  private joinTimeoutTimer: ReturnType<typeof setTimeout> | null = null;
  private joinRetryTimer: ReturnType<typeof setTimeout> | null = null;
  private lastKeyTapSentAt = 0;
  private pendingPing: { ref: string; ts: number } | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.activeRoomCode = window.sessionStorage.getItem(ROOM_CODE_STORAGE_KEY);
      } catch {
        this.activeRoomCode = null;
      }
    }
  }

  public getPlayerId(): string {
    return this.playerId;
  }

  public getTransport(): LanTransportKind {
    return this.transport;
  }

  public getActiveRoomCode(): string | null {
    return this.activeRoomCode;
  }

  public setActiveRoomCode(code: string | null) {
    this.activeRoomCode = code;
    if (typeof window !== 'undefined') {
      try {
        if (code) {
          window.sessionStorage.setItem(ROOM_CODE_STORAGE_KEY, code);
        } else {
          window.sessionStorage.removeItem(ROOM_CODE_STORAGE_KEY);
        }
      } catch {
        // ignore storage restrictions
      }
    }
  }

  private setStatus(next: WsConnectionStatus) {
    this.status = next;
    if (next !== 'connected') {
      this.updateServerStats({ ...this.serverStats, connected: false });
    }
    this.statusListeners.forEach((fn) => fn(next));
  }

  private updateServerStats(next: ServerStats) {
    this.serverStats = next;
    this.serverStatsListeners.forEach((fn) => fn(next));
  }

  public getServerStats(): ServerStats {
    return this.serverStats;
  }

  public subscribeServerStats(fn: ServerStatsListener): () => void {
    this.serverStatsListeners.add(fn);
    fn(this.serverStats);
    return () => {
      this.serverStatsListeners.delete(fn);
    };
  }

  public ensurePresenceConnected(): void {
    if (typeof window === 'undefined') return;
    void this.connect()
      .then(() => {
        if (this.transport === 'supabase_realtime') {
          void this.ensureChannelJoined(GLOBAL_PRESENCE_TOPIC).then((ok) => {
            if (ok) {
              this.trackGlobalPresence(this.activeRankedQueuePayload ? 'ranked_queue' : 'online');
            }
          });
        } else if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.send({ type: 'GET_SERVER_STATS' });
        }
      })
      .catch(() => {
        // Fail silently when offline or unconfigured
      });
  }

  private trackGlobalPresence(status: 'online' | 'ranked_queue') {
    if (this.transport !== 'supabase_realtime' || !this.joinedTopics.has(GLOBAL_PRESENCE_TOPIC)) {
      return;
    }
    this.sendPhx(GLOBAL_PRESENCE_TOPIC, 'presence', {
      type: 'presence',
      event: 'track',
      payload: {
        playerId: this.playerId,
        status,
        ts: Date.now(),
      },
    });
  }

  private recomputeGlobalStatsFromPresence() {
    const onlineCount = Math.max(1, this.globalPresenceMap.size);
    let rankedQueueCount = 0;
    for (const entry of this.globalPresenceMap.values()) {
      if (entry.status === 'ranked_queue') rankedQueueCount += 1;
    }
    this.updateServerStats({
      onlineCount,
      rankedQueueCount: Math.max(rankedQueueCount, this.rankedQueuePresenceMap.size),
      connected: this.status === 'connected',
    });
  }

  private setTransport(next: LanTransportKind) {
    if (this.transport !== next) {
      this.transport = next;
      this.transportListeners.forEach((fn) => fn(next));
    }
  }

  public getStatus(): WsConnectionStatus {
    return this.status;
  }

  public subscribeStatus(fn: StatusListener): () => void {
    this.statusListeners.add(fn);
    fn(this.status);
    return () => {
      this.statusListeners.delete(fn);
    };
  }

  public subscribeTransport(fn: TransportListener): () => void {
    this.transportListeners.add(fn);
    fn(this.transport);
    return () => {
      this.transportListeners.delete(fn);
    };
  }

  private emitLocal(evt: LanServerEvent) {
    this.listeners.forEach((fn) => fn(evt));
  }

  private async resolveTransport(): Promise<LanTransportKind> {
    if (this.detectedTransport) return this.detectedTransport;
    if (this.detectPromise) return this.detectPromise;

    this.detectPromise = (async (): Promise<LanTransportKind> => {
      const supaCfg = getSupabaseRealtimeConfig();
      const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
      const hasLocalHostPattern =
        isLanLocalAddress(hostname) || hostname.endsWith('.run.app');

      if (hasLocalHostPattern) {
        this.detectedTransport = 'local_ws';
        return 'local_ws';
      }

      // Probe /api/server-info to check if Node Express server.ts is backing this domain
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 1400);
        const res = await fetch('/api/server-info', {
          method: 'GET',
          signal: controller.signal,
        });
        clearTimeout(tid);
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          const data = (await res.json()) as {
            ok?: boolean;
            backend?: string;
            port?: number;
          };
          if (
            data?.ok === true &&
            data?.backend === 'express_ws' &&
            typeof data?.port === 'number'
          ) {
            this.detectedTransport = 'local_ws';
            return 'local_ws';
          }
        }
      } catch {
        // Static hosting (Vercel / Cloudflare Pages / Netlify) has no /api/server-info backend
      }

      if (supaCfg) {
        this.detectedTransport = 'supabase_realtime';
        return 'supabase_realtime';
      }

      this.detectedTransport = 'local_ws';
      return 'local_ws';
    })().finally(() => {
      this.detectPromise = null;
    });

    return this.detectPromise;
  }

  public connect(): Promise<void> {
    this.shouldAutoReconnect = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      if (this.status !== 'connected') this.setStatus('connected');
      return Promise.resolve();
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.setStatus(this.reconnectAttempt > 0 ? 'reconnecting' : 'connecting');

    this.connectPromise = (async () => {
      try {
        const chosen = await this.resolveTransport();
        this.setTransport(chosen);

        if (chosen === 'supabase_realtime') {
          await this.connectSupabaseRealtime();
          return;
        }

        try {
          await this.connectLocalWs();
        } catch (err) {
          // If local /ws is unreachable on a hybrid host and Supabase Realtime keys exist, fail over cleanly
          if (getSupabaseRealtimeConfig()) {
            this.detectedTransport = 'supabase_realtime';
            this.setTransport('supabase_realtime');
            await this.connectSupabaseRealtime();
            return;
          }
          throw err;
        }
      } catch (err) {
        this.connectPromise = null;
        throw err;
      }
    })();

    return this.connectPromise;
  }

  private connectLocalWs(): Promise<void> {
    return new Promise((resolve, reject) => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(url);
      this.ws = socket;
      let settled = false;

      socket.onopen = () => {
        const wasReconnecting = this.reconnectAttempt > 0;
        this.reconnectAttempt = 0;
        this.connectPromise = null;
        this.setStatus('connected');
        settled = true;
        if (wasReconnecting && this.activeRoomCode) {
          this.send({
            type: 'REJOIN_ROOM',
            roomCode: this.activeRoomCode,
            playerId: this.playerId,
          });
        }
        this.send({ type: 'GET_SERVER_STATS' });
        resolve();
      };

      socket.onerror = () => {
        if (!settled) {
          this.connectPromise = null;
          settled = true;
          reject(new Error('WebSocket connection failed'));
        }
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as LanServerEvent;
          if (parsed.type === 'SERVER_STATS') {
            this.updateServerStats({
              onlineCount: Math.max(0, Number(parsed.onlineCount) || 0),
              rankedQueueCount: Math.max(0, Number(parsed.rankedQueueCount) || 0),
              connected: true,
            });
          } else if (parsed.type === 'ROOM_CREATED' || parsed.type === 'ROOM_JOINED') {
            this.setActiveRoomCode(parsed.roomCode);
          } else if (parsed.type === 'RANKED_MATCH_FOUND') {
            this.setActiveRoomCode(parsed.roomCode);
          } else if (parsed.type === 'OPPONENT_LEFT' && parsed.reason === 'TIMEOUT') {
            this.setActiveRoomCode(null);
          } else if (parsed.type === 'LAN_ERROR' && parsed.message.includes('not found')) {
            this.setActiveRoomCode(null);
          }
          this.listeners.forEach((fn) => fn(parsed));
        } catch {
          // ignore malformed frames
        }
      };

      socket.onclose = () => {
        if (this.ws === socket) {
          this.ws = null;
          this.connectPromise = null;
        }
        if (this.shouldAutoReconnect) {
          this.setStatus('reconnecting');
          const delay = Math.min(4000, 600 + this.reconnectAttempt * 600);
          this.reconnectAttempt += 1;
          this.reconnectTimer = setTimeout(() => {
            if (this.shouldAutoReconnect) {
              this.connect().catch(() => {});
            }
          }, delay);
        } else {
          this.setStatus('disconnected');
        }
      };
    });
  }

  private nextRef(): string {
    const r = String(this.phxRefCounter);
    this.phxRefCounter += 1;
    return r;
  }

  private sendPhx(topic: string, event: string, payload: Record<string, unknown>, ref?: string | null) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        topic,
        event,
        payload,
        ref: ref === undefined ? this.nextRef() : ref,
      })
    );
  }

  private ensureChannelJoined(topic: string): Promise<boolean> {
    if (this.joinedTopics.has(topic)) return Promise.resolve(true);
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return Promise.resolve(false);

    return new Promise((resolve) => {
      const list = this.joinCallbacks.get(topic) || [];
      list.push(resolve);
      this.joinCallbacks.set(topic, list);

      if (list.length === 1) {
        const ref = this.nextRef();
        this.pendingJoinRefs.set(ref, topic);
        this.sendPhx(
          topic,
          'phx_join',
          {
            config: {
              broadcast: { self: false, ack: false },
              presence: { key: this.playerId },
            },
          },
          ref
        );
      }
    });
  }

  private leavePhxChannel(topic: string | null) {
    if (!topic) return;
    this.joinedTopics.delete(topic);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendPhx(topic, 'phx_leave', {});
    }
  }

  private broadcastRoomMsg(topic: string, payload: Record<string, unknown>) {
    if (!this.joinedTopics.has(topic)) return;
    this.sendPhx(
      topic,
      'broadcast',
      {
        type: 'broadcast',
        event: 'typa_msg',
        payload,
      },
      null
    );
  }

  private connectSupabaseRealtime(): Promise<void> {
    const cfg = getSupabaseRealtimeConfig();
    if (!cfg) {
      this.connectPromise = null;
      return Promise.reject(new Error('Supabase Realtime env not configured'));
    }

    return new Promise((resolve, reject) => {
      const socket = new WebSocket(cfg.wsUrl);
      this.ws = socket;
      let settled = false;

      socket.onopen = async () => {
        this.reconnectAttempt = 0;
        this.connectPromise = null;
        this.joinedTopics.clear();
        this.pendingJoinRefs.clear();

        if (this.phxHeartbeatTimer) clearInterval(this.phxHeartbeatTimer);
        this.phxHeartbeatTimer = setInterval(() => {
          this.sendPhx('phoenix', 'heartbeat', {});
        }, 25000);

        await this.ensureChannelJoined(LOBBY_TOPIC);
        await this.ensureChannelJoined(GLOBAL_PRESENCE_TOPIC);
        this.trackGlobalPresence(this.activeRankedQueuePayload ? 'ranked_queue' : 'online');
        if (this.currentRoomTopic) {
          await this.ensureChannelJoined(this.currentRoomTopic);
        }

        this.setStatus('connected');
        this.recomputeGlobalStatsFromPresence();
        settled = true;
        resolve();
      };

      socket.onerror = () => {
        if (!settled) {
          this.connectPromise = null;
          settled = true;
          reject(new Error('Supabase Realtime connection failed'));
        }
      };

      socket.onmessage = (event) => {
        try {
          const frame = JSON.parse(event.data) as PhoenixEnvelope;
          this.handlePhoenixFrame(frame);
        } catch {
          // ignore malformed frames
        }
      };

      socket.onclose = () => {
        if (this.phxHeartbeatTimer) {
          clearInterval(this.phxHeartbeatTimer);
          this.phxHeartbeatTimer = null;
        }
        this.joinedTopics.clear();
        if (this.ws === socket) {
          this.ws = null;
          this.connectPromise = null;
        }
        if (this.shouldAutoReconnect) {
          this.setStatus('reconnecting');
          const delay = Math.min(4000, 700 + this.reconnectAttempt * 600);
          this.reconnectAttempt += 1;
          this.reconnectTimer = setTimeout(() => {
            if (this.shouldAutoReconnect) {
              this.connect().catch(() => {});
            }
          }, delay);
        } else {
          this.setStatus('disconnected');
        }
      };
    });
  }

  private extractOpenRoomsFromPresence(): OpenRoomSummary[] {
    const rooms = Array.from(this.lobbyPresenceMap.values()).filter(
      (r) => (r.playerCount ?? 1) < (r.maxPlayers ?? 2)
    );
    rooms.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return rooms;
  }

  private parsePresenceMetas(
    mapObj: Record<string, { metas?: Array<Record<string, unknown>> }> | undefined
  ): Array<{ key: string; meta: Record<string, unknown> }> {
    if (!mapObj || typeof mapObj !== 'object') return [];
    const results: Array<{ key: string; meta: Record<string, unknown> }> = [];
    for (const [key, entry] of Object.entries(mapObj)) {
      const metas = Array.isArray(entry?.metas) ? entry.metas : [];
      if (metas.length > 0) {
        results.push({ key, meta: metas[metas.length - 1] });
      }
    }
    return results;
  }

  private handlePhoenixFrame(frame: PhoenixEnvelope) {
    const topic = frame.topic || '';
    const event = frame.event || '';
    const payload = frame.payload || {};

    if (event === 'phx_reply') {
      if (frame.ref && this.pendingPing && frame.ref === this.pendingPing.ref) {
        const ts = this.pendingPing.ts;
        this.pendingPing = null;
        this.emitLocal({ type: 'PONG', ts });
      }
      if (frame.ref && this.pendingJoinRefs.has(frame.ref)) {
        const joinedTopic = this.pendingJoinRefs.get(frame.ref)!;
        this.pendingJoinRefs.delete(frame.ref);
        const ok = payload.status === 'ok';
        if (ok) {
          this.joinedTopics.add(joinedTopic);
          if (joinedTopic.startsWith('realtime:typa_room_')) {
            this.sendPhx(joinedTopic, 'presence', {
              type: 'presence',
              event: 'track',
              payload: { playerId: this.playerId },
            });
          }
        }
        const cbs = this.joinCallbacks.get(joinedTopic) || [];
        this.joinCallbacks.delete(joinedTopic);
        cbs.forEach((cb) => cb(ok));
      }
      return;
    }

    if (topic === GLOBAL_PRESENCE_TOPIC) {
      if (event === 'presence_state') {
        this.globalPresenceMap.clear();
        const entries = this.parsePresenceMetas(
          payload as Record<string, { metas?: Array<Record<string, unknown>> }>
        );
        for (const { key, meta } of entries) {
          this.globalPresenceMap.set(key, {
            status: typeof meta.status === 'string' ? meta.status : 'online',
          });
        }
        this.recomputeGlobalStatsFromPresence();
        return;
      }
      if (event === 'presence_diff') {
        const joins = this.parsePresenceMetas(
          payload.joins as Record<string, { metas?: Array<Record<string, unknown>> }> | undefined
        );
        const leaves = payload.leaves as Record<string, unknown> | undefined;
        if (leaves && typeof leaves === 'object') {
          for (const key of Object.keys(leaves)) {
            this.globalPresenceMap.delete(key);
          }
        }
        for (const { key, meta } of joins) {
          this.globalPresenceMap.set(key, {
            status: typeof meta.status === 'string' ? meta.status : 'online',
          });
        }
        this.recomputeGlobalStatsFromPresence();
        return;
      }
    }

    if (topic === RANKED_QUEUE_TOPIC) {
      if (event === 'presence_state') {
        this.rankedQueuePresenceMap.clear();
        const entries = this.parsePresenceMetas(
          payload as Record<string, { metas?: Array<Record<string, unknown>> }>
        );
        for (const { key, meta } of entries) {
          if (typeof meta.playerId === 'string') {
            this.rankedQueuePresenceMap.set(
              key,
              meta as unknown as RankedQueueJoinPayload & { playerId: string; joinedAt: number }
            );
          }
        }
        this.recomputeGlobalStatsFromPresence();
        this.trySupabaseRankedMatch();
        return;
      }
      if (event === 'presence_diff') {
        const joins = this.parsePresenceMetas(
          payload.joins as Record<string, { metas?: Array<Record<string, unknown>> }> | undefined
        );
        const leaves = payload.leaves as Record<string, unknown> | undefined;
        if (leaves && typeof leaves === 'object') {
          for (const key of Object.keys(leaves)) {
            this.rankedQueuePresenceMap.delete(key);
          }
        }
        for (const { key, meta } of joins) {
          if (typeof meta.playerId === 'string') {
            this.rankedQueuePresenceMap.set(
              key,
              meta as unknown as RankedQueueJoinPayload & { playerId: string; joinedAt: number }
            );
          }
        }
        this.recomputeGlobalStatsFromPresence();
        this.trySupabaseRankedMatch();
        return;
      }
      if (event === 'broadcast') {
        const inner = (payload.payload || payload) as Record<string, unknown>;
        if (
          inner.type === 'RANKED_MATCH_FOUND' &&
          inner.targetPlayerId === this.playerId &&
          this.activeRankedQueuePayload
        ) {
          const code = String(inner.roomCode || '').trim().toUpperCase();
          if (code) {
            void this.acceptSupabaseRankedGuestMatch(
              code,
              inner as unknown as Extract<LanServerEvent, { type: 'RANKED_MATCH_FOUND' }>
            );
          }
        }
        return;
      }
    }

    if (topic === LOBBY_TOPIC) {
      if (event === 'presence_state') {
        this.lobbyPresenceMap.clear();
        const entries = this.parsePresenceMetas(
          payload as Record<string, { metas?: Array<Record<string, unknown>> }>
        );
        for (const { key, meta } of entries) {
          if (typeof meta.roomCode === 'string') {
            this.lobbyPresenceMap.set(key, meta as unknown as OpenRoomSummary);
          }
        }
        this.emitLocal({ type: 'ROOMS_UPDATED', rooms: this.extractOpenRoomsFromPresence() });
        return;
      }

      if (event === 'presence_diff') {
        const joins = this.parsePresenceMetas(
          payload.joins as Record<string, { metas?: Array<Record<string, unknown>> }> | undefined
        );
        const leaves = payload.leaves as Record<string, unknown> | undefined;
        if (leaves && typeof leaves === 'object') {
          for (const key of Object.keys(leaves)) {
            this.lobbyPresenceMap.delete(key);
          }
        }
        for (const { key, meta } of joins) {
          if (typeof meta.roomCode === 'string') {
            this.lobbyPresenceMap.set(key, meta as unknown as OpenRoomSummary);
          }
        }
        this.emitLocal({ type: 'ROOMS_UPDATED', rooms: this.extractOpenRoomsFromPresence() });
        return;
      }
    }

    if (
      topic === this.currentRoomTopic &&
      this.myRoleInRoom === 'host' &&
      this.hostRoom &&
      event === 'presence_diff'
    ) {
      const joins = (payload.joins as Record<string, unknown> | undefined) || {};
      const leaves = (payload.leaves as Record<string, unknown> | undefined) || {};
      const room = this.hostRoom;
      let changed = false;
      for (const leftId of Object.keys(leaves)) {
        if (leftId in joins || leftId === this.playerId) continue;
        const leaver = room.players.find((p) => p.id === leftId);
        if (!leaver) continue;
        room.players = room.players.filter((p) => p.id !== leftId);
        changed = true;
        this.hostDispatch({
          type: 'OPPONENT_LEFT',
          slotIndex: leaver.slotIndex,
          name: leaver.name,
          reason: 'DISCONNECT',
        });
      }
      if (changed) {
        if (room.players.length < 2) {
          room.status = 'waiting';
          this.stopHostClock();
        } else if (
          room.status === 'playing' &&
          room.timerMode === 'stage_shop' &&
          room.players.filter((p) => p.connected !== false).every((p) => p.shopReady)
        ) {
          this.hostEmitStartNextRound();
        }
        this.hostBroadcastRoomState();
      }
      return;
    }

    if (event === 'broadcast') {
      const inner = (payload.payload || payload) as Record<string, unknown>;
      const msgType = typeof inner.type === 'string' ? inner.type : '';
      if (!msgType) return;

      // Host referee intercepts guest intents and authoritative requests
      if (this.myRoleInRoom === 'host' && this.hostRoom && topic === this.currentRoomTopic) {
        const handledByHost = this.handleHostIncomingRoomMessage(inner);
        if (handledByHost) return;
      }

      // Guest targeted messages (ROOM_JOINED / LAN_ERROR for specific joiner)
      const targetPlayerId =
        typeof inner.targetPlayerId === 'string' ? inner.targetPlayerId : null;
      if (targetPlayerId && targetPlayerId !== this.playerId) {
        return;
      }

      if (msgType === 'ROOM_JOINED') {
        if (this.joinTimeoutTimer) {
          clearTimeout(this.joinTimeoutTimer);
          this.joinTimeoutTimer = null;
        }
        if (this.joinRetryTimer) {
          clearTimeout(this.joinRetryTimer);
          this.joinRetryTimer = null;
        }
        const joinedEvt = inner as unknown as Extract<LanServerEvent, { type: 'ROOM_JOINED' }>;
        this.myRoleInRoom = 'guest';
        this.myTeamInRoom = joinedEvt.myTeam || 'coral';
        this.mySlotInRoom = joinedEvt.mySlotIndex ?? 1;
        this.setActiveRoomCode(joinedEvt.roomCode);
      } else if (msgType === 'LAN_ERROR') {
        if (this.joinTimeoutTimer) {
          clearTimeout(this.joinTimeoutTimer);
          this.joinTimeoutTimer = null;
        }
        if (this.joinRetryTimer) {
          clearTimeout(this.joinRetryTimer);
          this.joinRetryTimer = null;
        }
      } else if (msgType === 'ROOM_STATE') {
        const rs = inner as unknown as Extract<LanServerEvent, { type: 'ROOM_STATE' }>;
        const me = rs.players?.find((p) => p.id === this.playerId);
        if (me) {
          this.myTeamInRoom = me.team;
          this.mySlotInRoom = me.slotIndex;
        }
      } else if (msgType === 'OPPONENT_LEFT' && this.myRoleInRoom === 'guest') {
        if (inner.reason === 'KICKED' || targetPlayerId === this.playerId) {
          this.leavePhxChannel(this.currentRoomTopic);
          this.currentRoomTopic = null;
          this.myRoleInRoom = null;
        }
        this.setActiveRoomCode(null);
      }

      this.emitLocal(inner as unknown as LanServerEvent);
    }
  }

  private trackLobbyRoomPresence() {
    if (!this.hostRoom || this.hostRoom.isRanked || !this.joinedTopics.has(LOBBY_TOPIC)) return;
    const maxPlayers = this.hostRoom.teamMode === '2v2' ? 4 : 2;
    if (this.hostRoom.status !== 'waiting' || this.hostRoom.players.length >= maxPlayers) {
      this.untrackLobbyRoomPresence();
      return;
    }
    const host = this.hostRoom.players[0];
    const summary: OpenRoomSummary = {
      roomCode: this.hostRoom.code,
      hostName: host?.name || 'Montir',
      teamMode: this.hostRoom.teamMode,
      playerCount: this.hostRoom.players.length,
      maxPlayers,
      league: this.hostRoom.league,
      lang: this.hostRoom.lang,
      targetWins: this.hostRoom.targetWins,
      totalRounds: this.hostRoom.totalRounds,
      customSettings: this.hostRoom.settings,
      characterId: host?.characterId,
      skinId: host?.skinId,
      keyboardShape: host?.keyboardShape,
      backgroundId: host?.backgroundId,
      createdAt: this.hostRoom.createdAt,
    };
    this.sendPhx(LOBBY_TOPIC, 'presence', {
      type: 'presence',
      event: 'track',
      payload: summary as unknown as Record<string, unknown>,
    });
  }

  private untrackLobbyRoomPresence() {
    if (!this.joinedTopics.has(LOBBY_TOPIC)) return;
    this.sendPhx(LOBBY_TOPIC, 'presence', {
      type: 'presence',
      event: 'untrack',
      payload: {},
    });
  }

  private hostDispatch(payload: LanServerEvent, includeSelf = true) {
    if (this.currentRoomTopic) {
      this.broadcastRoomMsg(this.currentRoomTopic, payload as unknown as Record<string, unknown>);
    }
    if (includeSelf) {
      this.emitLocal(payload);
    }
  }

  private hostBroadcastRoomState() {
    const room = this.hostRoom;
    if (!room) return;
    const hostPlayer = room.players[0];
    const firstCoral = room.players.find((p) => p.team === 'coral') || room.players[1] || null;
    const snapshot: Extract<LanServerEvent, { type: 'ROOM_STATE' }> = {
      type: 'ROOM_STATE',
      roomCode: room.code,
      teamMode: room.teamMode,
      league: room.league,
      lang: room.lang,
      totalRounds: room.totalRounds,
      targetWins: room.targetWins,
      customSettings: room.settings,
      round: room.round,
      status: room.status,
      players: room.players.map((p) => ({ ...p })),
      host: {
        name: hostPlayer.name,
        username: hostPlayer.username,
        avatarId: hostPlayer.avatarId,
        avatarFrameId: hostPlayer.avatarFrameId,
        avatarBgColor: hostPlayer.avatarBgColor,
        customAvatarDataUrl: hostPlayer.customAvatarDataUrl,
        title: hostPlayer.title,
        level: hostPlayer.level,
        rankPoints: hostPlayer.rankPoints,
        bestWpm: hostPlayer.bestWpm,
        totalWins: hostPlayer.totalWins,
        ready: hostPlayer.ready,
        shopReady: hostPlayer.shopReady,
        characterId: hostPlayer.characterId,
        skinId: hostPlayer.skinId,
        keyboardShape: hostPlayer.keyboardShape,
        backgroundId: hostPlayer.backgroundId,
      },
      guest: firstCoral
        ? {
            name: firstCoral.name,
            username: firstCoral.username,
            avatarId: firstCoral.avatarId,
            avatarFrameId: firstCoral.avatarFrameId,
            avatarBgColor: firstCoral.avatarBgColor,
            customAvatarDataUrl: firstCoral.customAvatarDataUrl,
            title: firstCoral.title,
            level: firstCoral.level,
            rankPoints: firstCoral.rankPoints,
            bestWpm: firstCoral.bestWpm,
            totalWins: firstCoral.totalWins,
            ready: firstCoral.ready,
            shopReady: firstCoral.shopReady,
            characterId: firstCoral.characterId,
            skinId: firstCoral.skinId,
            keyboardShape: firstCoral.keyboardShape,
            backgroundId: firstCoral.backgroundId,
          }
        : null,
    };
    this.hostDispatch(snapshot);
    this.trackLobbyRoomPresence();
  }

  private hostBroadcastTeamState(reason?: string) {
    const room = this.hostRoom;
    if (!room) return;
    this.hostDispatch({
      type: 'TEAM_STATE',
      aqua: serializeTeamSnapshot(room.teamStates.aqua),
      coral: serializeTeamSnapshot(room.teamStates.coral),
      reason,
    });
  }

  private hostBroadcastTimerSync() {
    const room = this.hostRoom;
    if (!room) return;
    this.hostDispatch({
      type: 'TIMER_SYNC',
      mode: room.timerMode,
      combatSecondsLeft: room.combatSecondsLeft,
      buySecondsLeft:
        room.timerMode === 'stage_shop' ? room.stageShopSecondsLeft : room.buySecondsLeft,
      phase: room.phase,
      round: room.round,
    });
  }

  private hostSpawnNeutralPacket() {
    const room = this.hostRoom;
    if (!room || room.activeNeutralPackets.size >= 4) return;
    room.neutralWaveCounter += 1;
    const seed = room.round * 1000 + room.phase * 100 + room.neutralWaveCounter;
    const pool = getLexicon(room.lang, room.league);
    const usedLetters = new Set<string>();
    for (const existing of room.activeNeutralPackets.values()) {
      if (existing.word) usedLetters.add(existing.word[0].toUpperCase());
    }
    const lanes: Array<'left' | 'main' | 'right'> = ['left', 'main', 'right'];
    const lane = lanes[Math.floor(seededRandom(seed + 1) * lanes.length)];
    const roll = seededRandom(seed + 2);
    const kind: SupaNeutralPacket['kind'] =
      roll < 0.08
        ? 'gold_keycap'
        : roll < 0.2
        ? 'rush'
        : roll < 0.34
        ? 'doubleshot'
        : roll < 0.46
        ? 'jammer'
        : roll < 0.56
        ? 'giant'
        : 'standard';

    const targetPool = pool.filter((entry) => {
      const first = entry.word[0]?.toUpperCase();
      if (first && usedLetters.has(first)) return false;
      if (kind === 'rush') return entry.tier === 'short';
      if (kind === 'giant') return entry.tier === 'complex' || entry.tier === 'giant';
      return entry.tier === 'short' || entry.tier === 'standard';
    });
    const activePool = targetPool.length > 0 ? targetPool : pool;
    const chosen = activePool[Math.floor(seededRandom(seed + 3) * activePool.length)];
    let nextWord: string | undefined;
    if (kind === 'doubleshot') {
      const secondPool = activePool.filter((w) => w.word !== chosen.word);
      const pick2 =
        secondPool.length > 0
          ? secondPool[Math.floor(seededRandom(seed + 4) * secondPool.length)]
          : chosen;
      nextWord = pick2.word.toUpperCase();
    }

    const baseDamage =
      kind === 'gold_keycap' ? 0 : kind === 'giant' ? 28 : kind === 'doubleshot' ? 22 : 16;

    const pkt: SupaNeutralPacket = {
      packetId: `np_${room.code}_${room.round}_${room.phase}_${room.neutralWaveCounter}`,
      lane,
      kind,
      word: chosen.word.toUpperCase(),
      nextWord,
      damage: baseDamage + Math.min(12, room.phase * 2),
      speedMultiplier: kind === 'rush' ? 1.15 : kind === 'giant' ? 0.72 : 1.0,
      disruption: kind === 'jammer' ? 'blind_spot' : undefined,
      claimedBy: null,
      claimedByName: null,
      claimedByTeam: null,
      slotIndex: null,
      spawnedAt: Date.now(),
    };
    room.activeNeutralPackets.set(pkt.packetId, pkt);
    this.hostDispatch({
      type: 'NEUTRAL_PACKET',
      packetId: pkt.packetId,
      lane: pkt.lane,
      kind: pkt.kind,
      word: pkt.word,
      nextWord: pkt.nextWord,
      damage: pkt.damage,
      speedMultiplier: pkt.speedMultiplier,
      disruption: pkt.disruption,
    });
  }

  private startHostClock() {
    this.stopHostClock();
    this.hostClockTimer = setInterval(() => {
      const room = this.hostRoom;
      if (!room || room.status !== 'playing') return;
      const now = Date.now();
      if (room.timerMode === 'stage_shop') {
        if (room.settings.buySeconds > 0 && room.stageShopSecondsLeft > 0) {
          room.stageShopSecondsLeft = Math.max(0, room.stageShopSecondsLeft - 1);
          this.hostBroadcastTimerSync();
          if (room.stageShopSecondsLeft === 0) {
            this.hostEmitStartNextRound();
          }
        }
        return;
      }

      if (room.timerMode === 'combat') {
        room.combatSecondsLeft = Math.max(0, room.combatSecondsLeft - 1);
        this.hostBroadcastTimerSync();

        for (const [pktId, rec] of room.activeNeutralPackets.entries()) {
          if (now - rec.spawnedAt > 18000) {
            room.activeNeutralPackets.delete(pktId);
          }
        }

        if (
          room.combatSecondsLeft > 3 &&
          room.combatSecondsLeft < room.settings.roundSeconds &&
          room.combatSecondsLeft % 4 === 0 &&
          room.activeNeutralPackets.size < 4
        ) {
          this.hostSpawnNeutralPacket();
        }

        if (room.combatSecondsLeft === 0) {
          if (room.settings.endRule === 'timer_score') {
            const { winningTeam, losingTeam } = resolveRoundByBlocks(
              room.teamStates.aqua,
              room.teamStates.coral
            );
            this.hostConcludeRound({
              lostByKo: false,
              reason: 'TIMER_HP',
              winningTeam,
              losingTeam,
            });
          } else if (room.settings.buySeconds === 0) {
            room.phase += 1;
            room.timerMode = 'combat';
            room.combatSecondsLeft = room.settings.roundSeconds;
            room.activeNeutralPackets.clear();
            room.players.forEach((p) => {
              p.shopReady = false;
            });
            this.hostDispatch({ type: 'START_PHASE', phase: room.phase });
            this.hostBroadcastTimerSync();
            this.hostSpawnNeutralPacket();
          } else {
            room.timerMode = 'buy';
            room.buySecondsLeft = room.settings.buySeconds;
            room.players.forEach((p) => {
              p.shopReady = false;
            });
            this.hostDispatch({
              type: 'ENTER_BUY_PHASE',
              phase: room.phase,
              buySecondsLeft: room.buySecondsLeft,
            });
          }
        }
      } else if (room.timerMode === 'buy') {
        room.buySecondsLeft = Math.max(0, room.buySecondsLeft - 1);
        this.hostBroadcastTimerSync();
        if (room.buySecondsLeft === 0) {
          room.phase += 1;
          room.timerMode = 'combat';
          room.combatSecondsLeft = room.settings.roundSeconds;
          room.activeNeutralPackets.clear();
          room.players.forEach((p) => {
            p.shopReady = false;
          });
          this.hostDispatch({ type: 'START_PHASE', phase: room.phase });
          this.hostBroadcastTimerSync();
          this.hostSpawnNeutralPacket();
        }
      }
    }, 1000);
  }

  private stopHostClock() {
    if (this.rankedHostStartTimer) {
      clearTimeout(this.rankedHostStartTimer);
      this.rankedHostStartTimer = null;
    }
    if (this.hostClockTimer) {
      clearInterval(this.hostClockTimer);
      this.hostClockTimer = null;
    }
    if (this.hostRoom?.stageShopTimer) {
      clearTimeout(this.hostRoom.stageShopTimer);
      this.hostRoom.stageShopTimer = null;
    }
  }

  private hostEmitStartNextRound() {
    const room = this.hostRoom;
    if (!room) return;
    if (room.stageShopTimer) {
      clearTimeout(room.stageShopTimer);
      room.stageShopTimer = null;
    }
    room.round += 1;
    room.phase = 1;
    room.timerMode = 'combat';
    room.combatSecondsLeft = room.settings.roundSeconds;
    room.buySecondsLeft = room.settings.buySeconds;
    room.stageShopSecondsLeft = 0;
    room.activeNeutralPackets.clear();
    room.teamStates = {
      aqua: createSupaTeamState(room.teamMode, room.players, 'aqua', room.settings),
      coral: createSupaTeamState(room.teamMode, room.players, 'coral', room.settings),
    };
    room.players.forEach((p) => {
      p.shopReady = false;
    });
    this.hostDispatch({
      type: 'START_ROUND',
      round: room.round,
      teamMode: room.teamMode,
      league: room.league,
      lang: room.lang,
      totalRounds: room.totalRounds,
      targetWins: room.targetWins,
      customSettings: room.settings,
      aqua: serializeTeamSnapshot(room.teamStates.aqua),
      coral: serializeTeamSnapshot(room.teamStates.coral),
    });
    this.hostBroadcastTimerSync();
    this.hostSpawnNeutralPacket();
  }

  private hostConcludeRound(opts: {
    lostByKo: boolean;
    reason: 'KO' | 'TIMER_HP' | 'SURRENDER';
    winningTeam: 'aqua' | 'coral';
    losingTeam: 'aqua' | 'coral';
    surrenderedBy?: string;
  }) {
    const room = this.hostRoom;
    if (!room || room.timerMode === 'stage_shop') return;
    if (room.stageShopTimer) {
      clearTimeout(room.stageShopTimer);
      room.stageShopTimer = null;
    }

    if (opts.winningTeam === 'aqua') room.aquaWins += 1;
    else room.coralWins += 1;

    const { winsNeeded, maxRounds } = computeMatchWinLimits(room.settings);
    const matchOver =
      room.aquaWins >= winsNeeded ||
      room.coralWins >= winsNeeded ||
      room.round >= maxRounds;
    const matchWinnerTeam: 'aqua' | 'coral' | undefined = matchOver
      ? room.aquaWins >= room.coralWins
        ? 'aqua'
        : 'coral'
      : undefined;

    room.timerMode = 'stage_shop';
    room.stageShopSecondsLeft =
      !matchOver && room.settings.buySeconds > 0
        ? Math.max(30, room.settings.buySeconds + 15)
        : 0;
    this.hostDispatch({
      type: 'ROUND_RESULT',
      lostByKo: opts.lostByKo,
      reason: opts.reason,
      winningTeam: opts.winningTeam,
      losingTeam: opts.losingTeam,
      surrenderedBy: opts.surrenderedBy,
      aquaWins: room.aquaWins,
      coralWins: room.coralWins,
      matchOver,
      matchWinnerTeam,
    });
    if (!matchOver && room.settings.buySeconds > 0) {
      this.hostBroadcastTimerSync();
    }

    if (matchOver) {
      this.stopHostClock();
    } else if (room.settings.buySeconds === 0) {
      const targetRoom = room;
      room.stageShopTimer = setTimeout(() => {
        if (this.hostRoom === targetRoom && targetRoom.timerMode === 'stage_shop') {
          this.hostEmitStartNextRound();
        }
      }, 2500);
    }
  }

  private hostEmitStartMatch() {
    const room = this.hostRoom;
    if (!room) return;
    if (room.stageShopTimer) {
      clearTimeout(room.stageShopTimer);
      room.stageShopTimer = null;
    }
    const limits = computeMatchWinLimits(room.settings);
    room.targetWins = limits.winsNeeded;
    room.totalRounds = limits.maxRounds;
    room.aquaWins = 0;
    room.coralWins = 0;
    room.status = 'playing';
    room.round = 1;
    room.phase = 1;
    room.timerMode = 'combat';
    room.combatSecondsLeft = room.settings.roundSeconds;
    room.buySecondsLeft = room.settings.buySeconds;
    room.stageShopSecondsLeft = 0;
    room.neutralWaveCounter = 0;
    room.activeNeutralPackets.clear();
    room.teamStates = {
      aqua: createSupaTeamState(room.teamMode, room.players, 'aqua', room.settings),
      coral: createSupaTeamState(room.teamMode, room.players, 'coral', room.settings),
    };
    this.untrackLobbyRoomPresence();
    this.hostDispatch({
      type: 'START_MATCH',
      round: room.round,
      teamMode: room.teamMode,
      league: room.league,
      lang: room.lang,
      totalRounds: room.totalRounds,
      targetWins: room.targetWins,
      customSettings: room.settings,
      aqua: serializeTeamSnapshot(room.teamStates.aqua),
      coral: serializeTeamSnapshot(room.teamStates.coral),
    });
    this.hostBroadcastTimerSync();
    this.hostSpawnNeutralPacket();
    this.startHostClock();
  }

  private markHostEventProcessed(eventId: string | undefined): boolean {
    const room = this.hostRoom;
    if (!room || !eventId) return false;
    if (room.processedEvents.has(eventId)) return true;
    room.processedEvents.add(eventId);
    room.processedEventQueue.push(eventId);
    if (room.processedEventQueue.length > 400) {
      const oldest = room.processedEventQueue.shift();
      if (oldest) room.processedEvents.delete(oldest);
    }
    return false;
  }

  private handleHostIncomingRoomMessage(msg: Record<string, unknown>): boolean {
    const room = this.hostRoom;
    if (!room) return false;
    const type = typeof msg.type === 'string' ? msg.type : '';
    const senderId = typeof msg.playerId === 'string' ? msg.playerId : '';

    if (type === 'JOIN_ROOM') {
      const reqCode = String(msg.roomCode || '').trim().toUpperCase();
      if (reqCode && reqCode !== room.code) return true;

      const existing = room.players.find((p) => p.id === senderId);
      if (existing) {
        this.hostDispatch(
          {
            type: 'ROOM_JOINED',
            targetPlayerId: existing.id,
            roomCode: room.code,
            playerId: existing.id,
            role: 'guest',
            teamMode: room.teamMode,
            myTeam: existing.team,
            mySlotIndex: existing.slotIndex,
            league: room.league,
            lang: room.lang,
            totalRounds: room.totalRounds,
            targetWins: room.targetWins,
            customSettings: room.settings,
          } as unknown as LanServerEvent,
          false
        );
        this.hostBroadcastRoomState();
        return true;
      }

      const maxPlayers = room.teamMode === '2v2' ? 4 : 2;
      if (room.players.length >= maxPlayers) {
        this.hostDispatch(
          {
            type: 'LAN_ERROR',
            targetPlayerId: senderId,
            message: 'Room is already full.',
          } as unknown as LanServerEvent,
          false
        );
        return true;
      }

      let slotIndex = 1;
      let team: 'aqua' | 'coral' = 'coral';
      if (room.teamMode === '2v2') {
        const taken = new Set(room.players.map((p) => p.slotIndex));
        const preferred = [2, 1, 3];
        slotIndex = preferred.find((s) => !taken.has(s)) ?? room.players.length;
        team = slotIndex <= 1 ? 'aqua' : 'coral';
      }

      const joinerName = String(msg.username || msg.name || `Montir ${slotIndex + 1}`).slice(0, 18);
      const newPlayer: SupaPlayerRecord = {
        id: senderId || `p_${Date.now().toString(36)}_${slotIndex}`,
        name: joinerName,
        username: joinerName,
        avatarId: sanitizeAvatarId(msg.avatarId),
        avatarFrameId: sanitizeAvatarFrameId(msg.avatarFrameId),
        avatarBgColor: sanitizeAvatarBgColor(msg.avatarBgColor),
        customAvatarDataUrl: sanitizeLanPhoto(msg.customAvatarDataUrl),
        title: String(msg.title || 'montir_baru').slice(0, 32),
        level: sanitizeFiniteInt(msg.level, 1, 1, 999),
        rankPoints: sanitizeFiniteInt(msg.rankPoints, 100, 0, 99999),
        bestWpm: sanitizeFiniteInt(msg.bestWpm, 0, 0, 400),
        totalWins: sanitizeFiniteInt(msg.totalWins, 0, 0, 99999),
        team,
        slotIndex,
        ready: false,
        shopReady: false,
        connected: true,
        lastEmoteAt: 0,
        characterId: String(msg.characterId || msg.keyboardShape || 'classic_office_tkl').slice(0, 32) as KeyboardCharacterId,
        skinId: String(msg.skinId || 'office_matte_black').slice(0, 32) as SkinId,
        keyboardShape: String(msg.keyboardShape || msg.characterId || 'classic_office_tkl').slice(0, 32),
        backgroundId: String(msg.backgroundId || msg.deskmat || 'polos_hitam').slice(0, 32) as ArenaBackgroundId,
      };
      room.players.push(newPlayer);
      this.hostDispatch(
        {
          type: 'ROOM_JOINED',
          targetPlayerId: newPlayer.id,
          roomCode: room.code,
          playerId: newPlayer.id,
          role: 'guest',
          teamMode: room.teamMode,
          myTeam: team,
          mySlotIndex: slotIndex,
          league: room.league,
          lang: room.lang,
          totalRounds: room.totalRounds,
          targetWins: room.targetWins,
          customSettings: room.settings,
        } as unknown as LanServerEvent,
        false
      );
      this.hostBroadcastRoomState();
      return true;
    }

    const sender = room.players.find((p) => p.id === senderId);
    if (!sender) return false;

    if (type === 'LEAVE_ROOM') {
      room.players = room.players.filter((p) => p.id !== sender.id);
      if (room.players.length < 2) {
        room.status = 'waiting';
        this.stopHostClock();
      }
      this.hostDispatch({
        type: 'OPPONENT_LEFT',
        slotIndex: sender.slotIndex,
        name: sender.name,
        reason: 'LEFT',
      });
      this.hostBroadcastRoomState();
      return true;
    }

    if (type === 'UPDATE_LOADOUT') {
      if (msg.username || msg.name) {
        const cleanName = String(msg.username || msg.name).slice(0, 18);
        sender.name = cleanName;
        sender.username = cleanName;
      }
      if (msg.avatarId) sender.avatarId = sanitizeAvatarId(msg.avatarId);
      if (msg.avatarFrameId !== undefined) {
        sender.avatarFrameId = sanitizeAvatarFrameId(msg.avatarFrameId);
      }
      if (msg.avatarBgColor !== undefined) {
        sender.avatarBgColor = sanitizeAvatarBgColor(msg.avatarBgColor);
      }
      if ('customAvatarDataUrl' in msg) {
        sender.customAvatarDataUrl = sanitizeLanPhoto(msg.customAvatarDataUrl);
      }
      if (msg.title) sender.title = String(msg.title).slice(0, 32);
      if (typeof msg.level === 'number') sender.level = sanitizeFiniteInt(msg.level, sender.level ?? 1, 1, 999);
      if (typeof msg.rankPoints === 'number') {
        sender.rankPoints = sanitizeFiniteInt(msg.rankPoints, sender.rankPoints ?? 100, 0, 99999);
      }
      if (typeof msg.bestWpm === 'number') {
        sender.bestWpm = sanitizeFiniteInt(msg.bestWpm, sender.bestWpm ?? 0, 0, 400);
      }
      if (typeof msg.totalWins === 'number') {
        sender.totalWins = sanitizeFiniteInt(msg.totalWins, sender.totalWins ?? 0, 0, 99999);
      }
      if (msg.characterId) sender.characterId = String(msg.characterId).slice(0, 32) as KeyboardCharacterId;
      if (msg.skinId) sender.skinId = String(msg.skinId).slice(0, 32) as SkinId;
      if (msg.keyboardShape) sender.keyboardShape = String(msg.keyboardShape).slice(0, 32);
      if (msg.backgroundId) sender.backgroundId = String(msg.backgroundId).slice(0, 32) as ArenaBackgroundId;
      if (
        room.teamMode === '2v2' &&
        room.status === 'waiting' &&
        typeof msg.targetSlot === 'number'
      ) {
        const targetSlot = Math.max(0, Math.min(3, Math.round(msg.targetSlot)));
        if (!room.players.some((p) => p.slotIndex === targetSlot)) {
          sender.slotIndex = targetSlot;
          sender.team = targetSlot <= 1 ? 'aqua' : 'coral';
        }
      }
      if (sender.slotIndex === 0 && room.status === 'waiting') {
        if (msg.league === 'beginner' || msg.league === 'standard' || msg.league === 'pro') {
          room.league = msg.league;
        }
        if (msg.customSettings) {
          room.settings = normalizeMatchCustomSettings(msg.customSettings);
          const limits = computeMatchWinLimits(room.settings);
          room.targetWins = limits.winsNeeded;
          room.totalRounds = limits.maxRounds;
          room.combatSecondsLeft = room.settings.roundSeconds;
          room.buySecondsLeft = room.settings.buySeconds;
        }
      }
      this.hostBroadcastRoomState();
      return true;
    }

    if (type === 'UPDATE_ROOM_SETTINGS') {
      if (sender.slotIndex === 0 && room.status === 'waiting') {
        if (msg.league === 'beginner' || msg.league === 'standard' || msg.league === 'pro') {
          room.league = msg.league;
        }
        room.settings = normalizeMatchCustomSettings(msg.customSettings);
        const limits = computeMatchWinLimits(room.settings);
        room.targetWins = limits.winsNeeded;
        room.totalRounds = limits.maxRounds;
        room.combatSecondsLeft = room.settings.roundSeconds;
        room.buySecondsLeft = room.settings.buySeconds;
        this.hostBroadcastRoomState();
      }
      return true;
    }

    if (type === 'KICK_PLAYER') {
      if (sender.slotIndex === 0 && room.status === 'waiting') {
        const targetId = String(msg.targetPlayerId || '');
        const kicked = room.players.find(
          (p) => p.id === targetId && p.slotIndex !== 0
        );
        if (kicked) {
          room.players = room.players.filter((p) => p.id !== kicked.id);
          this.hostDispatch(
            {
              type: 'OPPONENT_LEFT',
              targetPlayerId: kicked.id,
              slotIndex: kicked.slotIndex,
              name: kicked.name,
              reason: 'KICKED',
            } as unknown as LanServerEvent,
            false
          );
          this.hostBroadcastRoomState();
        }
      }
      return true;
    }

    if (type === 'SWITCH_TEAM') {
      if (room.teamMode === '2v2' && room.status === 'waiting') {
        const taken = new Set(room.players.map((p) => p.slotIndex));
        let targetSlot: number | undefined;
        if (typeof msg.targetSlot === 'number') {
          const s = Math.max(0, Math.min(3, Math.round(msg.targetSlot)));
          if (!taken.has(s)) targetSlot = s;
        } else if (msg.targetTeam === 'aqua' || msg.targetTeam === 'coral') {
          const candidates = msg.targetTeam === 'aqua' ? [0, 1] : [2, 3];
          targetSlot = candidates.find((s) => !taken.has(s));
        }
        if (typeof targetSlot === 'number') {
          sender.slotIndex = targetSlot;
          sender.team = targetSlot <= 1 ? 'aqua' : 'coral';
          if (sender.id !== room.players[0]?.id) {
            sender.ready = false;
          }
          this.hostBroadcastRoomState();
        }
      }
      return true;
    }

    if (type === 'PLAYER_READY') {
      sender.ready = Boolean(msg.ready);
      this.hostBroadcastRoomState();
      const required = room.teamMode === '2v2' ? 4 : 2;
      if (room.players.length >= required && room.players.every((p) => p.ready)) {
        this.hostEmitStartMatch();
      }
      return true;
    }

    if (type === 'START_MATCH') {
      if (sender.slotIndex === 0 && room.players.length >= 2) {
        room.players.forEach((p) => {
          p.ready = true;
        });
        this.hostEmitStartMatch();
      }
      return true;
    }

    if (type === 'BUY_PHASE_READY') {
      sender.shopReady = true;
      this.hostDispatch({
        type: 'SHOP_PICK_EVENT',
        playerId: sender.id,
        playerName: sender.name,
        itemLabel: room.lang === 'id' ? 'SIAP LANJUT' : 'READY',
        isReady: true,
        fromTeam: sender.team,
        fromSlot: sender.slotIndex,
      });
      const activePlayers = room.players.filter((p) => p.connected !== false);
      if (activePlayers.length > 0 && activePlayers.every((p) => p.shopReady)) {
        room.phase += 1;
        room.timerMode = 'combat';
        room.combatSecondsLeft = room.settings.roundSeconds;
        room.activeNeutralPackets.clear();
        room.players.forEach((p) => {
          p.shopReady = false;
        });
        this.hostDispatch({ type: 'START_PHASE', phase: room.phase });
        this.hostBroadcastTimerSync();
        this.hostSpawnNeutralPacket();
      }
      return true;
    }

    if (type === 'SHOP_READY') {
      sender.shopReady = true;
      room.timerMode = 'stage_shop';
      this.hostBroadcastRoomState();
      const activePlayers = room.players.filter((p) => p.connected !== false);
      if (activePlayers.length >= 2 && activePlayers.every((p) => p.shopReady)) {
        this.hostEmitStartNextRound();
      }
      return true;
    }

    if (type === 'CLAIM') {
      const packetId = String(msg.packetId || '');
      const rec = room.activeNeutralPackets.get(packetId);
      if (!rec) return true;
      if (rec.claimedBy && rec.claimedBy !== sender.id) {
        this.hostDispatch(
          {
            type: 'CLAIM_RESULT',
            targetPlayerId: sender.id,
            ok: false,
            packetId,
            claimedBy: rec.claimedBy,
            claimedByName: rec.claimedByName || '',
            claimedByTeam: rec.claimedByTeam || undefined,
            slotIndex: rec.slotIndex ?? undefined,
          } as unknown as LanServerEvent,
          sender.id === this.playerId
        );
        return true;
      }
      rec.claimedBy = sender.id;
      rec.claimedByName = sender.name;
      rec.claimedByTeam = sender.team;
      rec.slotIndex = sender.slotIndex;
      this.hostDispatch({
        type: 'CLAIM_RESULT',
        ok: true,
        packetId,
        claimedBy: sender.id,
        claimedByName: sender.name,
        claimedByTeam: sender.team,
        slotIndex: sender.slotIndex,
      });
      return true;
    }

    if (type === 'RELEASE_CLAIM') {
      const packetId = String(msg.packetId || '');
      const rec = room.activeNeutralPackets.get(packetId);
      if (!rec || rec.claimedBy !== sender.id) return true;
      rec.claimedBy = null;
      rec.claimedByName = null;
      rec.claimedByTeam = null;
      rec.slotIndex = null;
      this.hostDispatch({
        type: 'RELEASE_CLAIM',
        packetId,
        releasedBy: sender.id,
      });
      return true;
    }

    if (type === 'COMPLETE_PACKET') {
      const packetId = String(msg.packetId || '');
      const rec = room.activeNeutralPackets.get(packetId);
      if (!rec) return true;
      if (rec.claimedBy && rec.claimedBy !== sender.id) return true;
      room.activeNeutralPackets.delete(packetId);
      this.hostDispatch({
        type: 'COMPLETE_PACKET',
        packetId,
        completedBy: sender.id,
        fromTeam: sender.team,
        fromSlot: sender.slotIndex,
      });
      return true;
    }

    if (type === 'SURRENDER') {
      const winningTeam = sender.team === 'aqua' ? 'coral' : 'aqua';
      this.hostConcludeRound({
        lostByKo: true,
        reason: 'SURRENDER',
        winningTeam,
        losingTeam: sender.team,
        surrenderedBy: sender.name,
      });
      return true;
    }

    if (type === 'HIT' || type === 'DAMAGE_DELTA') {
      const eventId = typeof msg.eventId === 'string' ? msg.eventId : undefined;
      if (this.markHostEventProcessed(eventId)) return true;
      const targetTeam: 'aqua' | 'coral' =
        msg.targetTeam === 'aqua' || msg.targetTeam === 'coral'
          ? msg.targetTeam
          : sender.team === 'aqua'
          ? 'coral'
          : 'aqua';
      const lane: 'left' | 'main' | 'right' =
        msg.lane === 'left' || msg.lane === 'right' ? msg.lane : 'main';
      const rawDmg = Number(msg.damage ?? 0);
      const gbMult = Number(msg.guardBreakMultiplier ?? 1);
      if (!Number.isFinite(rawDmg) || rawDmg <= 0) return true;

      const ts = room.teamStates[targetTeam];
      let dmg = Math.max(1, Math.round(rawDmg));
      const safeGb = Number.isFinite(gbMult) ? gbMult : 1;

      if (ts.guard > 0) {
        const effective = Math.round(dmg * safeGb);
        const absorbed = Math.min(ts.guard, effective);
        ts.guard = Math.max(0, ts.guard - absorbed);
        dmg = Math.max(0, effective - absorbed);
        if (dmg > 0) {
          dmg = Math.max(1, Math.round(dmg / Math.max(1, safeGb)));
        }
      }

      let targetLane = lane;
      if (targetLane === 'left' && ts.left <= 0) targetLane = 'main';
      if (targetLane === 'right' && ts.right <= 0) targetLane = 'main';

      if (dmg > 0) {
        if (targetLane === 'left') {
          ts.left = Math.max(0, ts.left - dmg);
          if (ts.left === 0 && !ts.fuseUsedLeft) ts.fuseUsedLeft = true;
        } else if (targetLane === 'right') {
          ts.right = Math.max(0, ts.right - dmg);
          if (ts.right === 0 && !ts.fuseUsedRight) ts.fuseUsedRight = true;
        } else {
          ts.main = Math.max(0, ts.main - dmg);
        }
      }

      this.hostBroadcastTeamState('hit');
      if (ts.main <= 0) {
        const winningTeam = targetTeam === 'aqua' ? 'coral' : 'aqua';
        this.hostConcludeRound({
          lostByKo: true,
          reason: 'KO',
          winningTeam,
          losingTeam: targetTeam,
        });
      }
      return true;
    }

    if (type === 'HEAL' || type === 'HEAL_DELTA') {
      const eventId = typeof msg.eventId === 'string' ? msg.eventId : undefined;
      if (this.markHostEventProcessed(eventId)) return true;
      const team: 'aqua' | 'coral' =
        msg.team === 'aqua' || msg.team === 'coral' ? msg.team : sender.team;
      const ts = room.teamStates[team];
      const maxPct = Number(msg.maxHpPctBonus ?? 0);
      if (Number.isFinite(maxPct) && maxPct > 0) {
        const addMain = Math.round(ts.mainMax * maxPct);
        const addSide = Math.round(ts.leftMax * maxPct);
        ts.mainMax += addMain;
        ts.main += addMain;
        ts.leftMax += addSide;
        ts.left += addSide;
        ts.rightMax += addSide;
        ts.right += addSide;
      }
      const amount = Number(msg.amount ?? 0);
      if (Number.isFinite(amount) && amount > 0) {
        const lane = msg.lane === 'left' || msg.lane === 'right' ? msg.lane : 'main';
        if (lane === 'left') ts.left = Math.min(ts.leftMax, ts.left + Math.round(amount));
        else if (lane === 'right') ts.right = Math.min(ts.rightMax, ts.right + Math.round(amount));
        else ts.main = Math.min(ts.mainMax, ts.main + Math.round(amount));
      }
      this.hostBroadcastTeamState('heal');
      return true;
    }

    if (type === 'SHIELD_ADD') {
      const eventId = typeof msg.eventId === 'string' ? msg.eventId : undefined;
      if (this.markHostEventProcessed(eventId)) return true;
      const team: 'aqua' | 'coral' =
        msg.team === 'aqua' || msg.team === 'coral' ? msg.team : sender.team;
      const ts = room.teamStates[team];
      const amount = Number(msg.amount ?? 0);
      if (Number.isFinite(amount) && amount > 0) {
        ts.guard = Math.min(ts.guardCap, ts.guard + Math.round(amount));
      }
      if (typeof msg.overdrive === 'number' && Number.isFinite(msg.overdrive)) {
        ts.overdrive = Math.max(0, Math.min(100, Math.round(msg.overdrive)));
      }
      this.hostBroadcastTeamState('shield');
      return true;
    }

    return false;
  }

  private async sendSupabase(payload: Record<string, unknown>) {
    const type = typeof payload.type === 'string' ? payload.type : '';
    const enriched =
      'playerId' in payload ? payload : { ...payload, playerId: this.playerId };

    if (type === 'PING') {
      const ref = this.nextRef();
      const ts = typeof payload.ts === 'number' ? payload.ts : performance.now();
      this.pendingPing = { ref, ts };
      this.sendPhx('phoenix', 'heartbeat', {}, ref);
      return;
    }

    if (type === 'LIST_ROOMS') {
      await this.ensureChannelJoined(LOBBY_TOPIC);
      this.emitLocal({
        type: 'ROOMS_LIST',
        rooms: this.extractOpenRoomsFromPresence(),
      });
      return;
    }

    if (type === 'CREATE_ROOM') {
      if (this.currentRoomTopic) {
        this.leavePhxChannel(this.currentRoomTopic);
        this.currentRoomTopic = null;
      }
      this.stopHostClock();
      const code = generateSupaRoomCode();
      const teamMode = payload.teamMode === '2v2' ? '2v2' : '1v1';
      const fallbackLimit = Number(payload.totalRounds ?? payload.targetWins);
      const settings = normalizeMatchCustomSettings(
        (payload.customSettings as Partial<MatchCustomSettings> | undefined) ??
          (Number.isFinite(fallbackLimit) && fallbackLimit >= 1
            ? { roundLimit: fallbackLimit }
            : undefined)
      );
      const limits = computeMatchWinLimits(settings);
      const safeLeague: LeagueId =
        payload.league === 'beginner' || payload.league === 'pro' ? payload.league : 'standard';
      const safeLang: Language = payload.lang === 'en' ? 'en' : 'id';
      const hostName = String(payload.username || payload.name || 'Montir').slice(0, 18);
      const hostPlayer: SupaPlayerRecord = {
        id: this.playerId,
        name: hostName,
        username: hostName,
        avatarId: sanitizeAvatarId(payload.avatarId),
        avatarFrameId: sanitizeAvatarFrameId(payload.avatarFrameId),
        avatarBgColor: sanitizeAvatarBgColor(payload.avatarBgColor),
        customAvatarDataUrl: sanitizeLanPhoto(payload.customAvatarDataUrl),
        title: String(payload.title || 'montir_baru').slice(0, 32),
        level: sanitizeFiniteInt(payload.level, 1, 1, 999),
        rankPoints: sanitizeFiniteInt(payload.rankPoints, 100, 0, 99999),
        bestWpm: sanitizeFiniteInt(payload.bestWpm, 0, 0, 400),
        totalWins: sanitizeFiniteInt(payload.totalWins, 0, 0, 99999),
        team: 'aqua',
        slotIndex: 0,
        ready: true,
        shopReady: false,
        connected: true,
        lastEmoteAt: 0,
        characterId: String(payload.characterId || payload.keyboardShape || 'classic_office_tkl').slice(0, 32) as KeyboardCharacterId,
        skinId: String(payload.skinId || 'office_matte_black').slice(0, 32) as SkinId,
        keyboardShape: String(payload.keyboardShape || payload.characterId || 'classic_office_tkl').slice(0, 32),
        backgroundId: String(payload.backgroundId || payload.deskmat || 'polos_hitam').slice(0, 32) as ArenaBackgroundId,
      };

      this.hostRoom = {
        code,
        teamMode,
        league: safeLeague,
        lang: safeLang,
        totalRounds: limits.maxRounds,
        targetWins: limits.winsNeeded,
        settings,
        aquaWins: 0,
        coralWins: 0,
        round: 1,
        phase: 1,
        status: 'waiting',
        timerMode: 'combat',
        combatSecondsLeft: settings.roundSeconds,
        buySecondsLeft: settings.buySeconds,
        stageShopSecondsLeft: 0,
        stageShopTimer: null,
        neutralWaveCounter: 0,
        activeNeutralPackets: new Map(),
        processedEvents: new Set(),
        processedEventQueue: [],
        teamStates: {
          aqua: createSupaTeamState(teamMode, [hostPlayer], 'aqua', settings),
          coral: createSupaTeamState(teamMode, [], 'coral', settings),
        },
        createdAt: Date.now(),
        players: [hostPlayer],
      };

      this.myRoleInRoom = 'host';
      this.myTeamInRoom = 'aqua';
      this.mySlotInRoom = 0;
      this.currentRoomTopic = `realtime:typa_room_${code}`;
      this.setActiveRoomCode(code);

      await this.ensureChannelJoined(LOBBY_TOPIC);
      await this.ensureChannelJoined(this.currentRoomTopic);

      this.emitLocal({
        type: 'ROOM_CREATED',
        roomCode: code,
        playerId: this.playerId,
        role: 'host',
        teamMode,
        myTeam: 'aqua',
        mySlotIndex: 0,
      });
      this.hostBroadcastRoomState();
      return;
    }

    if (type === 'JOIN_ROOM') {
      const code = String(payload.roomCode || '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
      if (!code) return;

      if (this.currentRoomTopic) {
        this.leavePhxChannel(this.currentRoomTopic);
      }
      this.stopHostClock();
      this.hostRoom = null;
      this.myRoleInRoom = null;
      this.currentRoomTopic = `realtime:typa_room_${code}`;
      await this.ensureChannelJoined(this.currentRoomTopic);

      if (this.joinTimeoutTimer) clearTimeout(this.joinTimeoutTimer);
      if (this.joinRetryTimer) clearTimeout(this.joinRetryTimer);

      const joinMsg = {
        ...enriched,
        type: 'JOIN_ROOM',
        roomCode: code,
      };
      const topicAtJoin = this.currentRoomTopic;

      this.joinRetryTimer = setTimeout(() => {
        if (!this.activeRoomCode && this.myRoleInRoom !== 'guest' && this.currentRoomTopic === topicAtJoin) {
          this.broadcastRoomMsg(topicAtJoin, joinMsg);
        }
      }, 1500);

      this.joinTimeoutTimer = setTimeout(() => {
        if (!this.activeRoomCode && this.myRoleInRoom !== 'guest') {
          this.emitLocal({
            type: 'LAN_ERROR',
            message: 'Room not found or host is not active.',
          });
          this.leavePhxChannel(this.currentRoomTopic);
          this.currentRoomTopic = null;
        }
      }, 6000);

      this.broadcastRoomMsg(this.currentRoomTopic, joinMsg);
      return;
    }

    if (type === 'LEAVE_ROOM') {
      if (this.joinTimeoutTimer) {
        clearTimeout(this.joinTimeoutTimer);
        this.joinTimeoutTimer = null;
      }
      if (this.joinRetryTimer) {
        clearTimeout(this.joinRetryTimer);
        this.joinRetryTimer = null;
      }
      this.stopHostClock();
      this.untrackLobbyRoomPresence();
      if (this.currentRoomTopic) {
        if (this.myRoleInRoom === 'host') {
          this.broadcastRoomMsg(this.currentRoomTopic, {
            type: 'OPPONENT_LEFT',
            slotIndex: 0,
            name: this.hostRoom?.players[0]?.name || 'Host',
            reason: 'LEFT',
          });
        } else {
          this.broadcastRoomMsg(this.currentRoomTopic, enriched);
        }
        this.leavePhxChannel(this.currentRoomTopic);
        this.currentRoomTopic = null;
      }
      this.hostRoom = null;
      this.myRoleInRoom = null;
      this.setActiveRoomCode(null);
      return;
    }

    if (!this.currentRoomTopic) return;

    // Throttle KEY_TAP to >= 80ms on Supabase Realtime to stay well within free-tier Broadcast limits
    if (type === 'KEY_TAP') {
      const now = performance.now();
      if (now - this.lastKeyTapSentAt < KEY_TAP_THROTTLE_MS) {
        return;
      }
      this.lastKeyTapSentAt = now;
    }

    if (type === 'EMOTE') {
      const emoteId = String(payload.emoteId || '');
      if (!['gg', 'fast', 'ouch', 'wink'].includes(emoteId)) return;
      const now = Date.now();
      const me = this.hostRoom?.players.find((p) => p.id === this.playerId);
      if (me && now - me.lastEmoteAt < EMOTE_COOLDOWN_MS) return;
      if (me) me.lastEmoteAt = now;
      this.broadcastRoomMsg(this.currentRoomTopic, {
        ...enriched,
        fromName: me?.name,
        fromTeam: this.myTeamInRoom,
        fromSlot: this.mySlotInRoom,
      });
      return;
    }

    // If Host executes an authoritative action directly, run referee locally + broadcast
    if (this.myRoleInRoom === 'host' && this.hostRoom) {
      const handled = this.handleHostIncomingRoomMessage(enriched);
      if (handled) return;
    }

    // Relay packets or guest intents to the room channel
    this.broadcastRoomMsg(this.currentRoomTopic, {
      ...enriched,
      fromTeam: this.myTeamInRoom,
      fromSlot: this.mySlotInRoom,
    });
  }

  public send(payload: Record<string, unknown>) {
    if (payload.type === 'LEAVE_ROOM') {
      this.setActiveRoomCode(null);
    }

    if (this.transport === 'supabase_realtime') {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        void this.sendSupabase(payload);
      }
      return;
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const enriched =
        'playerId' in payload ? payload : { ...payload, playerId: this.playerId };
      this.ws.send(JSON.stringify(enriched));
    }
  }

  public subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public async joinRankedQueue(payload: RankedQueueJoinPayload): Promise<void> {
    const cleanPayload = {
      ...payload,
      playerId: this.playerId,
      username: String(payload.username || 'Montir').trim().slice(0, 18) || 'Montir',
      avatarId: sanitizeAvatarId(payload.avatarId),
      avatarFrameId: sanitizeAvatarFrameId(payload.avatarFrameId),
      avatarBgColor: sanitizeAvatarBgColor(payload.avatarBgColor),
      customAvatarDataUrl: sanitizeLanPhoto(payload.customAvatarDataUrl),
      joinedAt: Date.now(),
    };
    this.activeRankedQueuePayload = cleanPayload;

    try {
      await this.connect();
    } catch {
      return;
    }

    if (this.transport === 'supabase_realtime') {
      await this.ensureChannelJoined(GLOBAL_PRESENCE_TOPIC);
      await this.ensureChannelJoined(RANKED_QUEUE_TOPIC);
      this.trackGlobalPresence('ranked_queue');
      this.sendPhx(RANKED_QUEUE_TOPIC, 'presence', {
        type: 'presence',
        event: 'track',
        payload: cleanPayload as unknown as Record<string, unknown>,
      });
      if (this.supaRankedMatcherTimer) clearInterval(this.supaRankedMatcherTimer);
      this.supaRankedMatcherTimer = setInterval(() => {
        this.trySupabaseRankedMatch();
      }, 1000);
      this.trySupabaseRankedMatch();
      return;
    }

    this.send({
      type: 'RANKED_QUEUE_JOIN',
      ...cleanPayload,
    });
  }

  public leaveRankedQueue(): void {
    this.activeRankedQueuePayload = null;
    if (this.supaRankedMatcherTimer) {
      clearInterval(this.supaRankedMatcherTimer);
      this.supaRankedMatcherTimer = null;
    }
    if (this.transport === 'supabase_realtime') {
      if (this.joinedTopics.has(RANKED_QUEUE_TOPIC)) {
        this.sendPhx(RANKED_QUEUE_TOPIC, 'presence', {
          type: 'presence',
          event: 'untrack',
          payload: {},
        });
      }
      this.trackGlobalPresence('online');
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send({ type: 'RANKED_QUEUE_LEAVE', playerId: this.playerId });
    }
  }

  private trySupabaseRankedMatch() {
    const me = this.activeRankedQueuePayload;
    if (!me || this.transport !== 'supabase_realtime') return;
    const now = Date.now();
    const myWait = now - me.joinedAt;
    const myWindow = myWait >= 10000 ? Infinity : myWait >= 5000 ? 400 : 150;

    let bestCandidate: (RankedQueueJoinPayload & { playerId: string; joinedAt: number }) | null =
      null;
    let bestDiff = Infinity;

    for (const candidate of this.rankedQueuePresenceMap.values()) {
      if (!candidate || candidate.playerId === this.playerId) continue;
      // Only the smaller playerId deterministically creates the room to prevent duplicates
      if (this.playerId > candidate.playerId) continue;
      const candWait = now - (candidate.joinedAt || now);
      const candWindow = candWait >= 10000 ? Infinity : candWait >= 5000 ? 400 : 150;
      const allowed = Math.max(myWindow, candWindow);
      const diff = Math.abs((me.rankPoints || 0) - (candidate.rankPoints || 0));
      if (diff <= allowed && diff < bestDiff) {
        bestDiff = diff;
        bestCandidate = candidate;
      }
    }

    if (!bestCandidate) return;

    const opponent = bestCandidate;
    this.activeRankedQueuePayload = null;
    if (this.supaRankedMatcherTimer) {
      clearInterval(this.supaRankedMatcherTimer);
      this.supaRankedMatcherTimer = null;
    }
    if (this.joinedTopics.has(RANKED_QUEUE_TOPIC)) {
      this.sendPhx(RANKED_QUEUE_TOPIC, 'presence', {
        type: 'presence',
        event: 'untrack',
        payload: {},
      });
    }
    this.trackGlobalPresence('online');

    void this.createSupabaseRankedHostMatch(me, opponent);
  }

  private async createSupabaseRankedHostMatch(
    me: RankedQueueJoinPayload & { playerId: string; joinedAt: number },
    opp: RankedQueueJoinPayload & { playerId: string; joinedAt: number }
  ) {
    const code = generateSupaRoomCode();
    const settings = normalizeMatchCustomSettings({
      ...DEFAULT_MATCH_CUSTOM_SETTINGS,
      formatMode: 'best_of',
      roundLimit: 3,
      roundSeconds: 45,
      endRule: 'timer_score',
    });
    const limits = computeMatchWinLimits(settings);
    const rankedLeague = resolveRankedLeagueFromRp(
      Math.round(((me.rankPoints || 0) + (opp.rankPoints || 0)) / 2)
    );
    const lang: Language = me.lang === 'en' && opp.lang === 'en' ? 'en' : 'id';

    const hostP: SupaPlayerRecord = {
      id: me.playerId,
      name: me.username,
      username: me.username,
      avatarId: sanitizeAvatarId(me.avatarId),
      avatarFrameId: sanitizeAvatarFrameId(me.avatarFrameId),
      avatarBgColor: sanitizeAvatarBgColor(me.avatarBgColor),
      customAvatarDataUrl: sanitizeLanPhoto(me.customAvatarDataUrl),
      title: String(me.title || 'montir_baru').slice(0, 32),
      level: me.level,
      rankPoints: me.rankPoints,
      bestWpm: me.bestWpm,
      totalWins: me.totalWins,
      team: 'aqua',
      slotIndex: 0,
      ready: true,
      shopReady: false,
      connected: true,
      lastEmoteAt: 0,
      characterId: me.characterId,
      skinId: me.skinId,
      keyboardShape: me.characterId,
      backgroundId: me.backgroundId,
    };
    const guestP: SupaPlayerRecord = {
      id: opp.playerId,
      name: opp.username,
      username: opp.username,
      avatarId: sanitizeAvatarId(opp.avatarId),
      avatarFrameId: sanitizeAvatarFrameId(opp.avatarFrameId),
      avatarBgColor: sanitizeAvatarBgColor(opp.avatarBgColor),
      customAvatarDataUrl: sanitizeLanPhoto(opp.customAvatarDataUrl),
      title: String(opp.title || 'montir_baru').slice(0, 32),
      level: opp.level,
      rankPoints: opp.rankPoints,
      bestWpm: opp.bestWpm,
      totalWins: opp.totalWins,
      team: 'coral',
      slotIndex: 1,
      ready: true,
      shopReady: false,
      connected: true,
      lastEmoteAt: 0,
      characterId: opp.characterId,
      skinId: opp.skinId,
      keyboardShape: opp.characterId,
      backgroundId: opp.backgroundId,
    };

    this.hostRoom = {
      code,
      teamMode: '1v1',
      isRanked: true,
      league: rankedLeague,
      lang,
      totalRounds: limits.maxRounds,
      targetWins: limits.winsNeeded,
      settings,
      aquaWins: 0,
      coralWins: 0,
      round: 1,
      phase: 1,
      status: 'playing',
      timerMode: 'combat',
      combatSecondsLeft: settings.roundSeconds,
      buySecondsLeft: settings.buySeconds,
      stageShopSecondsLeft: 0,
      stageShopTimer: null,
      neutralWaveCounter: 0,
      activeNeutralPackets: new Map(),
      processedEvents: new Set(),
      processedEventQueue: [],
      teamStates: {
        aqua: createSupaTeamState('1v1', [hostP], 'aqua', settings),
        coral: createSupaTeamState('1v1', [guestP], 'coral', settings),
      },
      createdAt: Date.now(),
      players: [hostP, guestP],
    };
    this.myRoleInRoom = 'host';
    this.myTeamInRoom = 'aqua';
    this.mySlotInRoom = 0;
    this.currentRoomTopic = `realtime:typa_room_${code}`;
    this.setActiveRoomCode(code);

    await this.ensureChannelJoined(this.currentRoomTopic);
    const aquaSnap = serializeTeamSnapshot(this.hostRoom.teamStates.aqua);
    const coralSnap = serializeTeamSnapshot(this.hostRoom.teamStates.coral);

    this.broadcastRoomMsg(RANKED_QUEUE_TOPIC, {
      type: 'RANKED_MATCH_FOUND',
      targetPlayerId: opp.playerId,
      roomCode: code,
      role: 'guest',
      myTeam: 'coral',
      mySlotIndex: 1,
      league: rankedLeague,
      lang,
      totalRounds: limits.maxRounds,
      customSettings: settings,
      initialAqua: aquaSnap,
      initialCoral: coralSnap,
      opponent: {
        id: hostP.id,
        name: hostP.username || hostP.name,
        username: hostP.username || hostP.name,
        avatarId: sanitizeAvatarId(hostP.avatarId),
        avatarFrameId: sanitizeAvatarFrameId(hostP.avatarFrameId),
        avatarBgColor: sanitizeAvatarBgColor(hostP.avatarBgColor),
        customAvatarDataUrl: sanitizeLanPhoto(hostP.customAvatarDataUrl),
        title: hostP.title || 'montir_baru',
        level: hostP.level || 1,
        rankPoints: hostP.rankPoints || 100,
        bestWpm: hostP.bestWpm || 0,
        totalWins: hostP.totalWins || 0,
        characterId: hostP.characterId || 'classic_office_tkl',
        skinId: hostP.skinId || 'office_matte_black',
        backgroundId: hostP.backgroundId || 'polos_hitam',
      },
    });

    this.emitLocal({
      type: 'RANKED_MATCH_FOUND',
      roomCode: code,
      role: 'host',
      myTeam: 'aqua',
      mySlotIndex: 0,
      league: rankedLeague,
      lang,
      totalRounds: limits.maxRounds,
      customSettings: settings,
      initialAqua: aquaSnap,
      initialCoral: coralSnap,
      opponent: {
        id: guestP.id,
        name: guestP.username || guestP.name,
        username: guestP.username || guestP.name,
        avatarId: sanitizeAvatarId(guestP.avatarId),
        avatarFrameId: sanitizeAvatarFrameId(guestP.avatarFrameId),
        avatarBgColor: sanitizeAvatarBgColor(guestP.avatarBgColor),
        customAvatarDataUrl: sanitizeLanPhoto(guestP.customAvatarDataUrl),
        title: guestP.title || 'montir_baru',
        level: guestP.level || 1,
        rankPoints: guestP.rankPoints || 100,
        bestWpm: guestP.bestWpm || 0,
        totalWins: guestP.totalWins || 0,
        characterId: guestP.characterId || 'classic_office_tkl',
        skinId: guestP.skinId || 'office_matte_black',
        backgroundId: guestP.backgroundId || 'polos_hitam',
      },
    });
    this.hostBroadcastRoomState();
    this.stopHostClock();
    // 2400ms Face-Off grace buffer so both clients finish transitioning before clock ticks & neutral packets spawn
    this.rankedHostStartTimer = setTimeout(() => {
      this.rankedHostStartTimer = null;
      if (!this.hostRoom || this.hostRoom.code !== code || this.hostRoom.status !== 'playing') {
        return;
      }
      this.hostRoom.combatSecondsLeft = settings.roundSeconds;
      this.hostBroadcastTimerSync();
      this.hostSpawnNeutralPacket();
      this.startHostClock();
    }, 2400);
  }

  private async acceptSupabaseRankedGuestMatch(
    roomCode: string,
    evt: Extract<LanServerEvent, { type: 'RANKED_MATCH_FOUND' }>
  ) {
    this.activeRankedQueuePayload = null;
    if (this.supaRankedMatcherTimer) {
      clearInterval(this.supaRankedMatcherTimer);
      this.supaRankedMatcherTimer = null;
    }
    if (this.joinedTopics.has(RANKED_QUEUE_TOPIC)) {
      this.sendPhx(RANKED_QUEUE_TOPIC, 'presence', {
        type: 'presence',
        event: 'untrack',
        payload: {},
      });
    }
    this.trackGlobalPresence('online');
    this.myRoleInRoom = 'guest';
    this.myTeamInRoom = 'coral';
    this.mySlotInRoom = 1;
    this.currentRoomTopic = `realtime:typa_room_${roomCode}`;
    this.setActiveRoomCode(roomCode);
    await this.ensureChannelJoined(this.currentRoomTopic);
    this.emitLocal(evt);
  }

  public disconnect() {
    this.leaveRankedQueue();
    this.shouldAutoReconnect = false;
    this.reconnectAttempt = 0;
    this.connectPromise = null;
    this.setActiveRoomCode(null);
    this.stopHostClock();
    if (this.joinTimeoutTimer) {
      clearTimeout(this.joinTimeoutTimer);
      this.joinTimeoutTimer = null;
    }
    if (this.joinRetryTimer) {
      clearTimeout(this.joinRetryTimer);
      this.joinRetryTimer = null;
    }
    if (this.phxHeartbeatTimer) {
      clearInterval(this.phxHeartbeatTimer);
      this.phxHeartbeatTimer = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.transport === 'supabase_realtime' && this.ws?.readyState === WebSocket.OPEN) {
      this.untrackLobbyRoomPresence();
      if (this.currentRoomTopic) {
        if (this.myRoleInRoom === 'host') {
          this.broadcastRoomMsg(this.currentRoomTopic, {
            type: 'OPPONENT_LEFT',
            slotIndex: 0,
            name: this.hostRoom?.players[0]?.name || 'Host',
            reason: 'DISCONNECT',
          });
        }
        this.leavePhxChannel(this.currentRoomTopic);
      }
    }
    this.currentRoomTopic = null;
    this.hostRoom = null;
    this.myRoleInRoom = null;
    this.joinedTopics.clear();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.setStatus('disconnected');
  }
}

export const lanClient = new LanClient();
