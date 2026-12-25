import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ARENA_BACKGROUNDS, KEYBOARD_CHARACTERS, KEYBOARD_SKINS } from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import { DEFAULT_RANK_POINTS, getRankedTier } from '../data/ranked';
import { getTitleLabelById } from '../data/titles';
import { soundEngine } from '../engine/audio';
import {
  LanRoomMemberSnapshot,
  lanClient,
  LanServerEvent,
  LanTransportKind,
  OpenRoomSummary,
  ServerStats,
  WsConnectionStatus,
} from '../engine/lanClient';
import {
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  computeMatchWinLimits,
  formatMatchFormatShort,
  normalizeMatchCustomSettings,
} from '../data/matchRules';
import {
  ArenaBackgroundId,
  AvatarFrameId,
  KeyboardCharacterId,
  LanAvatarId,
  LanRoomConfig,
  LanRoomParticipant,
  Language,
  LeagueId,
  MatchCustomSettings,
  PlayerProfile,
  RoundOption,
  SkinId,
} from '../types/game';
import { AvatarWithFrame } from './AvatarWithFrame';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { MatchRulesPanel } from './MatchRulesPanel';
import { RankEmblemArt } from './assets/RankEmblemArt';
import {
  buildRoomShareUrl,
  clearRoomCodeFromUrl,
  isLanLocalAddress,
  sanitizeRoomCode,
} from '../utils/roomLink';
import { anyModalOpen, isTextInputElement, isTopModal, popModal, pushModal } from '../utils/inputGuard';
import {
  Activity,
  ArrowLeft,
  Check,
  Copy,
  Globe,
  HelpCircle,
  Link2,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Swords,
  UserX,
  Users,
  Wifi,
  X,
} from 'lucide-react';

interface LanLobbyProps {
  lang: Language;
  league: LeagueId;
  roundOption: RoundOption;
  customSettings?: MatchCustomSettings;
  onChangeCustomSettings?: (next: MatchCustomSettings) => void;
  initialRoomCode?: string | null;
  profile?: PlayerProfile;
  characterId?: KeyboardCharacterId;
  skinId?: SkinId;
  backgroundId?: ArenaBackgroundId;
  unlockedCharacters?: KeyboardCharacterId[];
  unlockedSkins?: SkinId[];
  unlockedBackgrounds?: ArenaBackgroundId[];
  onSelectCharacter?: (id: KeyboardCharacterId) => void;
  onSelectSkin?: (id: SkinId) => void;
  onSelectBackground?: (id: ArenaBackgroundId) => void;
  onUpdateUsername?: (username: string) => void;
  onChangeLeague: (l: LeagueId) => void;
  onChangeLang: (l: Language) => void;
  onChangeRoundOption?: (r: RoundOption) => void;
  onMatchStart: (config: LanRoomConfig) => void;
  onBack: () => void;
}

interface ServerInfoResponse {
  publicUrl: string;
  lanUrl: string;
  candidates?: { name: string; address: string }[];
  port: number;
}

interface ParticipantMeta {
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
  characterId?: KeyboardCharacterId;
  skinId?: SkinId;
  backgroundId?: ArenaBackgroundId;
}

function isLoopbackUrl(url: string | undefined | null): boolean {
  if (!url) return true;
  const lower = url.toLowerCase();
  return lower.includes('127.0.0.1') || lower.includes('localhost');
}

export const LanLobby: React.FC<LanLobbyProps> = ({
  lang,
  league,
  roundOption,
  customSettings,
  onChangeCustomSettings,
  initialRoomCode = null,
  profile,
  characterId = 'classic_office_tkl',
  skinId,
  backgroundId = 'polos_hitam',
  unlockedCharacters,
  unlockedSkins,
  unlockedBackgrounds,
  onSelectCharacter,
  onSelectSkin,
  onSelectBackground,
  onUpdateUsername,
  onChangeLeague,
  onChangeLang,
  onChangeRoundOption,
  onMatchStart,
  onBack,
}) => {
  const [serverInfo, setServerInfo] = useState<ServerInfoResponse | null>(null);
  const [wsStatus, setWsStatus] = useState<WsConnectionStatus>(() => lanClient.getStatus());
  const [transport, setTransport] = useState<LanTransportKind>(() => lanClient.getTransport());
  const [serverStats, setServerStats] = useState<ServerStats>(() => lanClient.getServerStats());
  const [playerName, setPlayerName] = useState(() => {
    const saved = profile?.username?.trim();
    return saved || 'Montir';
  });
  const myAvatarId: LanAvatarId =
    profile?.avatarId || profile?.avatarVariant || 'cat_cool';
  const myAvatarFrameId: AvatarFrameId = profile?.avatarFrameId || 'frame_basic';
  const myAvatarBgColor = profile?.avatarBgColor || '#1B2030';
  const myCustomAvatarDataUrl = profile?.customAvatarDataUrl ?? null;
  const myTitleId = profile?.title || profile?.titleId || 'montir_baru';
  const myLevel = profile?.level ?? 1;
  const myRankPoints = profile?.rankPoints ?? DEFAULT_RANK_POINTS;
  const myBestWpm = profile?.bestWpm ?? 0;
  const myTotalWins = profile?.totalWins ?? 0;
  useEffect(() => lanClient.subscribeServerStats(setServerStats), []);
  const [joinCode, setJoinCode] = useState(() => sanitizeRoomCode(initialRoomCode) || '');
  const [openRooms, setOpenRooms] = useState<OpenRoomSummary[]>([]);
  const [isRefreshingRooms, setIsRefreshingRooms] = useState(false);

  const effectiveSettings = normalizeMatchCustomSettings(
    customSettings ?? {
      ...DEFAULT_MATCH_CUSTOM_SETTINGS,
      roundLimit: roundOption >= 1 && roundOption <= 9 ? roundOption : 3,
    }
  );
  const [roomCustomSettings, setRoomCustomSettings] = useState<MatchCustomSettings>(effectiveSettings);

  const [role, setRole] = useState<'host' | 'guest' | null>(null);
  const [teamMode, setTeamMode] = useState<'1v1' | '2v2'>('1v1');
  const [roomTeamMode, setRoomTeamMode] = useState<'1v1' | '2v2'>('1v1');
  const [myTeam, setMyTeam] = useState<'aqua' | 'coral'>('aqua');
  const [mySlotIndex, setMySlotIndex] = useState<number>(0);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [roomPlayers, setRoomPlayers] = useState<LanRoomMemberSnapshot[]>([]);
  const [hostState, setHostState] = useState<ParticipantMeta | null>(null);
  const [guestState, setGuestState] = useState<ParticipantMeta | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'banner' | 'invite' | 'lan' | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [wsDiagStatus, setWsDiagStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle');
  const [wsLatencyMs, setWsLatencyMs] = useState<number | null>(null);
  const [mobileLobbyTab, setMobileLobbyTab] = useState<'rooms' | 'create'>('rooms');
  const [showRoomRules, setShowRoomRules] = useState(false);

  const joinInputRef = useRef<HTMLInputElement | null>(null);
  const autoJoinedCodeRef = useRef<string | null>(null);
  const matchStartedRef = useRef(false);

  const roleRef = useRef(role);
  roleRef.current = role;
  const roomTeamModeRef = useRef(roomTeamMode);
  roomTeamModeRef.current = roomTeamMode;
  const myTeamRef = useRef(myTeam);
  myTeamRef.current = myTeam;
  const mySlotIndexRef = useRef(mySlotIndex);
  mySlotIndexRef.current = mySlotIndex;
  const roomPlayersRef = useRef(roomPlayers);
  roomPlayersRef.current = roomPlayers;
  const roomCodeRef = useRef(roomCode);
  roomCodeRef.current = roomCode;
  const hostStateRef = useRef(hostState);
  hostStateRef.current = hostState;
  const guestStateRef = useRef(guestState);
  guestStateRef.current = guestState;
  const roundOptionRef = useRef(roundOption);
  roundOptionRef.current = roundOption;
  const effectiveSettingsRef = useRef(effectiveSettings);
  effectiveSettingsRef.current = effectiveSettings;
  const roomCustomSettingsRef = useRef(roomCustomSettings);
  roomCustomSettingsRef.current = roomCustomSettings;
  const onChangeCustomSettingsRef = useRef(onChangeCustomSettings);
  onChangeCustomSettingsRef.current = onChangeCustomSettings;

  const winLimits = computeMatchWinLimits(effectiveSettings);
  const effectiveWinTarget = winLimits.winsNeeded;

  const requestRoomList = useCallback(() => {
    setIsRefreshingRooms(true);
    lanClient.send({ type: 'LIST_ROOMS' });
    setTimeout(() => setIsRefreshingRooms(false), 350);
  }, []);

  // Resolve publicUrl & connect WebSocket on mount
  useEffect(() => {
    fetch('/api/server-info')
      .then(async (r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) return null;
        return (await r.json()) as ServerInfoResponse;
      })
      .then((data) => {
        if (data && typeof data.port === 'number') {
          setServerInfo(data);
        }
      })
      .catch(() => {});

    const unsubTransport = lanClient.subscribeTransport((nextTransport) => {
      setTransport(nextTransport);
    });

    const unsubStatus = lanClient.subscribeStatus((status) => {
      setWsStatus(status);
      if (status === 'connected') {
        lanClient.send({ type: 'LIST_ROOMS' });
      }
    });

    const unsubEvents = lanClient.subscribe((evt: LanServerEvent) => {
      if (evt.type === 'ROOMS_LIST' || evt.type === 'ROOMS_UPDATED') {
        setOpenRooms(evt.rooms);
        setIsRefreshingRooms(false);
      } else if (evt.type === 'ROOM_CREATED') {
        setRole('host');
        roleRef.current = 'host';
        setRoomTeamMode(evt.teamMode || '1v1');
        roomTeamModeRef.current = evt.teamMode || '1v1';
        setMyTeam(evt.myTeam || 'aqua');
        myTeamRef.current = evt.myTeam || 'aqua';
        setMySlotIndex(evt.mySlotIndex ?? 0);
        mySlotIndexRef.current = evt.mySlotIndex ?? 0;
        setRoomCode(evt.roomCode);
        roomCodeRef.current = evt.roomCode;
        setRoomCustomSettings(effectiveSettingsRef.current);
        roomCustomSettingsRef.current = effectiveSettingsRef.current;
        setErrorMsg(null);
      } else if (evt.type === 'ROOM_JOINED') {
        setRole('guest');
        roleRef.current = 'guest';
        setRoomTeamMode(evt.teamMode || '1v1');
        roomTeamModeRef.current = evt.teamMode || '1v1';
        setMyTeam(evt.myTeam || 'coral');
        myTeamRef.current = evt.myTeam || 'coral';
        setMySlotIndex(evt.mySlotIndex ?? 1);
        mySlotIndexRef.current = evt.mySlotIndex ?? 1;
        setRoomCode(evt.roomCode);
        roomCodeRef.current = evt.roomCode;
        onChangeLeague(evt.league);
        onChangeLang(evt.lang);
        if (evt.customSettings) {
          const norm = normalizeMatchCustomSettings(evt.customSettings);
          setRoomCustomSettings(norm);
          roomCustomSettingsRef.current = norm;
          onChangeCustomSettingsRef.current?.(norm);
          onChangeRoundOption?.(norm.roundLimit);
        } else {
          onChangeRoundOption?.(evt.totalRounds ?? evt.targetWins);
        }
        setErrorMsg(null);
      } else if (evt.type === 'ROOM_STATE') {
        setRoomCode(evt.roomCode);
        roomCodeRef.current = evt.roomCode;
        if (evt.teamMode) {
          setRoomTeamMode(evt.teamMode);
          roomTeamModeRef.current = evt.teamMode;
        }
        if (evt.customSettings) {
          const norm = normalizeMatchCustomSettings(evt.customSettings);
          setRoomCustomSettings(norm);
          roomCustomSettingsRef.current = norm;
          if (roleRef.current === 'guest') {
            onChangeCustomSettingsRef.current?.(norm);
            onChangeLeague(evt.league);
            onChangeLang(evt.lang);
            onChangeRoundOption?.(norm.roundLimit);
          }
        }
        if (evt.players) {
          setRoomPlayers(evt.players);
          roomPlayersRef.current = evt.players;
          const myPid = lanClient.getPlayerId();
          const meInRoom = evt.players.find((p) => p.id === myPid);
          if (meInRoom) {
            setMyTeam(meInRoom.team);
            myTeamRef.current = meInRoom.team;
            setMySlotIndex(meInRoom.slotIndex);
            mySlotIndexRef.current = meInRoom.slotIndex;
          }
        }
        const h: ParticipantMeta = {
          name: evt.host.username || evt.host.name,
          username: evt.host.username || evt.host.name,
          avatarId: evt.host.avatarId,
          avatarFrameId: evt.host.avatarFrameId,
          avatarBgColor: evt.host.avatarBgColor,
          customAvatarDataUrl: evt.host.customAvatarDataUrl,
          title: evt.host.title,
          level: evt.host.level,
          rankPoints: evt.host.rankPoints,
          bestWpm: evt.host.bestWpm,
          totalWins: evt.host.totalWins,
          ready: evt.host.ready,
          characterId: evt.host.characterId,
          skinId: evt.host.skinId,
          backgroundId: evt.host.backgroundId,
        };
        const g: ParticipantMeta | null = evt.guest
          ? {
              name: evt.guest.username || evt.guest.name,
              username: evt.guest.username || evt.guest.name,
              avatarId: evt.guest.avatarId,
              avatarFrameId: evt.guest.avatarFrameId,
              avatarBgColor: evt.guest.avatarBgColor,
              customAvatarDataUrl: evt.guest.customAvatarDataUrl,
              title: evt.guest.title,
              level: evt.guest.level,
              rankPoints: evt.guest.rankPoints,
              bestWpm: evt.guest.bestWpm,
              totalWins: evt.guest.totalWins,
              ready: evt.guest.ready,
              characterId: evt.guest.characterId,
              skinId: evt.guest.skinId,
              backgroundId: evt.guest.backgroundId,
            }
          : null;
        setHostState(h);
        hostStateRef.current = h;
        setGuestState(g);
        guestStateRef.current = g;
      } else if (evt.type === 'START_MATCH' || evt.type === 'START_ROUND') {
        const curCode = roomCodeRef.current;
        const curRole = roleRef.current;
        if (curCode && curRole && !matchStartedRef.current) {
          matchStartedRef.current = true;
          clearRoomCodeFromUrl();
          const tMode = evt.teamMode || roomTeamModeRef.current;
          const mTeam = myTeamRef.current;
          const mSlot = mySlotIndexRef.current;
          const allPlayers = roomPlayersRef.current;
          const partner = allPlayers.find((p) => p.team === mTeam && p.slotIndex !== mSlot);
          const opponents = allPlayers.filter((p) => p.team !== mTeam);
          const opp = curRole === 'host' ? guestStateRef.current : hostStateRef.current;
          const participants: LanRoomParticipant[] = allPlayers.map((p) => ({
            id: p.id,
            name: p.username || p.name,
            username: p.username || p.name,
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
            characterId: p.characterId,
            skinId: p.skinId,
            backgroundId: p.backgroundId,
          }));
          const resolvedSettings = normalizeMatchCustomSettings(
            evt.customSettings || roomCustomSettingsRef.current
          );
          const resolvedLimits = computeMatchWinLimits(resolvedSettings);
          onMatchStart({
            roomCode: curCode,
            role: curRole,
            teamMode: tMode,
            myTeam: mTeam,
            mySlotIndex: mSlot,
            league: evt.league,
            lang: evt.lang,
            totalRounds: resolvedLimits.maxRounds ?? evt.totalRounds ?? roundOptionRef.current,
            customSettings: resolvedSettings,
            initialAqua: evt.aqua,
            initialCoral: evt.coral,
            opponentName:
              opponents[0]?.username ||
              opponents[0]?.name ||
              opp?.username ||
              opp?.name ||
              (curRole === 'host' ? 'Guest P2' : 'Montir'),
            opponentAvatarId: opponents[0]?.avatarId || opp?.avatarId,
            opponentAvatarFrameId: opponents[0]?.avatarFrameId || opp?.avatarFrameId,
            opponentAvatarBgColor: opponents[0]?.avatarBgColor || opp?.avatarBgColor,
            opponentCustomAvatarDataUrl:
              opponents[0]?.customAvatarDataUrl ?? opp?.customAvatarDataUrl ?? null,
            opponentTitle: opponents[0]?.title || opp?.title,
            opponentLevel: opponents[0]?.level ?? opp?.level,
            opponentRankPoints: opponents[0]?.rankPoints ?? opp?.rankPoints,
            opponentBestWpm: opponents[0]?.bestWpm ?? opp?.bestWpm,
            opponentTotalWins: opponents[0]?.totalWins ?? opp?.totalWins,
            opponentCharacterId: opponents[0]?.characterId || opp?.characterId,
            opponentSkinId: opponents[0]?.skinId || opp?.skinId,
            opponentBackgroundId: opponents[0]?.backgroundId || opp?.backgroundId,
            partnerName: partner?.username || partner?.name,
            partnerAvatarId: partner?.avatarId,
            partnerAvatarFrameId: partner?.avatarFrameId,
            partnerAvatarBgColor: partner?.avatarBgColor,
            partnerCustomAvatarDataUrl: partner?.customAvatarDataUrl ?? null,
            partnerTitle: partner?.title,
            partnerLevel: partner?.level,
            partnerRankPoints: partner?.rankPoints,
            partnerBestWpm: partner?.bestWpm,
            partnerTotalWins: partner?.totalWins,
            partnerCharacterId: partner?.characterId,
            partnerSkinId: partner?.skinId,
            partnerBackgroundId: partner?.backgroundId,
            rival2Name: opponents[1]?.username || opponents[1]?.name,
            rival2AvatarId: opponents[1]?.avatarId,
            rival2AvatarFrameId: opponents[1]?.avatarFrameId,
            rival2AvatarBgColor: opponents[1]?.avatarBgColor,
            rival2CustomAvatarDataUrl: opponents[1]?.customAvatarDataUrl ?? null,
            rival2Title: opponents[1]?.title,
            rival2Level: opponents[1]?.level,
            rival2RankPoints: opponents[1]?.rankPoints,
            rival2BestWpm: opponents[1]?.bestWpm,
            rival2TotalWins: opponents[1]?.totalWins,
            rival2CharacterId: opponents[1]?.characterId,
            rival2SkinId: opponents[1]?.skinId,
            rival2BackgroundId: opponents[1]?.backgroundId,
            participants,
          });
        }
      } else if (evt.type === 'PONG') {
        const ms = Math.max(1, Math.round(performance.now() - evt.ts));
        setWsLatencyMs(ms);
        setWsDiagStatus('ok');
      } else if (evt.type === 'LAN_ERROR') {
        setErrorMsg(evt.message);
        soundEngine.playTypo();
      } else if (evt.type === 'OPPONENT_LEFT') {
        const reason = evt.reason;
        if (roleRef.current === 'guest') {
          setRoomCode(null);
          roomCodeRef.current = null;
          setRole(null);
          roleRef.current = null;
          setRoomPlayers([]);
          roomPlayersRef.current = [];
          setHostState(null);
          setGuestState(null);
          setErrorMsg(
            reason === 'KICKED'
              ? lang === 'id'
                ? 'Kamu dikeluarkan oleh Host dari ruangan.'
                : 'You were kicked from the room by the Host.'
              : lang === 'id'
              ? 'Host menutup ruangan atau keluar.'
              : 'Host closed or left the room.'
          );
        } else {
          setGuestState(null);
          guestStateRef.current = null;
          setErrorMsg(
            lang === 'id' ? 'Lawan keluar dari ruangan.' : 'Opponent left the room.'
          );
        }
      }
    });

    lanClient
      .connect()
      .then(() => {
        lanClient.send({ type: 'LIST_ROOMS' });
        lanClient.send({ type: 'PING', ts: performance.now() });
      })
      .catch(() => {});

    return () => {
      unsubTransport();
      unsubStatus();
      unsubEvents();
    };
  }, [lang, onChangeLang, onChangeLeague, onChangeRoundOption, onMatchStart]);

  // Background 15s live ping indicator while connected
  useEffect(() => {
    if (wsStatus !== 'connected') return;
    lanClient.send({ type: 'PING', ts: performance.now() });
    const id = setInterval(() => {
      lanClient.send({ type: 'PING', ts: performance.now() });
    }, 15000);
    return () => clearInterval(id);
  }, [wsStatus]);

  // Auto-focus & auto-join via ?room=CODE on boot
  useEffect(() => {
    const sanitized = sanitizeRoomCode(initialRoomCode);
    if (!sanitized) return;
    setJoinCode(sanitized);
    joinInputRef.current?.focus();

    if (wsStatus === 'connected' && !roomCodeRef.current && autoJoinedCodeRef.current !== sanitized) {
      autoJoinedCodeRef.current = sanitized;
      const cleanName = playerName.trim() || 'Montir';
      lanClient.send({
        type: 'JOIN_ROOM',
        roomCode: sanitized,
        name: cleanName,
        username: cleanName,
        avatarId: myAvatarId,
        avatarFrameId: myAvatarFrameId,
        avatarBgColor: myAvatarBgColor,
        customAvatarDataUrl: myCustomAvatarDataUrl,
        title: myTitleId,
        level: myLevel,
        rankPoints: myRankPoints,
        bestWpm: myBestWpm,
        totalWins: myTotalWins,
        characterId,
        skinId,
        keyboardShape: characterId,
        backgroundId,
        deskmat: backgroundId,
      });
    }
  }, [
    backgroundId,
    characterId,
    initialRoomCode,
    myAvatarBgColor,
    myAvatarFrameId,
    myAvatarId,
    myBestWpm,
    myCustomAvatarDataUrl,
    myLevel,
    myRankPoints,
    myTitleId,
    myTotalWins,
    playerName,
    skinId,
    wsStatus,
  ]);

  // Live loadout sync whenever player switches character, skin, deskmat, or name while in a room
  useEffect(() => {
    if (!roomCode || wsStatus !== 'connected') return;
    const cleanName = playerName.trim() || 'Montir';
    lanClient.send({
      type: 'UPDATE_LOADOUT',
      name: cleanName,
      username: cleanName,
      avatarId: myAvatarId,
      avatarFrameId: myAvatarFrameId,
      avatarBgColor: myAvatarBgColor,
      customAvatarDataUrl: myCustomAvatarDataUrl,
      title: myTitleId,
      level: myLevel,
      rankPoints: myRankPoints,
      bestWpm: myBestWpm,
      totalWins: myTotalWins,
      characterId,
      skinId,
      keyboardShape: characterId,
      backgroundId,
      deskmat: backgroundId,
      ...(role === 'host'
        ? {
            league,
            targetWins: winLimits.winsNeeded,
            totalRounds: winLimits.maxRounds,
            customSettings: effectiveSettingsRef.current,
          }
        : {}),
    });
  }, [
    backgroundId,
    characterId,
    league,
    myAvatarBgColor,
    myAvatarFrameId,
    myAvatarId,
    myBestWpm,
    myCustomAvatarDataUrl,
    myLevel,
    myRankPoints,
    myTitleId,
    myTotalWins,
    playerName,
    role,
    roomCode,
    skinId,
    winLimits.maxRounds,
    winLimits.winsNeeded,
    wsStatus,
  ]);

  useEffect(() => {
    if (!showHelpModal) return;
    pushModal('lan-help-modal');
    return () => popModal('lan-help-modal');
  }, [showHelpModal]);

  // Global ESC listener (guarded when inputs or higher modals are active)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.key === 'Escape') {
        if (showHelpModal && isTopModal('lan-help-modal')) {
          e.preventDefault();
          setShowHelpModal(false);
          return;
        }
        if (anyModalOpen()) return;
        e.preventDefault();
        clearRoomCodeFromUrl();
        if (roomCodeRef.current) {
          lanClient.send({ type: 'LEAVE_ROOM' });
        }
        lanClient.disconnect();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, showHelpModal]);

  const handlePreCreateRulesChange = (next: MatchCustomSettings) => {
    onChangeCustomSettings?.(next);
    onChangeRoundOption?.(next.roundLimit);
    setRoomCustomSettings(next);
  };

  const handleHostUpdateRoomRules = (next: MatchCustomSettings) => {
    setRoomCustomSettings(next);
    roomCustomSettingsRef.current = next;
    onChangeCustomSettings?.(next);
    onChangeRoundOption?.(next.roundLimit);
    if (role === 'host' && roomCode) {
      lanClient.send({
        type: 'UPDATE_ROOM_SETTINGS',
        customSettings: next,
        league,
        lang,
      });
    }
  };

  const handleKickPlayer = (targetPlayerId: string) => {
    if (role !== 'host' || !roomCode || !targetPlayerId) return;
    soundEngine.playKeystroke(0);
    lanClient.send({ type: 'KICK_PLAYER', targetPlayerId });
  };

  const handleCreateRoom = async () => {
    try {
      setErrorMsg(null);
      await lanClient.connect();
      const cleanName = playerName.trim() || 'Montir';
      const limits = computeMatchWinLimits(effectiveSettings);
      lanClient.send({
        type: 'CREATE_ROOM',
        teamMode,
        name: cleanName,
        username: cleanName,
        avatarId: myAvatarId,
        avatarFrameId: myAvatarFrameId,
        avatarBgColor: myAvatarBgColor,
        customAvatarDataUrl: myCustomAvatarDataUrl,
        title: myTitleId,
        level: myLevel,
        rankPoints: myRankPoints,
        bestWpm: myBestWpm,
        totalWins: myTotalWins,
        league,
        lang,
        targetWins: limits.winsNeeded,
        totalRounds: limits.maxRounds,
        customSettings: effectiveSettings,
        characterId,
        skinId,
        keyboardShape: characterId,
        backgroundId,
        deskmat: backgroundId,
      });
      soundEngine.playKeystroke(3);
    } catch {
      setErrorMsg(
        lang === 'id'
          ? 'Gagal terhubung ke server WebSocket. Coba muat ulang atau cek koneksi.'
          : 'Failed to connect to WebSocket server.'
      );
    }
  };

  const joinRoomByCode = async (rawCode: string) => {
    const cleaned = sanitizeRoomCode(rawCode);
    if (!cleaned) {
      setErrorMsg(
        lang === 'id'
          ? 'Kode room harus 4–6 huruf/angka (contoh: K7P2A).'
          : 'Room code must be 4–6 alphanumeric characters.'
      );
      return;
    }
    try {
      setErrorMsg(null);
      await lanClient.connect();
      const cleanName = playerName.trim() || 'Montir';
      lanClient.send({
        type: 'JOIN_ROOM',
        roomCode: cleaned,
        name: cleanName,
        username: cleanName,
        avatarId: myAvatarId,
        avatarFrameId: myAvatarFrameId,
        avatarBgColor: myAvatarBgColor,
        customAvatarDataUrl: myCustomAvatarDataUrl,
        title: myTitleId,
        level: myLevel,
        rankPoints: myRankPoints,
        bestWpm: myBestWpm,
        totalWins: myTotalWins,
        characterId,
        skinId,
        keyboardShape: characterId,
        backgroundId,
        deskmat: backgroundId,
      });
      soundEngine.playKeystroke(4);
    } catch {
      setErrorMsg(
        lang === 'id'
          ? 'Gagal terhubung ke server WebSocket.'
          : 'Cannot connect to WebSocket server.'
      );
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    joinRoomByCode(joinCode);
  };

  const handleLeaveRoom = () => {
    lanClient.send({ type: 'LEAVE_ROOM' });
    setRoomCode(null);
    roomCodeRef.current = null;
    setRole(null);
    roleRef.current = null;
    setHostState(null);
    setGuestState(null);
    setErrorMsg(null);
    clearRoomCodeFromUrl();
    requestRoomList();
    soundEngine.playKeystroke(0);
  };

  const handleToggleReady = () => {
    const me = roomPlayers.find((p) => p.slotIndex === mySlotIndex);
    if (me) {
      lanClient.send({ type: 'PLAYER_READY', ready: !me.ready });
      soundEngine.playCashChime();
    } else if (role === 'guest' && guestState) {
      lanClient.send({ type: 'PLAYER_READY', ready: !guestState.ready });
      soundEngine.playCashChime();
    } else if (role === 'host' && hostState) {
      lanClient.send({ type: 'PLAYER_READY', ready: !hostState.ready });
      soundEngine.playCashChime();
    }
  };

  const handleHostForceStart = () => {
    if (role === 'host' && (guestState || roomPlayers.length >= 2)) {
      lanClient.send({ type: 'START_MATCH' });
      soundEngine.playKeystroke(3);
    }
  };

  const runWsSelfTest = async () => {
    setWsDiagStatus('testing');
    setWsLatencyMs(null);
    try {
      await lanClient.connect();
      lanClient.send({ type: 'PING', ts: performance.now() });
      setTimeout(() => {
        setWsDiagStatus((prev) => (prev === 'testing' ? 'ok' : prev));
      }, 600);
    } catch {
      setWsDiagStatus('fail');
    }
  };

  // Resolve canonical shared URL (use window.location.origin + '/?room=' + roomCode)
  const browserOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const resolvedPublicUrl = (() => {
    if (transport === 'supabase_realtime') {
      return browserOrigin;
    }
    if (browserOrigin && browserOrigin.includes('.run.app')) {
      return browserOrigin;
    }
    if (serverInfo?.publicUrl && !isLoopbackUrl(serverInfo.publicUrl)) {
      return serverInfo.publicUrl;
    }
    if (browserOrigin && !isLoopbackUrl(browserOrigin)) {
      return browserOrigin;
    }
    if (serverInfo?.lanUrl && !isLoopbackUrl(serverInfo.lanUrl)) {
      return serverInfo.lanUrl;
    }
    return serverInfo?.publicUrl || serverInfo?.lanUrl || browserOrigin;
  })();

  const shareInviteUrl = roomCode
    ? browserOrigin
      ? `${browserOrigin}/?room=${roomCode}`
      : `/?room=${roomCode}`
    : resolvedPublicUrl;
  const showAisDevTip = resolvedPublicUrl.includes('ais-dev-');
  const lanFallbackUrl =
    transport === 'local_ws' &&
    serverInfo?.lanUrl &&
    !isLoopbackUrl(serverInfo.lanUrl) &&
    serverInfo.lanUrl !== resolvedPublicUrl
      ? roomCode
        ? buildRoomShareUrl(roomCode, serverInfo.lanUrl)
        : serverInfo.lanUrl
      : '';

  const handleCopy = (text: string, which: 'banner' | 'invite' | 'lan') => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedKey(which);
    soundEngine.playCashChime();
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const isConnected = wsStatus === 'connected';
  const isRemoteHost = typeof window !== 'undefined' && !isLanLocalAddress();

  const charLabel = (cId?: KeyboardCharacterId) => {
    if (!cId) return null;
    const found = KEYBOARD_CHARACTERS.find((c) => c.id === cId);
    return found ? found.name : null;
  };

  const leagueBadgeLabel = (lg: LeagueId) => {
    if (lg === 'beginner') return lang === 'id' ? 'Pemula' : 'Beginner';
    if (lg === 'pro') return 'Pro';
    return lang === 'id' ? 'Menengah' : 'Standard';
  };

  const activeDeskmat = getDeskmatById(backgroundId);

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 pt-2.5 pb-20 sm:px-8 sm:py-6 overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#12141E]/75 lg:bg-black/25" />
      </div>
      {/* Troubleshooting Modal */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] rounded-xl sm:rounded-2xl border border-white/10 sm:border-[3px] sm:border-[#181822] bg-[#1D2030] sm:bg-[#2F2F40] p-3 sm:p-6 keeb-shadow-lg space-y-3 sm:space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b-2 border-[#3E3E54] pb-3">
              <div className="flex items-center gap-2 font-pixel text-sm text-[#F5C84C]">
                <ShieldAlert className="w-5 h-5 text-[#FF5559]" />
                <span>
                  {lang === 'id'
                    ? 'PANDUAN KONEKSI ONLINE & LAN'
                    : 'ONLINE & LAN CONNECTION HELP'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="rounded-lg border-2 border-[#181822] bg-[#20202C] p-1.5 text-white hover:bg-[#3A3A4E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#F4EBDD]/85 leading-relaxed">
              <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-1">
                <div className="font-bold text-[#57DCE0]">
                  1. {lang === 'id' ? 'Gunakan Link Preview yang Sama' : 'Use the Same Shared URL'}
                </div>
                <p>
                  {lang === 'id'
                    ? 'Pastikan Host dan Guest membuka link https://ais-pre-...run.app yang sama (klik tombol Share di kanan atas AI Studio jika URL saat ini memakai ais-dev-).'
                    : 'Both Host and Guest must open the exact same https://ais-pre-...run.app URL.'}
                </p>
              </div>
              <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-1">
                <div className="font-bold text-[#8CCF8A]">
                  2. {lang === 'id' ? 'Wi-Fi / Hotspot Lokal (Port 3000)' : 'Local Wi-Fi / Hotspot (Port 3000)'}
                </div>
                <p>
                  {lang === 'id'
                    ? 'Jika bermain lokal lewat IP Wi-Fi dan browser teman timeout, izinkan Node.js di Windows Defender Firewall atau pakai Hotspot HP.'
                    : 'When playing over local Wi-Fi IP, allow Node.js on TCP 3000 in Windows Firewall or use a mobile hotspot.'}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[#181822] bg-[#181822] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono-keeb text-xs">
                  <div className="text-[#F4EBDD]/60">
                    {transport === 'supabase_realtime'
                      ? 'SUPABASE REALTIME PING'
                      : 'WEBSOCKET PING (/ws)'}
                  </div>
                  <div className="font-bold mt-0.5">
                    {wsDiagStatus === 'idle' && (
                      <span className="text-[#F4EBDD]/50">
                        {isConnected ? 'Ready to test' : 'Not connected'}
                      </span>
                    )}
                    {wsDiagStatus === 'testing' && (
                      <span className="text-[#F5C84C]">
                        {transport === 'supabase_realtime'
                          ? 'Testing Realtime...'
                          : 'Testing /ws...'}
                      </span>
                    )}
                    {wsDiagStatus === 'ok' && (
                      <span className="text-[#8CCF8A]">
                        CONNECTED {wsLatencyMs !== null ? `(${wsLatencyMs}ms)` : ''}
                      </span>
                    )}
                    {wsDiagStatus === 'fail' && (
                      <span className="text-[#FF5559]">FAILED</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={runWsSelfTest}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#57DCE0] px-3 py-2 font-pixel text-[10px] text-[#181822] cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'TES PING WS' : 'TEST WS PING'}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full rounded-xl border-2 border-[#181822] bg-[#F5C84C] py-2.5 font-pixel text-xs text-[#181822] cursor-pointer"
            >
              {lang === 'id' ? 'TUTUP [ESC]' : 'CLOSE [ESC]'}
            </button>
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[1060px] space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 border-b border-white/10 sm:border-b-2 sm:border-[#3A3A4E] pb-2.5 sm:pb-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl border border-white/10 sm:border-[3px] sm:border-[#181822] bg-[#1D2030] sm:bg-[#2F2F40] flex items-center justify-center keeb-shadow-sm shrink-0">
              {isRemoteHost ? (
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-[#57DCE0]" />
              ) : (
                <Wifi className="w-4 h-4 sm:w-5 sm:h-5 text-[#57DCE0]" />
              )}
            </div>
            <div>
              <h1 className="font-mono-keeb font-bold text-[15px] sm:font-pixel sm:text-xl text-[#EAE4D7] sm:text-white tracking-tight">
                Online / LAN Arena (1v1 & 2v2)
              </h1>
              <p className="hidden sm:block text-xs sm:text-sm text-[#F4EBDD]/75 mt-0.5">
                {lang === 'id'
                  ? 'Duel real-time 1v1 & 2v2 antar perangkat di server / Wi-Fi yang sama'
                  : 'Real-time 1v1 & 2v2 typing duel across devices on the same server or Wi-Fi'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live WebSocket Status Badge */}
            <div
              className={`inline-flex items-center gap-2 rounded-lg border-2 border-[#181822] px-3 py-2 font-mono-keeb text-xs font-bold ${
                isConnected
                  ? transport === 'supabase_realtime'
                    ? 'bg-[#142934] text-[#57DCE0]'
                    : 'bg-[#1D2D24] text-[#8CCF8A]'
                  : 'bg-[#36232B] text-[#FF5559]'
              }`}
            >
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  isConnected
                    ? transport === 'supabase_realtime'
                      ? 'bg-[#57DCE0]'
                      : 'bg-[#8CCF8A]'
                    : 'bg-[#FF5559] animate-pulse'
                }`}
              />
              <span>
                {isConnected
                  ? transport === 'supabase_realtime'
                    ? 'Online Server (Cloudflare / Supabase)'
                    : lang === 'id'
                    ? 'LAN Lokal (Express / Wi-Fi)'
                    : 'Local LAN (Express / Wi-Fi)'
                  : lang === 'id'
                  ? 'Menghubungkan Ulang...'
                  : 'Reconnecting...'}
              </span>
              {isConnected && wsLatencyMs !== null && (
                <span className="rounded bg-[#181822]/80 px-1.5 py-0.5 text-[10px] font-extrabold text-[#F5C84C] tabular-nums">
                  {wsLatencyMs} ms
                </span>
              )}
            </div>

            {serverStats.connected && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#142922] px-3 py-2 font-mono-keeb text-xs font-bold text-[#8CCF8A] tabular-nums">
                <span className="inline-block h-2 w-2 rounded-full bg-[#8CCF8A] animate-pulse" />
                <span>
                  {lang === 'id'
                    ? `${Math.max(1, serverStats.onlineCount)} Online · ${serverStats.rankedQueueCount} di Ranked`
                    : `${Math.max(1, serverStats.onlineCount)} Online · ${serverStats.rankedQueueCount} in Ranked`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(1);
                setShowHelpModal(true);
              }}
              aria-label="Connection Help"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#20202C] px-3 py-2 text-xs font-bold text-[#F5C84C] hover:bg-[#2F2F40] cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">
                {lang === 'id' ? 'Bantuan' : 'Help'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                clearRoomCodeFromUrl();
                if (roomCodeRef.current) lanClient.send({ type: 'LEAVE_ROOM' });
                lanClient.disconnect();
                onBack();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#3A3A50] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {lang === 'id' ? '[ESC] Kembali ke Menu' : '[ESC] Back to Menu'}
              </span>
            </button>
          </div>
        </header>

        {/* Top URL Share Banner */}
        <section className="rounded-xl sm:rounded-2xl border border-white/10 sm:border-[3px] sm:border-[#181822] bg-[#1D2030] sm:bg-[#20202C] p-2.5 sm:p-5 keeb-shadow space-y-2.5">
          <div className="text-xs font-bold text-[#F4EBDD]/85 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#57DCE0]" />
            <span>
              {lang === 'id'
                ? 'Kedua device harus membuka alamat URL yang sama ini:'
                : 'Both devices must open this exact same URL:'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1 rounded-xl border-2 border-[#181822] bg-[#16161F] px-3.5 py-2.5 font-mono-keeb text-xs sm:text-sm font-bold text-[#57DCE0] break-all">
              {resolvedPublicUrl}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(resolvedPublicUrl, 'banner')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-3 py-2 sm:px-4 sm:py-2.5 font-mono-keeb text-[11px] font-extrabold sm:font-pixel sm:text-xs text-[#181822] hover:brightness-105 cursor-pointer shrink-0"
            >
              {copiedKey === 'banner' ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedKey === 'banner' ? 'Copied!' : 'Copy URL'}</span>
            </button>
          </div>

          {showAisDevTip && (
            <p className="text-xs text-[#F5C84C] leading-relaxed">
              Tips: Klik tombol Share di kanan atas AI Studio agar mendapatkan link{' '}
              <span className="font-mono-keeb font-bold underline">ais-pre-...run.app</span>{' '}
              untuk dibuka temanmu.
            </p>
          )}

          {lanFallbackUrl && (
            <div className="pt-2 border-t border-[#323244] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono-keeb text-[#F4EBDD]/65 break-all">
                Wi-Fi LAN lokal: <strong className="text-[#F4EBDD]">{lanFallbackUrl}</strong>
              </span>
              <button
                type="button"
                onClick={() => handleCopy(lanFallbackUrl, 'lan')}
                className="rounded-lg border border-[#181822] bg-[#2F2F40] px-2.5 py-1 font-mono-keeb text-[11px] font-bold text-white cursor-pointer"
              >
                {copiedKey === 'lan' ? 'Copied!' : 'Copy LAN'}
              </button>
            </div>
          )}
        </section>

        {errorMsg && (
          <div className="rounded-xl border-2 border-[#FF5559] bg-[#36232B] px-4 py-3 text-xs sm:text-sm font-bold text-[#FF5559] flex flex-wrap items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="rounded-lg border border-[#FF5559]/50 px-2.5 py-1 text-xs text-white hover:bg-[#FF5559]/20 cursor-pointer"
            >
              {lang === 'id' ? 'Tutup' : 'Dismiss'}
            </button>
          </div>
        )}

        {/* Mobile 2-Tab Switch when outside a room */}
        {!roomCode && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] p-1 lg:hidden">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(1);
                setMobileLobbyTab('rooms');
              }}
              className={`min-h-[38px] rounded-lg px-2 py-1.5 font-mono-keeb text-xs font-extrabold cursor-pointer ${
                mobileLobbyTab === 'rooms'
                  ? 'bg-[#52D6DE] text-[#0D0E17]'
                  : 'text-[#9BA3C2] hover:text-[#EFEAD8]'
              }`}
            >
              {lang === 'id' ? `Room Terbuka (${openRooms.length})` : `Open Rooms (${openRooms.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(2);
                setMobileLobbyTab('create');
              }}
              className={`min-h-[38px] rounded-lg px-2 py-1.5 font-mono-keeb text-xs font-extrabold cursor-pointer ${
                mobileLobbyTab === 'create'
                  ? 'bg-[#F0B93C] text-[#0D0E17]'
                  : 'text-[#9BA3C2] hover:text-[#EFEAD8]'
              }`}
            >
              {lang === 'id' ? 'Buat Room Baru' : 'Create Room'}
            </button>
          </div>
        )}

        {/* 2-Column Main Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
          {/* Left Card: Host / Join OR Active Waiting Room */}
          <div className={`${!roomCode && mobileLobbyTab !== 'create' ? 'hidden lg:block' : 'block'} lg:col-span-6 pixel-panel rounded-xl sm:rounded-2xl p-2.5 sm:p-5 space-y-3 sm:space-y-4`}>
            {!roomCode ? (
              <>
                <div className="flex items-center justify-between border-b-2 border-[#3E3E54] pb-3">
                  <h2 className="font-pixel text-sm text-[#F5C84C]">
                    {lang === 'id' ? 'Buat atau Gabung Duel' : 'Host or Join Duel'}
                  </h2>
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/60">
                    {charLabel(characterId)}
                  </span>
                </div>

                {/* Mode 1v1 vs 2v2 Toggle */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#F4EBDD]/85">
                    {lang === 'id' ? 'Format Pertandingan' : 'Match Format'}
                  </label>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border-2 border-[#181822] bg-[#20202C] p-1">
                    {(['1v1', '2v2'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(2);
                          setTeamMode(fmt);
                        }}
                        className={`rounded-lg py-2 px-2 text-xs font-extrabold transition-colors cursor-pointer ${
                          teamMode === fmt
                            ? fmt === '2v2'
                              ? 'bg-[#8CCF8A] text-[#181822]'
                              : 'bg-[#57DCE0] text-[#181822]'
                            : 'text-[#F4EBDD]/80 hover:text-white'
                        }`}
                      >
                        {fmt === '1v1'
                          ? '1v1 Duel'
                          : lang === 'id'
                          ? '2v2 Squad (4 Pemain)'
                          : '2v2 Squad (4 Players)'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Player Name (synced to Profile) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-[#F4EBDD]/85">
                      {lang === 'id' ? 'Nama Pemain' : 'Player Name'}
                    </label>
                    <span className="font-mono-keeb text-[10px] text-[#57DCE0]">
                      Lv.{myLevel} · {getTitleLabelById(myTitleId, lang)}
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={18}
                    value={playerName}
                    onChange={(e) => {
                      const next = e.target.value;
                      setPlayerName(next);
                      const cleaned = next.trim().slice(0, 18);
                      if (cleaned) {
                        onUpdateUsername?.(cleaned);
                      }
                    }}
                    placeholder="Montir"
                    className="w-full rounded-xl border-2 border-[#181822] bg-[#20202C] px-3.5 py-2.5 font-mono-keeb text-sm text-white focus:outline-none focus:border-[#57DCE0]"
                  />
                </div>

                {/* League Segmented Toggle */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#F4EBDD]/85">
                    {lang === 'id' ? 'Kesulitan Kata (Liga)' : 'Word Difficulty (League)'}
                  </label>
                  <div className="grid grid-cols-3 gap-2 rounded-xl border-2 border-[#181822] bg-[#20202C] p-1">
                    {(
                      [
                        {
                          id: 'beginner' as LeagueId,
                          label: lang === 'id' ? 'Pemula (Santai)' : 'Beginner',
                        },
                        {
                          id: 'standard' as LeagueId,
                          label: lang === 'id' ? 'Menengah' : 'Standard',
                        },
                        {
                          id: 'pro' as LeagueId,
                          label: lang === 'id' ? 'Pro (Ngebut)' : 'Pro (Fast)',
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(1);
                          onChangeLeague(opt.id);
                        }}
                        className={`rounded-lg py-2 px-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          league === opt.id
                            ? 'bg-[#57DCE0] text-[#181822]'
                            : 'text-[#F4EBDD]/80 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Match Rules Panel (Best-of / First-to, Timer, Shop, Tactics) */}
                <MatchRulesPanel
                  lang={lang}
                  settings={effectiveSettings}
                  onChange={handlePreCreateRulesChange}
                  compact
                />

                {/* Primary Host CTA */}
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="w-full rounded-xl border-[3px] border-[#181822] bg-[#57DCE0] py-3 font-pixel text-xs text-[#181822] keeb-shadow-sm hover:brightness-105 cursor-pointer"
                >
                  {lang === 'id' ? 'Buat Room' : 'Create Room'}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-[#43435A]" />
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/55">
                    {lang === 'id' ? 'ATAU' : 'OR'}
                  </span>
                  <div className="h-px flex-1 bg-[#43435A]" />
                </div>

                {/* Join by Code Form */}
                <form onSubmit={handleJoinSubmit} className="space-y-2.5">
                  <label className="block text-xs font-bold text-[#F4EBDD]/85">
                    {lang === 'id' ? 'Gabung dengan Kode Room' : 'Join with Room Code'}
                  </label>
                  <div className="flex items-stretch gap-2.5">
                    <input
                      ref={joinInputRef}
                      type="text"
                      maxLength={6}
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="K7P2A"
                      className="flex-1 rounded-xl border-2 border-[#181822] bg-[#20202C] px-3.5 py-2.5 font-mono-keeb text-lg font-extrabold text-[#F5C84C] tracking-widest uppercase focus:outline-none focus:border-[#F5C84C]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl border-[3px] border-[#181822] bg-[#F5C84C] px-5 py-2.5 font-pixel text-xs text-[#181822] keeb-shadow-sm hover:brightness-105 cursor-pointer shrink-0"
                    >
                      {lang === 'id' ? 'Gabung Room' : 'Join Room'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Waiting Room View */
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b-2 border-[#3E3E54] pb-3">
                  <div>
                    <div className="font-mono-keeb text-[11px] text-[#57DCE0]">ROOM CODE</div>
                    <div className="font-pixel text-3xl text-[#F5C84C] tracking-widest mt-0.5">
                      {roomCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLeaveRoom}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#36232B] px-3 py-2 text-xs font-bold text-[#FF5559] hover:bg-[#492D38] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Keluar' : 'Leave'}</span>
                  </button>
                </div>

                {/* Copy Share Link for this Room */}
                <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#F4EBDD]/75">
                    {lang === 'id'
                      ? 'Bagikan link langsung ke teman (otomatis terisi kode):'
                      : 'Share direct room link (auto-fills code):'}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 truncate font-mono-keeb text-xs text-[#57DCE0]">
                      {shareInviteUrl}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(shareInviteUrl, 'invite')}
                      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#57DCE0] px-3 py-1.5 font-pixel text-[10px] text-[#181822] cursor-pointer shrink-0"
                    >
                      {copiedKey === 'invite' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedKey === 'invite'
                          ? lang === 'id'
                            ? 'Tersalin!'
                            : 'Copied!'
                          : lang === 'id'
                          ? 'Salin Link'
                          : 'Copy Link'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Collapsible Live Room Rules (Host Editable / Guest Read-Only) */}
                <div className="rounded-xl border-2 border-[#0D0E17] bg-[#11121F] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowRoomRules((v) => !v)}
                    className="w-full min-h-[38px] px-3 py-2 flex items-center justify-between gap-2 font-mono-keeb text-[11px] font-bold text-[#EFEAD8] cursor-pointer"
                  >
                    <span className="truncate">
                      ⚙️ {leagueBadgeLabel(league)} · {formatMatchFormatShort(roomCustomSettings, lang)} · {roomCustomSettings.roundSeconds}s
                    </span>
                    <span className="text-[#52D6DE] shrink-0">
                      {showRoomRules
                        ? lang === 'id' ? 'Tutup' : 'Hide'
                        : lang === 'id' ? 'Aturan' : 'Rules'}
                    </span>
                  </button>
                  {showRoomRules && (
                    <div className="p-2 pt-0">
                      <MatchRulesPanel
                        lang={lang}
                        settings={roomCustomSettings}
                        onChange={handleHostUpdateRoomRules}
                        readOnly={role !== 'host'}
                        compact
                      />
                    </div>
                  )}
                </div>

                {/* Player Slots: 2 slots (1v1) or 4 slots (2v2 Team Aqua vs Team Coral) */}
                {roomTeamMode === '2v2' ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        {
                          slot: 0,
                          team: 'aqua',
                          label: lang === 'id' ? 'TIM AQUA · P1 (ATAS)' : 'TEAM AQUA · P1 (TOP)',
                        },
                        {
                          slot: 2,
                          team: 'coral',
                          label: lang === 'id' ? 'TIM CORAL · R1 (ATAS)' : 'TEAM CORAL · R1 (TOP)',
                        },
                        {
                          slot: 1,
                          team: 'aqua',
                          label: lang === 'id' ? 'TIM AQUA · P2 (BAWAH)' : 'TEAM AQUA · P2 (BOTTOM)',
                        },
                        {
                          slot: 3,
                          team: 'coral',
                          label: lang === 'id' ? 'TIM CORAL · R2 (BAWAH)' : 'TEAM CORAL · R2 (BOTTOM)',
                        },
                      ].map((entry) => {
                        const occupant = roomPlayers.find((p) => p.slotIndex === entry.slot);
                        const isMe = occupant?.slotIndex === mySlotIndex;
                        const occTier = occupant
                          ? getRankedTier(occupant.rankPoints ?? DEFAULT_RANK_POINTS)
                          : null;
                        return (
                          <div
                            key={entry.slot}
                            className={`rounded-xl border-2 border-[#181822] bg-[#20202C] p-3 ${
                              isMe ? 'ring-2 ring-[#F5C84C]' : ''
                            }`}
                          >
                            <div
                              className={`font-mono-keeb text-[10px] font-bold ${
                                entry.team === 'aqua' ? 'text-[#57DCE0]' : 'text-[#FF5559]'
                              }`}
                            >
                              {entry.label}
                            </div>
                            {occupant ? (
                              <div className="mt-1 flex items-center gap-2 min-w-0">
                                <AvatarWithFrame
                                  avatarId={occupant.avatarId || 'cat_cool'}
                                  customPhotoUrl={occupant.customAvatarDataUrl}
                                  frameId={occupant.avatarFrameId}
                                  bgColor={occupant.avatarBgColor}
                                  rankPoints={occupant.rankPoints}
                                  size={34}
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="font-display text-sm font-extrabold text-white truncate">
                                    {occupant.username || occupant.name}
                                  </div>
                                  <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/70 truncate">
                                    Lv.{occupant.level ?? 1} · {getTitleLabelById(occupant.title, lang)}
                                  </div>
                                </div>
                                {occTier && (
                                  <span
                                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                                    style={{
                                      backgroundColor: occTier.bgColor,
                                      color: occTier.color,
                                      borderColor: occTier.borderColor,
                                    }}
                                  >
                                    <RankEmblemArt tierId={occTier.id} size={12} />
                                    <span>{occupant.rankPoints ?? DEFAULT_RANK_POINTS} RP</span>
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="font-display text-xs sm:text-sm font-extrabold text-[#F4EBDD]/75 mt-1 truncate">
                                {lang === 'id'
                                  ? 'Bot Pengisi (Dikelola Host)'
                                  : 'Fill Bot (Host-Managed)'}
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2 mt-1.5">
                              <span
                                className={`text-[11px] font-bold ${
                                  occupant?.ready ? 'text-[#8CCF8A]' : 'text-[#F5C84C]'
                                }`}
                              >
                                {occupant
                                  ? occupant.ready
                                    ? lang === 'id'
                                      ? 'SIAP'
                                      : 'READY'
                                    : lang === 'id'
                                    ? 'Belum Siap'
                                    : 'Not Ready'
                                  : lang === 'id'
                                  ? 'Bot Siaga'
                                  : 'AI Standby'}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {occupant && role === 'host' && occupant.slotIndex !== mySlotIndex && (
                                  <button
                                    type="button"
                                    onClick={() => handleKickPlayer(occupant.id)}
                                    className="inline-flex items-center gap-1 rounded border border-[#FF5559]/50 bg-[#36232B] px-2 py-0.5 font-mono-keeb text-[10px] text-[#FF5559] hover:bg-[#492D38] cursor-pointer"
                                  >
                                    <UserX className="w-3 h-3" />
                                    <span>{lang === 'id' ? 'Keluarkan' : 'Kick'}</span>
                                  </button>
                                )}
                                {!occupant && role === 'guest' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      lanClient.send({ type: 'SWITCH_TEAM', targetSlot: entry.slot })
                                    }
                                    className="rounded border border-[#181822] bg-[#2F2F40] px-2 py-0.5 font-mono-keeb text-[10px] text-[#57DCE0] hover:bg-[#3A3A50] cursor-pointer"
                                  >
                                    {lang === 'id' ? 'Gabung Tim Ini' : 'Join Seat'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(() => {
                      const hostRp = hostState?.rankPoints ?? DEFAULT_RANK_POINTS;
                      const hostTier = getRankedTier(hostRp);
                      const guestRp = guestState?.rankPoints ?? DEFAULT_RANK_POINTS;
                      const guestTier = getRankedTier(guestRp);
                      return (
                        <>
                          <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-mono-keeb text-[11px] text-[#57DCE0]">
                                {lang === 'id' ? 'PEMAIN 1 · HOST' : 'PLAYER 1 · HOST'}
                              </div>
                              <span
                                className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px]"
                                style={{
                                  backgroundColor: hostTier.bgColor,
                                  color: hostTier.color,
                                  borderColor: hostTier.borderColor,
                                }}
                              >
                                <RankEmblemArt tierId={hostTier.id} size={12} />
                                <span>{hostRp} RP</span>
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5 min-w-0">
                              <AvatarWithFrame
                                avatarId={hostState?.avatarId || 'cat_cool'}
                                customPhotoUrl={hostState?.customAvatarDataUrl}
                                frameId={hostState?.avatarFrameId}
                                bgColor={hostState?.avatarBgColor}
                                rankPoints={hostRp}
                                size={38}
                              />
                              <div className="min-w-0">
                                <div className="font-display text-base font-extrabold text-white truncate">
                                  {hostState?.username || hostState?.name || 'Montir'}
                                </div>
                                <div className="font-mono-keeb text-[10px] text-[#F5C84C] truncate">
                                  Lv.{hostState?.level ?? 1} · {getTitleLabelById(hostState?.title, lang)}
                                </div>
                              </div>
                            </div>
                            {charLabel(hostState?.characterId) && (
                              <div className="text-[11px] text-[#F4EBDD]/65 truncate">
                                {charLabel(hostState?.characterId)}
                              </div>
                            )}
                            <div
                              className={`text-xs font-bold ${
                                hostState?.ready ? 'text-[#8CCF8A]' : 'text-[#F5C84C]'
                              }`}
                            >
                              {hostState?.ready
                                ? lang === 'id'
                                  ? 'SIAP'
                                  : 'READY'
                                : lang === 'id'
                                ? 'Menunggu...'
                                : 'Waiting...'}
                            </div>
                          </div>

                          <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-mono-keeb text-[11px] text-[#FF5559]">
                                PLAYER 2 · GUEST
                              </div>
                              {guestState && (
                                <span
                                  className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px]"
                                  style={{
                                    backgroundColor: guestTier.bgColor,
                                    color: guestTier.color,
                                    borderColor: guestTier.borderColor,
                                  }}
                                >
                                  <RankEmblemArt tierId={guestTier.id} size={12} />
                                  <span>{guestRp} RP</span>
                                </span>
                              )}
                            </div>
                            {guestState ? (
                              <div className="flex items-center gap-2.5 min-w-0">
                                <AvatarWithFrame
                                  avatarId={guestState.avatarId || 'cat_happy'}
                                  customPhotoUrl={guestState.customAvatarDataUrl}
                                  frameId={guestState.avatarFrameId}
                                  bgColor={guestState.avatarBgColor}
                                  rankPoints={guestRp}
                                  size={38}
                                />
                                <div className="min-w-0">
                                  <div className="font-display text-base font-extrabold text-white truncate">
                                    {guestState.username || guestState.name}
                                  </div>
                                  <div className="font-mono-keeb text-[10px] text-[#F5C84C] truncate">
                                    Lv.{guestState.level ?? 1} · {getTitleLabelById(guestState.title, lang)}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="font-display text-base font-extrabold text-white mt-1 truncate">
                                {lang === 'id'
                                  ? 'Menunggu Lawan...'
                                  : 'Waiting for Opponent...'}
                              </div>
                            )}
                            {charLabel(guestState?.characterId) && (
                              <div className="text-[11px] text-[#F4EBDD]/65 truncate">
                                {charLabel(guestState?.characterId)}
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <div
                                className={`text-xs font-bold ${
                                  guestState?.ready ? 'text-[#8CCF8A]' : 'text-[#F5C84C]'
                                }`}
                              >
                                {guestState
                                  ? guestState.ready
                                    ? lang === 'id'
                                      ? 'SIAP'
                                      : 'READY'
                                    : lang === 'id'
                                    ? 'Belum Siap'
                                    : 'Not Ready'
                                  : '—'}
                              </div>
                              {guestState && role === 'host' && (() => {
                                const guestMember = roomPlayers.find((p) => p.slotIndex !== 0);
                                if (!guestMember) return null;
                                return (
                                  <button
                                    type="button"
                                    onClick={() => handleKickPlayer(guestMember.id)}
                                    className="inline-flex items-center gap-1 rounded border border-[#FF5559]/50 bg-[#36232B] px-2 py-0.5 font-mono-keeb text-[10px] text-[#FF5559] hover:bg-[#492D38] cursor-pointer"
                                  >
                                    <UserX className="w-3 h-3" />
                                    <span>{lang === 'id' ? 'Keluarkan' : 'Kick'}</span>
                                  </button>
                                );
                              })()}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Ready / Start Actions (Sticky bottom bar on mobile) */}
                <div className="sticky bottom-2 z-20 rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E]/95 p-2 sm:p-0 sm:border-0 sm:bg-transparent sm:static flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                  {role === 'guest' && (
                    <button
                      type="button"
                      onClick={handleToggleReady}
                      className={`pixel-btn flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer ${
                        roomPlayers.find((p) => p.slotIndex === mySlotIndex)?.ready ?? guestState?.ready
                          ? 'bg-[#F0B93C]'
                          : 'bg-[#78C87A]'
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>
                        {(roomPlayers.find((p) => p.slotIndex === mySlotIndex)?.ready ?? guestState?.ready)
                          ? lang === 'id'
                            ? 'BATALKAN SIAP'
                            : 'CANCEL READY'
                          : lang === 'id'
                          ? 'SIAP BERTANDING!'
                          : 'READY TO DUEL!'}
                      </span>
                    </button>
                  )}

                  {role === 'host' && (
                    <>
                      <button
                        type="button"
                        onClick={handleToggleReady}
                        className={`pixel-btn flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer ${
                          hostState?.ready ? 'bg-[#78C87A]' : 'bg-[#F0B93C]'
                        }`}
                      >
                        <span>
                          {hostState?.ready
                            ? lang === 'id'
                              ? 'HOST SIAP ✓'
                              : 'HOST READY ✓'
                            : lang === 'id'
                            ? 'TANDAI SIAP'
                            : 'MARK READY'}
                        </span>
                      </button>

                      {(guestState || roomPlayers.length >= 2) && (
                        <button
                          type="button"
                          onClick={handleHostForceStart}
                          className="pixel-btn flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#52D6DE] px-4 py-2.5 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer"
                        >
                          <Swords className="w-4 h-4" />
                          <span>
                            {roomTeamMode === '2v2'
                              ? lang === 'id'
                                ? 'MULAI 2V2!'
                                : 'START 2V2!'
                              : lang === 'id'
                              ? 'MULAI DUEL!'
                              : 'START MATCH!'}
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Card: Open Rooms (X) */}
          <div className={`${!roomCode && mobileLobbyTab !== 'rooms' ? 'hidden lg:block' : 'block'} lg:col-span-6 pixel-panel rounded-xl sm:rounded-2xl p-2.5 sm:p-5 space-y-3 sm:space-y-4`}>
            <div className="flex items-center justify-between border-b-2 border-[#3E3E54] pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#57DCE0]" />
                <h2 className="font-pixel text-sm text-white">
                  {lang === 'id'
                    ? `Ruangan Terbuka (${openRooms.length})`
                    : `Open Rooms (${openRooms.length})`}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(1);
                  requestRoomList();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#20202C] px-3 py-1.5 font-mono-keeb text-xs font-bold text-[#57DCE0] hover:bg-[#272736] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRooms ? 'animate-spin' : ''}`} />
                <span>{lang === 'id' ? 'Muat Ulang' : 'Refresh'}</span>
              </button>
            </div>

            {openRooms.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-[#464660] bg-[#20202C]/60 px-5 py-10 text-center space-y-2">
                <p className="text-sm text-[#F4EBDD]/80 leading-relaxed">
                  {lang === 'id'
                    ? 'Belum ada room terbuka di server ini. Klik Buat Room untuk memulai duel 1v1.'
                    : 'No open rooms on this server yet. Click Create Room to start a 1v1 duel.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {openRooms.map((rm) => {
                  const isOwnRoom = rm.roomCode === roomCode;
                  return (
                    <div
                      key={rm.roomCode}
                      className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-sm font-extrabold text-white truncate">
                            {rm.hostName}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold ${
                              rm.teamMode === '2v2'
                                ? 'bg-[#8CCF8A] text-[#181822]'
                                : 'bg-[#57DCE0] text-[#181822]'
                            }`}
                          >
                            {rm.teamMode === '2v2'
                              ? `2v2 (${rm.playerCount ?? 1}/${rm.maxPlayers ?? 4})`
                              : '1v1'}
                          </span>
                          <span className="font-mono-keeb text-xs font-bold text-[#F5C84C]">
                            #{rm.roomCode}
                          </span>
                        </div>
                        {(() => {
                          const rmSettings = rm.customSettings
                            ? normalizeMatchCustomSettings(rm.customSettings)
                            : null;
                          const formatLabel = rmSettings
                            ? formatMatchFormatShort(rmSettings, lang)
                            : `${rm.targetWins} ${lang === 'id' ? 'Menang' : 'Wins'}`;
                          return (
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#F4EBDD]/75">
                              <span>{leagueBadgeLabel(rm.league)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="rounded border border-[#57DCE0]/40 bg-[#142029] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#57DCE0] tabular-nums">
                                {formatLabel}
                              </span>
                              {rmSettings && (
                                <>
                                  <span className="rounded border border-[#3E3E54] bg-[#16161F] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F5C84C] tabular-nums">
                                    {rmSettings.roundSeconds}s
                                  </span>
                                  <span className="rounded border border-[#3E3E54] bg-[#16161F] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#8CCF8A]">
                                    {rmSettings.endRule === 'until_ko'
                                      ? 'KO'
                                      : lang === 'id'
                                      ? 'HP'
                                      : 'HP'}
                                  </span>
                                </>
                              )}
                              {charLabel(rm.characterId) && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{charLabel(rm.characterId)}</span>
                                </>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      <button
                        type="button"
                        disabled={Boolean(roomCode)}
                        onClick={() => joinRoomByCode(rm.roomCode)}
                        className={`rounded-xl border-2 border-[#181822] px-4 py-2 font-pixel text-xs shrink-0 ${
                          isOwnRoom
                            ? 'bg-[#3A3A4E] text-[#F4EBDD]/60 cursor-default'
                            : roomCode
                            ? 'bg-[#2A2A38] text-[#F4EBDD]/40 cursor-not-allowed'
                            : 'bg-[#8CCF8A] text-[#181822] hover:brightness-105 cursor-pointer'
                        }`}
                      >
                        {isOwnRoom ? 'Host' : 'Join'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Player Active Keyboard & In-Lobby Loadout Switcher (for Host & ?room=CODE Guests) */}
            {(() => {
              const myChar =
                KEYBOARD_CHARACTERS.find((c) => c.id === characterId) ||
                KEYBOARD_CHARACTERS[0];
              const mySkin =
                KEYBOARD_SKINS.find(
                  (s) =>
                    s.id === (skinId || myChar.skinId) &&
                    s.ownerCharacterId === myChar.id
                ) ||
                KEYBOARD_SKINS.find((s) => s.id === myChar.skinId) ||
                KEYBOARD_SKINS[0];
              const myBg =
                ARENA_BACKGROUNDS.find((b) => b.id === backgroundId) || ARENA_BACKGROUNDS[0];
              const availableChars = unlockedCharacters
                ? KEYBOARD_CHARACTERS.filter((c) => unlockedCharacters.includes(c.id))
                : KEYBOARD_CHARACTERS;
              const charSkins = KEYBOARD_SKINS.filter(
                (s) => s.ownerCharacterId === myChar.id
              );
              const availableSkins = unlockedSkins
                ? charSkins.filter((s) => unlockedSkins.includes(s.id))
                : charSkins;
              const availableBgs = unlockedBackgrounds
                ? ARENA_BACKGROUNDS.filter((b) => unlockedBackgrounds.includes(b.id))
                : ARENA_BACKGROUNDS;

              return (
                <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-keeb">
                    <span className="font-bold text-[#F5C84C]">
                      {lang === 'id' ? 'LOADOUT BENGKEL KAMU' : 'YOUR BENCH LOADOUT'}
                    </span>
                    <span className="text-[#8CCF8A]">
                      {roomCode
                        ? lang === 'id'
                          ? '● Sinkronisasi Live'
                          : '● Live Synced'
                        : mySkin.name}
                    </span>
                  </div>

                  <div className={`rounded-xl border-2 border-[#181822] p-2.5 ${myBg.cssClass}`}>
                    <div className="w-full max-w-[260px] mx-auto">
                      <KeyboardVisual shape={myChar.shape} skin={mySkin} />
                    </div>
                  </div>

                  {(onSelectCharacter || onSelectSkin || onSelectBackground) && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {onSelectCharacter && (
                        <label className="space-y-1 text-[10px] font-mono-keeb text-[#F4EBDD]/75">
                          <span className="block font-bold text-[#57DCE0]">
                            {lang === 'id' ? 'Karakter' : 'Character'}
                          </span>
                          <select
                            value={characterId}
                            onChange={(e) => {
                              soundEngine.playKeystroke(1);
                              onSelectCharacter(e.target.value as KeyboardCharacterId);
                            }}
                            className="w-full rounded-lg border-2 border-[#181822] bg-[#16161F] px-2 py-1.5 text-[11px] font-bold text-white focus:outline-none focus:border-[#57DCE0] cursor-pointer"
                          >
                            {availableChars.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      {onSelectSkin && (
                        <label className="space-y-1 text-[10px] font-mono-keeb text-[#F4EBDD]/75">
                          <span className="block font-bold text-[#F5C84C]">
                            {lang === 'id' ? 'Skin Warna' : 'Color Skin'}
                          </span>
                          <select
                            value={skinId || myChar.skinId}
                            onChange={(e) => {
                              soundEngine.playKeystroke(2);
                              onSelectSkin(e.target.value as SkinId);
                            }}
                            className="w-full rounded-lg border-2 border-[#181822] bg-[#16161F] px-2 py-1.5 text-[11px] font-bold text-white focus:outline-none focus:border-[#F5C84C] cursor-pointer"
                          >
                            {availableSkins.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      {onSelectBackground && (
                        <label className="space-y-1 text-[10px] font-mono-keeb text-[#F4EBDD]/75">
                          <span className="block font-bold text-[#8CCF8A]">
                            Deskmat
                          </span>
                          <select
                            value={backgroundId}
                            onChange={(e) => {
                              soundEngine.playKeystroke(3);
                              onSelectBackground(e.target.value as ArenaBackgroundId);
                            }}
                            className="w-full rounded-lg border-2 border-[#181822] bg-[#16161F] px-2 py-1.5 text-[11px] font-bold text-white focus:outline-none focus:border-[#8CCF8A] cursor-pointer"
                          >
                            {availableBgs.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name[lang]}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
