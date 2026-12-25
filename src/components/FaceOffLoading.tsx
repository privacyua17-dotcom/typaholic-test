import React, { useEffect, useState } from 'react';
import { getCharacterBalance } from '../data/balance';
import {
  BOSS_BLINDS,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
  getStageLabel,
  playerBlockHps,
  rivalBlockHps,
} from '../data/catalog';
import {
  DESKMATS,
  getDeskmatByCssClass,
  getDeskmatById,
  getDeskmatMaterialBadgeStyle,
} from '../data/deskmats';
import { DEFAULT_RANK_POINTS, getRankedTier } from '../data/ranked';
import {
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  formatMatchFormatShort,
  normalizeMatchCustomSettings,
} from '../data/matchRules';
import { getCompendiumStats, getPlayerTitleLabel, getTitleLabelById } from '../data/titles';
import { soundEngine } from '../engine/audio';
import { lanClient, LanServerEvent } from '../engine/lanClient';
import { draftRivalArtisans, get2v2SquadProfiles, getRivalProfile } from '../engine/rivalAI';
import {
  ArenaBackgroundId,
  ArtisanItem,
  BossBlindId,
  GameMode,
  KeyboardSkin,
  LAN_EMOTES,
  LanAvatarId,
  LanEmoteId,
  LanRoomConfig,
  Language,
  LeagueId,
  MatchCustomSettings,
  PlayerProfile,
  RankedOpponent,
} from '../types/game';
import { AvatarWithFrame } from './AvatarWithFrame';
import { MascotPixel, TypaholicLogoPixel } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { SkillCardArt } from './SkillCardArt';
import { RankEmblemArt } from './assets/RankEmblemArt';
import { AlertTriangle, Award, BookOpen, Swords, Trophy, Users, Zap } from 'lucide-react';

export interface FaceOffLoadingProps {
  round: number;
  totalRounds: number;
  mode: GameMode;
  league: LeagueId;
  lang: Language;
  skin: KeyboardSkin;
  backgroundCssClass: string;
  playerBackgroundId?: ArenaBackgroundId;
  rivalBackgroundId?: ArenaBackgroundId;
  artisans: ArtisanItem[];
  bossBlind: BossBlindId | null;
  maxHpBonusPct: number;
  profile: PlayerProfile;
  lanRoom: LanRoomConfig | null;
  rankedOpponent?: RankedOpponent | null;
  customSettings?: MatchCustomSettings;
  onReady: () => void;
}

export const FaceOffLoading: React.FC<FaceOffLoadingProps> = ({
  round,
  totalRounds,
  mode,
  league,
  lang,
  skin,
  backgroundCssClass,
  playerBackgroundId,
  rivalBackgroundId,
  artisans,
  bossBlind,
  maxHpBonusPct,
  profile,
  lanRoom,
  rankedOpponent = null,
  customSettings: customSettingsProp,
  onReady,
}) => {
  const [progress, setProgress] = useState(0);
  const [emoteCooldownUntil, setEmoteCooldownUntil] = useState(0);
  const [playerEmote, setPlayerEmote] = useState<{
    id: string;
    emoteId: LanEmoteId;
    senderName: string;
  } | null>(null);
  const [rivalEmote, setRivalEmote] = useState<{
    id: string;
    emoteId: LanEmoteId;
    senderName: string;
  } | null>(null);
  const readyFiredRef = React.useRef(false);
  const emoteCooldownRef = React.useRef(0);
  const triggerReady = React.useCallback(() => {
    if (readyFiredRef.current) return;
    readyFiredRef.current = true;
    onReady();
  }, [onReady]);

  const stage = Math.max(1, round);
  const is2v2 = mode === 'team_2v2' || mode === 'lan_2v2';
  const isLan =
    mode === 'lan_duel' ||
    mode === 'lan_2v2' ||
    (mode === 'ranked_1v1' && Boolean(lanRoom));
  const isRanked = mode === 'ranked_1v1';
  const isBossStage = mode === 'solo_roguelike' && stage % 3 === 0;

  const { discoveredCount, totalCatalogCount } = getCompendiumStats(profile);

  // Player 1 identity
  const playerUsername = profile.username?.trim() || 'Montir';
  const playerAvatar: LanAvatarId =
    profile.avatarId || profile.avatarVariant || 'cat_cool';
  const playerTitle = getPlayerTitleLabel(profile, lang);
  const playerRp = profile.rankPoints ?? DEFAULT_RANK_POINTS;
  const playerTier = getRankedTier(playerRp);

  const effectiveSettings =
    isLan && lanRoom?.customSettings
      ? normalizeMatchCustomSettings(lanRoom.customSettings)
      : isRanked || mode === 'solo_roguelike'
      ? DEFAULT_MATCH_CUSTOM_SETTINGS
      : normalizeMatchCustomSettings(customSettingsProp);
  const myLanTeam = lanRoom?.myTeam || 'aqua';

  const charBal = getCharacterBalance(profile.equippedCharacter);
  const hasKonslet = artisans.some((a) => a.id === 'kabel_konslet');
  const pCap = playerBlockHps(
    stage,
    effectiveSettings.allowCharPassives ? charBal.hpMult : 1.0,
    hasKonslet,
    maxHpBonusPct,
    is2v2
  );
  const rCap = rivalBlockHps(stage, league, is2v2);
  const hpScale = effectiveSettings.hpScalePct / 100;
  const initMyTeam =
    isLan && lanRoom?.initialAqua && lanRoom?.initialCoral
      ? myLanTeam === 'aqua'
        ? lanRoom.initialAqua
        : lanRoom.initialCoral
      : null;
  const initOppTeam =
    isLan && lanRoom?.initialAqua && lanRoom?.initialCoral
      ? myLanTeam === 'aqua'
        ? lanRoom.initialCoral
        : lanRoom.initialAqua
      : null;
  const p1Side = initMyTeam ? initMyTeam.leftMax : Math.max(25, Math.round(pCap.leftMax * hpScale));
  const p1Main = initMyTeam ? initMyTeam.mainMax : Math.max(40, Math.round(pCap.mainMax * hpScale));
  const p2Side = initOppTeam ? initOppTeam.leftMax : Math.max(25, Math.round(rCap.leftMax * hpScale));
  const p2Main = initOppTeam ? initOppTeam.mainMax : Math.max(40, Math.round(rCap.mainMax * hpScale));

  const playerChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
    KEYBOARD_CHARACTERS[0];
  const rivalChar =
    (isLan && lanRoom?.opponentCharacterId
      ? KEYBOARD_CHARACTERS.find((c) => c.id === lanRoom.opponentCharacterId)
      : isRanked && rankedOpponent
      ? KEYBOARD_CHARACTERS.find((c) => c.id === rankedOpponent.characterId)
      : undefined) ||
    KEYBOARD_CHARACTERS[(stage + 1) % KEYBOARD_CHARACTERS.length] ||
    KEYBOARD_CHARACTERS[1];
  const rivalSkin =
    (isLan && lanRoom?.opponentSkinId
      ? KEYBOARD_SKINS.find((s) => s.id === lanRoom.opponentSkinId)
      : isRanked && rankedOpponent
      ? KEYBOARD_SKINS.find((s) => s.id === rankedOpponent.skinId)
      : undefined) ||
    KEYBOARD_SKINS.find((s) => s.id === rivalChar.skinId) ||
    KEYBOARD_SKINS[1];

  const playerDeskmat = playerBackgroundId
    ? getDeskmatById(playerBackgroundId)
    : getDeskmatByCssClass(backgroundCssClass);
  const rivalDeskmat = rivalBackgroundId
    ? getDeskmatById(rivalBackgroundId)
    : isRanked && rankedOpponent
    ? getDeskmatById(rankedOpponent.backgroundId)
    : DESKMATS[(stage + 2) % DESKMATS.length];
  const p1MainAdjusted = initMyTeam
    ? p1Main
    : Math.max(40, Math.round(p1Main * playerDeskmat.materialMods.mainHpMult));

  const rivalAi = getRivalProfile(
    round,
    mode,
    league,
    isRanked && rankedOpponent
      ? { name: rankedOpponent.name, targetWpm: rankedOpponent.targetWpm }
      : undefined
  );
  const squad2v2 = get2v2SquadProfiles(round, league);
  const rivalArtisans = isLan || isRanked ? [] : draftRivalArtisans(stage);

  // Partner identity (2v2)
  const partnerChar =
    (isLan && lanRoom?.partnerCharacterId
      ? KEYBOARD_CHARACTERS.find((c) => c.id === lanRoom.partnerCharacterId)
      : undefined) ||
    KEYBOARD_CHARACTERS[(stage + 2) % KEYBOARD_CHARACTERS.length] ||
    KEYBOARD_CHARACTERS[2];
  const partnerSkin =
    (isLan && lanRoom?.partnerSkinId
      ? KEYBOARD_SKINS.find((s) => s.id === lanRoom.partnerSkinId)
      : undefined) ||
    KEYBOARD_SKINS.find((s) => s.id === partnerChar.skinId) ||
    KEYBOARD_SKINS[2];
  const partnerDeskmat =
    isLan && lanRoom?.partnerBackgroundId
      ? getDeskmatById(lanRoom.partnerBackgroundId)
      : DESKMATS[(stage + 1) % DESKMATS.length];
  const partnerName =
    isLan && lanRoom?.partnerName ? lanRoom.partnerName : squad2v2.partner.name;
  const partnerAvatar: LanAvatarId =
    (isLan && lanRoom?.partnerAvatarId) || 'cat_happy';
  const partnerLevel =
    isLan && typeof lanRoom?.partnerLevel === 'number'
      ? lanRoom.partnerLevel
      : Math.max(1, profile.level);
  const partnerTitle =
    isLan && lanRoom?.partnerTitle
      ? getTitleLabelById(lanRoom.partnerTitle, lang)
      : lang === 'id'
      ? 'Rekan Bengkel'
      : 'Workshop Ally';
  const partnerRp =
    isLan && typeof lanRoom?.partnerRankPoints === 'number'
      ? lanRoom.partnerRankPoints
      : Math.max(100, playerRp - 40);
  const partnerTier = getRankedTier(partnerRp);
  const partnerWpm =
    isLan && typeof lanRoom?.partnerBestWpm === 'number'
      ? lanRoom.partnerBestWpm
      : squad2v2.partner.baseWpm;
  const partnerWins =
    isLan && typeof lanRoom?.partnerTotalWins === 'number'
      ? lanRoom.partnerTotalWins
      : Math.max(3, stage * 2);
  const partnerCodex = Math.min(totalCatalogCount, Math.max(4, Math.round(discoveredCount * 0.8)));

  // Rival 1 identity
  const rival1Name =
    isLan && lanRoom
      ? lanRoom.opponentName
      : isRanked && rankedOpponent
      ? rankedOpponent.name
      : is2v2
      ? squad2v2.rival1.name
      : rivalAi.name;
  const rival1Avatar: LanAvatarId =
    (isLan && lanRoom?.opponentAvatarId) || (isBossStage ? 'penguin_king' : 'cat_glitch');
  const rival1Level =
    isLan && typeof lanRoom?.opponentLevel === 'number'
      ? lanRoom.opponentLevel
      : Math.max(1, stage + (league === 'pro' ? 6 : league === 'standard' ? 3 : 1));
  const rival1Title =
    isLan && lanRoom?.opponentTitle
      ? getTitleLabelById(lanRoom.opponentTitle, lang)
      : isBossStage
      ? lang === 'id'
        ? 'Anomali Boss Bengkel'
        : 'Workshop Boss Anomaly'
      : isRanked
      ? lang === 'id'
        ? 'Penantang Kompetitif'
        : 'Ranked Challenger'
      : lang === 'id'
      ? 'Montir Penantang'
      : 'Arena Tinkerer';
  const rival1Rp =
    isLan && typeof lanRoom?.opponentRankPoints === 'number'
      ? lanRoom.opponentRankPoints
      : rankedOpponent?.rp ??
        Math.max(
          100,
          (league === 'pro' ? 1150 : league === 'standard' ? 620 : 280) + stage * 55
        );
  const rival1Tier = getRankedTier(rival1Rp);
  const rival1Wpm =
    isLan && typeof lanRoom?.opponentBestWpm === 'number'
      ? lanRoom.opponentBestWpm
      : is2v2
      ? squad2v2.rival1.baseWpm
      : rivalAi.baseWpm;
  const rival1Wins =
    isLan && typeof lanRoom?.opponentTotalWins === 'number'
      ? lanRoom.opponentTotalWins
      : Math.max(2, stage * 3 + (league === 'pro' ? 8 : 2));
  const rival1Codex = Math.min(totalCatalogCount, 5 + stage * 2);

  // Rival 2 identity (2v2)
  const rival2Char =
    (isLan && lanRoom?.rival2CharacterId
      ? KEYBOARD_CHARACTERS.find((c) => c.id === lanRoom.rival2CharacterId)
      : undefined) ||
    KEYBOARD_CHARACTERS[(stage + 4) % KEYBOARD_CHARACTERS.length] ||
    KEYBOARD_CHARACTERS[3];
  const rival2Skin =
    (isLan && lanRoom?.rival2SkinId
      ? KEYBOARD_SKINS.find((s) => s.id === lanRoom.rival2SkinId)
      : undefined) ||
    KEYBOARD_SKINS.find((s) => s.id === rival2Char.skinId) ||
    KEYBOARD_SKINS[3];
  const rival2Deskmat =
    isLan && lanRoom?.rival2BackgroundId
      ? getDeskmatById(lanRoom.rival2BackgroundId)
      : DESKMATS[(stage + 3) % DESKMATS.length];
  const rival2Name =
    isLan && lanRoom?.rival2Name ? lanRoom.rival2Name : squad2v2.rival2.name;
  const rival2Avatar: LanAvatarId =
    (isLan && lanRoom?.rival2AvatarId) || 'penguin_king';
  const rival2Level =
    isLan && typeof lanRoom?.rival2Level === 'number'
      ? lanRoom.rival2Level
      : Math.max(1, stage + 2);
  const rival2Title =
    isLan && lanRoom?.rival2Title
      ? getTitleLabelById(lanRoom.rival2Title, lang)
      : lang === 'id'
      ? 'Rekanan Tim Coral'
      : 'Coral Squad Ally';
  const rival2Rp =
    isLan && typeof lanRoom?.rival2RankPoints === 'number'
      ? lanRoom.rival2RankPoints
      : Math.max(100, rival1Rp - 35);
  const rival2Tier = getRankedTier(rival2Rp);
  const rival2Wpm =
    isLan && typeof lanRoom?.rival2BestWpm === 'number'
      ? lanRoom.rival2BestWpm
      : squad2v2.rival2.baseWpm;
  const rival2Wins =
    isLan && typeof lanRoom?.rival2TotalWins === 'number'
      ? lanRoom.rival2TotalWins
      : Math.max(2, stage * 2);
  const rival2Codex = Math.min(totalCatalogCount, 4 + stage * 2);

  const bossInfo = isBossStage && bossBlind ? BOSS_BLINDS.find((b) => b.id === bossBlind) : null;

  const formatTag = formatMatchFormatShort(effectiveSettings, lang);
  const stageLabel =
    mode === 'solo_roguelike'
      ? getStageLabel(round, lang)
      : isRanked
      ? `RANKED 1V1 · Bo3 · 0% STAT SKIN`
      : is2v2
      ? `2V2 SQUAD · ${lang === 'id' ? 'RONDE' : 'ROUND'} ${round} · ${formatTag}`
      : totalRounds === 0
      ? `${lang === 'id' ? 'TAHAP' : 'STAGE'} ${round} · ENDLESS`
      : `${lang === 'id' ? 'RONDE' : 'ROUND'} ${round} · ${formatTag}`;

  const triggerEmoteBubble = React.useCallback(
    (emoteId: LanEmoteId, senderName: string, side: 'player' | 'rival') => {
      const bubble = {
        id: `fe_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        emoteId,
        senderName,
      };
      soundEngine.playKeystroke(4);
      if (side === 'player') {
        setPlayerEmote(bubble);
        setTimeout(() => {
          setPlayerEmote((cur) => (cur?.id === bubble.id ? null : cur));
        }, 2800);
      } else {
        setRivalEmote(bubble);
        setTimeout(() => {
          setRivalEmote((cur) => (cur?.id === bubble.id ? null : cur));
        }, 2800);
      }
    },
    []
  );

  const sendFaceOffEmote = React.useCallback(
    (emoteId: LanEmoteId) => {
      if (!isLan) return;
      const now = Date.now();
      if (now < emoteCooldownRef.current) return;
      const cd = now + 3000;
      emoteCooldownRef.current = cd;
      setEmoteCooldownUntil(cd);
      lanClient.send({ type: 'EMOTE', emoteId });
      triggerEmoteBubble(emoteId, playerUsername, 'player');
      setTimeout(() => {
        if (Date.now() >= emoteCooldownRef.current) {
          setEmoteCooldownUntil(0);
        }
      }, 3050);
    },
    [isLan, playerUsername, triggerEmoteBubble]
  );

  useEffect(() => {
    if (!isLan) return;
    const unsub = lanClient.subscribe((evt: LanServerEvent) => {
      if (evt.type === 'EMOTE') {
        const sameTeam = evt.fromTeam === myLanTeam;
        triggerEmoteBubble(
          evt.emoteId,
          evt.fromName || (sameTeam ? partnerName : rival1Name),
          sameTeam ? 'player' : 'rival'
        );
      }
    });
    return () => unsub();
  }, [isLan, myLanTeam, partnerName, rival1Name, triggerEmoteBubble]);

  useEffect(() => {
    soundEngine.unlock();
    soundEngine.startBgm('faceoff');

    const start = performance.now();
    const duration = 2600;
    const id = setInterval(() => {
      const pct = Math.min(100, ((performance.now() - start) / duration) * 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(id);
        triggerReady();
      }
    }, 40);

    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (isLan) {
        if (e.key === 'F1') {
          e.preventDefault();
          sendFaceOffEmote('gg');
          return;
        }
        if (e.key === 'F2') {
          e.preventDefault();
          sendFaceOffEmote('fast');
          return;
        }
        if (e.key === 'F3') {
          e.preventDefault();
          sendFaceOffEmote('ouch');
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          sendFaceOffEmote('wink');
          return;
        }
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundEngine.playKeystroke(3);
        triggerReady();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [isLan, sendFaceOffEmote, triggerReady]);

  const renderStatStrip = (wpm: number, wins: number, codexCount: number) => (
    <div className="relative z-10 grid grid-cols-3 gap-1.5 rounded-lg border border-[#181822] bg-[#111520]/90 px-2 py-1 font-mono-keeb text-[10px] tabular-nums">
      <div className="flex items-center gap-1 text-[#57DCE0] truncate">
        <Zap className="w-3 h-3 shrink-0" />
        <span className="truncate font-bold">{wpm} WPM</span>
      </div>
      <div className="flex items-center justify-center gap-1 text-[#F5C84C] truncate">
        <Trophy className="w-3 h-3 shrink-0" />
        <span className="truncate font-bold">
          {wins} {lang === 'id' ? 'Menang' : 'Wins'}
        </span>
      </div>
      <div className="flex items-center justify-end gap-1 text-[#8CCF8A] truncate">
        <BookOpen className="w-3 h-3 shrink-0" />
        <span className="truncate font-bold">
          {codexCount}/{totalCatalogCount}
        </span>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen w-full ${playerDeskmat.cssClass} px-2.5 py-3 sm:px-4 sm:py-6 flex items-center justify-center`}
    >
      <div className="w-full max-w-[1140px] pixel-panel p-2.5 sm:p-5 lg:p-6 space-y-2 sm:space-y-4">
        {/* Top Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-3 border-b-2 border-[#323246] pb-2 sm:pb-3">
          <TypaholicLogoPixel version="v0.7.0 // KEYCAP SIEGE" lang={lang} />
          <div className="text-right space-y-1">
            <div className="inline-block rounded-md border-2 border-[#181822] bg-[#F5C84C] px-2.5 sm:px-3 py-0.5 sm:py-1 font-pixel text-[10px] sm:text-xs text-[#181822]">
              {stageLabel} · {league.toUpperCase()}
            </div>
            <div className="font-pixel text-xs sm:text-base text-white">
              {lang === 'id' ? 'SIAPKAN JARI DI HOME ROW!' : 'FINGERS ON HOME ROW!'}
            </div>
          </div>
        </div>

        {/* VS Split Cards: 4 individual cards in 2v2 mode, 2 cards in 1v1 */}
        {is2v2 ? (
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-2.5 sm:gap-4 items-stretch">
            {/* TIM AQUA (Player 1 + Player 2 Partner) */}
            <div className="relative lg:col-span-5 animate-faceoff-left rounded-2xl border-[3px] border-[#57DCE0] bg-[#14252C]/90 p-2.5 sm:p-3.5 keeb-shadow flex flex-col justify-between gap-2 sm:gap-3">
              {playerEmote && (() => {
                const def = LAN_EMOTES.find((d) => d.id === playerEmote.emoteId) || LAN_EMOTES[0];
                return (
                  <div
                    className="pointer-events-none absolute -top-4 left-4 z-30 flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#1D2030] px-2.5 py-1 shadow-[0_6px_16px_rgba(0,0,0,0.45)] animate-slide-up-fade"
                    style={{ borderColor: def.color }}
                  >
                    <MascotPixel variant={def.variant === 'cat_stretch' ? 'cat_cool' : def.variant} size={22} />
                    <span className="font-pixel text-[10px]" style={{ color: def.color }}>
                      {def.label[lang]}
                    </span>
                    <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                      {playerEmote.senderName}
                    </span>
                  </div>
                );
              })()}
              <div className="flex items-center justify-between gap-2 border-b border-[#57DCE0]/30 pb-2">
                <span className="inline-flex items-center gap-1.5 font-pixel text-xs text-[#57DCE0]">
                  <Users className="w-4 h-4" />
                  <span>{lang === 'id' ? 'TIM AQUA · SKUAD KAMU' : 'TEAM AQUA · YOUR SQUAD'}</span>
                </span>
                <span className="font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/80">
                  {lang === 'id' ? `PCB BERSAMA ${p1MainAdjusted} HP` : `SHARED PCB ${p1MainAdjusted} HP`}
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {/* Player 1 Individual Card */}
                <div
                  className={`relative rounded-xl border-2 border-[#181822] p-3 flex flex-col gap-2 overflow-hidden ${playerDeskmat.cssClass}`}
                  style={{ boxShadow: `inset 0 0 0 2px ${playerDeskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <DeskmatArtOverlay deskmatId={playerDeskmat.id} variant="card" />
                    <div className="absolute inset-0 bg-[#0D101A]/40" />
                  </div>
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="sm:hidden inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={playerAvatar}
                          customPhotoUrl={profile.customAvatarDataUrl}
                          frameId={profile.avatarFrameId}
                          bgColor={profile.avatarBgColor}
                          rankPoints={playerRp}
                          size={32}
                        />
                      </span>
                      <span className="hidden sm:inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={playerAvatar}
                          customPhotoUrl={profile.customAvatarDataUrl}
                          frameId={profile.avatarFrameId}
                          bgColor={profile.avatarBgColor}
                          rankPoints={playerRp}
                          size={40}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-[#57DCE0]">
                          {lang === 'id' ? 'P1 · KAMU (JALUR 1)' : 'P1 · YOU (TRACK 1)'}
                        </div>
                        <div className="font-display text-base font-extrabold text-white truncate leading-tight">
                          {playerUsername}
                        </div>
                        <div className="font-mono-keeb text-[10px] text-[#F5C84C] font-bold truncate">
                          Lv.{profile.level} · {playerTitle}
                        </div>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                      style={{
                        backgroundColor: playerTier.bgColor,
                        color: playerTier.color,
                        borderColor: playerTier.borderColor,
                      }}
                    >
                      <RankEmblemArt tierId={playerTier.id} size={13} />
                      <span>
                        {playerTier.shortLabelI18n[lang]} · {playerRp} RP
                      </span>
                    </span>
                  </div>

                  {renderStatStrip(profile.bestWpm || 0, profile.totalWins || 0, discoveredCount)}

                  <div className="relative z-10 w-full max-w-[115px] sm:max-w-[230px] mx-auto">
                    <KeyboardVisual
                      shape={playerChar.shape}
                      skin={skin}
                      wpm={profile.bestWpm}
                      compact
                    />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 rounded-lg border border-[#181822] bg-[#121521]/90 px-2 py-1 font-mono-keeb text-[10px]">
                    <span className="truncate text-[#F4EBDD]/90">
                      <strong className="text-white">{playerChar.name}</strong> ·{' '}
                      <span className="text-[#57DCE0]">{skin.name}</span> ·{' '}
                      <span className="text-[#F5C84C]">{playerChar.traitTitle[lang]}</span>
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-[#181822] shrink-0"
                      style={{ backgroundColor: playerDeskmat.accentColor }}
                    >
                      {playerDeskmat.name[lang]} · {playerDeskmat.materialLabel[lang]}
                    </span>
                  </div>
                </div>

                {/* Player 2 Partner Individual Card */}
                <div
                  className={`relative rounded-xl border-2 border-[#181822] p-3 flex flex-col gap-2 overflow-hidden ${partnerDeskmat.cssClass}`}
                  style={{ boxShadow: `inset 0 0 0 2px ${partnerDeskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <DeskmatArtOverlay deskmatId={partnerDeskmat.id} variant="card" />
                    <div className="absolute inset-0 bg-[#0D101A]/40" />
                  </div>
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="sm:hidden inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={partnerAvatar}
                          customPhotoUrl={isLan ? lanRoom?.partnerCustomAvatarDataUrl : null}
                          frameId={isLan ? lanRoom?.partnerAvatarFrameId : undefined}
                          bgColor={isLan ? lanRoom?.partnerAvatarBgColor : undefined}
                          rankPoints={partnerRp}
                          size={32}
                        />
                      </span>
                      <span className="hidden sm:inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={partnerAvatar}
                          customPhotoUrl={isLan ? lanRoom?.partnerCustomAvatarDataUrl : null}
                          frameId={isLan ? lanRoom?.partnerAvatarFrameId : undefined}
                          bgColor={isLan ? lanRoom?.partnerAvatarBgColor : undefined}
                          rankPoints={partnerRp}
                          size={40}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-[#8CCF8A]">
                          {isLan ? 'P2 · PARTNER LAN' : 'P2 · PARTNER AI'}{' '}
                          {lang === 'id' ? '(JALUR 3)' : '(TRACK 3)'}
                        </div>
                        <div className="font-display text-base font-extrabold text-white truncate leading-tight">
                          {partnerName}
                        </div>
                        <div className="font-mono-keeb text-[10px] text-[#F5C84C] font-bold truncate">
                          Lv.{partnerLevel} · {partnerTitle}
                        </div>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                      style={{
                        backgroundColor: partnerTier.bgColor,
                        color: partnerTier.color,
                        borderColor: partnerTier.borderColor,
                      }}
                    >
                      <RankEmblemArt tierId={partnerTier.id} size={13} />
                      <span>
                        {partnerTier.shortLabelI18n[lang]} · {partnerRp} RP
                      </span>
                    </span>
                  </div>

                  {renderStatStrip(partnerWpm, partnerWins, partnerCodex)}

                  <div className="relative z-10 w-full max-w-[115px] sm:max-w-[230px] mx-auto">
                    <KeyboardVisual
                      shape={partnerChar.shape}
                      skin={partnerSkin}
                      wpm={isLan ? 0 : squad2v2.partner.baseWpm}
                      compact
                    />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 rounded-lg border border-[#181822] bg-[#121521]/90 px-2 py-1 font-mono-keeb text-[10px]">
                    <span className="truncate text-[#F4EBDD]/90">
                      <strong className="text-white">{partnerChar.name}</strong> ·{' '}
                      <span className="text-[#8CCF8A]">{partnerSkin.name}</span> ·{' '}
                      <span className="text-[#F5C84C]">{partnerChar.traitTitle[lang]}</span>
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-[#181822] shrink-0"
                      style={{ backgroundColor: partnerDeskmat.accentColor }}
                    >
                      {partnerDeskmat.name[lang]} · {partnerDeskmat.materialLabel[lang]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Team Aqua Skill Squad */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#181822]/85 p-2 flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#F5C84C] shrink-0">
                  {lang === 'id' ? 'MOD BENGKEL:' : 'SKILL SQUAD:'}
                </span>
                {artisans.length > 0 ? (
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {artisans.map((art) => (
                      <div key={art.id} title={art.name}>
                        <SkillCardArt artId={art.id} size={26} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/60">
                    {lang === 'id' ? 'Polos (Siap Rakit)' : 'Stock Build'}
                  </span>
                )}
              </div>
            </div>

            {/* Center VS Emblem (slim divider bar on mobile) */}
            <div className="lg:col-span-1 flex lg:flex-col items-center justify-center py-0 lg:py-1 gap-1.5">
              <div className="flex lg:hidden w-full h-8 items-center justify-center gap-2 px-2">
                <div className="flex-1 h-px bg-[#F5C84C]/50" />
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#181822] bg-[#F5C84C] px-3 py-0.5 font-pixel text-[10px] text-[#181822]">
                  <Swords className="w-3.5 h-3.5" />
                  2V2
                </span>
                <div className="flex-1 h-px bg-[#F5C84C]/50" />
              </div>
              <div className="hidden lg:flex h-12 w-12 rounded-xl border-[3px] border-[#181822] bg-[#F5C84C] items-center justify-center keeb-shadow-sm">
                <Swords className="w-6 h-6 text-[#181822]" />
              </div>
              <span className="hidden lg:inline font-pixel text-xs text-[#F5C84C]">2V2</span>
            </div>

            {/* TIM CORAL (Rival 1 + Rival 2) */}
            <div className="relative lg:col-span-5 animate-faceoff-right rounded-2xl border-[3px] border-[#FF5559] bg-[#2D1820]/90 p-2.5 sm:p-3.5 keeb-shadow flex flex-col justify-between gap-2 sm:gap-3">
              {rivalEmote && (() => {
                const def = LAN_EMOTES.find((d) => d.id === rivalEmote.emoteId) || LAN_EMOTES[0];
                return (
                  <div
                    className="pointer-events-none absolute -top-4 right-4 z-30 flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#1D2030] px-2.5 py-1 shadow-[0_6px_16px_rgba(0,0,0,0.45)] animate-slide-up-fade"
                    style={{ borderColor: def.color }}
                  >
                    <MascotPixel variant={def.variant === 'cat_stretch' ? 'cat_cool' : def.variant} size={22} />
                    <span className="font-pixel text-[10px]" style={{ color: def.color }}>
                      {def.label[lang]}
                    </span>
                    <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                      {rivalEmote.senderName}
                    </span>
                  </div>
                );
              })()}
              <div className="flex items-center justify-between gap-2 border-b border-[#FF5559]/30 pb-2">
                <span className="inline-flex items-center gap-1.5 font-pixel text-xs text-[#FF5559]">
                  <Users className="w-4 h-4" />
                  <span>{lang === 'id' ? 'TIM CORAL · LAWAN' : 'TEAM CORAL · RIVALS'}</span>
                </span>
                <span className="font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/80">
                  {lang === 'id' ? `PCB BERSAMA ${p2Main} HP` : `SHARED PCB ${p2Main} HP`}
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {/* Rival 1 Individual Card */}
                <div
                  className={`relative rounded-xl border-2 border-[#181822] p-3 flex flex-col gap-2 overflow-hidden ${rivalDeskmat.cssClass}`}
                  style={{ boxShadow: `inset 0 0 0 2px ${rivalDeskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <DeskmatArtOverlay deskmatId={rivalDeskmat.id} variant="card" />
                    <div className="absolute inset-0 bg-[#1B0F14]/45" />
                  </div>
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="sm:hidden inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={rival1Avatar}
                          customPhotoUrl={isLan ? lanRoom?.opponentCustomAvatarDataUrl : null}
                          frameId={isLan ? lanRoom?.opponentAvatarFrameId : undefined}
                          bgColor={isLan ? lanRoom?.opponentAvatarBgColor : undefined}
                          rankPoints={rival1Rp}
                          size={32}
                        />
                      </span>
                      <span className="hidden sm:inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={rival1Avatar}
                          customPhotoUrl={isLan ? lanRoom?.opponentCustomAvatarDataUrl : null}
                          frameId={isLan ? lanRoom?.opponentAvatarFrameId : undefined}
                          bgColor={isLan ? lanRoom?.opponentAvatarBgColor : undefined}
                          rankPoints={rival1Rp}
                          size={40}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-[#FF5559]">
                          {isLan ? 'RIVAL 1 · LAN' : 'RIVAL 1 · AI'}
                        </div>
                        <div className="font-display text-base font-extrabold text-white truncate leading-tight">
                          {rival1Name}
                        </div>
                        <div className="font-mono-keeb text-[10px] text-[#F5C84C] font-bold truncate">
                          Lv.{rival1Level} · {rival1Title}
                        </div>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                      style={{
                        backgroundColor: rival1Tier.bgColor,
                        color: rival1Tier.color,
                        borderColor: rival1Tier.borderColor,
                      }}
                    >
                      <RankEmblemArt tierId={rival1Tier.id} size={13} />
                      <span>
                        {rival1Tier.shortLabelI18n[lang]} · {rival1Rp} RP
                      </span>
                    </span>
                  </div>

                  {renderStatStrip(rival1Wpm, rival1Wins, rival1Codex)}

                  <div className="relative z-10 w-full max-w-[115px] sm:max-w-[230px] mx-auto">
                    <KeyboardVisual
                      shape={rivalChar.shape}
                      skin={rivalSkin}
                      isRival
                      wpm={isLan ? 0 : squad2v2.rival1.baseWpm}
                      compact
                    />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 rounded-lg border border-[#181822] bg-[#121521]/90 px-2 py-1 font-mono-keeb text-[10px]">
                    <span className="truncate text-[#F4EBDD]/90">
                      <strong className="text-white">{rivalChar.name}</strong> ·{' '}
                      <span className="text-[#FF91B5]">{rivalSkin.name}</span> ·{' '}
                      <span className="text-[#F5C84C]">{rivalChar.traitTitle[lang]}</span>
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-[#181822] shrink-0"
                      style={{ backgroundColor: rivalDeskmat.accentColor }}
                    >
                      {rivalDeskmat.name[lang]} · {rivalDeskmat.materialLabel[lang]}
                    </span>
                  </div>
                </div>

                {/* Rival 2 Individual Card */}
                <div
                  className={`relative rounded-xl border-2 border-[#181822] p-3 flex flex-col gap-2 overflow-hidden ${rival2Deskmat.cssClass}`}
                  style={{ boxShadow: `inset 0 0 0 2px ${rival2Deskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <DeskmatArtOverlay deskmatId={rival2Deskmat.id} variant="card" />
                    <div className="absolute inset-0 bg-[#1B0F14]/45" />
                  </div>
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="sm:hidden inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={rival2Avatar}
                          customPhotoUrl={isLan ? lanRoom?.rival2CustomAvatarDataUrl : null}
                          frameId={isLan ? lanRoom?.rival2AvatarFrameId : undefined}
                          bgColor={isLan ? lanRoom?.rival2AvatarBgColor : undefined}
                          rankPoints={rival2Rp}
                          size={32}
                        />
                      </span>
                      <span className="hidden sm:inline-flex shrink-0">
                        <AvatarWithFrame
                          avatarId={rival2Avatar}
                          customPhotoUrl={isLan ? lanRoom?.rival2CustomAvatarDataUrl : null}
                          frameId={isLan ? lanRoom?.rival2AvatarFrameId : undefined}
                          bgColor={isLan ? lanRoom?.rival2AvatarBgColor : undefined}
                          rankPoints={rival2Rp}
                          size={40}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-[#FF91B5]">
                          {isLan ? 'RIVAL 2 · LAN' : 'RIVAL 2 · AI'}
                        </div>
                        <div className="font-display text-base font-extrabold text-white truncate leading-tight">
                          {rival2Name}
                        </div>
                        <div className="font-mono-keeb text-[10px] text-[#F5C84C] font-bold truncate">
                          Lv.{rival2Level} · {rival2Title}
                        </div>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                      style={{
                        backgroundColor: rival2Tier.bgColor,
                        color: rival2Tier.color,
                        borderColor: rival2Tier.borderColor,
                      }}
                    >
                      <RankEmblemArt tierId={rival2Tier.id} size={13} />
                      <span>
                        {rival2Tier.shortLabelI18n[lang]} · {rival2Rp} RP
                      </span>
                    </span>
                  </div>

                  {renderStatStrip(rival2Wpm, rival2Wins, rival2Codex)}

                  <div className="relative z-10 w-full max-w-[115px] sm:max-w-[230px] mx-auto">
                    <KeyboardVisual
                      shape={rival2Char.shape}
                      skin={rival2Skin}
                      isRival
                      wpm={isLan ? 0 : squad2v2.rival2.baseWpm}
                      compact
                    />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 rounded-lg border border-[#181822] bg-[#121521]/90 px-2 py-1 font-mono-keeb text-[10px]">
                    <span className="truncate text-[#F4EBDD]/90">
                      <strong className="text-white">{rival2Char.name}</strong> ·{' '}
                      <span className="text-[#FF91B5]">{rival2Skin.name}</span> ·{' '}
                      <span className="text-[#F5C84C]">{rival2Char.traitTitle[lang]}</span>
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-[#181822] shrink-0"
                      style={{ backgroundColor: rival2Deskmat.accentColor }}
                    >
                      {rival2Deskmat.name[lang]} · {rival2Deskmat.materialLabel[lang]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rival Skill Squad */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#181822]/85 p-2 flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#FF5559] shrink-0">
                  {lang === 'id' ? 'MOD LAWAN:' : 'RIVAL MODS:'}
                </span>
                {rivalArtisans.length > 0 ? (
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {rivalArtisans.map((art) => (
                      <div key={art.id} title={art.name}>
                        <SkillCardArt artId={art.id} size={26} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/60">
                    {isLan ? 'Live 2v2 Match' : lang === 'id' ? 'Standar' : 'Stock'}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-2 sm:gap-3 lg:gap-4 items-stretch">
            {/* Player 1 Card (Uses Player's Equipped Deskmat) */}
            <div
              className={`relative lg:col-span-5 animate-faceoff-left rounded-2xl border-[3px] border-[#181822] p-2.5 sm:p-4 keeb-shadow flex flex-col justify-between gap-1.5 sm:gap-3 ${playerDeskmat.cssClass}`}
              style={{ boxShadow: `4px 4px 0 #181822, inset 0 0 0 2px ${playerDeskmat.stitchColor}` }}
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                <DeskmatArtOverlay deskmatId={playerDeskmat.id} variant="card" />
                <div className="absolute inset-0 bg-[#0D101A]/40" />
              </div>
              {playerEmote && (() => {
                const def = LAN_EMOTES.find((d) => d.id === playerEmote.emoteId) || LAN_EMOTES[0];
                return (
                  <div
                    className="pointer-events-none absolute -top-4 left-4 z-30 flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#1D2030] px-2.5 py-1 shadow-[0_6px_16px_rgba(0,0,0,0.45)] animate-slide-up-fade"
                    style={{ borderColor: def.color }}
                  >
                    <MascotPixel variant={def.variant === 'cat_stretch' ? 'cat_cool' : def.variant} size={22} />
                    <span className="font-pixel text-[10px]" style={{ color: def.color }}>
                      {def.label[lang]}
                    </span>
                    <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                      {playerEmote.senderName}
                    </span>
                  </div>
                );
              })()}
              <div className="relative z-10 flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="sm:hidden inline-flex shrink-0">
                    <AvatarWithFrame
                      avatarId={playerAvatar}
                      customPhotoUrl={profile.customAvatarDataUrl}
                      frameId={profile.avatarFrameId}
                      bgColor={profile.avatarBgColor}
                      rankPoints={playerRp}
                      size={32}
                    />
                  </span>
                  <span className="hidden sm:inline-flex shrink-0">
                    <AvatarWithFrame
                      avatarId={playerAvatar}
                      customPhotoUrl={profile.customAvatarDataUrl}
                      frameId={profile.avatarFrameId}
                      bgColor={profile.avatarBgColor}
                      rankPoints={playerRp}
                      size={48}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="font-pixel text-[10px] text-[#57DCE0]">
                      {lang === 'id' ? 'PLAYER 1 · KAMU' : 'PLAYER 1 · YOU'}
                    </div>
                    <div className="font-display text-xl font-extrabold text-white leading-tight truncate">
                      {playerUsername}
                    </div>
                    <div className="inline-flex items-center gap-1 font-mono-keeb text-[11px] font-bold text-[#F5C84C] truncate">
                      <Award className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        Lv.{profile.level} · {playerTitle}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className="inline-flex items-center gap-1.5 rounded border-2 px-2 py-0.5 font-pixel text-[10px] tabular-nums"
                    style={{
                      backgroundColor: playerTier.bgColor,
                      color: playerTier.color,
                      borderColor: playerTier.borderColor,
                    }}
                  >
                    <RankEmblemArt tierId={playerTier.id} size={15} />
                    <span>
                      {playerTier.name} · {playerRp} RP
                    </span>
                  </span>
                  <span
                    className="rounded border border-[#181822] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                    style={{ backgroundColor: playerDeskmat.accentColor }}
                  >
                    {playerDeskmat.name[lang]} · {playerDeskmat.materialLabel[lang]}
                  </span>
                </div>
              </div>

              {renderStatStrip(profile.bestWpm || 0, profile.totalWins || 0, discoveredCount)}

              <div className="relative z-10 flex lg:flex-col items-center gap-2">
                <div className="w-full max-w-[115px] sm:max-w-[160px] lg:max-w-[260px] shrink-0 mx-auto">
                  <KeyboardVisual
                    shape={playerChar.shape}
                    skin={skin}
                    blocks={{
                      left: p1Side,
                      leftMax: p1Side,
                      main: p1MainAdjusted,
                      mainMax: p1MainAdjusted,
                      right: p1Side,
                      rightMax: p1Side,
                    }}
                    wpm={profile.bestWpm}
                    compact
                  />
                </div>

                {/* Loadout & Passive + Deskmat Material Effect */}
                <div className="flex-1 min-w-0 lg:w-full rounded-xl border border-[#181822] bg-[#121622]/90 px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono-keeb text-[10px] sm:text-[11px] space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-bold text-white truncate">
                      {playerChar.name} · <span className="text-[#57DCE0]">{skin.name}</span>
                    </span>
                    <span className="hidden sm:inline text-[#F5C84C] font-bold shrink-0">
                      {playerChar.traitTitle[lang]}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 text-[10px]">
                    <span
                      className="rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                      style={{
                        backgroundColor: getDeskmatMaterialBadgeStyle(playerDeskmat.material).bg,
                        color: getDeskmatMaterialBadgeStyle(playerDeskmat.material).text,
                        borderColor: getDeskmatMaterialBadgeStyle(playerDeskmat.material).border,
                      }}
                    >
                      {playerDeskmat.materialLabel[lang]}
                    </span>
                    <span className="text-[#F4EBDD]/80 truncate">
                      {playerDeskmat.materialEffect[lang]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Player Skill Squad */}
              <div className="hidden sm:flex relative z-10 rounded-xl border-2 border-[#181822] bg-[#181822]/90 p-2.5 items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#F5C84C] shrink-0">
                  {lang === 'id' ? 'MOD BENGKEL:' : 'SKILL SQUAD:'}
                </span>
                {artisans.length > 0 ? (
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {artisans.map((art) => (
                      <div key={art.id} title={art.name}>
                        <SkillCardArt artId={art.id} size={28} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/60">
                    {lang === 'id' ? 'Polos (Siap Rakit)' : 'Stock Build'}
                  </span>
                )}
              </div>
            </div>

            {/* Center VS Emblem (slim divider bar on mobile) */}
            <div className="lg:col-span-1 flex lg:flex-col items-center justify-center py-0 lg:py-1 gap-1.5">
              <div className="flex lg:hidden w-full h-8 items-center justify-center gap-2 px-2">
                <div className="flex-1 h-px bg-[#F5C84C]/50" />
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#181822] bg-[#F5C84C] px-3 py-0.5 font-pixel text-[10px] text-[#181822]">
                  <Swords className="w-3.5 h-3.5" />
                  VS
                </span>
                <div className="flex-1 h-px bg-[#F5C84C]/50" />
              </div>
              <div className="hidden lg:flex h-12 w-12 rounded-xl border-[3px] border-[#181822] bg-[#F5C84C] items-center justify-center keeb-shadow-sm">
                <Swords className="w-6 h-6 text-[#181822]" />
              </div>
              <span className="hidden lg:inline font-pixel text-xs text-[#F5C84C]">VS</span>
            </div>

            {/* Player 2 / Rival Card (Uses Rival's Deskmat) */}
            <div
              className={`relative lg:col-span-5 animate-faceoff-right rounded-2xl border-[3px] border-[#181822] p-2.5 sm:p-4 keeb-shadow flex flex-col justify-between gap-1.5 sm:gap-3 ${rivalDeskmat.cssClass}`}
              style={{ boxShadow: `4px 4px 0 #181822, inset 0 0 0 2px ${rivalDeskmat.stitchColor}` }}
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                <DeskmatArtOverlay deskmatId={rivalDeskmat.id} variant="card" />
                <div className="absolute inset-0 bg-[#180E14]/45" />
              </div>
              {rivalEmote && (() => {
                const def = LAN_EMOTES.find((d) => d.id === rivalEmote.emoteId) || LAN_EMOTES[0];
                return (
                  <div
                    className="pointer-events-none absolute -top-4 right-4 z-30 flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#1D2030] px-2.5 py-1 shadow-[0_6px_16px_rgba(0,0,0,0.45)] animate-slide-up-fade"
                    style={{ borderColor: def.color }}
                  >
                    <MascotPixel variant={def.variant === 'cat_stretch' ? 'cat_cool' : def.variant} size={22} />
                    <span className="font-pixel text-[10px]" style={{ color: def.color }}>
                      {def.label[lang]}
                    </span>
                    <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                      {rivalEmote.senderName}
                    </span>
                  </div>
                );
              })()}
              <div className="relative z-10 flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="sm:hidden inline-flex shrink-0">
                    <AvatarWithFrame
                      avatarId={rival1Avatar}
                      customPhotoUrl={isLan ? lanRoom?.opponentCustomAvatarDataUrl : null}
                      frameId={isLan ? lanRoom?.opponentAvatarFrameId : undefined}
                      bgColor={isLan ? lanRoom?.opponentAvatarBgColor : undefined}
                      rankPoints={rival1Rp}
                      size={32}
                    />
                  </span>
                  <span className="hidden sm:inline-flex shrink-0">
                    <AvatarWithFrame
                      avatarId={rival1Avatar}
                      customPhotoUrl={isLan ? lanRoom?.opponentCustomAvatarDataUrl : null}
                      frameId={isLan ? lanRoom?.opponentAvatarFrameId : undefined}
                      bgColor={isLan ? lanRoom?.opponentAvatarBgColor : undefined}
                      rankPoints={rival1Rp}
                      size={48}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="font-pixel text-[10px] text-[#FF5559]">
                      {isRanked && isLan
                        ? lang === 'id'
                          ? 'RANKED · PEMAIN ASLI'
                          : 'RANKED · LIVE PLAYER'
                        : mode === 'lan_duel'
                        ? lang === 'id'
                          ? 'LAWAN LAN / ONLINE'
                          : 'ONLINE / LAN RIVAL'
                        : isRanked
                        ? lang === 'id'
                          ? 'PENANTANG RANKED'
                          : 'RANKED CHALLENGER'
                        : isBossStage
                        ? lang === 'id'
                          ? 'BOSS GLITCH LAWAN'
                          : 'BOSS GLITCH RIVAL'
                        : lang === 'id'
                        ? 'PENANTANG ARENA'
                        : 'ARENA CHALLENGER'}
                    </div>
                    <div className="font-display text-xl font-extrabold text-white truncate leading-tight">
                      {rival1Name}
                    </div>
                    <div className="inline-flex items-center gap-1 font-mono-keeb text-[11px] font-bold text-[#F5C84C] truncate">
                      <Award className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        Lv.{rival1Level} · {rival1Title}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className="inline-flex items-center gap-1.5 rounded border-2 px-2 py-0.5 font-pixel text-[10px] tabular-nums"
                    style={{
                      backgroundColor: rival1Tier.bgColor,
                      color: rival1Tier.color,
                      borderColor: rival1Tier.borderColor,
                    }}
                  >
                    <RankEmblemArt tierId={rival1Tier.id} size={15} />
                    <span>
                      {rival1Tier.label[lang]} · {rival1Rp} RP
                    </span>
                  </span>
                  <span
                    className="rounded border border-[#181822] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                    style={{ backgroundColor: rivalDeskmat.accentColor }}
                  >
                    {rivalDeskmat.name[lang]} · {rivalDeskmat.materialLabel[lang]}
                  </span>
                </div>
              </div>

              {renderStatStrip(rival1Wpm, rival1Wins, rival1Codex)}

              <div className="relative z-10 flex lg:flex-col items-center gap-2">
                <div className="w-full max-w-[115px] sm:max-w-[160px] lg:max-w-[260px] shrink-0 mx-auto">
                  <KeyboardVisual
                    shape={rivalChar.shape}
                    skin={rivalSkin}
                    isRival
                    blocks={{
                      left: p2Side,
                      leftMax: p2Side,
                      main: p2Main,
                      mainMax: p2Main,
                      right: p2Side,
                      rightMax: p2Side,
                    }}
                    wpm={isLan ? 0 : rivalAi.baseWpm}
                    compact
                  />
                </div>

                {/* Loadout & Passive + Deskmat Material Effect */}
                <div className="flex-1 min-w-0 lg:w-full rounded-xl border border-[#181822] bg-[#121622]/90 px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono-keeb text-[10px] sm:text-[11px] space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-bold text-white truncate">
                      {rivalChar.name} · <span className="text-[#FF91B5]">{rivalSkin.name}</span>
                    </span>
                    <span className="hidden sm:inline text-[#F5C84C] font-bold shrink-0">
                      {rivalChar.traitTitle[lang]}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 text-[10px]">
                    <span
                      className="rounded border px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                      style={{
                        backgroundColor: getDeskmatMaterialBadgeStyle(rivalDeskmat.material).bg,
                        color: getDeskmatMaterialBadgeStyle(rivalDeskmat.material).text,
                        borderColor: getDeskmatMaterialBadgeStyle(rivalDeskmat.material).border,
                      }}
                    >
                      {rivalDeskmat.materialLabel[lang]}
                    </span>
                    <span className="text-[#F4EBDD]/80 truncate">
                      {rivalDeskmat.materialEffect[lang]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rival Skill Squad */}
              <div className="hidden sm:flex relative z-10 rounded-xl border-2 border-[#181822] bg-[#181822]/90 p-2.5 items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#FF5559] shrink-0">
                  {lang === 'id' ? 'MOD LAWAN:' : 'RIVAL MODS:'}
                </span>
                {rivalArtisans.length > 0 ? (
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {rivalArtisans.map((art) => (
                      <div key={art.id} title={art.name}>
                        <SkillCardArt artId={art.id} size={28} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/60">
                    {isLan ? 'Live Match' : lang === 'id' ? 'Standar' : 'Stock'}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Boss Glitch Warning Banner */}
        {bossInfo && (
          <div className="rounded-xl border-2 border-[#FF5559] bg-[#36232B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[#F5C84C] font-pixel text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>BOSS GLITCH: {bossInfo.name[lang]}</span>
            </div>
            <span className="text-xs font-semibold text-[#F4EBDD]">
              {bossInfo.description[lang]}
            </span>
          </div>
        )}

        {/* 2.6s Loading Progress Bar + Instant Start CTA */}
        <div className="sticky bottom-2 z-30 rounded-xl border border-[#323246] bg-[#1D1D28]/95 p-2 sm:p-0 sm:border-0 sm:bg-transparent sm:static space-y-2">
          <div className="relative h-3.5 sm:h-4 rounded-lg border-2 border-[#181822] bg-[#181822] overflow-hidden">
            <div
              className="h-full bg-[#57DCE0] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
            <div className="absolute inset-0 hp-segments pointer-events-none" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs font-mono-keeb text-[#F4EBDD]/75">
            <span className="hidden sm:inline">
              {lang === 'id'
                ? 'Menyiapkan deskmat & kalibrasi 3 jalur serangan...'
                : 'Calibrating deskmats & 3-lane keycap siege...'}
            </span>
            {isLan && (
              <div className="flex items-center gap-1.5 flex-wrap rounded-xl border border-[#343B52] bg-[#131622] px-2 py-1">
                {LAN_EMOTES.map((em) => (
                  <button
                    key={em.id}
                    type="button"
                    disabled={emoteCooldownUntil > Date.now()}
                    onClick={() => sendFaceOffEmote(em.id)}
                    title={`[${em.hotkey}] ${em.label[lang]}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#181822] bg-[#222738] px-2 py-1 font-mono-keeb text-[10px] font-bold hover:brightness-110 disabled:opacity-45 cursor-pointer"
                    style={{ color: em.color }}
                  >
                    <MascotPixel variant={em.variant === 'cat_stretch' ? 'cat_cool' : em.variant} size={14} />
                    <span>[{em.hotkey}] {em.label[lang]}</span>
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(3);
                triggerReady();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] bg-[#F5C84C] px-3.5 py-2 sm:py-1.5 font-pixel text-[10px] text-[#181822] keeb-shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-3 h-3" />
              <span className="hidden md:inline">
                {lang === 'id' ? 'MULAI SEKARANG [SPASI]' : 'FIGHT NOW [SPACE]'}
              </span>
              <span className="md:hidden">
                {lang === 'id' ? 'MULAI SEKARANG' : 'FIGHT NOW'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
