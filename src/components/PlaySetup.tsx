import React, { useEffect, useState } from 'react';
import {
  getCharacterShortName,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
  LEAGUE_LABELS,
} from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import {
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  formatMatchFormatShort,
  normalizeMatchCustomSettings,
} from '../data/matchRules';
import {
  ArenaBackgroundId,
  GameMode,
  KeyboardCharacterId,
  Language,
  LeagueId,
  MatchCustomSettings,
  PlayerProfile,
  RoundOption,
  SkinId,
} from '../types/game';
import { ProjectilePixelArt } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { MatchRulesPanel } from './MatchRulesPanel';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { getTodayDateKey } from '../utils/seededRandom';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Play,
  Swords,
  Trophy,
  Wrench,
} from 'lucide-react';

interface PlaySetupProps {
  lang: Language;
  selectedMode: GameMode;
  onChangeMode: (m: GameMode) => void;
  league: LeagueId;
  onChangeLeague: (l: LeagueId) => void;
  roundOption: RoundOption;
  onChangeRoundOption: (r: RoundOption) => void;
  customSettings?: MatchCustomSettings;
  onChangeCustomSettings?: (next: MatchCustomSettings) => void;
  dailyRunActive: boolean;
  onChangeDailyRun: (val: boolean) => void;
  characterId: KeyboardCharacterId;
  skinId?: SkinId;
  backgroundId?: ArenaBackgroundId;
  profile: PlayerProfile;
  onStartMatch: (mode: GameMode, useDailySeed?: boolean) => void;
  onOpenCollection: () => void;
  onOpenCompendium?: () => void;
  onBack: () => void;
}

const LEAGUES: {
  id: LeagueId;
  label: Record<Language, string>;
  wpm: string;
  spec: Record<Language, string>;
}[] = [
  {
    id: 'beginner',
    label: { id: 'Pemula', en: 'Beginner' },
    wpm: '20–40 WPM',
    spec: {
      id: 'Kata 3–6 huruf · Laju paket santai · Bot 24–40 WPM',
      en: '3–6 letter words · Relaxed packet pace · Bot 24–40 WPM',
    },
  },
  {
    id: 'standard',
    label: { id: 'Menengah', en: 'Standard' },
    wpm: '45–75 WPM',
    spec: {
      id: 'Kata 3–8 huruf · Laju paket taktil · Bot 48–75 WPM',
      en: '3–8 letter words · Tactile packet pace · Bot 48–75 WPM',
    },
  },
  {
    id: 'pro',
    label: { id: 'Pro', en: 'Pro' },
    wpm: '80+ WPM',
    spec: {
      id: 'Kata 3–10 huruf · Laju paket kilat · Bot 78–105 WPM',
      en: '3–10 letter words · Rapid packet pace · Bot 78–105 WPM',
    },
  },
];

export const PlaySetup: React.FC<PlaySetupProps> = ({
  lang,
  selectedMode,
  onChangeMode,
  league,
  onChangeLeague,
  roundOption,
  onChangeRoundOption,
  customSettings,
  onChangeCustomSettings,
  dailyRunActive,
  onChangeDailyRun,
  characterId,
  skinId,
  backgroundId = 'polos_hitam',
  profile,
  onStartMatch,
  onOpenCollection,
  onOpenCompendium,
  onBack,
}) => {
  const [showCharDetail, setShowCharDetail] = useState(false);

  const activeDeskmat = getDeskmatById(backgroundId || profile.equippedBackgroundId);
  const effectiveMode: 'solo_roguelike' | 'pvp_duel' | 'team_2v2' =
    selectedMode === 'pvp_duel' || selectedMode === 'team_2v2'
      ? selectedMode
      : 'solo_roguelike';

  const activeChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === characterId) || KEYBOARD_CHARACTERS[0];
  const activeSkin =
    KEYBOARD_SKINS.find((s) => s.id === (skinId || activeChar.skinId)) || KEYBOARD_SKINS[0];
  const effectiveSettings = normalizeMatchCustomSettings(
    customSettings ?? {
      ...DEFAULT_MATCH_CUSTOM_SETTINGS,
      roundLimit: roundOption >= 1 && roundOption <= 9 ? roundOption : 3,
    }
  );
  const handleSettingsChange = (next: MatchCustomSettings) => {
    onChangeCustomSettings?.(next);
    onChangeRoundOption(next.roundLimit);
  };
  const bestStage = profile.bestEndlessStage || 0;
  const todayKey = getTodayDateKey();
  const hasTodayDailyScore = profile.dailyBestDate === todayKey && (profile.dailyBestStage || 0) > 0;

  const launchGame = () => {
    soundEngine.unlock();
    onStartMatch(effectiveMode, effectiveMode === 'solo_roguelike' && dailyRunActive);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '1') {
        soundEngine.playKeystroke(1);
        onChangeMode('solo_roguelike');
      } else if (e.key === '2') {
        soundEngine.playKeystroke(2);
        onChangeMode('pvp_duel');
        if (roundOption === 0) onChangeRoundOption(3);
      } else if (e.key === '3') {
        soundEngine.playKeystroke(3);
        onChangeMode('team_2v2');
        if (roundOption === 0) onChangeRoundOption(3);
      } else if (e.key === '4' || e.key.toLowerCase() === 'l') {
        soundEngine.playKeystroke(4);
        const idx = LEAGUES.findIndex((l) => l.id === league);
        onChangeLeague(LEAGUES[(idx + 1) % LEAGUES.length].id);
      } else if (e.key.toLowerCase() === 'd' && effectiveMode === 'solo_roguelike') {
        e.preventDefault();
        soundEngine.playKeystroke(2);
        onChangeDailyRun(!dailyRunActive);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        launchGame();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const modes = [
    {
      id: 'solo_roguelike' as const,
      key: '1',
      shortTitle: lang === 'id' ? 'Endless' : 'Endless',
      title: 'Solo Endless',
      shortSub:
        lang === 'id'
          ? 'Tahap berlanjut + Boss tiap tahap ke-3 & Bengkel 20d.'
          : 'Infinite stages with Boss every 3rd stage & 20s Workshop.',
      sub:
        lang === 'id'
          ? 'Tahap 1, 2, 3... (Bengkel tiap 45d)'
          : 'Infinite Stages (45s Combat -> 20s Shop)',
      accent: '#F5C84C',
      icon: Trophy,
    },
    {
      id: 'pvp_duel' as const,
      key: '2',
      shortTitle: lang === 'id' ? 'Duel 1v1' : '1v1 Duel',
      title: lang === 'id' ? 'Duel Bot 1v1' : '1v1 Bot Duel',
      shortSub:
        lang === 'id'
          ? 'Duel cepat 1v1 melawan Bot AI (BO1–BO10).'
          : 'Fast 1v1 duel vs AI Bot (BO1–BO10).',
      sub:
        lang === 'id'
          ? 'Menang 1–10 tahap duluan vs AI'
          : 'First to 1–10 stage wins vs AI',
      accent: '#57DCE0',
      icon: Swords,
    },
    {
      id: 'team_2v2' as const,
      key: '3',
      shortTitle: lang === 'id' ? 'Tim 2v2' : '2v2 Team',
      title: lang === 'id' ? 'Arena Tim 2v2' : '2v2 Team Arena',
      shortSub:
        lang === 'id'
          ? 'Kamu + Rekan AI bertarung melawan 2 bot.'
          : 'You + AI Partner vs 2 rival bots.',
      sub:
        lang === 'id'
          ? 'Kamu + Rekan AI vs 2 Lawan'
          : 'You + AI Partner vs 2 Rivals',
      accent: '#8CCF8A',
      icon: Swords,
    },
  ];
  const currentModeObj = modes.find((m) => m.id === effectiveMode) || modes[0];

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 pt-2.5 pb-20 sm:px-8 sm:py-5 flex flex-col lg:items-center lg:justify-center overflow-x-hidden`}
    >
      {/* Hide decorative stage stickers below lg so headers never collide on phones */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block absolute inset-0">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/78 lg:bg-black/25" />
      </div>

      <div className="relative z-10 w-full max-w-[1060px] flex-1 lg:flex-none flex flex-col gap-2.5 sm:gap-5">
        {/* Top Bar: Slim 1-row on < sm, spacious on sm+ */}
        <div className="space-y-1.5 sm:space-y-0 border-b border-[#2F3454] sm:border-b-2 sm:border-[#2F3454] pb-2 sm:pb-3">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(0);
                  onBack();
                }}
                aria-label={lang === 'id' ? 'Kembali' : 'Back'}
                className="pixel-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#242740] px-2.5 py-2 sm:px-3.5 text-xs font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">{lang === 'id' ? 'Kembali [ESC]' : 'Back [ESC]'}</span>
              </button>
              <div className="min-w-0">
                <h1 className="font-mono-keeb font-bold text-[15px] sm:font-pixel sm:text-xl text-[#EFEAD8] leading-tight truncate">
                  <span className="sm:hidden">{lang === 'id' ? 'Solo & Latihan' : 'Solo & Practice'}</span>
                  <span className="hidden sm:inline">{lang === 'id' ? 'PERSIAPAN SOLO & LATIHAN' : 'SOLO & PRACTICE SETUP'}</span>
                </h1>
                <p className="hidden sm:block text-xs text-[#9BA3C2] mt-0.5">
                  {lang === 'id'
                    ? 'Pilih Solo Endless, Duel Bot 1v1, atau Arena Tim 2v2, lalu atur liga kecepatan.'
                    : 'Choose Solo Endless, 1v1 Bot Duel, or 2v2 Team Arena, and set your speed league.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {onOpenCompendium && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    onOpenCompendium();
                  }}
                  aria-label={lang === 'id' ? 'Buku Montir' : 'Compendium'}
                  className="pixel-btn inline-flex items-center gap-1.5 rounded-xl bg-[#242740] px-2.5 py-2 sm:px-3 sm:py-1.5 font-mono-keeb text-[11px] font-bold sm:font-pixel sm:text-[10px] text-[#52D6DE] hover:bg-[#2F3454] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#F0B93C]" />
                  <span className="sm:hidden">{lang === 'id' ? 'Buku' : 'Guide'}</span>
                  <span className="hidden sm:inline">{lang === 'id' ? '[?] Buku Montir & FAQ' : '[?] Compendium & FAQ'}</span>
                </button>
              )}
              <div className="hidden sm:block font-mono-keeb text-xs font-bold text-[#F0B93C] tabular-nums">
                {lang === 'id' ? 'Rekor Endless:' : 'Best Endless:'}{' '}
                {lang === 'id' ? 'Tahap' : 'Stage'} {bestStage}
              </div>
            </div>
          </div>

          {/* Mobile crisp micro-pill underneath header */}
          <div className="sm:hidden flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-[#F0B93C]/35 bg-[#1A1C2E] px-2 py-0.5 font-mono-keeb text-[11px] font-semibold text-[#F0B93C] tabular-nums">
              {lang === 'id' ? 'Rekor Endless:' : 'Best Endless:'}{' '}
              {lang === 'id' ? 'Tahap' : 'Stage'} {bestStage}
            </span>
          </div>
        </div>

        {/* Main 2-Column Setup Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-5 items-stretch">
          {/* Left: 3 Solo/Bot Modes + League + Custom Win Target / Daily Seeded Run */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-2.5 sm:gap-4">
            {/* 1. Solo / Bot Arena Mode Choice */}
            <div className="rounded-xl sm:rounded-2xl border-2 border-[#0D0E17] sm:border-[3px] bg-[#1A1C2E] sm:bg-[#242740]/95 p-2.5 sm:p-4 sm:keeb-shadow space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F0B93C]">
                  {lang === 'id' ? '1. Pilih Mode Main' : '1. Select Battle Mode'}
                  <span className="hidden md:inline font-pixel text-[11px] ml-1">[1–3]</span>
                </span>
              </div>

              {/* Mobile sleek 3-column horizontal mode selector (< md) */}
              <div className="grid grid-cols-3 gap-1.5 md:hidden">
                {modes.map((m) => {
                  const active = effectiveMode === m.id;
                  const Icon = m.icon;
                  return (
                    <button
                      key={`mob_${m.id}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(Number(m.key));
                        onChangeMode(m.id);
                        if ((m.id === 'pvp_duel' || m.id === 'team_2v2') && roundOption === 0) {
                          onChangeRoundOption(3);
                        }
                      }}
                      className={`rounded-xl border-2 px-1.5 py-2 flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-colors min-h-[54px] ${
                        active
                          ? 'bg-[#2F3454] text-[#EFEAD8]'
                          : 'bg-[#11121F] border-[#0D0E17] text-[#9BA3C2]'
                      }`}
                      style={active ? { borderColor: m.accent } : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" style={{ color: m.accent }} />
                      <span className="font-sans text-xs font-bold leading-tight whitespace-nowrap">
                        {m.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile concise 1-line summary below mode selector */}
              <p className="md:hidden text-[11px] leading-snug text-[#9BA3C2] px-0.5">
                {currentModeObj.shortSub}
              </p>

              {/* Desktop mode cards (md+) */}
              <div className="hidden md:grid md:grid-cols-3 gap-2.5">
                {modes.map((m) => {
                  const active = effectiveMode === m.id;
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(Number(m.key));
                        onChangeMode(m.id);
                        if ((m.id === 'pvp_duel' || m.id === 'team_2v2') && roundOption === 0) {
                          onChangeRoundOption(3);
                        }
                      }}
                      className={`rounded-xl border-2 border-[#181822] p-3 text-left transition-transform cursor-pointer flex flex-col justify-between gap-2 ${
                        active
                          ? 'bg-[#20202C] ring-2 -translate-y-0.5'
                          : 'bg-[#242432] hover:bg-[#2A2A3B]'
                      }`}
                      style={{ borderColor: active ? m.accent : '#181822' }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                          style={{ backgroundColor: m.accent }}
                        >
                          [{m.key}]
                        </span>
                        <Icon className="w-4 h-4" style={{ color: m.accent }} />
                      </div>
                      <div>
                        <div className="font-display text-sm font-extrabold text-white">
                          {m.title}
                        </div>
                        <div className="text-[11px] text-[#EAE4D7]/78 mt-0.5 leading-snug">
                          {m.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {effectiveMode === 'pvp_duel' || effectiveMode === 'team_2v2' ? (
                <MatchRulesPanel
                  lang={lang}
                  settings={effectiveSettings}
                  onChange={handleSettingsChange}
                  compact
                />
              ) : (
                <div className="space-y-2 sm:space-y-2.5">
                  <div className="hidden md:block rounded-xl border-2 border-[#181822] bg-[#20202C] px-4 py-2.5 text-xs text-[#F5C84C] font-semibold">
                    {lang === 'id'
                      ? 'Solo Endless berjalan melintasi Tahap 1, 2, 3... (Boss Glitch + Kontrak tiap tahap ke-3) hingga PCB Utama 0 HP.'
                      : 'Solo Endless scales across Stage 1, 2, 3... (Boss Glitch + Contract Draft every 3rd stage) until Main PCB hits 0 HP.'}
                  </div>

                  {/* Run Harian (Daily Seeded Run) Toggle — slim on < sm */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onChangeDailyRun(!dailyRunActive);
                    }}
                    className={`w-full rounded-xl border px-2.5 py-2 sm:p-3 sm:border-2 text-left flex items-center justify-between gap-2 sm:gap-3 cursor-pointer transition-colors ${
                      dailyRunActive
                        ? 'border-[#8CCF8A]/70 bg-[#163325]'
                        : 'border-white/10 sm:border-[#181822] bg-[#161824] sm:bg-[#20202C] hover:bg-[#25293D]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CalendarDays
                        className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                          dailyRunActive ? 'text-[#8CCF8A]' : 'text-[#57DCE0]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="font-mono-keeb font-bold text-xs sm:font-pixel sm:text-[11px] text-[#EAE4D7]">
                            <span className="hidden md:inline">[D] </span>
                            {lang === 'id' ? 'Run Harian' : 'Daily Run'}
                          </span>
                          <span className="rounded border border-white/10 bg-[#12141E] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                            {todayKey}
                          </span>
                        </div>
                        <p className="hidden sm:block text-[11px] text-[#EAE4D7]/78 mt-0.5 leading-snug">
                          {lang === 'id'
                            ? 'Seed kata, bengkel, & kontrak identik untuk semua pemain hari ini. Bebas penalti absen!'
                            : 'Shared deterministic words, shops & contracts for today. Zero missed-day penalty!'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {hasTodayDailyScore && (
                        <span className="hidden sm:inline rounded-lg border border-[#F5C84C]/50 bg-[#181822] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#F5C84C] tabular-nums">
                          {lang === 'id'
                            ? `Hari ini: Tahap ${profile.dailyBestStage}`
                            : `Today: Stage ${profile.dailyBestStage}`}{' '}
                          · {profile.dailyBestWpm} WPM
                        </span>
                      )}
                      <span
                        className={`rounded-lg border px-2 py-1 font-mono-keeb text-[10px] font-bold sm:font-pixel sm:border-2 sm:border-[#181822] ${
                          dailyRunActive
                            ? 'border-[#8CCF8A] bg-[#8CCF8A] text-[#181822]'
                            : 'border-white/10 bg-[#25293D] text-[#EAE4D7]/75'
                        }`}
                      >
                        {dailyRunActive
                          ? lang === 'id'
                            ? 'AKTIF'
                            : 'ON'
                          : lang === 'id'
                          ? 'MATI'
                          : 'OFF'}
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* 2. League / Difficulty */}
            <div className="rounded-xl sm:rounded-2xl border border-white/10 sm:border-[3px] sm:border-[#181822] bg-[#1D2030] sm:bg-[#2F2F40]/95 p-2.5 sm:p-4 sm:keeb-shadow space-y-2 sm:space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F5C84C]/90 sm:text-[#57DCE0]">
                  {lang === 'id' ? '2. Liga Kecepatan' : '2. Speed League'}
                  <span className="hidden md:inline font-pixel text-[11px] ml-1">[4/L]</span>
                </span>
                <span className="hidden md:inline text-[11px] font-mono-keeb text-[#EAE4D7]/65">
                  {lang === 'id' ? 'Tekan 4 atau L untuk ganti' : 'Press 4 or L to cycle'}
                </span>
              </div>

              {/* Compact 3-column pill row on mobile (< sm) */}
              <div className="grid grid-cols-3 gap-1.5 sm:hidden">
                {LEAGUES.map((lg) => {
                  const active = league === lg.id;
                  return (
                    <button
                      key={`mob_lg_${lg.id}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(3);
                        onChangeLeague(lg.id);
                      }}
                      className={`rounded-xl border-2 px-1.5 py-2 text-center cursor-pointer transition-colors ${
                        active
                          ? 'border-[#52D6DE] bg-[#52D6DE] text-[#0D0E17]'
                          : 'border-[#0D0E17] bg-[#11121F] text-[#EFEAD8]'
                      }`}
                    >
                      <div className="text-xs font-bold leading-tight">{lg.label[lang]}</div>
                      <div
                        className={`font-mono-keeb text-[10px] font-semibold mt-0.5 tabular-nums ${
                          active ? 'text-[#0D0E17]/85' : 'text-[#F0B93C]'
                        }`}
                      >
                        {lg.wpm}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Full cards on sm+ */}
              <div className="hidden sm:grid sm:grid-cols-3 gap-2.5">
                {LEAGUES.map((lg) => {
                  const active = league === lg.id;
                  return (
                    <button
                      key={lg.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(3);
                        onChangeLeague(lg.id);
                      }}
                      className={`rounded-xl border-2 border-[#181822] p-3 text-left cursor-pointer ${
                        active
                          ? 'bg-[#57DCE0] text-[#181822]'
                          : 'bg-[#20202C] text-white hover:bg-[#272736]'
                      }`}
                    >
                      <div className="font-display text-sm font-extrabold">
                        {lg.label[lang]}
                      </div>
                      <div
                        className={`font-mono-keeb text-xs font-bold mt-0.5 tabular-nums ${
                          active ? 'text-[#181822]/90' : 'text-[#F5C84C]'
                        }`}
                      >
                        {lg.wpm}
                      </div>
                      <div
                        className={`text-[10px] leading-snug mt-1 ${
                          active ? 'text-[#181822]/85 font-semibold' : 'text-[#EAE4D7]/70'
                        }`}
                      >
                        {lg.spec[lang]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Equipped Keyboard Character Summary + Start Match CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-2.5 sm:gap-4">
            {/* Mobile Compact Horizontal Character Summary Card (< md) */}
            <div className="md:hidden rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] p-2.5 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="w-[100px] shrink-0 rounded-lg border-2 border-[#0D0E17] bg-[#11121F] p-1.5 flex items-center justify-center">
                  <KeyboardVisual
                    shape={activeChar.shape}
                    skin={activeSkin}
                    wpm={profile.bestWpm || 0}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold text-[#F0B93C] leading-tight">
                        {activeChar.name}
                      </div>
                      <div className="font-mono-keeb text-[10px] text-[#9BA3C2] leading-tight mt-0.5">
                        {getCharacterShortName(activeChar)} · {activeChar.switchFreqLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(2);
                        onOpenCollection();
                      }}
                      className="rounded-lg border-2 border-[#0D0E17] bg-[#242740] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#52D6DE] shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'id' ? 'Ganti' : 'Swap'}
                    </button>
                  </div>

                  {/* Two slim 1-line pills */}
                  <div className="flex flex-col gap-1">
                    <div className="rounded-md border border-[#78C87A]/35 bg-[#14261E] px-2 py-0.5 text-[10px] font-semibold text-[#78C87A] leading-tight truncate">
                      + {activeChar.pros[lang]}
                    </div>
                    <div className="rounded-md border border-[#F0B93C]/35 bg-[#292214] px-2 py-0.5 text-[10px] font-semibold text-[#F0B93C] leading-tight truncate">
                      - {activeChar.cons[lang]}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1.5 border-t border-[#2F3454]">
                <span className="text-[11px] font-semibold text-[#EFEAD8]/90 truncate">
                  {activeChar.traitTitle[lang]}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCharDetail((v) => !v)}
                  className="inline-flex items-center gap-0.5 font-mono-keeb text-[10px] font-bold text-[#52D6DE] shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <span>{lang === 'id' ? 'Detail' : 'Details'}</span>
                  {showCharDetail ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {showCharDetail && (
                <div className="rounded-lg border border-[#0D0E17] bg-[#11121F] p-2 space-y-1 text-[11px] font-mono-keeb text-[#EFEAD8]/85">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[#9BA3C2]">{lang === 'id' ? 'Proyektil: ' : 'Shot: '}</span>
                      {activeChar.shotStyle[lang]}
                    </div>
                    <ProjectilePixelArt shape={activeChar.shape} color={activeSkin.underglowColor} />
                  </div>
                  <div>
                    <span className="text-[#9BA3C2]">{lang === 'id' ? 'Tameng: ' : 'Shield: '}</span>
                    {activeChar.shieldName[lang]}
                  </div>
                  <div className="font-sans text-[11px] text-[#9BA3C2] leading-snug pt-0.5">
                    {activeChar.traitDesc[lang]}
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Full Equipped Character Card (md+) */}
            <div className="hidden md:flex rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40]/95 p-5 keeb-shadow flex-1 flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-xs text-white">
                    {lang === 'id' ? 'KARAKTER KEYBOARD AKTIF' : 'EQUIPPED KEYBOARD'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onOpenCollection();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border-2 border-[#181822] bg-[#20202C] px-2.5 py-1 font-mono-keeb text-[11px] font-bold text-[#57DCE0] hover:bg-[#272736] cursor-pointer whitespace-nowrap"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>{lang === 'id' ? 'Ganti di Toko' : 'Swap in Shop'}</span>
                  </button>
                </div>

                <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-4 space-y-2.5">
                  <div className="w-full max-w-[260px] mx-auto">
                    <KeyboardVisual
                      shape={activeChar.shape}
                      skin={activeSkin}
                      wpm={profile.bestWpm || 0}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div>
                      <div className="font-display text-lg font-extrabold text-[#F5C84C]">
                        {activeChar.name}
                      </div>
                      <div className="font-mono-keeb text-xs text-[#57DCE0]">
                        Switch: {activeChar.switchName} ({activeChar.switchFreqLabel})
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#181822] bg-[#181822] px-2.5 py-1.5">
                      <ProjectilePixelArt shape={activeChar.shape} color={activeSkin.underglowColor} />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#323244] space-y-1.5 text-xs">
                    <div className="font-bold text-white">{activeChar.traitTitle[lang]}</div>
                    <div className="rounded-lg border border-[#8CCF8A]/40 bg-[#15281F] px-2.5 py-1.5 text-[11px] text-[#8CCF8A]">
                      <span className="font-extrabold">+ {lang === 'id' ? 'Kelebihan:' : 'Pros:'} </span>
                      {activeChar.pros[lang]}
                    </div>
                    <div className="rounded-lg border border-[#FF9159]/40 bg-[#2C1F1A] px-2.5 py-1.5 text-[11px] text-[#FF9159]">
                      <span className="font-extrabold">- {lang === 'id' ? 'Kekurangan:' : 'Cons:'} </span>
                      {activeChar.cons[lang]}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#323244] text-[11px] font-mono-keeb text-[#EAE4D7]/78 space-y-1">
                    <div>
                      {lang === 'id' ? 'Proyektil:' : 'Shot:'} {activeChar.shotStyle[lang]}
                    </div>
                    <div>
                      {lang === 'id' ? 'Tameng:' : 'Shield:'} {activeChar.shieldName[lang]}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-[#EAE4D7]/65 leading-snug">
                {lang === 'id'
                  ? 'Setiap Karakter Keyboard sudah mencakup bentuk bodi, suara switch, pasif tempur, dan jenis tembakan unik.'
                  : 'Each Keyboard Character bundles body shape, switch audio, combat trait, and projectile style.'}
              </div>
            </div>

            {/* Desktop Primary CTA (md+) */}
            <button
              type="button"
              onClick={launchGame}
              className="hidden md:flex w-full items-center justify-between rounded-2xl border-[3px] border-[#181822] bg-[#F5C84C] px-5 py-4 text-left text-[#181822] keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <div>
                <div className="font-pixel text-sm sm:text-base whitespace-nowrap">
                  {lang === 'id' ? 'MULAI BERTANDING! [ENTER]' : 'START BATTLE! [ENTER]'}
                </div>
                <div className="text-xs font-bold text-[#181822]/80 mt-0.5 tabular-nums">
                  {effectiveMode === 'solo_roguelike'
                    ? dailyRunActive
                      ? lang === 'id'
                        ? `Run Harian (${todayKey})`
                        : `Daily Seeded Run (${todayKey})`
                      : 'Solo Endless'
                    : effectiveMode === 'team_2v2'
                    ? `${lang === 'id' ? 'Arena Tim 2v2' : '2v2 Team Arena'} (${formatMatchFormatShort(effectiveSettings, lang)} · ${effectiveSettings.roundSeconds}s)`
                    : `${lang === 'id' ? 'Duel Bot 1v1' : '1v1 Bot Duel'} (${formatMatchFormatShort(effectiveSettings, lang)} · ${effectiveSettings.roundSeconds}s)`}{' '}
                  · {LEAGUE_LABELS[league][lang]} · {activeChar.name}
                </div>
              </div>
              <Play className="w-6 h-6 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Slim Primary CTA (< md) — Gold .pixel-btn, min-h-[42px] */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[#0D0E17] bg-[#1A1C2E]/96 backdrop-blur-md px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={launchGame}
          className="pixel-btn w-full min-h-[42px] py-2 px-4 rounded-xl bg-gradient-to-b from-[#FFE074] via-[#F0B93C] to-[#D9981F] text-[#0D0E17] flex items-center justify-center gap-2 font-mono-keeb text-[13px] font-extrabold tracking-wide active:scale-[0.98] transition-transform cursor-pointer"
        >
          <Play className="w-4 h-4 fill-[#0D0E17]" />
          <span>{lang === 'id' ? 'MULAI BERTANDING!' : 'START BATTLE!'}</span>
        </button>
      </div>
    </div>
  );
};
