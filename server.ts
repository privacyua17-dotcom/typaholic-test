import express from 'express';
import http from 'http';
import os from 'os';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { getLexicon } from './src/data/lexicon';
import {
  computeLanTeamBlocks,
  computeMatchWinLimits,
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  normalizeMatchCustomSettings,
  resolveRoundByBlocks,
} from './src/data/matchRules';
import type { MatchCustomSettings } from './src/types/game';

const PORT = Number(process.env.PORT || 3000);
const RECONNECT_GRACE_MS = 6000;
const EMOTE_COOLDOWN_MS = 3000;

interface LanBlockSyncState {
  left: number;
  leftMax: number;
  main: number;
  mainMax: number;
  right: number;
  rightMax: number;
}

interface TeamState extends LanBlockSyncState {
  guard: number;
  guardCap: number;
  overdrive: number;
  fuseUsedLeft: boolean;
  fuseUsedRight: boolean;
}

interface NeutralPacketRecord {
  packetId: string;
  lane: 'left' | 'main' | 'right';
  kind: 'standard' | 'rush' | 'doubleshot' | 'jammer' | 'giant' | 'gold_keycap';
  word: string;
  nextWord?: string;
  damage: number;
  speedMultiplier: number;
  disruption?: string;
  claimedBy: string | null;
  claimedByName: string | null;
  claimedByTeam: 'aqua' | 'coral' | null;
  slotIndex: number | null;
  spawnedAt: number;
}

type LanAvatarId =
  | 'cat_cool'
  | 'cat_happy'
  | 'penguin_king'
  | 'duck_code'
  | 'shiba_thock'
  | 'fox_cyber'
  | 'owl_night'
  | 'bot_solder'
  | 'cat_glitch'
  | 'dragon_switch'
  | 'knight_cherry'
  | 'crown_endgame';

type LanAvatarFrameId =
  | 'frame_basic'
  | 'frame_cyan_led'
  | 'frame_brass_pcb'
  | 'frame_cat_ears'
  | 'frame_sakura_blossom'
  | 'frame_cyber_glitch'
  | 'frame_rank_sync'
  | 'frame_endgame_prismatic';

const VALID_AVATAR_IDS = new Set<string>([
  'cat_cool',
  'cat_happy',
  'penguin_king',
  'duck_code',
  'shiba_thock',
  'fox_cyber',
  'owl_night',
  'bot_solder',
  'cat_glitch',
  'dragon_switch',
  'knight_cherry',
  'crown_endgame',
]);

const VALID_AVATAR_FRAME_IDS = new Set<string>([
  'frame_basic',
  'frame_cyan_led',
  'frame_brass_pcb',
  'frame_cat_ears',
  'frame_sakura_blossom',
  'frame_cyber_glitch',
  'frame_rank_sync',
  'frame_endgame_prismatic',
]);

const VALID_AVATAR_BG_HEX = new Set<string>([
  '#1B2030',
  '#122E3D',
  '#2B1938',
  '#172E22',
  '#382510',
  '#3A1926',
]);

const CUSTOM_AVATAR_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const CUSTOM_AVATAR_LAN_MAX_LEN = 28000;

function sanitizeAvatarId(val: unknown): LanAvatarId {
  if (typeof val === 'string' && VALID_AVATAR_IDS.has(val)) return val as LanAvatarId;
  return 'cat_cool';
}

function sanitizeAvatarFrameId(val: unknown): LanAvatarFrameId {
  if (typeof val === 'string' && VALID_AVATAR_FRAME_IDS.has(val)) {
    return val as LanAvatarFrameId;
  }
  return 'frame_basic';
}

function sanitizeAvatarBgColor(val: unknown): string {
  if (typeof val === 'string') {
    const upper = val.trim().toUpperCase();
    if (VALID_AVATAR_BG_HEX.has(upper)) return upper;
  }
  return '#1B2030';
}

function sanitizeCustomAvatarDataUrl(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > CUSTOM_AVATAR_LAN_MAX_LEN) return null;
  if (!CUSTOM_AVATAR_REGEX.test(trimmed)) return null;
  return trimmed;
}

function sanitizeFiniteInt(val: unknown, fallback: number, min = 0, max = 999999): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

interface LanPlayer {
  id: string;
  name: string;
  username: string;
  avatarId: LanAvatarId;
  avatarFrameId: LanAvatarFrameId;
  avatarBgColor: string;
  customAvatarDataUrl: string | null;
  title: string;
  level: number;
  rankPoints: number;
  bestWpm: number;
  totalWins: number;
  team: 'aqua' | 'coral';
  slotIndex: number; // 0=P1 Aqua, 1=P2 Aqua (2v2) or Coral (1v1), 2=R1 Coral, 3=R2 Coral
  ready: boolean;
  shopReady: boolean;
  connected: boolean;
  disconnectedAt: number | null;
  lastEmoteAt: number;
  hp: number;
  guard: number;
  overdrive: number;
  blocks: LanBlockSyncState;
  characterId: string;
  skinId: string;
  keyboardShape: string;
  backgroundId: string;
  deskmat: string;
  ws: WebSocket;
}

interface RankedQueueEntry {
  playerId: string;
  username: string;
  rankPoints: number;
  level: number;
  title: string;
  avatarId: LanAvatarId;
  avatarFrameId: LanAvatarFrameId;
  avatarBgColor: string;
  customAvatarDataUrl: string | null;
  characterId: string;
  skinId: string;
  backgroundId: string;
  lang: 'id' | 'en';
  bestWpm: number;
  totalWins: number;
  joinedAt: number;
  ws: WebSocket;
}

interface LanRoom {
  code: string;
  teamMode: '1v1' | '2v2';
  isRanked?: boolean;
  league: 'beginner' | 'standard' | 'pro';
  lang: 'id' | 'en';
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
  pausedByDisconnect: boolean;
  pausedPlayerId: string | null;
  pausedPlayerName: string | null;
  pauseExpiresAt: number | null;
  matchActiveAt?: number;
  neutralWaveCounter: number;
  activeNeutralPackets: Map<string, NeutralPacketRecord>;
  processedEvents: Set<string>;
  processedEventQueue: string[];
  teamStates: {
    aqua: TeamState;
    coral: TeamState;
  };
  createdAt: number;
  host: LanPlayer;
  guest: LanPlayer | null;
  players: LanPlayer[];
}

const rooms = new Map<string, LanRoom>();
const rankedQueue = new Map<string, RankedQueueEntry>();

interface LanCandidate {
  name: string;
  address: string;
  score: number;
}

function getLocalIPv4Info(): { primary: string; candidates: { name: string; address: string }[] } {
  const interfaces = os.networkInterfaces();
  const candidates: LanCandidate[] = [];

  for (const name of Object.keys(interfaces)) {
    const list = interfaces[name];
    if (!list) continue;
    const lowerName = name.toLowerCase();

    for (const iface of list) {
      if (iface.family !== 'IPv4' || iface.internal) continue;
      if (iface.address.startsWith('169.254.')) continue;

      let score = 10;
      if (iface.address.startsWith('192.168.')) score += 50;
      else if (iface.address.startsWith('10.')) score += 35;
      else if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(iface.address)) score += 25;

      if (/(wi-?fi|wlan|wlp|en0|enp|eth|hotspot|ap)/.test(lowerName)) score += 20;
      if (/(docker|veth|br-|vmnet|vbox|wsl|tailscale|tun|tap|virbr)/.test(lowerName)) score -= 80;

      candidates.push({ name, address: iface.address, score });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return {
    primary: candidates[0]?.address || '127.0.0.1',
    candidates: candidates.map(({ name, address }) => ({ name, address })),
  };
}

function getLocalIPv4(): string {
  return getLocalIPv4Info().primary;
}

function isLocalhostOrLoopback(val: string | undefined | null): boolean {
  if (!val) return true;
  const lower = val.toLowerCase();
  return lower.includes('127.0.0.1') || lower.includes('localhost');
}

function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

function resolvePublicUrl(req: express.Request, lanUrl: string): string {
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl !== 'MY_APP_URL' && !isLocalhostOrLoopback(appUrl)) {
    return normalizeBaseUrl(appUrl);
  }

  const rawFwdHost = req.headers['x-forwarded-host'];
  const fwdHost = Array.isArray(rawFwdHost) ? rawFwdHost[0] : rawFwdHost;
  const firstFwdHost = fwdHost?.split(',')[0]?.trim();
  if (firstFwdHost && !isLocalhostOrLoopback(firstFwdHost)) {
    const rawFwdProto = req.headers['x-forwarded-proto'];
    const fwdProto = Array.isArray(rawFwdProto) ? rawFwdProto[0] : rawFwdProto;
    const proto = fwdProto?.split(',')[0]?.trim() || 'https';
    return normalizeBaseUrl(`${proto}://${firstFwdHost}`);
  }

  const rawHost = req.headers.host?.trim();
  if (rawHost && !isLocalhostOrLoopback(rawHost)) {
    const proto =
      rawHost.endsWith('.run.app') || req.secure ? 'https' : req.protocol || 'http';
    return normalizeBaseUrl(`${proto}://${rawHost}`);
  }

  return lanUrl;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function sendJson(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function defaultBlocks(
  is2v2 = false,
  settings: MatchCustomSettings = DEFAULT_MATCH_CUSTOM_SETTINGS
): LanBlockSyncState {
  const snap = computeLanTeamBlocks(is2v2 ? '2v2' : '1v1', [], settings);
  return {
    left: snap.left,
    leftMax: snap.leftMax,
    main: snap.main,
    mainMax: snap.mainMax,
    right: snap.right,
    rightMax: snap.rightMax,
  };
}

function createTeamStateForRoom(
  teamMode: '1v1' | '2v2',
  players: LanPlayer[],
  team: 'aqua' | 'coral',
  settings: MatchCustomSettings
): TeamState {
  const charIds = players.filter((p) => p.team === team).map((p) => p.characterId);
  const snap = computeLanTeamBlocks(teamMode, charIds, settings);
  return {
    ...snap,
    fuseUsedLeft: false,
    fuseUsedRight: false,
  };
}

function serializeTeamSnapshot(ts: TeamState) {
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

function broadcastTeamState(room: LanRoom, reason?: string) {
  const payload = {
    type: 'TEAM_STATE',
    aqua: serializeTeamSnapshot(room.teamStates.aqua),
    coral: serializeTeamSnapshot(room.teamStates.coral),
    reason,
  };
  for (const p of room.players) {
    if (p.connected) sendJson(p.ws, payload);
  }
}

function broadcastTimerSync(room: LanRoom) {
  const payload = {
    type: 'TIMER_SYNC',
    mode: room.timerMode,
    combatSecondsLeft: room.combatSecondsLeft,
    buySecondsLeft:
      room.timerMode === 'stage_shop' ? room.stageShopSecondsLeft : room.buySecondsLeft,
    phase: room.phase,
    round: room.round,
  };
  for (const p of room.players) {
    if (p.connected) sendJson(p.ws, payload);
  }
}

function markEventProcessed(room: LanRoom, eventId: string | undefined): boolean {
  if (!eventId) return false;
  if (room.processedEvents.has(eventId)) return true;
  room.processedEvents.add(eventId);
  room.processedEventQueue.push(eventId);
  if (room.processedEventQueue.length > 400) {
    const oldest = room.processedEventQueue.shift();
    if (oldest) room.processedEvents.delete(oldest);
  }
  return false;
}

function seededRandom(seedNum: number): number {
  const x = Math.sin(seedNum * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createSeededNeutralPacket(room: LanRoom): NeutralPacketRecord {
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
  const kind: NeutralPacketRecord['kind'] =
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

  return {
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
}

function broadcastSeededNeutralPacket(room: LanRoom) {
  if (room.activeNeutralPackets.size >= 4) return;
  const pkt = createSeededNeutralPacket(room);
  room.activeNeutralPackets.set(pkt.packetId, pkt);
  const payload = {
    type: 'NEUTRAL_PACKET',
    packetId: pkt.packetId,
    lane: pkt.lane,
    kind: pkt.kind,
    word: pkt.word,
    nextWord: pkt.nextWord,
    damage: pkt.damage,
    speedMultiplier: pkt.speedMultiplier,
    disruption: pkt.disruption,
  };
  room.players.forEach((p) => {
    if (p.connected) sendJson(p.ws, payload);
  });
}

function serializeOpenRooms() {
  const list: Array<{
    roomCode: string;
    hostName: string;
    teamMode: '1v1' | '2v2';
    playerCount: number;
    maxPlayers: number;
    league: 'beginner' | 'standard' | 'pro';
    lang: 'id' | 'en';
    targetWins: number;
    totalRounds: number;
    customSettings: MatchCustomSettings;
    characterId: string;
    skinId: string;
    keyboardShape: string;
    backgroundId: string;
    createdAt: number;
  }> = [];

  for (const room of rooms.values()) {
    const maxPlayers = room.teamMode === '2v2' ? 4 : 2;
    if (!room.isRanked && room.players.length < maxPlayers && room.status === 'waiting') {
      list.push({
        roomCode: room.code,
        hostName: room.host.name,
        teamMode: room.teamMode,
        playerCount: room.players.length,
        maxPlayers,
        league: room.league,
        lang: room.lang,
        targetWins: room.targetWins,
        totalRounds: room.totalRounds,
        customSettings: room.settings,
        characterId: room.host.characterId,
        skinId: room.host.skinId,
        keyboardShape: room.host.keyboardShape,
        backgroundId: room.host.backgroundId,
        createdAt: room.createdAt,
      });
    }
  }
  list.sort((a, b) => b.createdAt - a.createdAt);
  return list;
}

function broadcastRoomsUpdated(wss: WebSocketServer) {
  const payload = {
    type: 'ROOMS_UPDATED',
    rooms: serializeOpenRooms(),
  };
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      sendJson(client, payload);
    }
  });
}

function getOnlineClientCount(wss: WebSocketServer): number {
  let count = 0;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) count += 1;
  });
  return count;
}

function broadcastServerStats(wss: WebSocketServer) {
  const payload = {
    type: 'SERVER_STATS',
    onlineCount: Math.max(1, getOnlineClientCount(wss)),
    rankedQueueCount: rankedQueue.size,
  };
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      sendJson(client, payload);
    }
  });
}

function resolveRankedLeagueFromRp(rp: number): 'beginner' | 'standard' | 'pro' {
  if (rp >= 1500) return 'pro';
  if (rp >= 700) return 'standard';
  return 'beginner';
}

function broadcastRoomState(room: LanRoom) {
  const firstCoral = room.players.find((p) => p.team === 'coral') || room.guest;
  const snapshot = {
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
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      username: p.username,
      avatarId: p.avatarId,
      avatarFrameId: p.avatarFrameId,
      avatarBgColor: p.avatarBgColor,
      customAvatarDataUrl: p.customAvatarDataUrl,
      title: p.title,
      level: p.level,
      rankPoints: p.rankPoints,
      bestWpm: p.bestWpm,
      totalWins: p.totalWins,
      team: p.team,
      slotIndex: p.slotIndex,
      ready: p.ready,
      shopReady: p.shopReady,
      connected: p.connected,
      characterId: p.characterId,
      skinId: p.skinId,
      keyboardShape: p.keyboardShape,
      backgroundId: p.backgroundId,
    })),
    host: {
      name: room.host.name,
      username: room.host.username,
      avatarId: room.host.avatarId,
      avatarFrameId: room.host.avatarFrameId,
      avatarBgColor: room.host.avatarBgColor,
      customAvatarDataUrl: room.host.customAvatarDataUrl,
      title: room.host.title,
      level: room.host.level,
      rankPoints: room.host.rankPoints,
      bestWpm: room.host.bestWpm,
      totalWins: room.host.totalWins,
      ready: room.host.ready,
      shopReady: room.host.shopReady,
      characterId: room.host.characterId,
      skinId: room.host.skinId,
      keyboardShape: room.host.keyboardShape,
      backgroundId: room.host.backgroundId,
      deskmat: room.host.deskmat,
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
          deskmat: firstCoral.deskmat,
        }
      : null,
  };
  room.players.forEach((p) => {
    if (p.connected) sendJson(p.ws, snapshot);
  });
}

function relayToOthers(
  room: LanRoom,
  senderWs: WebSocket,
  msg: Record<string, unknown>
) {
  const sender = room.players.find((p) => p.ws === senderWs);
  const enriched = sender
    ? { ...msg, fromTeam: sender.team, fromSlot: sender.slotIndex }
    : msg;
  for (const p of room.players) {
    if (p.ws !== senderWs && p.connected) {
      sendJson(p.ws, enriched);
    }
  }
}

function clearRoomStageShopTimer(room: LanRoom) {
  if (room.stageShopTimer) {
    clearTimeout(room.stageShopTimer);
    room.stageShopTimer = null;
  }
}

function emitStartNextRound(room: LanRoom) {
  clearRoomStageShopTimer(room);
  room.round += 1;
  room.phase = 1;
  room.timerMode = 'combat';
  room.combatSecondsLeft = room.settings.roundSeconds;
  room.buySecondsLeft = room.settings.buySeconds;
  room.stageShopSecondsLeft = 0;
  room.activeNeutralPackets.clear();
  room.teamStates = {
    aqua: createTeamStateForRoom(room.teamMode, room.players, 'aqua', room.settings),
    coral: createTeamStateForRoom(room.teamMode, room.players, 'coral', room.settings),
  };
  room.players.forEach((p) => {
    p.shopReady = false;
  });
  const startPayload = {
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
  };
  room.players.forEach((p) => {
    if (p.connected) sendJson(p.ws, startPayload);
  });
  broadcastTimerSync(room);
  broadcastSeededNeutralPacket(room);
}

function concludeRoomRound(
  room: LanRoom,
  opts: {
    lostByKo: boolean;
    reason: 'KO' | 'TIMER_HP' | 'SURRENDER';
    winningTeam: 'aqua' | 'coral';
    losingTeam: 'aqua' | 'coral';
    surrenderedBy?: string;
  }
) {
  if (room.timerMode === 'stage_shop') return;
  clearRoomStageShopTimer(room);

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
  const resPayload = {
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
  };
  room.players.forEach((p) => {
    if (p.connected) sendJson(p.ws, resPayload);
  });
  if (!matchOver && room.settings.buySeconds > 0) {
    broadcastTimerSync(room);
  }

  if (!matchOver && room.settings.buySeconds === 0) {
    room.stageShopTimer = setTimeout(() => {
      if (rooms.get(room.code) === room && room.timerMode === 'stage_shop') {
        emitStartNextRound(room);
      }
    }, 2500);
  }
}

function emitStartMatch(room: LanRoom) {
  clearRoomStageShopTimer(room);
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
  room.pausedByDisconnect = false;
  room.pausedPlayerId = null;
  room.pausedPlayerName = null;
  room.pauseExpiresAt = null;
  room.neutralWaveCounter = 0;
  room.activeNeutralPackets.clear();
  room.teamStates = {
    aqua: createTeamStateForRoom(room.teamMode, room.players, 'aqua', room.settings),
    coral: createTeamStateForRoom(room.teamMode, room.players, 'coral', room.settings),
  };

  const payload = {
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
  };
  room.players.forEach((p) => {
    if (p.connected) sendJson(p.ws, payload);
  });
  broadcastTimerSync(room);
  broadcastSeededNeutralPacket(room);
}

function applyAuthoritativeHit(
  room: LanRoom,
  targetTeam: 'aqua' | 'coral',
  lane: 'left' | 'main' | 'right',
  rawDamage: number,
  guardBreakMultiplier = 1.0
): { losingTeam: 'aqua' | 'coral' | null } {
  const ts = room.teamStates[targetTeam];
  let dmg = Math.max(1, Math.round(rawDamage));

  if (ts.guard > 0) {
    const effective = Math.round(dmg * guardBreakMultiplier);
    const absorbed = Math.min(ts.guard, effective);
    ts.guard = Math.max(0, ts.guard - absorbed);
    dmg = Math.max(0, effective - absorbed);
    if (dmg > 0) {
      dmg = Math.max(1, Math.round(dmg / Math.max(1, guardBreakMultiplier)));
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

  // Keep player summary hp aligned
  for (const p of room.players) {
    if (p.team === targetTeam) {
      p.guard = ts.guard;
      p.hp = ts.left + ts.main + ts.right;
      p.blocks = {
        left: ts.left,
        leftMax: ts.leftMax,
        main: ts.main,
        mainMax: ts.mainMax,
        right: ts.right,
        rightMax: ts.rightMax,
      };
    }
  }

  return { losingTeam: ts.main <= 0 ? targetTeam : null };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/server-info', (req, res) => {
    const info = getLocalIPv4Info();
    const lanUrl = `http://${info.primary}:${PORT}`;
    const publicUrl = resolvePublicUrl(req, lanUrl);
    res.json({
      ok: true,
      backend: 'express_ws',
      publicUrl,
      lanUrl,
      candidates: info.candidates,
      port: PORT,
    });
  });

  app.get('/api/lan-info', (_req, res) => {
    const info = getLocalIPv4Info();
    res.json({
      ip: info.primary,
      candidates: info.candidates,
      port: PORT,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  // Authoritative 1-second room clock & reconnect grace monitor
  const roomTickInterval = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms.entries()) {
      if (room.status !== 'playing') continue;

      // Monitor 6-second reconnect auto-pause grace window
      if (room.pausedByDisconnect) {
        if (room.pauseExpiresAt && now >= room.pauseExpiresAt) {
          const missing = room.players.find((p) => !p.connected);
          room.pausedByDisconnect = false;
          room.pauseExpiresAt = null;
          room.pausedPlayerId = null;
          room.pausedPlayerName = null;

          if (missing) {
            if (missing.id === room.host.id) {
              for (const p of room.players) {
                if (p.connected) {
                  sendJson(p.ws, {
                    type: 'OPPONENT_LEFT',
                    slotIndex: missing.slotIndex,
                    name: missing.name,
                    reason: 'TIMEOUT',
                  });
                }
              }
              rooms.delete(code);
              broadcastRoomsUpdated(wss);
              continue;
            } else {
              room.players = room.players.filter((p) => p.id !== missing.id);
              room.guest = room.players.find((p) => p.team === 'coral') || null;
              for (const p of room.players) {
                if (p.connected) {
                  sendJson(p.ws, {
                    type: 'OPPONENT_LEFT',
                    slotIndex: missing.slotIndex,
                    name: missing.name,
                    reason: 'TIMEOUT',
                  });
                }
              }
              broadcastRoomState(room);
              broadcastRoomsUpdated(wss);
            }
          }
        }
        continue;
      }

      if (room.timerMode === 'stage_shop') {
        if (room.settings.buySeconds > 0 && room.stageShopSecondsLeft > 0) {
          room.stageShopSecondsLeft = Math.max(0, room.stageShopSecondsLeft - 1);
          broadcastTimerSync(room);
          if (room.stageShopSecondsLeft === 0) {
            emitStartNextRound(room);
          }
        }
        continue;
      }

      if (room.timerMode === 'combat') {
        if (room.matchActiveAt && now < room.matchActiveAt) {
          continue;
        }
        room.combatSecondsLeft = Math.max(0, room.combatSecondsLeft - 1);
        broadcastTimerSync(room);

        // Clean expired neutral packets older than 18s
        for (const [pktId, rec] of room.activeNeutralPackets.entries()) {
          if (now - rec.spawnedAt > 18000) {
            room.activeNeutralPackets.delete(pktId);
          }
        }

        // Broadcast deterministic seeded ambient wave every 4s while combat is active
        if (
          room.combatSecondsLeft > 3 &&
          room.combatSecondsLeft < room.settings.roundSeconds &&
          room.combatSecondsLeft % 4 === 0 &&
          room.activeNeutralPackets.size < 4
        ) {
          broadcastSeededNeutralPacket(room);
        }

        if (room.combatSecondsLeft === 0) {
          if (room.settings.endRule === 'timer_score') {
            const { winningTeam, losingTeam } = resolveRoundByBlocks(
              room.teamStates.aqua,
              room.teamStates.coral
            );
            concludeRoomRound(room, {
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
            const phasePayload = { type: 'START_PHASE', phase: room.phase };
            room.players.forEach((p) => {
              if (p.connected) sendJson(p.ws, phasePayload);
            });
            broadcastTimerSync(room);
            broadcastSeededNeutralPacket(room);
          } else {
            room.timerMode = 'buy';
            room.buySecondsLeft = room.settings.buySeconds;
            room.players.forEach((p) => {
              p.shopReady = false;
            });
            const buyPayload = {
              type: 'ENTER_BUY_PHASE',
              phase: room.phase,
              buySecondsLeft: room.buySecondsLeft,
            };
            room.players.forEach((p) => {
              if (p.connected) sendJson(p.ws, buyPayload);
            });
          }
        }
      } else if (room.timerMode === 'buy') {
        room.buySecondsLeft = Math.max(0, room.buySecondsLeft - 1);
        broadcastTimerSync(room);
        if (room.buySecondsLeft === 0) {
          room.phase += 1;
          room.timerMode = 'combat';
          room.combatSecondsLeft = room.settings.roundSeconds;
          room.activeNeutralPackets.clear();
          room.players.forEach((p) => {
            p.shopReady = false;
          });
          const phasePayload = { type: 'START_PHASE', phase: room.phase };
          room.players.forEach((p) => {
            if (p.connected) sendJson(p.ws, phasePayload);
          });
          broadcastTimerSync(room);
          broadcastSeededNeutralPacket(room);
        }
      }
    }

    // Matchmaking sweep for queued real-player Ranked 1v1 contenders
    const nowMs = Date.now();
    for (const [qid, entry] of rankedQueue.entries()) {
      if (entry.ws.readyState !== WebSocket.OPEN) {
        rankedQueue.delete(qid);
      }
    }
    if (rankedQueue.size >= 2) {
      const entries = Array.from(rankedQueue.values()).sort((a, b) => a.joinedAt - b.joinedAt);
      const matchedIds = new Set<string>();
      for (let i = 0; i < entries.length; i += 1) {
        const a = entries[i];
        if (matchedIds.has(a.playerId)) continue;
        const waitA = nowMs - a.joinedAt;
        const windowA = waitA >= 10000 ? Infinity : waitA >= 5000 ? 400 : 150;

        let bestIdx = -1;
        let bestDiff = Infinity;
        for (let j = i + 1; j < entries.length; j += 1) {
          const b = entries[j];
          if (matchedIds.has(b.playerId)) continue;
          const waitB = nowMs - b.joinedAt;
          const windowB = waitB >= 10000 ? Infinity : waitB >= 5000 ? 400 : 150;
          const allowedDiff = Math.max(windowA, windowB);
          const diff = Math.abs(a.rankPoints - b.rankPoints);
          if (diff <= allowedDiff && diff < bestDiff) {
            bestDiff = diff;
            bestIdx = j;
          }
        }
        if (bestIdx >= 0) {
          const b = entries[bestIdx];
          matchedIds.add(a.playerId);
          matchedIds.add(b.playerId);
          rankedQueue.delete(a.playerId);
          rankedQueue.delete(b.playerId);

          const code = generateRoomCode();
          const settings = normalizeMatchCustomSettings({
            ...DEFAULT_MATCH_CUSTOM_SETTINGS,
            formatMode: 'best_of',
            roundLimit: 3,
            roundSeconds: 45,
            endRule: 'timer_score',
          });
          const limits = computeMatchWinLimits(settings);
          const avgRp = Math.round((a.rankPoints + b.rankPoints) / 2);
          const rankedLeague = resolveRankedLeagueFromRp(avgRp);
          const lang: 'id' | 'en' = a.lang === 'en' && b.lang === 'en' ? 'en' : 'id';

          const hostInitBlocks = computeLanTeamBlocks('1v1', [a.characterId], settings);
          const guestInitBlocks = computeLanTeamBlocks('1v1', [b.characterId], settings);
          const hostP: LanPlayer = {
            id: a.playerId,
            name: a.username,
            username: a.username,
            avatarId: a.avatarId,
            avatarFrameId: a.avatarFrameId,
            avatarBgColor: a.avatarBgColor,
            customAvatarDataUrl: a.customAvatarDataUrl,
            title: a.title,
            level: a.level,
            rankPoints: a.rankPoints,
            bestWpm: a.bestWpm,
            totalWins: a.totalWins,
            team: 'aqua',
            slotIndex: 0,
            ready: true,
            shopReady: false,
            connected: true,
            disconnectedAt: null,
            lastEmoteAt: 0,
            hp: hostInitBlocks.left + hostInitBlocks.main + hostInitBlocks.right,
            guard: 0,
            overdrive: 0,
            blocks: {
              left: hostInitBlocks.left,
              leftMax: hostInitBlocks.leftMax,
              main: hostInitBlocks.main,
              mainMax: hostInitBlocks.mainMax,
              right: hostInitBlocks.right,
              rightMax: hostInitBlocks.rightMax,
            },
            characterId: a.characterId,
            skinId: a.skinId,
            keyboardShape: a.characterId,
            backgroundId: a.backgroundId,
            deskmat: a.backgroundId,
            ws: a.ws,
          };
          const guestP: LanPlayer = {
            id: b.playerId,
            name: b.username,
            username: b.username,
            avatarId: b.avatarId,
            avatarFrameId: b.avatarFrameId,
            avatarBgColor: b.avatarBgColor,
            customAvatarDataUrl: b.customAvatarDataUrl,
            title: b.title,
            level: b.level,
            rankPoints: b.rankPoints,
            bestWpm: b.bestWpm,
            totalWins: b.totalWins,
            team: 'coral',
            slotIndex: 1,
            ready: true,
            shopReady: false,
            connected: true,
            disconnectedAt: null,
            lastEmoteAt: 0,
            hp: guestInitBlocks.left + guestInitBlocks.main + guestInitBlocks.right,
            guard: 0,
            overdrive: 0,
            blocks: {
              left: guestInitBlocks.left,
              leftMax: guestInitBlocks.leftMax,
              main: guestInitBlocks.main,
              mainMax: guestInitBlocks.mainMax,
              right: guestInitBlocks.right,
              rightMax: guestInitBlocks.rightMax,
            },
            characterId: b.characterId,
            skinId: b.skinId,
            keyboardShape: b.characterId,
            backgroundId: b.backgroundId,
            deskmat: b.backgroundId,
            ws: b.ws,
          };
          const rankedRoom: LanRoom = {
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
            pausedByDisconnect: false,
            pausedPlayerId: null,
            pausedPlayerName: null,
            pauseExpiresAt: null,
            matchActiveAt: nowMs + 2600,
            neutralWaveCounter: 0,
            activeNeutralPackets: new Map(),
            processedEvents: new Set(),
            processedEventQueue: [],
            teamStates: {
              aqua: createTeamStateForRoom('1v1', [hostP], 'aqua', settings),
              coral: createTeamStateForRoom('1v1', [guestP], 'coral', settings),
            },
            createdAt: nowMs,
            host: hostP,
            guest: guestP,
            players: [hostP, guestP],
          };
          rooms.set(code, rankedRoom);

          const attachA = (a.ws as WebSocket & { __attachRoom?: (c: string, pid: string) => void }).__attachRoom;
          const attachB = (b.ws as WebSocket & { __attachRoom?: (c: string, pid: string) => void }).__attachRoom;
          attachA?.(code, hostP.id);
          attachB?.(code, guestP.id);

          const aquaSnap = serializeTeamSnapshot(rankedRoom.teamStates.aqua);
          const coralSnap = serializeTeamSnapshot(rankedRoom.teamStates.coral);

          sendJson(a.ws, {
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
              name: guestP.username,
              username: guestP.username,
              avatarId: guestP.avatarId,
              avatarFrameId: guestP.avatarFrameId,
              avatarBgColor: guestP.avatarBgColor,
              customAvatarDataUrl: guestP.customAvatarDataUrl,
              title: guestP.title,
              level: guestP.level,
              rankPoints: guestP.rankPoints,
              bestWpm: guestP.bestWpm,
              totalWins: guestP.totalWins,
              characterId: guestP.characterId,
              skinId: guestP.skinId,
              backgroundId: guestP.backgroundId,
            },
          });
          sendJson(b.ws, {
            type: 'RANKED_MATCH_FOUND',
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
              name: hostP.username,
              username: hostP.username,
              avatarId: hostP.avatarId,
              avatarFrameId: hostP.avatarFrameId,
              avatarBgColor: hostP.avatarBgColor,
              customAvatarDataUrl: hostP.customAvatarDataUrl,
              title: hostP.title,
              level: hostP.level,
              rankPoints: hostP.rankPoints,
              bestWpm: hostP.bestWpm,
              totalWins: hostP.totalWins,
              characterId: hostP.characterId,
              skinId: hostP.skinId,
              backgroundId: hostP.backgroundId,
            },
          });
          broadcastRoomState(rankedRoom);
          broadcastServerStats(wss);
        }
      }
    }
  }, 1000);

  wss.on('close', () => clearInterval(roomTickInterval));

  wss.on('connection', (ws) => {
    let attachedRoomCode: string | null = null;
    let attachedPlayerId: string | null = null;
    let queuedPlayerId: string | null = null;
    (ws as WebSocket & { __attachRoom?: (c: string, pid: string) => void }).__attachRoom = (
      code: string,
      pid: string
    ) => {
      attachedRoomCode = code;
      attachedPlayerId = pid;
      queuedPlayerId = null;
    };
    broadcastServerStats(wss);

    const removePlayerImmediately = (notifyOpponent = true, reason?: string) => {
      if (!attachedRoomCode) return;
      const room = rooms.get(attachedRoomCode);
      attachedRoomCode = null;
      if (!room) return;

      const leaver =
        room.players.find((p) => p.ws === ws || (attachedPlayerId && p.id === attachedPlayerId)) ||
        null;
      attachedPlayerId = null;
      if (!leaver) return;

      if (room.host.id === leaver.id) {
        if (notifyOpponent) {
          for (const p of room.players) {
            if (p.id !== leaver.id && p.connected) {
              sendJson(p.ws, {
                type: 'OPPONENT_LEFT',
                slotIndex: leaver.slotIndex,
                name: leaver.name,
                reason,
              });
            }
          }
        }
        clearRoomStageShopTimer(room);
        rooms.delete(room.code);
        broadcastRoomsUpdated(wss);
      } else {
        room.players = room.players.filter((p) => p.id !== leaver.id);
        room.guest = room.players.find((p) => p.team === 'coral') || null;
        if (room.players.length < 2) {
          room.status = 'waiting';
          clearRoomStageShopTimer(room);
        }
        if (notifyOpponent) {
          room.players.forEach((p) => {
            if (p.connected) {
              sendJson(p.ws, {
                type: 'OPPONENT_LEFT',
                slotIndex: leaver.slotIndex,
                name: leaver.name,
                reason,
              });
            }
          });
        }
        if (
          room.status === 'playing' &&
          room.timerMode === 'stage_shop' &&
          room.players.filter((p) => p.connected).length >= 2 &&
          room.players.filter((p) => p.connected).every((p) => p.shopReady)
        ) {
          emitStartNextRound(room);
        }
        broadcastRoomState(room);
        broadcastRoomsUpdated(wss);
      }
    };

    const handleSocketDisconnect = () => {
      if (queuedPlayerId) {
        rankedQueue.delete(queuedPlayerId);
        queuedPlayerId = null;
      }
      broadcastServerStats(wss);
      if (!attachedRoomCode) return;
      const room = rooms.get(attachedRoomCode);
      if (!room) {
        attachedRoomCode = null;
        return;
      }
      const leaver = room.players.find(
        (p) => p.ws === ws || (attachedPlayerId && p.id === attachedPlayerId)
      );
      if (!leaver) {
        attachedRoomCode = null;
        return;
      }

      if (room.status === 'playing' && room.players.some((p) => p.id !== leaver.id && p.connected)) {
        leaver.connected = false;
        leaver.disconnectedAt = Date.now();
        room.pausedByDisconnect = true;
        room.pausedPlayerId = leaver.id;
        room.pausedPlayerName = leaver.name;
        room.pauseExpiresAt = Date.now() + RECONNECT_GRACE_MS;

        const pausePayload = {
          type: 'PAUSE_SYNC',
          paused: true,
          reason: 'RECONNECTING',
          playerName: leaver.name,
          playerId: leaver.id,
          graceMs: RECONNECT_GRACE_MS,
          expiresAt: room.pauseExpiresAt,
        };
        room.players.forEach((p) => {
          if (p.connected) sendJson(p.ws, pausePayload);
        });
        broadcastRoomState(room);
        attachedRoomCode = null;
        return;
      }

      removePlayerImmediately(true, 'DISCONNECT');
    };

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as Record<string, unknown>;
        const type = msg?.type as string;
        const msgPlayerId =
          typeof msg.playerId === 'string' && msg.playerId.trim().length >= 4
            ? msg.playerId.trim().slice(0, 48)
            : null;

        if (type === 'PING') {
          sendJson(ws, { type: 'PONG', ts: typeof msg.ts === 'number' ? msg.ts : Date.now() });
          return;
        }

        if (type === 'GET_SERVER_STATS') {
          sendJson(ws, {
            type: 'SERVER_STATS',
            onlineCount: Math.max(1, getOnlineClientCount(wss)),
            rankedQueueCount: rankedQueue.size,
          });
          return;
        }

        if (type === 'RANKED_QUEUE_JOIN') {
          const pid = msgPlayerId || `rq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          removePlayerImmediately(true, 'RANKED_QUEUE');
          queuedPlayerId = pid;
          rankedQueue.set(pid, {
            playerId: pid,
            username: String(msg.username || msg.name || 'Montir').trim().slice(0, 18) || 'Montir',
            rankPoints: sanitizeFiniteInt(msg.rankPoints, 100, 0, 99999),
            level: sanitizeFiniteInt(msg.level, 1, 1, 999),
            title: String(msg.title || 'montir_baru').slice(0, 32),
            avatarId: sanitizeAvatarId(msg.avatarId),
            avatarFrameId: sanitizeAvatarFrameId(msg.avatarFrameId),
            avatarBgColor: sanitizeAvatarBgColor(msg.avatarBgColor),
            customAvatarDataUrl: sanitizeCustomAvatarDataUrl(msg.customAvatarDataUrl),
            characterId: String(msg.characterId || 'classic_office_tkl').slice(0, 32),
            skinId: String(msg.skinId || 'office_matte_black').slice(0, 32),
            backgroundId: String(msg.backgroundId || 'polos_hitam').slice(0, 32),
            lang: msg.lang === 'en' ? 'en' : 'id',
            bestWpm: sanitizeFiniteInt(msg.bestWpm, 0, 0, 400),
            totalWins: sanitizeFiniteInt(msg.totalWins, 0, 0, 99999),
            joinedAt: Date.now(),
            ws,
          });
          broadcastServerStats(wss);
          return;
        }

        if (type === 'RANKED_QUEUE_LEAVE') {
          const pid = msgPlayerId || queuedPlayerId;
          if (pid) rankedQueue.delete(pid);
          if (queuedPlayerId === pid) queuedPlayerId = null;
          broadcastServerStats(wss);
          return;
        }

        if (type === 'LIST_ROOMS') {
          sendJson(ws, { type: 'ROOMS_LIST', rooms: serializeOpenRooms() });
          return;
        }

        if (type === 'CREATE_ROOM') {
          removePlayerImmediately(true, 'NEW_ROOM');

          const code = generateRoomCode();
          const teamMode = msg.teamMode === '2v2' ? '2v2' : '1v1';
          const fallbackLimit = Number(msg.totalRounds ?? msg.targetWins);
          const settings = normalizeMatchCustomSettings(
            msg.customSettings ??
              (Number.isFinite(fallbackLimit) && fallbackLimit >= 1
                ? { roundLimit: fallbackLimit }
                : undefined)
          );
          const limits = computeMatchWinLimits(settings);
          const safeLeague =
            msg.league === 'beginner' || msg.league === 'pro' ? msg.league : 'standard';
          const safeLang = msg.lang === 'en' ? 'en' : 'id';
          const charId = String(msg.characterId || msg.keyboardShape || 'classic_office_tkl').slice(
            0,
            32
          );
          const skinId = String(msg.skinId || 'office_matte_black').slice(0, 32);
          const bgId = String(msg.backgroundId || msg.deskmat || 'polos_hitam').slice(0, 32);
          const hostPlayerId = msgPlayerId || `host_${Date.now().toString(36)}`;

          const hostName = String(msg.username || msg.name || 'Montir').slice(0, 18);
          const hostInitBlocks = computeLanTeamBlocks(teamMode, [charId], settings);
          const hostPlayer: LanPlayer = {
            id: hostPlayerId,
            name: hostName,
            username: hostName,
            avatarId: sanitizeAvatarId(msg.avatarId),
            avatarFrameId: sanitizeAvatarFrameId(msg.avatarFrameId),
            avatarBgColor: sanitizeAvatarBgColor(msg.avatarBgColor),
            customAvatarDataUrl: sanitizeCustomAvatarDataUrl(msg.customAvatarDataUrl),
            title: String(msg.title || 'montir_baru').slice(0, 32),
            level: sanitizeFiniteInt(msg.level, 1, 1, 999),
            rankPoints: sanitizeFiniteInt(msg.rankPoints, 100, 0, 99999),
            bestWpm: sanitizeFiniteInt(msg.bestWpm, 0, 0, 400),
            totalWins: sanitizeFiniteInt(msg.totalWins, 0, 0, 99999),
            team: 'aqua',
            slotIndex: 0,
            ready: true,
            shopReady: false,
            connected: true,
            disconnectedAt: null,
            lastEmoteAt: 0,
            hp: hostInitBlocks.left + hostInitBlocks.main + hostInitBlocks.right,
            guard: 0,
            overdrive: 0,
            blocks: {
              left: hostInitBlocks.left,
              leftMax: hostInitBlocks.leftMax,
              main: hostInitBlocks.main,
              mainMax: hostInitBlocks.mainMax,
              right: hostInitBlocks.right,
              rightMax: hostInitBlocks.rightMax,
            },
            characterId: charId,
            skinId,
            keyboardShape: String(msg.keyboardShape || charId).slice(0, 32),
            backgroundId: bgId,
            deskmat: String(msg.deskmat || bgId).slice(0, 32),
            ws,
          };

          const room: LanRoom = {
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
            pausedByDisconnect: false,
            pausedPlayerId: null,
            pausedPlayerName: null,
            pauseExpiresAt: null,
            neutralWaveCounter: 0,
            activeNeutralPackets: new Map(),
            processedEvents: new Set(),
            processedEventQueue: [],
            teamStates: {
              aqua: createTeamStateForRoom(teamMode, [hostPlayer], 'aqua', settings),
              coral: createTeamStateForRoom(teamMode, [], 'coral', settings),
            },
            createdAt: Date.now(),
            host: hostPlayer,
            guest: null,
            players: [hostPlayer],
          };
          rooms.set(code, room);
          attachedRoomCode = code;
          attachedPlayerId = hostPlayerId;
          sendJson(ws, {
            type: 'ROOM_CREATED',
            roomCode: code,
            playerId: hostPlayerId,
            role: 'host',
            teamMode,
            myTeam: 'aqua',
            mySlotIndex: 0,
          });
          broadcastRoomState(room);
          broadcastRoomsUpdated(wss);
          return;
        }

        if (type === 'REJOIN_ROOM') {
          const code = String(msg.roomCode || '')
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '');
          const room = rooms.get(code);
          if (!room || !msgPlayerId) {
            sendJson(ws, { type: 'LAN_ERROR', message: 'Room not found or already closed.' });
            return;
          }
          const existing = room.players.find((p) => p.id === msgPlayerId);
          if (!existing) {
            sendJson(ws, { type: 'LAN_ERROR', message: 'Player session not found in room.' });
            return;
          }
          existing.ws = ws;
          existing.connected = true;
          existing.disconnectedAt = null;
          attachedRoomCode = code;
          attachedPlayerId = existing.id;

          const allConnected = room.players.every((p) => p.connected);
          if (allConnected && room.pausedByDisconnect) {
            room.pausedByDisconnect = false;
            room.pausedPlayerId = null;
            room.pausedPlayerName = null;
            room.pauseExpiresAt = null;
            const resumePayload = {
              type: 'PAUSE_SYNC',
              paused: false,
              reason: 'RECONNECTED',
              playerName: existing.name,
              playerId: existing.id,
            };
            room.players.forEach((p) => {
              if (p.connected) sendJson(p.ws, resumePayload);
            });
          }

          sendJson(ws, {
            type: 'REJOIN_ACCEPTED',
            roomCode: code,
            playerId: existing.id,
            role: existing.id === room.host.id ? 'host' : 'guest',
            teamMode: room.teamMode,
            myTeam: existing.team,
            mySlotIndex: existing.slotIndex,
            league: room.league,
            lang: room.lang,
            totalRounds: room.totalRounds,
            targetWins: room.targetWins,
            customSettings: room.settings,
            round: room.round,
            phase: room.phase,
            timerMode: room.timerMode,
            combatSecondsLeft: room.combatSecondsLeft,
            buySecondsLeft: room.buySecondsLeft,
            aqua: serializeTeamSnapshot(room.teamStates.aqua),
            coral: serializeTeamSnapshot(room.teamStates.coral),
          });
          broadcastRoomState(room);
          broadcastTeamState(room, 'rejoin');
          broadcastTimerSync(room);
          return;
        }

        if (type === 'JOIN_ROOM') {
          const code = String(msg.roomCode || '')
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '');
          const room = rooms.get(code);
          if (!room) {
            sendJson(ws, { type: 'LAN_ERROR', message: 'Room not found or already closed.' });
            return;
          }
          if (room.players.some((p) => p.ws === ws)) {
            return;
          }
          if (msgPlayerId) {
            const rejoinMatch = room.players.find((p) => p.id === msgPlayerId);
            if (rejoinMatch) {
              rejoinMatch.ws = ws;
              rejoinMatch.connected = true;
              rejoinMatch.disconnectedAt = null;
              attachedRoomCode = code;
              attachedPlayerId = rejoinMatch.id;
              broadcastRoomState(room);
              return;
            }
          }

          const maxPlayers = room.teamMode === '2v2' ? 4 : 2;
          if (room.players.length >= maxPlayers) {
            sendJson(ws, { type: 'LAN_ERROR', message: 'Room is already full.' });
            return;
          }

          removePlayerImmediately(true, 'SWITCH_ROOM');

          const charId = String(msg.characterId || msg.keyboardShape || 'classic_office_tkl').slice(
            0,
            32
          );
          const skinId = String(msg.skinId || 'office_matte_black').slice(0, 32);
          const bgId = String(msg.backgroundId || msg.deskmat || 'polos_hitam').slice(0, 32);

          let slotIndex = 1;
          let team: 'aqua' | 'coral' = 'coral';
          if (room.teamMode === '2v2') {
            const taken = new Set(room.players.map((p) => p.slotIndex));
            const preferredOrder = [2, 1, 3];
            slotIndex = preferredOrder.find((s) => !taken.has(s)) ?? room.players.length;
            team = slotIndex <= 1 ? 'aqua' : 'coral';
          }

          const joinerId = msgPlayerId || `p_${Date.now().toString(36)}_${slotIndex}`;
          const joinerName = String(
            msg.username || msg.name || `Montir ${slotIndex + 1}`
          ).slice(0, 18);
          const newPlayer: LanPlayer = {
            id: joinerId,
            name: joinerName,
            username: joinerName,
            avatarId: sanitizeAvatarId(msg.avatarId),
            avatarFrameId: sanitizeAvatarFrameId(msg.avatarFrameId),
            avatarBgColor: sanitizeAvatarBgColor(msg.avatarBgColor),
            customAvatarDataUrl: sanitizeCustomAvatarDataUrl(msg.customAvatarDataUrl),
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
            disconnectedAt: null,
            lastEmoteAt: 0,
            hp: defaultBlocks(room.teamMode === '2v2', room.settings).main + defaultBlocks(room.teamMode === '2v2', room.settings).left * 2,
            guard: 0,
            overdrive: 0,
            blocks: defaultBlocks(room.teamMode === '2v2', room.settings),
            characterId: charId,
            skinId,
            keyboardShape: String(msg.keyboardShape || charId).slice(0, 32),
            backgroundId: bgId,
            deskmat: String(msg.deskmat || bgId).slice(0, 32),
            ws,
          };

          room.players.push(newPlayer);
          room.guest = room.players.find((p) => p.team === 'coral') || room.players[1] || null;
          attachedRoomCode = code;
          attachedPlayerId = joinerId;
          sendJson(ws, {
            type: 'ROOM_JOINED',
            roomCode: code,
            playerId: joinerId,
            role: 'guest',
            teamMode: room.teamMode,
            myTeam: team,
            mySlotIndex: slotIndex,
            league: room.league,
            lang: room.lang,
            totalRounds: room.totalRounds,
            targetWins: room.targetWins,
            customSettings: room.settings,
          });
          broadcastRoomState(room);
          broadcastRoomsUpdated(wss);
          return;
        }

        if (type === 'LEAVE_ROOM') {
          removePlayerImmediately(true, 'LEFT');
          return;
        }

        const room = attachedRoomCode ? rooms.get(attachedRoomCode) : null;
        if (!room) return;
        const sender = room.players.find((p) => p.ws === ws);
        if (!sender) return;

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
            sender.customAvatarDataUrl = sanitizeCustomAvatarDataUrl(msg.customAvatarDataUrl);
          }
          if (msg.title) sender.title = String(msg.title).slice(0, 32);
          if (typeof msg.level === 'number') sender.level = sanitizeFiniteInt(msg.level, sender.level, 1, 999);
          if (typeof msg.rankPoints === 'number') {
            sender.rankPoints = sanitizeFiniteInt(msg.rankPoints, sender.rankPoints, 0, 99999);
          }
          if (typeof msg.bestWpm === 'number') {
            sender.bestWpm = sanitizeFiniteInt(msg.bestWpm, sender.bestWpm, 0, 400);
          }
          if (typeof msg.totalWins === 'number') {
            sender.totalWins = sanitizeFiniteInt(msg.totalWins, sender.totalWins, 0, 99999);
          }
          if (msg.characterId) sender.characterId = String(msg.characterId).slice(0, 32);
          if (msg.skinId) sender.skinId = String(msg.skinId).slice(0, 32);
          if (msg.keyboardShape) sender.keyboardShape = String(msg.keyboardShape).slice(0, 32);
          if (msg.backgroundId) sender.backgroundId = String(msg.backgroundId).slice(0, 32);
          if (msg.deskmat) sender.deskmat = String(msg.deskmat).slice(0, 32);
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
          if (room.host.id === sender.id && room.status === 'waiting') {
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
          broadcastRoomState(room);
          broadcastRoomsUpdated(wss);
          return;
        }

        if (type === 'UPDATE_ROOM_SETTINGS') {
          if (room.host.id === sender.id && room.status === 'waiting') {
            if (msg.league === 'beginner' || msg.league === 'standard' || msg.league === 'pro') {
              room.league = msg.league;
            }
            room.settings = normalizeMatchCustomSettings(msg.customSettings);
            const limits = computeMatchWinLimits(room.settings);
            room.targetWins = limits.winsNeeded;
            room.totalRounds = limits.maxRounds;
            room.combatSecondsLeft = room.settings.roundSeconds;
            room.buySecondsLeft = room.settings.buySeconds;
            broadcastRoomState(room);
            broadcastRoomsUpdated(wss);
          }
          return;
        }

        if (type === 'KICK_PLAYER') {
          if (room.host.id === sender.id && room.status === 'waiting') {
            const targetId = String(msg.targetPlayerId || '');
            const kicked = room.players.find(
              (p) => p.id === targetId && p.id !== room.host.id
            );
            if (kicked) {
              room.players = room.players.filter((p) => p.id !== kicked.id);
              room.guest = room.players.find((p) => p.team === 'coral') || room.players[1] || null;
              if (kicked.connected) {
                sendJson(kicked.ws, {
                  type: 'OPPONENT_LEFT',
                  slotIndex: kicked.slotIndex,
                  name: kicked.name,
                  reason: 'KICKED',
                });
              }
              broadcastRoomState(room);
              broadcastRoomsUpdated(wss);
            }
          }
          return;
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
              if (sender.id !== room.host.id) {
                sender.ready = false;
              }
              room.guest = room.players.find((p) => p.team === 'coral') || room.players[1] || null;
              broadcastRoomState(room);
              broadcastRoomsUpdated(wss);
            }
          }
          return;
        }

        if (type === 'PLAYER_READY') {
          sender.ready = Boolean(msg.ready);
          broadcastRoomState(room);

          const required = room.teamMode === '2v2' ? 4 : 2;
          if (room.players.length >= required && room.players.every((p) => p.ready)) {
            emitStartMatch(room);
            broadcastRoomsUpdated(wss);
          }
          return;
        }

        if (type === 'START_MATCH') {
          if (room.host.id === sender.id && room.players.length >= 2) {
            room.players.forEach((p) => {
              p.ready = true;
            });
            emitStartMatch(room);
            broadcastRoomsUpdated(wss);
          }
          return;
        }

        if (type === 'BUY_PHASE_READY') {
          sender.shopReady = true;
          const pickPayload = {
            type: 'SHOP_PICK_EVENT',
            playerId: sender.id,
            playerName: sender.name,
            itemLabel: room.lang === 'id' ? 'SIAP LANJUT' : 'READY',
            isReady: true,
            fromTeam: sender.team,
            fromSlot: sender.slotIndex,
          };
          room.players.forEach((p) => {
            if (p.connected) sendJson(p.ws, pickPayload);
          });

          const activePlayers = room.players.filter((p) => p.connected);
          if (activePlayers.length > 0 && activePlayers.every((p) => p.shopReady)) {
            room.phase += 1;
            room.timerMode = 'combat';
            room.combatSecondsLeft = room.settings.roundSeconds;
            room.activeNeutralPackets.clear();
            room.players.forEach((p) => {
              p.shopReady = false;
            });
            const phasePayload = { type: 'START_PHASE', phase: room.phase };
            room.players.forEach((p) => {
              if (p.connected) sendJson(p.ws, phasePayload);
            });
            broadcastTimerSync(room);
            broadcastSeededNeutralPacket(room);
          }
          return;
        }

        if (type === 'SHOP_READY') {
          sender.shopReady = true;
          room.timerMode = 'stage_shop';
          broadcastRoomState(room);

          const activePlayers = room.players.filter((p) => p.connected);
          if (activePlayers.length >= 2 && activePlayers.every((p) => p.shopReady)) {
            emitStartNextRound(room);
          }
          return;
        }

        if (type === 'SHOP_PICK_EVENT') {
          const itemLabel = String(msg.itemLabel || '').slice(0, 48);
          if (!itemLabel) return;
          const payload = {
            type: 'SHOP_PICK_EVENT',
            playerId: sender.id,
            playerName: sender.name,
            itemLabel,
            isReady: Boolean(msg.isReady),
            fromTeam: sender.team,
            fromSlot: sender.slotIndex,
          };
          room.players.forEach((p) => {
            if (p.ws !== ws && p.connected) sendJson(p.ws, payload);
          });
          return;
        }

        if (type === 'EMOTE') {
          const emoteId = String(msg.emoteId || '');
          if (!['gg', 'fast', 'ouch', 'wink'].includes(emoteId)) return;
          const now = Date.now();
          if (now - sender.lastEmoteAt < EMOTE_COOLDOWN_MS) return;
          sender.lastEmoteAt = now;
          const emotePayload = {
            type: 'EMOTE',
            emoteId,
            fromPlayerId: sender.id,
            fromName: sender.name,
            fromTeam: sender.team,
            fromSlot: sender.slotIndex,
          };
          room.players.forEach((p) => {
            if (p.ws !== ws && p.connected) sendJson(p.ws, emotePayload);
          });
          return;
        }

        if (type === 'CLAIM') {
          const packetId = String(msg.packetId || '');
          const rec = room.activeNeutralPackets.get(packetId);
          if (!rec) return;
          if (rec.claimedBy && rec.claimedBy !== sender.id) {
            sendJson(ws, {
              type: 'CLAIM_RESULT',
              ok: false,
              packetId,
              claimedBy: rec.claimedBy,
              claimedByName: rec.claimedByName,
              claimedByTeam: rec.claimedByTeam,
              slotIndex: rec.slotIndex,
            });
            return;
          }
          rec.claimedBy = sender.id;
          rec.claimedByName = sender.name;
          rec.claimedByTeam = sender.team;
          rec.slotIndex = sender.slotIndex;
          const claimPayload = {
            type: 'CLAIM_RESULT',
            ok: true,
            packetId,
            claimedBy: sender.id,
            claimedByName: sender.name,
            claimedByTeam: sender.team,
            slotIndex: sender.slotIndex,
          };
          room.players.forEach((p) => {
            if (p.connected) sendJson(p.ws, claimPayload);
          });
          return;
        }

        if (type === 'RELEASE_CLAIM') {
          const packetId = String(msg.packetId || '');
          const rec = room.activeNeutralPackets.get(packetId);
          if (!rec || rec.claimedBy !== sender.id) return;
          rec.claimedBy = null;
          rec.claimedByName = null;
          rec.claimedByTeam = null;
          rec.slotIndex = null;
          const relPayload = {
            type: 'RELEASE_CLAIM',
            packetId,
            releasedBy: sender.id,
          };
          room.players.forEach((p) => {
            if (p.connected) sendJson(p.ws, relPayload);
          });
          return;
        }

        if (type === 'COMPLETE_PACKET') {
          const packetId = String(msg.packetId || '');
          const rec = room.activeNeutralPackets.get(packetId);
          if (!rec) return;
          if (rec.claimedBy && rec.claimedBy !== sender.id) return;
          room.activeNeutralPackets.delete(packetId);
          const compPayload = {
            type: 'COMPLETE_PACKET',
            packetId,
            completedBy: sender.id,
            fromTeam: sender.team,
            fromSlot: sender.slotIndex,
          };
          room.players.forEach((p) => {
            if (p.connected) sendJson(p.ws, compPayload);
          });
          return;
        }

        if (type === 'SURRENDER') {
          const winningTeam = sender.team === 'aqua' ? 'coral' : 'aqua';
          concludeRoomRound(room, {
            lostByKo: true,
            reason: 'SURRENDER',
            winningTeam,
            losingTeam: sender.team,
            surrenderedBy: sender.name,
          });
          return;
        }

        // Authoritative HP / Shield / Heal mutations
        if (type === 'HIT' || type === 'DAMAGE_DELTA') {
          const eventId = typeof msg.eventId === 'string' ? msg.eventId : undefined;
          if (markEventProcessed(room, eventId)) return;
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
          if (!Number.isFinite(rawDmg) || rawDmg <= 0) return;

          const { losingTeam } = applyAuthoritativeHit(
            room,
            targetTeam,
            lane,
            rawDmg,
            Number.isFinite(gbMult) ? gbMult : 1
          );
          broadcastTeamState(room, 'hit');
          if (losingTeam) {
            const winningTeam = losingTeam === 'aqua' ? 'coral' : 'aqua';
            concludeRoomRound(room, {
              lostByKo: true,
              reason: 'KO',
              winningTeam,
              losingTeam,
            });
          }
          return;
        }

        if (type === 'HEAL' || type === 'HEAL_DELTA') {
          const eventId = typeof msg.eventId === 'string' ? msg.eventId : undefined;
          if (markEventProcessed(room, eventId)) return;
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
          broadcastTeamState(room, 'heal');
          return;
        }

        if (type === 'SHIELD_ADD') {
          const eventId = typeof msg.eventId === 'string' ? msg.eventId : undefined;
          if (markEventProcessed(room, eventId)) return;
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
          broadcastTeamState(room, 'shield');
          return;
        }

        if (type === 'BLOCK_HP_SYNC') {
          const ts = room.teamStates[sender.team];
          ts.left = Math.max(0, Number(msg.left ?? ts.left));
          ts.leftMax = Math.max(1, Number(msg.leftMax ?? ts.leftMax));
          ts.main = Math.max(0, Number(msg.main ?? ts.main));
          ts.mainMax = Math.max(1, Number(msg.mainMax ?? ts.mainMax));
          ts.right = Math.max(0, Number(msg.right ?? ts.right));
          ts.rightMax = Math.max(1, Number(msg.rightMax ?? ts.rightMax));
          ts.guard = Math.max(0, Number(msg.guard ?? ts.guard));
          ts.overdrive = Math.max(0, Math.min(100, Number(msg.overdrive ?? ts.overdrive)));
          sender.blocks = {
            left: ts.left,
            leftMax: ts.leftMax,
            main: ts.main,
            mainMax: ts.mainMax,
            right: ts.right,
            rightMax: ts.rightMax,
          };
          sender.guard = ts.guard;
          sender.overdrive = ts.overdrive;
          sender.hp = ts.left + ts.main + ts.right;
          relayToOthers(room, ws, msg);
          return;
        }

        if (type === 'SHIELD_SYNC') {
          const ts = room.teamStates[sender.team];
          ts.guard = Math.max(0, Number(msg.guard ?? ts.guard));
          ts.overdrive = Math.max(0, Math.min(100, Number(msg.overdrive ?? ts.overdrive)));
          sender.guard = ts.guard;
          sender.overdrive = ts.overdrive;
          relayToOthers(room, ws, msg);
          return;
        }

        if (type === 'HP_SYNC') {
          sender.hp = Number(msg.hp ?? sender.hp);
          sender.guard = Number(msg.guard ?? sender.guard);
          relayToOthers(room, ws, msg);
          return;
        }

        if (
          type === 'KEY_TAP' ||
          type === 'PACKET_EVENT' ||
          type === 'SPAWN_PACKET' ||
          type === 'PACKET_LOCK' ||
          type === 'TEAM_ULTIMATE' ||
          type === 'DISRUPTION_EVENT' ||
          type === 'DISRUPTION' ||
          type === 'WORD_COMPLETE' ||
          type === 'PARRY_TRIGGER' ||
          type === 'DISRUPTION_APPLIED' ||
          type === 'ROUND_RESULT' ||
          type === 'START_ROUND'
        ) {
          if (type === 'ROUND_RESULT' && msg.lostByKo) {
            room.timerMode = 'stage_shop';
          }
          relayToOthers(room, ws, msg);
        }
      } catch {
        // ignore malformed packets
      }
    });

    ws.on('close', () => {
      handleSocketDisconnect();
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`TYPAHOLIC Server running on http://${getLocalIPv4()}:${PORT}`);
  });
}

startServer();
