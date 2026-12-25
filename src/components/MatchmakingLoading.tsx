import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, FastForward, Radar, Shield, Sparkles, Swords, X } from 'lucide-react';
import { KEYBOARD_CHARACTERS, KEYBOARD_SKINS } from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import { DEFAULT_RANK_POINTS, generateRankedBotOpponent, getRankedTier } from '../data/ranked';
import { getPlayerTitleLabel, getTitleLabelById } from '../data/titles';
import { soundEngine } from '../engine/audio';
import {
  lanClient,
  LanServerEvent,
  RankedMatchFoundOpponent,
  ServerStats,
} from '../engine/lanClient';
import {
  ArenaBackgroundId,
  AvatarFrameId,
  AvatarId,
  LanRoomConfig,
  Language,
  PlayerProfile,
  RankedOpponent,
  SkinId,
} from '../types/game';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { AvatarWithFrame } from './AvatarWithFrame';
import { TypaholicLogoPixel } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { RankEmblemArt } from './assets/RankEmblemArt';

interface MatchmakingLoadingProps {
  lang: Language;
  backgroundId?: ArenaBackgroundId;
  playerRankPoints?: number;
  profile: PlayerProfile;
  skinId?: SkinId;
  onFound: (opponent: RankedOpponent, lanRoom?: LanRoomConfig | null) => void;
  onCancel: () => void;
}

const SCAN_CANDIDATE_NAMES = [
  'GasketPro',
  'SolderAce',
  'Lubed205',
  'ThockSora',
  'LinearZero',
  'BrassPlate',
];

const BOT_OFFER_MS = 15000;
const BOT_AUTO_MS = 18000;
const REVEAL_HOLD_MS = 1800;

export const MatchmakingLoading: React.FC<MatchmakingLoadingProps> = ({
  lang,
  backgroundId,
  playerRankPoints,
  profile,
  skinId,
  onFound,
  onCancel,
}) => {
  const effectiveRp = playerRankPoints ?? profile.rankPoints ?? DEFAULT_RANK_POINTS;
  const effectiveBgId = backgroundId || profile.equippedBackgroundId || 'polos_hitam';
  const activeDeskmat = getDeskmatById(effectiveBgId);
  const playerTier = useMemo(() => getRankedTier(effectiveRp), [effectiveRp]);

  const playerChar = useMemo(
    () =>
      KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
      KEYBOARD_CHARACTERS[0],
    [profile.equippedCharacter]
  );
  const playerSkin = useMemo(() => {
    const resolvedSkinId =
      skinId ||
      profile.equippedSkinByCharacter?.[playerChar.id] ||
      profile.equippedSkinId ||
      playerChar.skinId;
    return (
      KEYBOARD_SKINS.find(
        (s) => s.id === resolvedSkinId && s.ownerCharacterId === playerChar.id
      ) ||
      KEYBOARD_SKINS.find((s) => s.id === playerChar.skinId) ||
      KEYBOARD_SKINS[0]
    );
  }, [playerChar, profile.equippedSkinByCharacter, profile.equippedSkinId, skinId]);

  const playerAvatar: AvatarId = profile.avatarId || profile.avatarVariant || 'cat_cool';
  const playerFrame: AvatarFrameId = profile.avatarFrameId || 'frame_basic';
  const playerBgColor = profile.avatarBgColor || '#1B2030';
  const playerUsername = profile.username?.trim() || 'Montir';
  const playerTitle = getPlayerTitleLabel(profile, lang);

  const botFallbackRef = useRef<RankedOpponent | null>(null);
  if (!botFallbackRef.current) {
    botFallbackRef.current = generateRankedBotOpponent(effectiveRp);
  }

  const [serverStats, setServerStats] = useState<ServerStats>(() => lanClient.getServerStats());
  const [elapsedMs, setElapsedMs] = useState(0);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [isLiveMatch, setIsLiveMatch] = useState(false);
  const [lockedOpponent, setLockedOpponent] = useState<RankedOpponent | null>(null);
  const [liveOpponentMeta, setLiveOpponentMeta] = useState<RankedMatchFoundOpponent | null>(null);
  const [matchedLanConfig, setMatchedLanConfig] = useState<LanRoomConfig | null>(null);
  const [keepWaitingPast15s, setKeepWaitingPast15s] = useState(false);

  const finishedRef = useRef(false);
  const lockedRef = useRef(false);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const matchedOpponentRef = useRef<RankedOpponent | null>(null);
  const matchedLanRef = useRef<LanRoomConfig | null>(null);

  const handleProceed = useCallback(() => {
    if (finishedRef.current || !lockedRef.current || !matchedOpponentRef.current) return;
    finishedRef.current = true;
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    soundEngine.playKeystroke(3);
    onFound(matchedOpponentRef.current, matchedLanRef.current);
  }, [onFound]);

  const lockBotOpponent = useCallback(() => {
    if (lockedRef.current || finishedRef.current) return;
    lanClient.leaveRankedQueue();
    const bot = botFallbackRef.current || generateRankedBotOpponent(effectiveRp);
    lockedRef.current = true;
    matchedOpponentRef.current = bot;
    matchedLanRef.current = null;
    setIsLiveMatch(false);
    setLiveOpponentMeta(null);
    setMatchedLanConfig(null);
    setLockedOpponent(bot);
    soundEngine.playMatchFound();
    revealTimerRef.current = setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onFound(bot, null);
      }
    }, REVEAL_HOLD_MS);
  }, [effectiveRp, onFound]);

  const handleCancel = useCallback(() => {
    if (lockedRef.current && matchedLanRef.current) return;
    finishedRef.current = true;
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    lanClient.leaveRankedQueue();
    soundEngine.playKeystroke(0);
    onCancel();
  }, [onCancel]);

  useEffect(() => {
    soundEngine.unlock();
    const unsubStats = lanClient.subscribeServerStats(setServerStats);

    const unsubLan = lanClient.subscribe((evt: LanServerEvent) => {
      if (evt.type !== 'RANKED_MATCH_FOUND' || lockedRef.current || finishedRef.current) return;
      const opp = evt.opponent;
      const oppRanked: RankedOpponent = {
        name: opp.username || opp.name,
        rp: opp.rankPoints,
        characterId: opp.characterId,
        skinId: opp.skinId,
        backgroundId: opp.backgroundId,
        targetWpm: opp.bestWpm || 60,
        league: evt.league,
      };
      const cfg: LanRoomConfig = {
        roomCode: evt.roomCode,
        role: evt.role,
        teamMode: '1v1',
        isRanked: true,
        myTeam: evt.myTeam,
        mySlotIndex: evt.mySlotIndex,
        league: evt.league,
        lang: evt.lang,
        totalRounds: evt.totalRounds,
        customSettings: evt.customSettings,
        initialAqua: evt.initialAqua,
        initialCoral: evt.initialCoral,
        opponentName: opp.username || opp.name,
        opponentAvatarId: opp.avatarId,
        opponentAvatarFrameId: opp.avatarFrameId,
        opponentAvatarBgColor: opp.avatarBgColor,
        opponentCustomAvatarDataUrl: opp.customAvatarDataUrl ?? null,
        opponentTitle: opp.title,
        opponentLevel: opp.level,
        opponentRankPoints: opp.rankPoints,
        opponentBestWpm: opp.bestWpm,
        opponentTotalWins: opp.totalWins,
        opponentCharacterId: opp.characterId,
        opponentSkinId: opp.skinId,
        opponentBackgroundId: opp.backgroundId,
      };
      lockedRef.current = true;
      matchedOpponentRef.current = oppRanked;
      matchedLanRef.current = cfg;
      setIsLiveMatch(true);
      setLiveOpponentMeta(opp);
      setMatchedLanConfig(cfg);
      setLockedOpponent(oppRanked);
      soundEngine.playMatchFound();
      revealTimerRef.current = setTimeout(() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFound(oppRanked, cfg);
        }
      }, REVEAL_HOLD_MS);
    });

    // Enter real-player Ranked 1v1 matchmaking queue
    void lanClient.joinRankedQueue({
      username: playerUsername,
      rankPoints: effectiveRp,
      level: profile.level,
      title: profile.title || profile.titleId || 'montir_baru',
      avatarId: playerAvatar,
      avatarFrameId: playerFrame,
      avatarBgColor: playerBgColor,
      customAvatarDataUrl: profile.customAvatarDataUrl ?? null,
      characterId: playerChar.id,
      skinId: playerSkin.id,
      backgroundId: effectiveBgId,
      lang,
      bestWpm: profile.bestWpm || 0,
      totalWins: profile.totalWins || 0,
    });

    const start = performance.now();
    const tickId = setInterval(() => {
      if (lockedRef.current || finishedRef.current) return;
      const elapsed = performance.now() - start;
      setElapsedMs(elapsed);
    }, 100);

    const cycleId = setInterval(() => {
      if (!lockedRef.current) {
        setCandidateIdx((idx) => (idx + 1) % SCAN_CANDIDATE_NAMES.length);
      }
    }, 300);

    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) return;
      if (e.key === 'Escape' && !lockedRef.current) {
        e.preventDefault();
        handleCancel();
      } else if ((e.key === ' ' || e.key === 'Enter') && lockedRef.current) {
        e.preventDefault();
        handleProceed();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      unsubStats();
      unsubLan();
      clearInterval(tickId);
      clearInterval(cycleId);
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
      window.removeEventListener('keydown', onKeyDown);
      if (!lockedRef.current) {
        lanClient.leaveRankedQueue();
      }
    };
  }, [
    effectiveBgId,
    effectiveRp,
    handleCancel,
    handleProceed,
    lang,
    onFound,
    playerAvatar,
    playerBgColor,
    playerChar.id,
    playerFrame,
    playerSkin.id,
    playerUsername,
    profile.bestWpm,
    profile.customAvatarDataUrl,
    profile.level,
    profile.title,
    profile.titleId,
    profile.totalWins,
  ]);

  // Auto-fallback to Calibration Bot at 18s unless user chose to keep waiting
  useEffect(() => {
    if (lockedRef.current || finishedRef.current || keepWaitingPast15s) return;
    if (elapsedMs >= BOT_AUTO_MS) {
      lockBotOpponent();
    }
  }, [elapsedMs, keepWaitingPast15s, lockBotOpponent]);

  const locked = Boolean(lockedOpponent);
  const searchWindowText =
    elapsedMs >= 10000
      ? lang === 'id'
        ? 'Semua RP'
        : 'Any RP'
      : elapsedMs >= 5000
      ? '±400 RP'
      : '±150 RP';

  const oppTier = useMemo(
    () => (lockedOpponent ? getRankedTier(lockedOpponent.rp) : null),
    [lockedOpponent]
  );
  const oppChar = useMemo(
    () =>
      lockedOpponent
        ? KEYBOARD_CHARACTERS.find((c) => c.id === lockedOpponent.characterId) ||
          KEYBOARD_CHARACTERS[1]
        : KEYBOARD_CHARACTERS[1],
    [lockedOpponent]
  );
  const oppSkin = useMemo(
    () =>
      lockedOpponent
        ? KEYBOARD_SKINS.find((s) => s.id === lockedOpponent.skinId) || KEYBOARD_SKINS[1]
        : KEYBOARD_SKINS[1],
    [lockedOpponent]
  );
  const oppDeskmat = useMemo(
    () => getDeskmatById(lockedOpponent?.backgroundId || 'polos_hitam'),
    [lockedOpponent?.backgroundId]
  );

  const progressPct = locked
    ? 100
    : Math.min(100, Math.round((elapsedMs / BOT_AUTO_MS) * 100));
  const timerSec = (Math.min(elapsedMs, 99900) / 1000).toFixed(1);
  const showBotChoice = !locked && elapsedMs >= BOT_OFFER_MS;

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 py-3 sm:px-4 sm:py-6 flex items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/80 lg:bg-[#11121F]/45" />
      </div>

      <div className="relative z-10 w-full max-w-[960px] pixel-panel p-2.5 sm:p-5 lg:p-6 space-y-2.5 sm:space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2F3454] pb-2 sm:pb-3">
          <TypaholicLogoPixel version="RANKED 1V1 // LIVE QUEUE" lang={lang} />
          <div className="flex items-center gap-2 flex-wrap">
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-keeb text-[10px] font-bold tabular-nums ${
                serverStats.connected
                  ? 'border-[#8CCF8A]/50 bg-[#142922] text-[#8CCF8A]'
                  : 'border-[#475569] bg-[#161925] text-[#F4EBDD]/70'
              }`}
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  serverStats.connected ? 'bg-[#8CCF8A] animate-pulse' : 'bg-[#64748B]'
                }`}
              />
              <span>
                {serverStats.connected
                  ? lang === 'id'
                    ? `${Math.max(1, serverStats.onlineCount)} Online · ${Math.max(1, serverStats.rankedQueueCount)} di Ranked`
                    : `${Math.max(1, serverStats.onlineCount)} Online · ${Math.max(1, serverStats.rankedQueueCount)} in Ranked`
                  : lang === 'id'
                  ? 'Offline · Bot Siaga'
                  : 'Offline · Bot Ready'}
              </span>
            </div>
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#8CCF8A]/45 bg-[#15281F] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#8CCF8A]">
              <Shield className="w-3.5 h-3.5" />
              <span>
                {lang === 'id' ? '0% Efek Skin & Deskmat' : '0% Skin & Deskmat Stats'}
              </span>
            </div>
            {!locked && (
              <button
                type="button"
                onClick={handleCancel}
                className="pixel-btn inline-flex items-center gap-1 rounded-lg bg-[#242740] px-3 py-1.5 font-mono-keeb text-[11px] font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer min-h-[38px]"
              >
                <X className="w-3.5 h-3.5" />
                <span><span className="hidden sm:inline">[ESC] </span>{lang === 'id' ? 'Batal' : 'Cancel'}</span>
              </button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-2 sm:gap-3 lg:gap-4 items-stretch">
          {/* LEFT: PLAYER PROFILE CARD */}
          <div
            className={`relative lg:col-span-5 rounded-2xl border-[3px] border-[#181822] p-2.5 sm:p-4 keeb-shadow flex flex-col justify-between gap-1.5 sm:gap-3 overflow-hidden ${activeDeskmat.cssClass}`}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
              <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="card" />
              <div className="absolute inset-0 bg-[#0E111B]/50" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <span className="sm:hidden inline-flex shrink-0">
                  <AvatarWithFrame
                    avatarId={playerAvatar}
                    customPhotoUrl={profile.customAvatarDataUrl}
                    frameId={playerFrame}
                    bgColor={playerBgColor}
                    rankPoints={effectiveRp}
                    size={32}
                  />
                </span>
                <span className="hidden sm:inline-flex shrink-0">
                  <AvatarWithFrame
                    avatarId={playerAvatar}
                    customPhotoUrl={profile.customAvatarDataUrl}
                    frameId={playerFrame}
                    bgColor={playerBgColor}
                    rankPoints={effectiveRp}
                    size={40}
                  />
                </span>
                <div className="min-w-0">
                  <div className="font-pixel text-[10px] text-[#57DCE0]">
                    {lang === 'id' ? 'PROFIL · KAMU' : 'YOUR PROFILE'}
                  </div>
                  <div className="font-display text-base sm:text-xl font-extrabold text-white truncate leading-tight">
                    {playerUsername}
                  </div>
                  <div className="font-mono-keeb text-[10px] sm:text-[11px] text-[#F5C84C] font-bold truncate">
                    Lv.{profile.level} · {playerTitle}
                  </div>
                </div>
              </div>

              <span
                className="inline-flex items-center gap-1 rounded-lg border-2 px-1.5 sm:px-2 py-0.5 sm:py-1 font-pixel text-[10px] shrink-0"
                style={{
                  backgroundColor: playerTier.bgColor,
                  color: playerTier.color,
                  borderColor: playerTier.borderColor,
                }}
              >
                <RankEmblemArt tierId={playerTier.id} size={14} />
                <span>
                  {playerTier.shortLabelI18n[lang]} · {effectiveRp} RP
                </span>
              </span>
            </div>

            <div className="relative z-10 flex lg:flex-col items-center gap-2">
              <div className="w-full max-w-[115px] sm:max-w-[160px] lg:max-w-[260px] shrink-0 mx-auto rounded-xl border border-[#181822] bg-[#111520]/85 p-1 sm:p-2">
                <KeyboardVisual
                  shape={playerChar.shape}
                  skin={playerSkin}
                  wpm={profile.bestWpm}
                  compact
                />
              </div>

              <div className="flex-1 min-w-0 lg:w-full flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 rounded-xl border border-[#181822] bg-[#141724]/90 px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono-keeb text-[10px] sm:text-[11px] tabular-nums">
                <span className="text-[#F4EBDD]/90 truncate">
                  <strong className="text-white">{playerChar.name}</strong> · {playerSkin.name}
                </span>
                <span className="text-[#57DCE0] font-bold shrink-0">
                  {lang === 'id' ? 'Rekor' : 'Best'} {profile.bestWpm || 0} WPM
                </span>
              </div>
            </div>
          </div>

          {/* CENTER: SLIM DIVIDER ON MOBILE / RADAR ON DESKTOP */}
          <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-2 py-0 lg:py-1">
            <div className="flex lg:hidden w-full h-8 items-center justify-center gap-2 px-2">
              <div className="flex-1 h-px bg-[#57DCE0]/40" />
              <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#57DCE0]/70 bg-[#0F131E] px-2.5 py-0.5 font-pixel text-[10px] text-[#57DCE0]">
                {locked ? (
                  <Swords className="w-3.5 h-3.5 text-[#F5C84C]" />
                ) : (
                  <Radar className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '2s' }} />
                )}
                <span className="text-white tabular-nums">{locked ? 'LOCKED' : `${timerSec}s`}</span>
              </div>
              <div className="flex-1 h-px bg-[#57DCE0]/40" />
            </div>

            <div className="hidden lg:flex relative h-20 w-20 rounded-full border-[3px] border-[#57DCE0]/70 bg-[#0F131E] items-center justify-center overflow-hidden shadow-[0_0_24px_rgba(87,220,224,0.22)]">
              <div className="absolute inset-3 rounded-full border border-[#57DCE0]/30" />
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#57DCE0]/25" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-[#57DCE0]/25" />
              {!locked ? (
                <div
                  className="absolute inset-0 animate-spin"
                  style={{
                    animationDuration: '1.25s',
                    background:
                      'conic-gradient(from 0deg, rgba(87,220,224,0.48) 0deg, rgba(87,220,224,0) 75deg, transparent 360deg)',
                  }}
                />
              ) : (
                <div className="absolute inset-0 bg-[#8CCF8A]/20 animate-pulse" />
              )}
              <div className="relative z-10 flex flex-col items-center">
                {locked ? (
                  <Swords className="w-7 h-7 text-[#F5C84C] animate-bounce" />
                ) : (
                  <Radar className="w-7 h-7 text-[#57DCE0]" />
                )}
              </div>
            </div>
            <span className="hidden lg:inline font-mono-keeb text-[11px] font-extrabold text-white tabular-nums">
              {timerSec}s
            </span>
          </div>

          {/* RIGHT: LIVE QUEUE -> MATCH LOCKED */}
          <div className="lg:col-span-5 flex flex-col">
            {!locked || !lockedOpponent || !oppTier ? (
              <div className="flex-1 rounded-2xl border-2 border-dashed border-[#57DCE0]/45 bg-[#151724] p-3 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-[10px] text-[#F5C84C]">
                    {lang === 'id'
                      ? `MENCARI PEMAIN (${searchWindowText})...`
                      : `FINDING PLAYER (${searchWindowText})...`}
                  </span>
                  <span className="font-mono-keeb text-xs font-bold text-[#57DCE0] animate-pulse">
                    {SCAN_CANDIDATE_NAMES[candidateIdx]}
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#2C3347] bg-[#1C2030] p-4 opacity-85">
                  <AvatarWithFrame avatarId="penguin_king" size={44} />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-36 rounded bg-[#2D354A] animate-pulse" />
                    <div className="h-2.5 w-48 rounded bg-[#242B3D] animate-pulse" />
                  </div>
                </div>

                <div className="rounded-xl border border-[#283044] bg-[#111520] px-3 py-2.5 text-xs font-mono-keeb text-[#F4EBDD]/75 space-y-1.5">
                  <div className="font-bold text-[#57DCE0]">
                    {lang === 'id'
                      ? `Mencari Pemain Asli (${searchWindowText})...`
                      : `Searching Real Player (${searchWindowText})...`}
                  </div>
                  <div>
                    {lang === 'id'
                      ? `Antrian Ranked: ${Math.max(1, serverStats.rankedQueueCount)} pemain · Bo3 · 45d`
                      : `Ranked Queue: ${Math.max(1, serverStats.rankedQueueCount)} players · Bo3 · 45s`}
                  </div>
                  <div className="text-[10px] text-[#F4EBDD]/55">
                    {lang === 'id'
                      ? '0–5d: ±150 RP · 5–10d: ±400 RP · 10d+: Semua RP'
                      : '0–5s: ±150 RP · 5–10s: ±400 RP · 10s+: Any RP'}
                  </div>
                </div>

                {showBotChoice && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={lockBotOpponent}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-3 py-2 font-pixel text-[10px] text-[#181822] hover:brightness-105 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'id' ? 'Lawan Bot Kalibrasi RP' : 'Play Calibration Bot'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setKeepWaitingPast15s(true)}
                      className="rounded-xl border-2 border-[#343B52] bg-[#202436] px-3 py-2 font-mono-keeb text-[10px] font-bold text-[#57DCE0] hover:border-[#57DCE0] cursor-pointer"
                    >
                      {keepWaitingPast15s
                        ? lang === 'id'
                          ? 'Tetap Menunggu...'
                          : 'Still Waiting...'
                        : lang === 'id'
                        ? 'Tunggu Pemain'
                        : 'Keep Waiting'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`relative flex-1 rounded-2xl border-[3px] p-2.5 sm:p-4 keeb-shadow flex flex-col justify-between gap-1.5 sm:gap-3 overflow-hidden animate-slide-up-fade ${oppDeskmat.cssClass} ${
                  isLiveMatch ? 'border-[#57DCE0]' : 'border-[#F5C84C]'
                }`}
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                  <DeskmatArtOverlay deskmatId={oppDeskmat.id} variant="card" />
                  <div className="absolute inset-0 bg-[#0F1B17]/55" />
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <span className="sm:hidden inline-flex shrink-0">
                      <AvatarWithFrame
                        avatarId={liveOpponentMeta?.avatarId || 'penguin_king'}
                        customPhotoUrl={liveOpponentMeta?.customAvatarDataUrl}
                        frameId={liveOpponentMeta?.avatarFrameId}
                        bgColor={liveOpponentMeta?.avatarBgColor}
                        rankPoints={lockedOpponent.rp}
                        size={32}
                      />
                    </span>
                    <span className="hidden sm:inline-flex shrink-0">
                      <AvatarWithFrame
                        avatarId={liveOpponentMeta?.avatarId || 'penguin_king'}
                        customPhotoUrl={liveOpponentMeta?.customAvatarDataUrl}
                        frameId={liveOpponentMeta?.avatarFrameId}
                        bgColor={liveOpponentMeta?.avatarBgColor}
                        rankPoints={lockedOpponent.rp}
                        size={40}
                      />
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`inline-flex items-center gap-1 font-pixel text-[10px] ${
                          isLiveMatch ? 'text-[#57DCE0]' : 'text-[#F5C84C]'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>
                          {isLiveMatch
                            ? 'PEMAIN ASLI · LIVE 1V1'
                            : 'BOT KALIBRASI'}
                        </span>
                      </div>
                      <div className="font-display text-base sm:text-xl font-extrabold text-white truncate leading-tight">
                        {lockedOpponent.name}
                      </div>
                      <div className="font-mono-keeb text-[10px] sm:text-[11px] text-[#F4EBDD]/85 truncate">
                        {isLiveMatch && liveOpponentMeta
                          ? `Lv.${liveOpponentMeta.level} · ${getTitleLabelById(liveOpponentMeta.title, lang)}`
                          : `${oppChar.name} · ${oppSkin.name}`}
                      </div>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 rounded-lg border-2 px-1.5 sm:px-2 py-0.5 sm:py-1 font-pixel text-[10px] shrink-0"
                    style={{
                      backgroundColor: oppTier.bgColor,
                      color: oppTier.color,
                      borderColor: oppTier.borderColor,
                    }}
                  >
                    <RankEmblemArt tierId={oppTier.id} size={14} />
                    <span>
                      {oppTier.shortLabelI18n[lang]} · {lockedOpponent.rp} RP
                    </span>
                  </span>
                </div>

                <div className="relative z-10 flex lg:flex-col items-center gap-2">
                  <div className="w-full max-w-[115px] sm:max-w-[160px] lg:max-w-[260px] shrink-0 mx-auto rounded-xl border border-[#181822] bg-[#12161E]/85 p-1 sm:p-2">
                    <KeyboardVisual
                      shape={oppChar.shape}
                      skin={oppSkin}
                      isRival
                      wpm={lockedOpponent.targetWpm}
                      compact
                    />
                  </div>

                  <div className="flex-1 min-w-0 lg:w-full flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 rounded-xl border border-[#181822] bg-[#141724]/90 px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono-keeb text-[10px] sm:text-[11px] tabular-nums">
                    <span style={{ color: oppDeskmat.accentColor }} className="font-bold truncate">
                      {oppDeskmat.name[lang]}
                    </span>
                    <span className="text-[#FF9159] font-bold shrink-0">
                      {isLiveMatch
                        ? `${oppChar.name} · ${oppSkin.name}`
                        : `Target ${lockedOpponent.targetWpm} WPM`}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Progress Bar */}
        <div className="sticky bottom-2 z-30 rounded-xl border border-[#343B52] bg-[#1E2130]/95 p-2 sm:p-0 sm:border-0 sm:bg-transparent sm:static space-y-2">
          <div className="relative h-3.5 rounded-lg border-2 border-[#181822] bg-[#12141E] overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                locked ? (isLiveMatch ? 'bg-[#57DCE0]' : 'bg-[#8CCF8A]') : 'bg-[#57DCE0]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
            <div className="absolute inset-0 hp-segments pointer-events-none" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-keeb text-[#F4EBDD]/75">
            <span>
              {locked
                ? isLiveMatch
                  ? lang === 'id'
                    ? `Pemain asli ditemukan! Room ${matchedLanConfig?.roomCode || ''} · Menyiapkan arena...`
                    : `Real player found! Room ${matchedLanConfig?.roomCode || ''} · Entering arena...`
                  : lang === 'id'
                  ? 'Bot Kalibrasi siap! Menyiapkan arena duel Ranked...'
                  : 'Calibration Bot ready! Entering Ranked Face-Off...'
                : keepWaitingPast15s
                ? lang === 'id'
                  ? 'Terus memindai pemain asli online...'
                  : 'Continuing to scan for live players...'
                : lang === 'id'
                ? 'Menghubungkan antrian Ranked global...'
                : 'Matching in live Ranked queue...'}
            </span>
            {locked ? (
              <button
                type="button"
                onClick={handleProceed}
                className="pixel-btn w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#78C87A] px-3.5 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer min-h-[38px]"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span className="hidden md:inline">[SPACE] {lang === 'id' ? 'Lewati' : 'Skip'}</span>
                <span className="md:hidden">{lang === 'id' ? 'Lewati' : 'Skip'}</span>
              </button>
            ) : (
              !showBotChoice && (
                <button
                  type="button"
                  onClick={lockBotOpponent}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#343B52] bg-[#202436] px-2.5 py-1 font-mono-keeb text-[10px] text-[#F5C84C] hover:border-[#F5C84C] cursor-pointer"
                >
                  <Bot className="w-3 h-3" />
                  <span>{lang === 'id' ? 'Pakai Bot Sekarang' : 'Match Bot Now'}</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
