import React, { useEffect, useState } from 'react';
import { KEYBOARD_CHARACTERS, KEYBOARD_SKINS } from '../data/catalog';
import { DESKMAT_RARITY_STYLES, getDeskmatById } from '../data/deskmats';
import {
  DEFAULT_RANK_POINTS,
  getNextRankedTier,
  getRankedTier,
  getTierProgressPct,
} from '../data/ranked';
import { soundEngine } from '../engine/audio';
import { MOBILE_INPUT_I18N } from '../data/i18n';
import {
  useMobileTypingInput,
  useVisualViewportHeight,
} from '../hooks/useMobileTypingInput';
import {
  ArenaBackgroundId,
  KeyboardCharacterId,
  Language,
  PlayerProfile,
  SkinId,
} from '../types/game';
import { lanClient, ServerStats } from '../engine/lanClient';
import { AvatarWithFrame } from './AvatarWithFrame';
import { TypaholicLogoPixel } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { WpmSparkline } from './WpmSparkline';
import { RankEmblemArt } from './assets/RankEmblemArt';
import {
  anyModalOpen,
  isTextInputElement,
  isTopModal,
  popModal,
  pushModal,
} from '../utils/inputGuard';
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  History,
  Keyboard,
  Play,
  RefreshCw,
  Settings,
  ShoppingBag,
  Smartphone,
  Swords,
  Trophy,
  Wifi,
  X,
} from 'lucide-react';

interface MainMenuProps {
  lang: Language;
  characterId: KeyboardCharacterId;
  skinId: SkinId;
  backgroundId: ArenaBackgroundId;
  profile: PlayerProfile;
  onSelectCharacter: (id: KeyboardCharacterId) => void;
  onSelectBackground: (id: ArenaBackgroundId) => void;
  onRerollDailyMission: (missionId: string) => void;
  onOpenRanked: () => void;
  onOpenProfile: () => void;
  onOpenSoloSetup: () => void;
  onOpenLanLobby: () => void;
  onOpenCollection: (tab: 'characters' | 'backgrounds' | 'promo') => void;
  onOpenTutorial: () => void;
  onOpenHistory: () => void;
  onOpenLeaderboard?: () => void;
  onOpenTypingPractice: () => void;
  onOpenCompendium: () => void;
  onOpenSettings: () => void;
  onOpenWelcome?: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  lang,
  characterId,
  skinId,
  backgroundId,
  profile,
  onSelectCharacter,
  onSelectBackground,
  onRerollDailyMission,
  onOpenRanked,
  onOpenProfile,
  onOpenSoloSetup,
  onOpenLanLobby,
  onOpenCollection,
  onOpenTutorial,
  onOpenHistory,
  onOpenLeaderboard,
  onOpenTypingPractice,
  onOpenCompendium,
  onOpenSettings,
  onOpenWelcome,
}) => {
  useVisualViewportHeight();
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [missionsDrawerOpen, setMissionsDrawerOpen] = useState(false);
  const [serverStats, setServerStats] = useState<ServerStats>(() => lanClient.getServerStats());

  useEffect(() => {
    lanClient.ensurePresenceConnected();
    return lanClient.subscribeServerStats(setServerStats);
  }, []);

  useEffect(() => {
    if (!missionsDrawerOpen) return;
    pushModal('missions-history-modal');
    const onEsc = (e: KeyboardEvent) => {
      if (!isTopModal('missions-history-modal')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        setMissionsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      popModal('missions-history-modal');
      window.removeEventListener('keydown', onEsc);
    };
  }, [missionsDrawerOpen]);

  const dailyMissions = profile.dailyMissions || [];
  const completedMissionsCount = dailyMissions.filter((m) => m.completed).length;
  const rerollsLeft = profile.dailyRerollsLeft ?? 0;
  const matchHistory = profile.matchHistory || [];

  const activeDeskmat = getDeskmatById(backgroundId);
  const activeChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === characterId) || KEYBOARD_CHARACTERS[0];
  const activeSkin =
    KEYBOARD_SKINS.find(
      (s) => s.id === skinId && s.ownerCharacterId === activeChar.id
    ) ||
    KEYBOARD_SKINS.find((s) => s.id === activeChar.skinId) ||
    KEYBOARD_SKINS[0];

  const ownedCharacters =
    profile.unlockedCharacters.length > 0
      ? profile.unlockedCharacters
      : [activeChar.id];
  const ownedBackgrounds =
    profile.unlockedBackgrounds.length > 0
      ? profile.unlockedBackgrounds
      : [activeDeskmat.id];

  const xpNeeded = Math.max(100, profile.level * 100);
  const xpPct = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));
  const bestStage = profile.bestEndlessStage || 0;
  const rankPoints = profile.rankPoints ?? DEFAULT_RANK_POINTS;
  const rankTier = getRankedTier(rankPoints);
  const nextTier = getNextRankedTier(rankPoints);
  const tierProgressPct = getTierProgressPct(rankPoints);
  const avatarVariant = profile.avatarId || profile.avatarVariant || 'cat_cool';
  const username = profile.username || 'Montir Keeb';

  const cycleCharacter = (dir: -1 | 1) => {
    soundEngine.unlock();
    soundEngine.playKeystroke(2);
    if (ownedCharacters.length <= 1) {
      onOpenCollection('characters');
      return;
    }
    const idx = Math.max(0, ownedCharacters.indexOf(activeChar.id));
    const nextIdx = (idx + dir + ownedCharacters.length) % ownedCharacters.length;
    onSelectCharacter(ownedCharacters[nextIdx]);
  };

  const cycleBackground = (dir: -1 | 1) => {
    soundEngine.unlock();
    soundEngine.playKeystroke(3);
    if (ownedBackgrounds.length <= 1) {
      onOpenCollection('backgrounds');
      return;
    }
    const idx = Math.max(0, ownedBackgrounds.indexOf(activeDeskmat.id));
    const nextIdx = (idx + dir + ownedBackgrounds.length) % ownedBackgrounds.length;
    onSelectBackground(ownedBackgrounds[nextIdx]);
  };

  const triggerTestKey = (k: string) => {
    soundEngine.unlock();
    const sw = activeChar.switchProfile;
    if (k === ' ' || k === 'SPACE') {
      if (sw === 'typewriter_classic') {
        soundEngine.playCarriageDing();
      } else {
        soundEngine.playKeystroke(4, sw);
      }
    } else {
      soundEngine.playKeystroke(Math.floor(Math.random() * 6), sw);
    }
    const upper = k.toUpperCase();
    setPressedKeys(new Set([upper]));
    setTimeout(() => setPressedKeys(new Set()), 110);
  };

  const mobileSoundTest = useMobileTypingInput({
    enabled: !missionsDrawerOpen && !anyModalOpen(),
    onChar: (ch) => triggerTestKey(ch),
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '1' || e.key === 'Enter') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(1);
        onOpenRanked();
        return;
      }
      if (e.key === '2') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(2);
        onOpenSoloSetup();
        return;
      }
      if (e.key === '3') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(3);
        onOpenLanLobby();
        return;
      }
      if (e.key === '4') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(4);
        onOpenCollection('characters');
        return;
      }
      if (e.key === '5') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(5);
        onOpenTutorial();
        return;
      }
      if (e.key === '6' || e.key === '?' || e.key === '/' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(2);
        onOpenCompendium();
        return;
      }
      if (e.key === '7') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(5);
        onOpenSettings();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(2);
        setMissionsDrawerOpen(true);
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playKeystroke(2);
        onOpenHistory();
        return;
      }

      if (/^[a-zA-Z ]$/.test(e.key)) {
        if (e.key === ' ') e.preventDefault();
        triggerTestKey(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className={`relative min-h-app-screen w-full ${activeDeskmat.cssClass} px-3 pt-3 pb-20 sm:px-6 lg:px-8 lg:py-4 flex flex-col items-center justify-start lg:justify-center overflow-x-hidden overflow-y-auto`}
    >
      <input {...mobileSoundTest.inputProps} />
      {/* Live Equipped Deskmat Edge Art Backdrop + Soft Readability Veil */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      <div className="relative z-10 w-full max-w-[1180px] space-y-3.5">
        {/* Mobile Compact Top Strip (< lg) */}
        <header className="flex lg:hidden items-center justify-between gap-2 border-b-2 border-[#3A3A4E]/80 pb-2">
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-2 rounded-xl border-2 border-[#181822] bg-[#20202C]/95 px-2.5 py-1.5 keeb-shadow-sm cursor-pointer min-w-0 flex-1"
          >
            <AvatarWithFrame
              avatarId={avatarVariant}
              customPhotoUrl={profile.customAvatarDataUrl}
              frameId={profile.avatarFrameId}
              bgColor={profile.avatarBgColor}
              rankPoints={rankPoints}
              size={32}
            />
            <div className="text-left min-w-0">
              <div className="font-display text-xs font-extrabold text-white truncate leading-tight">
                {username}
              </div>
              <div className="flex items-center gap-1.5 font-mono-keeb text-[9px] tabular-nums leading-tight">
                <span className="font-pixel text-[#57DCE0]">Lv.{profile.level}</span>
                <span className="font-extrabold text-[#F5C84C]">🪙 {profile.keebCoins}</span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    serverStats.connected ? 'text-[#8CCF8A]' : 'text-[#F4EBDD]/55'
                  }`}
                >
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      serverStats.connected ? 'bg-[#8CCF8A] animate-pulse' : 'bg-[#64748B]'
                    }`}
                  />
                  {serverStats.connected
                    ? `${Math.max(1, serverStats.onlineCount)} Online`
                    : lang === 'id'
                    ? 'Lokal'
                    : 'Local'}
                </span>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playKeystroke(2);
                onOpenCompendium();
              }}
              aria-label={lang === 'id' ? 'Buku Montir' : 'Compendium'}
              title={lang === 'id' ? 'Buku Montir & FAQ' : 'Compendium & FAQ'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#181822] bg-[#2A2C3E] text-[#F5C84C] keeb-shadow-sm cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playKeystroke(5);
                onOpenSettings();
              }}
              aria-label={lang === 'id' ? 'Pengaturan' : 'Settings'}
              title={lang === 'id' ? 'Pengaturan' : 'Settings'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#181822] bg-[#20202C] text-[#F4EBDD] keeb-shadow-sm cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Desktop Top Strip (>= lg) */}
        <header className="hidden lg:flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#3A3A4E]/80 pb-2.5">
          <button
            type="button"
            onClick={onOpenProfile}
            className="group inline-flex items-center gap-3 rounded-xl border-[3px] border-[#181822] bg-[#20202C]/95 px-3.5 py-2 keeb-shadow-sm hover:-translate-y-0.5 hover:border-[#57DCE0] transition-all cursor-pointer"
          >
            <div className="shrink-0">
              <AvatarWithFrame
                avatarId={avatarVariant}
                customPhotoUrl={profile.customAvatarDataUrl}
                frameId={profile.avatarFrameId}
                bgColor={profile.avatarBgColor}
                rankPoints={rankPoints}
                size={38}
              />
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-extrabold text-white truncate max-w-[140px]">
                  {username}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[9px] tabular-nums"
                  style={{
                    backgroundColor: rankTier.bgColor,
                    color: rankTier.color,
                    borderColor: rankTier.borderColor,
                  }}
                >
                  <RankEmblemArt tierId={rankTier.id} size={14} />
                  <span>
                    {rankTier.shortLabel} · {rankPoints} RP
                  </span>
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2 font-mono-keeb text-[10px] tabular-nums">
                <span className="font-pixel text-[#57DCE0]">Lv.{profile.level}</span>
                <div className="w-20 h-2 rounded-sm bg-[#12141E] overflow-hidden border border-[#181822]">
                  <div className="h-full bg-[#8CCF8A]" style={{ width: `${xpPct}%` }} />
                </div>
                <span className="text-[#F4EBDD]/70">
                  {profile.xp}/{xpNeeded} EXP
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#F4EBDD]/50 group-hover:text-[#57DCE0] shrink-0" />
          </button>

          <div className="flex flex-wrap items-center gap-2 font-mono-keeb text-xs tabular-nums">
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] px-3 py-2 font-bold keeb-shadow-sm ${
                serverStats.connected
                  ? 'bg-[#142922]/95 text-[#8CCF8A]'
                  : 'bg-[#20202C]/95 text-[#F4EBDD]/70'
              }`}
              title={
                lang === 'id'
                  ? 'Status server multiplayer & antrian Ranked langsung'
                  : 'Live multiplayer server & Ranked queue status'
              }
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  serverStats.connected ? 'bg-[#8CCF8A] animate-pulse' : 'bg-[#64748B]'
                }`}
              />
              <span>
                {serverStats.connected
                  ? lang === 'id'
                    ? `${Math.max(1, serverStats.onlineCount)} Online · ${serverStats.rankedQueueCount} di Ranked`
                    : `${Math.max(1, serverStats.onlineCount)} Online · ${serverStats.rankedQueueCount} in Ranked`
                  : lang === 'id'
                  ? 'Mode Lokal'
                  : 'Local Mode'}
              </span>
            </div>
            <div className="rounded-xl border-2 border-[#181822] bg-[#20202C]/95 px-3.5 py-2 font-extrabold text-[#F5C84C] keeb-shadow-sm">
              🪙 {profile.keebCoins}{' '}
              <span>{lang === 'id' ? 'Koin Bengkel' : 'Workshop Coins'}</span>
            </div>
            <div className="rounded-xl border-2 border-[#181822] bg-[#20202C]/95 px-3.5 py-2 font-bold text-[#F4EBDD] keeb-shadow-sm">
              {lang === 'id'
                ? `Best Endless: Tahap ${bestStage}`
                : `Best Endless: Stage ${bestStage}`}
            </div>
            {onOpenWelcome && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playKeystroke(1);
                  onOpenWelcome();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#202334]/95 px-3 py-2 font-bold text-[#57DCE0] hover:border-[#57DCE0] keeb-shadow-sm cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Info Awal & Akun' : 'Welcome & Account'}</span>
              </button>
            )}
          </div>
        </header>

        {/* Asymmetric Bento Row 1: Primary Play Anchors (5 / 4 / 3 cols; 1 + 2-col on mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 lg:gap-3.5 items-stretch">
          {/* [1] RANKED 1v1 (5 cols — Featured Anchor with Emblem + RP Progress Bar) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playKeystroke(1);
              onOpenRanked();
            }}
            className="lg:col-span-5 rounded-2xl border-[3px] px-3.5 py-3 lg:px-4 lg:py-3.5 text-left keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between gap-2 lg:gap-2.5"
            style={{
              backgroundColor: rankTier.bgColor,
              borderColor: rankTier.borderColor,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-12 w-12 lg:h-14 lg:w-14 rounded-xl border-2 border-[#181822] bg-[#141622]/90 flex items-center justify-center shrink-0">
                  <RankEmblemArt tierId={rankTier.id} size={42} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="hidden md:inline-flex h-5 px-1.5 items-center justify-center rounded border border-[#181822] bg-[#FF70A6] font-pixel text-[9px] text-[#181822]">
                      [1]
                    </span>
                    <span className="font-pixel text-xs sm:text-sm text-white truncate">
                      RANKED 1V1
                    </span>
                  </div>
                  <div
                    className="font-display text-base font-extrabold mt-0.5 truncate tabular-nums"
                    style={{ color: rankTier.color }}
                  >
                    {rankTier.name} · {rankPoints} RP
                  </div>
                  <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/75 truncate">
                    {lang === 'id'
                      ? 'FT2 Kompetitif · 0% Stat Skin · Murni Skill'
                      : 'FT2 Competitive · 0% Skin Stats · Pure Skill'}
                  </div>
                </div>
              </div>
              <Swords className="w-5 h-5 shrink-0" style={{ color: rankTier.color }} />
            </div>

            {/* Next Tier RP Progress Bar */}
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between font-mono-keeb text-[10px] text-[#F4EBDD]/80 tabular-nums">
                <span>{rankTier.shortLabel}</span>
                <span>
                  {nextTier
                    ? lang === 'id'
                      ? `${nextTier.minRp - rankPoints} RP ke ${nextTier.name}`
                      : `${nextTier.minRp - rankPoints} RP to ${nextTier.name}`
                    : lang === 'id'
                    ? 'Tier Puncak Tercapai!'
                    : 'Top Tier Reached!'}
                </span>
              </div>
              <div className="relative h-2.5 rounded-md border border-[#181822] bg-[#12141E] overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${tierProgressPct}%`, backgroundColor: rankTier.color }}
                />
                <div className="absolute inset-0 hp-segments pointer-events-none" />
              </div>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2.5 lg:contents">
            {/* [2] PETUALANGAN & LATIHAN (4 cols — Solo & Practice Setup) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playKeystroke(2);
                onOpenSoloSetup();
              }}
              className="lg:col-span-4 rounded-2xl border-[3px] border-[#181822] bg-[#F5C84C] text-[#181822] px-3 py-3 lg:px-4 lg:py-3.5 text-left keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between gap-2 lg:gap-2.5"
            >
              <div className="flex items-start justify-end md:justify-between gap-2">
                <span className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#181822] bg-[#181822] font-pixel text-xs text-[#F5C84C] shrink-0">
                  2
                </span>
                <Play className="w-5 h-5 shrink-0 mt-0.5" />
              </div>
              <div>
                <div className="font-pixel text-[11px] sm:text-xs lg:text-[13px] leading-snug">
                  <span className="sm:hidden">
                    {lang === 'id' ? 'PETUALANGAN' : 'ADVENTURE'}
                  </span>
                  <span className="hidden sm:inline">
                    {lang === 'id' ? 'PETUALANGAN & LATIHAN' : 'ADVENTURE & PRACTICE'}
                  </span>
                </div>
                <div className="font-sans text-[11px] font-semibold opacity-85 mt-1 leading-snug line-clamp-2">
                  {lang === 'id'
                    ? 'Endless · Duel Bot · 2v2 · Run Harian'
                    : 'Endless · Bot Duel · 2v2 · Daily'}
                </div>
              </div>
            </button>

            {/* [3] MAIN BARENG (3 cols — Online/LAN 1v1 & 2v2) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playKeystroke(3);
                onOpenLanLobby();
              }}
              className="lg:col-span-3 rounded-2xl border-[3px] border-[#181822] bg-[#57DCE0] text-[#181822] px-3 py-3 lg:px-4 lg:py-3.5 text-left keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between gap-2 lg:gap-2.5"
            >
              <div className="flex items-start justify-end md:justify-between gap-2">
                <span className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#181822] bg-[#181822] font-pixel text-xs text-[#57DCE0] shrink-0">
                  3
                </span>
                <Wifi className="w-5 h-5 shrink-0 mt-0.5" />
              </div>
              <div>
                <div className="font-pixel text-[11px] sm:text-xs lg:text-[13px] leading-snug">
                  {lang === 'id' ? 'MAIN BARENG' : 'MULTIPLAYER'}
                </div>
                <div className="font-sans text-[11px] font-semibold opacity-85 mt-1 leading-snug line-clamp-2">
                  {lang === 'id'
                    ? 'Online/LAN 1v1 & 2v2 · Room'
                    : 'Online/LAN 1v1 & 2v2 · Room'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Asymmetric Bento Row 2: Equal-Height Split (7 cols Showcase / 5 cols Utilities + Summary) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Left (7 cols): Live Deskmat + Large Interactive Showcase Keyboard + Quick Cycler Arrows */}
          <div className="order-1 lg:order-none lg:col-span-7 rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/94 p-3 sm:p-4 lg:p-5 keeb-shadow-lg flex flex-col justify-between gap-2.5 lg:gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
              <div className="hidden sm:block">
                <TypaholicLogoPixel version="v0.7.0 // KEYCAP SIEGE" lang={lang} />
              </div>

              {/* Quick Cycle Owned Characters & Deskmats */}
              <div className="w-full sm:w-auto flex flex-col gap-1.5 font-mono-keeb text-[11px]">
                <div className="flex items-center justify-between sm:justify-end gap-1.5 min-w-0">
                  <span className="text-[#F5C84C] font-bold truncate min-w-0 flex-1 sm:flex-none sm:max-w-[160px]">
                    {activeChar.name}
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-[#181822] bg-[#141622] p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleCharacter(-1)}
                      title={
                        ownedCharacters.length > 1
                          ? lang === 'id'
                            ? 'Ganti Keyboard sebelumnya'
                            : 'Previous Keyboard'
                          : lang === 'id'
                          ? 'Buka Toko Karakter'
                          : 'Open Character Shop'
                      }
                      className="p-1 text-[#F4EBDD]/80 hover:text-[#F5C84C] cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 font-bold text-[#57DCE0] tabular-nums">
                      {Math.max(0, ownedCharacters.indexOf(activeChar.id)) + 1}/
                      {ownedCharacters.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => cycleCharacter(1)}
                      title={
                        ownedCharacters.length > 1
                          ? lang === 'id'
                            ? 'Ganti Keyboard berikutnya'
                            : 'Next Keyboard'
                          : lang === 'id'
                          ? 'Buka Toko Karakter'
                          : 'Open Character Shop'
                      }
                      className="p-1 text-[#F4EBDD]/80 hover:text-[#F5C84C] cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-1.5 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1 sm:flex-none">
                    <span
                      className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold leading-none shrink-0"
                      style={{
                        backgroundColor: DESKMAT_RARITY_STYLES[activeDeskmat.rarity].pillBg,
                        color: DESKMAT_RARITY_STYLES[activeDeskmat.rarity].pillText,
                      }}
                    >
                      {DESKMAT_RARITY_STYLES[activeDeskmat.rarity].hasSparkle ? '✦ ' : ''}
                      {lang === 'id'
                        ? DESKMAT_RARITY_STYLES[activeDeskmat.rarity].label
                        : DESKMAT_RARITY_STYLES[activeDeskmat.rarity].labelEn}
                    </span>
                    <span className="text-[#8CCF8A] font-bold truncate min-w-0 sm:max-w-[145px]">
                      {activeDeskmat.name[lang]}
                    </span>
                  </div>
                  <div className="inline-flex items-center rounded-lg border border-[#181822] bg-[#141622] p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleBackground(-1)}
                      title={
                        ownedBackgrounds.length > 1
                          ? lang === 'id'
                            ? 'Ganti Deskmat sebelumnya'
                            : 'Previous Deskmat'
                          : lang === 'id'
                          ? 'Buka Toko Deskmat'
                          : 'Open Deskmat Shop'
                      }
                      className="p-1 text-[#F4EBDD]/80 hover:text-[#8CCF8A] cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 font-bold text-[#8CCF8A] tabular-nums">
                      {Math.max(0, ownedBackgrounds.indexOf(activeDeskmat.id)) + 1}/
                      {ownedBackgrounds.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => cycleBackground(1)}
                      title={
                        ownedBackgrounds.length > 1
                          ? lang === 'id'
                            ? 'Ganti Deskmat berikutnya'
                            : 'Next Deskmat'
                          : lang === 'id'
                          ? 'Buka Toko Deskmat'
                          : 'Open Deskmat Shop'
                      }
                      className="p-1 text-[#F4EBDD]/80 hover:text-[#8CCF8A] cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Deskmat Surface Stage + Large Interactive Keyboard */}
            <div
              className={`relative rounded-xl border-2 border-[#181822] ${activeDeskmat.cssClass} px-4 py-4 overflow-hidden flex flex-col items-center justify-center`}
            >
              <div className="pointer-events-none absolute inset-0">
                <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="card" />
              </div>
              <div className="relative z-10 w-full max-w-[420px] mx-auto">
                <KeyboardVisual
                  shape={activeChar.shape}
                  skin={activeSkin}
                  pressedKeys={pressedKeys}
                  flowIntensity={1.35}
                  wpm={profile.bestWpm || 0}
                  combo={1}
                  onVirtualKeyClick={triggerTestKey}
                />
              </div>
              <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-2 font-mono-keeb text-[10px] text-[#F4EBDD]/90 bg-[#141622]/75 border border-[#181822] rounded-lg px-3 py-1">
                <span className="font-bold text-[#F5C84C]">{activeSkin.name}</span>
                <span>·</span>
                <span className="text-[#57DCE0]">{activeChar.switchName}</span>
                <span>·</span>
                <span>{activeChar.switchFreqLabel}</span>
                {mobileSoundTest.isTouchDevice && (
                  <button
                    type="button"
                    onClick={() => mobileSoundTest.focusMobileInput()}
                    className="inline-flex items-center gap-1 rounded border border-[#57DCE0]/60 bg-[#142733] px-2 py-0.5 font-pixel text-[8px] text-[#57DCE0] cursor-pointer"
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>{MOBILE_INPUT_I18N[lang].tapToTestSwitch}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Traits + Key Test Legend */}
            <div className="space-y-1.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                <div className="rounded-lg border border-[#8CCF8A]/40 bg-[#15281F] px-2.5 py-1.5 text-[#8CCF8A]">
                  <span className="font-extrabold">+ </span>
                  {activeChar.pros[lang]}
                </div>
                <div className="rounded-lg border border-[#FF9159]/40 bg-[#2C1F1A] px-2.5 py-1.5 text-[#FF9159]">
                  <span className="font-extrabold">- </span>
                  {activeChar.cons[lang]}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-keeb text-[#F4EBDD]/75 tabular-nums">
                <span className="truncate">{activeChar.traitDesc[lang]}</span>
                <span className="shrink-0 text-[#57DCE0]">
                  {lang === 'id'
                    ? 'Ketik A–Z uji switch · [1–7] · [M] Misi · [H] Riwayat'
                    : 'Type A–Z sound test · [1–7] · [M] Missions · [H] History'}
                </span>
              </div>
            </div>
          </div>

          {/* Right (5 cols): Tight 2x2 Utility Grid + Practice Strip + Daily Missions */}
          <div className="order-2 lg:order-none lg:col-span-5 flex flex-col justify-between gap-2.5 lg:gap-3">
            {/* Desktop Tight 2x2 Utility Grid [4..7] (hidden on mobile — lives in Bottom Nav + Header) */}
            <div className="hidden lg:grid grid-cols-2 gap-2.5">
              {[
                {
                  key: '4',
                  label: lang === 'id' ? 'Toko & Koleksi' : 'Shop & Gear',
                  sub:
                    lang === 'id'
                      ? `${ownedCharacters.length}/${KEYBOARD_CHARACTERS.length} Board · ${ownedBackgrounds.length} Mat`
                      : `${ownedCharacters.length}/${KEYBOARD_CHARACTERS.length} Boards · ${ownedBackgrounds.length} Mats`,
                  bg: '#A98BEF',
                  text: '#181822',
                  icon: ShoppingBag,
                  onClick: () => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(4);
                    onOpenCollection('characters');
                  },
                },
                {
                  key: '5',
                  label: lang === 'id' ? 'Cara Main' : 'How to Play',
                  sub:
                    lang === 'id'
                      ? 'Latihan interaktif 4 langkah'
                      : '4-step interactive drill',
                  bg: '#8CCF8A',
                  text: '#181822',
                  icon: BookOpen,
                  onClick: () => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(5);
                    onOpenTutorial();
                  },
                },
                {
                  key: '6',
                  label: lang === 'id' ? 'Buku Montir & FAQ' : 'Compendium & FAQ',
                  sub:
                    lang === 'id'
                      ? `${profile.discoveredItems.length} item · Resep merge`
                      : `${profile.discoveredItems.length} items · Merge recipes`,
                  bg: '#2A2C3E',
                  text: '#F5C84C',
                  icon: HelpCircle,
                  onClick: () => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(2);
                    onOpenCompendium();
                  },
                },
                {
                  key: '7',
                  label: lang === 'id' ? 'Pengaturan' : 'Settings',
                  sub:
                    lang === 'id'
                      ? 'Bahasa ID/EN · Musik & Switch'
                      : 'Language · Music & Switch',
                  bg: '#20202C',
                  text: '#F4EBDD',
                  icon: Settings,
                  onClick: () => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(5);
                    onOpenSettings();
                  },
                },
              ].map((util) => {
                const Icon = util.icon;
                return (
                  <button
                    key={util.key}
                    type="button"
                    onClick={util.onClick}
                    className="rounded-xl border-[3px] border-[#181822] px-3 py-2.5 text-left flex flex-col justify-between gap-1.5 keeb-shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer"
                    style={{ backgroundColor: util.bg, color: util.text }}
                  >
                    <div className="flex items-center justify-end md:justify-between w-full">
                      <span className="hidden md:inline font-pixel text-[10px]">[{util.key}]</span>
                      <Icon className="w-4 h-4 shrink-0" />
                    </div>
                    <div>
                      <div className="font-display text-xs sm:text-sm font-extrabold leading-tight truncate">
                        {util.label}
                      </div>
                      <div className="font-mono-keeb text-[10px] opacity-80 truncate mt-0.5">
                        {util.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Practice, Evaluation & Global Leaderboard Strip (hidden on mobile — in Bottom Nav) */}
            <div className={`hidden lg:grid gap-2 ${onOpenLeaderboard ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playKeystroke(3);
                  onOpenTypingPractice();
                }}
                className="rounded-xl border-[3px] border-[#181822] bg-[#162C24] px-2.5 py-2 text-left text-[#8CCF8A] hover:border-[#8CCF8A] keeb-shadow-sm cursor-pointer flex items-center justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <div className="font-display text-xs font-extrabold text-white truncate">
                    {lang === 'id' ? 'Latihan 10 Jari' : '10-Finger Drill'}
                  </div>
                  <div className="font-mono-keeb text-[9px] text-[#8CCF8A] truncate">
                    {lang === 'id' ? '+10 Koin' : '+10 Coins'}
                  </div>
                </div>
                <Keyboard className="w-4 h-4 shrink-0 text-[#8CCF8A]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playKeystroke(2);
                  onOpenHistory();
                }}
                className="rounded-xl border-[3px] border-[#181822] bg-[#182332] px-2.5 py-2 text-left text-[#57DCE0] hover:border-[#57DCE0] keeb-shadow-sm cursor-pointer flex items-center justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <div className="font-display text-xs font-extrabold text-white truncate">
                    {lang === 'id' ? 'Riwayat' : 'History'}
                  </div>
                  <div className="font-mono-keeb text-[9px] text-[#57DCE0] truncate">
                    {lang === 'id' ? `${matchHistory.length} Duel` : `${matchHistory.length} Matches`}
                  </div>
                </div>
                <History className="w-4 h-4 shrink-0 text-[#57DCE0]" />
              </button>

              {onOpenLeaderboard && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(4);
                    onOpenLeaderboard();
                  }}
                  className="rounded-xl border-[3px] border-[#181822] bg-[#312814] px-2.5 py-2 text-left text-[#F5C84C] hover:border-[#F5C84C] keeb-shadow-sm cursor-pointer flex items-center justify-between gap-1.5"
                >
                  <div className="min-w-0">
                    <div className="font-display text-xs font-extrabold text-white truncate">
                      {lang === 'id' ? 'Peringkat' : 'Rankings'}
                    </div>
                    <div className="font-mono-keeb text-[9px] text-[#F5C84C] truncate">
                      {lang === 'id' ? 'Top 50 Global' : 'Global Top 50'}
                    </div>
                  </div>
                  <Trophy className="w-4 h-4 shrink-0 text-[#F5C84C]" />
                </button>
              )}
            </div>

            {/* Compact Daily Missions & WPM Sparkline Summary Card */}
            <div className="flex-1 rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/94 p-3 lg:p-3.5 keeb-shadow-lg flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-[#8CCF8A]" />
                  <span className="font-pixel text-[10px] text-[#F5C84C]">
                    {lang === 'id'
                      ? `MISI HARIAN (${completedMissionsCount}/3)`
                      : `DAILY MISSIONS (${completedMissionsCount}/3)`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(2);
                    setMissionsDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#34344A] bg-[#161722] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#57DCE0] hover:border-[#57DCE0] cursor-pointer whitespace-nowrap"
                >
                  <History className="w-3 h-3" />
                  <span>
                    [M] {lang === 'id' ? `Misi & Log` : `Missions`}
                  </span>
                </button>
              </div>

              {/* 3 Compact Daily Missions */}
              <div className="space-y-1.5">
                {dailyMissions.map((m) => {
                  const pct = Math.min(
                    100,
                    Math.round((m.progress / Math.max(1, m.target)) * 100)
                  );
                  return (
                    <div
                      key={m.id}
                      className={`rounded-lg border px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                        m.completed
                          ? 'border-[#8CCF8A]/70 bg-[#15281F]'
                          : 'border-[#181822] bg-[#161722]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-white truncate">
                            {m.title[lang]}
                          </span>
                          <span className="font-mono-keeb text-[10px] font-extrabold text-[#F5C84C] shrink-0 tabular-nums">
                            +🪙{m.rewardCoins}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-[#0F1018] overflow-hidden">
                            <div
                              className="h-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: m.completed ? '#8CCF8A' : '#57DCE0',
                              }}
                            />
                          </div>
                          <span className="font-mono-keeb text-[9px] text-[#F4EBDD]/70 tabular-nums shrink-0">
                            {m.progress}/{m.target}
                          </span>
                        </div>
                      </div>
                      {m.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#8CCF8A] shrink-0" />
                      ) : rerollsLeft > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playKeystroke(2);
                            onRerollDailyMission(m.id);
                          }}
                          title={
                            lang === 'id'
                              ? 'Tukar misi gratis (1x/hari)'
                              : 'Free mission reroll (1x/day)'
                          }
                          className="rounded border border-[#2C2F45] bg-[#202233] p-1 text-[#57DCE0] hover:bg-[#57DCE0] hover:text-[#181822] cursor-pointer shrink-0"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* Compact 10-Match WPM Sparkline */}
              <div className="pt-0.5">
                <WpmSparkline entries={matchHistory} lang={lang} height={46} />
              </div>

              {/* Mobile Quick Links (Tutorial & Error History) */}
              <div className="grid grid-cols-2 gap-2 lg:hidden pt-1 border-t border-[#2E3246]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(5);
                    onOpenTutorial();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#1D3025] px-2.5 py-2 font-pixel text-[9px] text-[#8CCF8A] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {lang === 'id' ? 'Cara Main / Tutorial' : 'How to Play'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(2);
                    onOpenHistory();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#182635] px-2.5 py-2 font-pixel text-[9px] text-[#57DCE0] cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {lang === 'id' ? 'Riwayat & Typo' : 'History & Typos'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* [M] Full Daily Missions + 10-Match Sparkline + Last-20 History Modal */}
      {missionsDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setMissionsDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[820px] max-h-[88vh] rounded-2xl border-[3px] border-[#8CCF8A] bg-[#20202C] keeb-shadow-lg flex flex-col overflow-hidden"
          >
            <header className="shrink-0 flex items-center justify-between gap-3 border-b-2 border-[#34344A] bg-[#181822] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <CalendarCheck className="w-5 h-5 text-[#8CCF8A]" />
                <h2 className="font-pixel text-sm text-[#F5C84C]">
                  {lang === 'id'
                    ? 'MISI BENGKEL HARIAN & RIWAYAT DUEL'
                    : 'DAILY WORKSHOP MISSIONS & MATCH HISTORY'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMissionsDrawerOpen(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#34344A] bg-[#2F2F40] px-2.5 py-1 font-pixel text-[10px] text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>[ESC]</span>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* 3 Daily Missions */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-pixel text-xs text-[#F5C84C]">
                    {lang === 'id'
                      ? 'MISI HARIAN (3/HARI)'
                      : 'DAILY MISSIONS (3/DAY)'}
                  </span>
                  <span className="rounded-md border border-[#181822] bg-[#161722] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#57DCE0] tabular-nums">
                    {lang === 'id'
                      ? `Reroll Gratis: ${rerollsLeft}x · Bebas penalti`
                      : `Free Reroll: ${rerollsLeft}x · Zero streak penalty`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {dailyMissions.map((m) => {
                    const pct = Math.min(
                      100,
                      Math.round((m.progress / Math.max(1, m.target)) * 100)
                    );
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl border-2 p-3 flex flex-col justify-between gap-2 ${
                          m.completed
                            ? 'border-[#8CCF8A] bg-[#15281F]'
                            : 'border-[#181822] bg-[#272838]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1 font-mono-keeb text-[10px]">
                            <span className="font-extrabold text-[#F5C84C]">
                              +🪙 {m.rewardCoins}
                            </span>
                            {m.completed ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#8CCF8A]">
                                <CheckCircle2 className="w-3 h-3" />
                                {lang === 'id' ? 'SELESAI' : 'DONE'}
                              </span>
                            ) : (
                              rerollsLeft > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundEngine.unlock();
                                    soundEngine.playKeystroke(2);
                                    onRerollDailyMission(m.id);
                                  }}
                                  title={
                                    lang === 'id'
                                      ? 'Tukar misi (1x/hari)'
                                      : 'Swap mission (1x/day)'
                                  }
                                  className="inline-flex items-center gap-1 rounded border border-[#181822] bg-[#181822] px-1.5 py-0.5 text-[9px] font-bold text-[#57DCE0] hover:bg-[#57DCE0] hover:text-[#181822] cursor-pointer"
                                >
                                  <RefreshCw className="w-2.5 h-2.5" />
                                  <span>Reroll</span>
                                </button>
                              )
                            )}
                          </div>
                          <div className="text-[11px] font-bold text-white leading-snug">
                            {m.title[lang]}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="h-1.5 rounded-full bg-[#14151F] overflow-hidden border border-[#181822]">
                            <div
                              className="h-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: m.completed ? '#8CCF8A' : '#57DCE0',
                              }}
                            />
                          </div>
                          <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/70 tabular-nums text-right">
                            {m.progress}/{m.target}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 10-Match WPM Sparkline */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#181924] p-3.5">
                <WpmSparkline entries={matchHistory} lang={lang} height={58} />
              </div>

              {/* Last-20 History */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-pixel text-xs text-[#57DCE0]">
                  <span className="inline-flex items-center gap-2">
                    <History className="w-4 h-4" />
                    <span>
                      {lang === 'id'
                        ? `RIWAYAT ${matchHistory.length} DUEL TERAKHIR (MAKS 20)`
                        : `LAST ${matchHistory.length} MATCHES (MAX 20)`}
                    </span>
                  </span>
                  <span className="font-mono-keeb text-[11px] text-[#F4EBDD]/65">
                    {lang === 'id'
                      ? `Menang: ${profile.totalWins} · Rekor WPM: ${profile.bestWpm}`
                      : `Wins: ${profile.totalWins} · Best WPM: ${profile.bestWpm}`}
                  </span>
                </div>

                {matchHistory.length === 0 ? (
                  <div className="rounded-xl border-2 border-[#181822] bg-[#292A3B] p-6 text-center text-xs text-[#F4EBDD]/70">
                    {lang === 'id'
                      ? 'Belum ada riwayat pertandingan yang tercatat.'
                      : 'No match history recorded yet.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {matchHistory.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border-2 border-[#181822] bg-[#292A3B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-xs tabular-nums"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[#F4EBDD]/45">#{idx + 1}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                              item.won
                                ? 'bg-[#8CCF8A] text-[#181822]'
                                : 'bg-[#FF5559] text-white'
                            }`}
                          >
                            {item.won
                              ? lang === 'id'
                                ? 'MENANG'
                                : 'WIN'
                              : lang === 'id'
                              ? 'SELESAI'
                              : 'END'}
                          </span>
                          <span className="font-bold text-white uppercase">
                            {item.mode.replace('_', ' ')} · {item.league}
                          </span>
                          {item.isDailyRun && (
                            <span className="rounded border border-[#F5C84C] bg-[#312A1B] px-1.5 py-0.5 text-[9px] font-extrabold text-[#F5C84C]">
                              {lang === 'id' ? 'RUN HARIAN' : 'DAILY RUN'}
                            </span>
                          )}
                        </div>
                        <div className="text-[#57DCE0] font-bold">
                          {item.avgWpm} WPM · {item.accuracy}% · {item.totalDamageDealt} DMG ·{' '}
                          {item.roundsWon} {lang === 'id' ? 'Tahap' : 'Stages'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
