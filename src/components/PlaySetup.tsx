import React, { useEffect } from 'react';
import { KEYBOARD_CHARACTERS, KEYBOARD_SKINS } from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import {
  ArenaBackgroundId,
  GameMode,
  KeyboardCharacterId,
  Language,
  LeagueId,
  PlayerProfile,
  RoundOption,
  SkinId,
} from '../types/game';
import { ProjectilePixelArt } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { getTodayDateKey } from '../utils/seededRandom';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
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
  dailyRunActive,
  onChangeDailyRun,
  characterId,
  skinId,
  backgroundId = 'cutting_mat_senja',
  profile,
  onStartMatch,
  onOpenCollection,
  onOpenCompendium,
  onBack,
}) => {
  const activeDeskmat = getDeskmatById(backgroundId || profile.equippedBackgroundId);
  const effectiveMode: 'solo_roguelike' | 'pvp_duel' | 'team_2v2' =
    selectedMode === 'pvp_duel' || selectedMode === 'team_2v2'
      ? selectedMode
      : 'solo_roguelike';

  const activeChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === characterId) || KEYBOARD_CHARACTERS[0];
  const activeSkin =
    KEYBOARD_SKINS.find((s) => s.id === (skinId || activeChar.skinId)) || KEYBOARD_SKINS[0];
  const winTarget = roundOption >= 1 && roundOption <= 10 ? roundOption : 5;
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
        if (roundOption === 0) onChangeRoundOption(5);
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

  const handleWinTargetChange = (val: number) => {
    const clamped = Math.max(1, Math.min(10, Math.round(val) || 1));
    onChangeRoundOption(clamped);
  };

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-4 py-5 sm:px-8 flex items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      <div className="relative z-10 w-full max-w-[1060px] space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#3A3A4E] pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                onBack();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#3A3A50] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kembali [ESC]' : 'Back [ESC]'}</span>
            </button>
            <div>
              <h1 className="font-pixel text-lg sm:text-xl text-white">
                {lang === 'id' ? 'PERSIAPAN PETUALANGAN & LATIHAN' : 'ADVENTURE & PRACTICE SETUP'}
              </h1>
              <p className="text-xs text-[#F4EBDD]/75">
                {lang === 'id'
                  ? 'Pilih Petualangan Endless, Duel Bot 1v1, atau Arena Tim 2v2, lalu atur liga kecepatan.'
                  : 'Choose Endless Adventure, 1v1 Bot Duel, or 2v2 Squad Arena, and set your speed league.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onOpenCompendium && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  onOpenCompendium();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#20202C] px-3 py-1.5 font-pixel text-[10px] text-[#57DCE0] hover:bg-[#2F2F40] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#F5C84C]" />
                <span>{lang === 'id' ? '[?] Buku Montir & FAQ' : '[?] Compendium & FAQ'}</span>
              </button>
            )}
            <div className="font-mono-keeb text-xs font-bold text-[#F5C84C] tabular-nums">
              {lang === 'id' ? 'Rekor Endless:' : 'Best Endless:'}{' '}
              {lang === 'id' ? 'Tahap' : 'Stage'} {bestStage}
            </div>
          </div>
        </div>

        {/* Main 2-Column Setup Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: 3 Solo/Bot Modes + League + Custom Win Target / Daily Seeded Run */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            {/* 1. Solo / Bot Arena Mode Choice (3 clean options, NO duplicate Ranked) */}
            <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40]/95 p-4 keeb-shadow space-y-3">
              <div className="font-pixel text-xs text-[#F5C84C]">
                {lang === 'id' ? '1. PILIH MODE MAIN [1–3]' : '1. SELECT BATTLE MODE [1–3]'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'solo_roguelike' as const,
                    key: '1',
                    title: lang === 'id' ? 'Petualangan Endless' : 'Endless Adventure',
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
                    title: lang === 'id' ? 'Duel 1v1 vs Bot' : '1v1 Duel vs Bot',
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
                    title: lang === 'id' ? 'Arena Tim 2v2' : '2v2 Squad Arena',
                    sub:
                      lang === 'id'
                        ? 'Kamu + Rekan AI vs 2 Lawan'
                        : 'You + AI Partner vs 2 Rivals',
                    accent: '#8CCF8A',
                    icon: Swords,
                  },
                ].map((m) => {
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
                          onChangeRoundOption(m.id === 'team_2v2' ? 3 : 5);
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
                        <div className="text-[11px] text-[#F4EBDD]/75 mt-0.5 leading-snug">
                          {m.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {effectiveMode === 'pvp_duel' || effectiveMode === 'team_2v2' ? (
                <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="win-target-number"
                      className="font-pixel text-[11px] text-[#8CCF8A]"
                    >
                      {lang === 'id'
                        ? 'MENANG N TAHAP DULUAN (1–10)'
                        : 'FIRST TO N STAGE WINS (1–10)'}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="win-target-number"
                        type="number"
                        min={1}
                        max={10}
                        value={winTarget}
                        onChange={(e) => handleWinTargetChange(Number(e.target.value))}
                        className="w-16 rounded-lg border-2 border-[#181822] bg-[#181822] px-2 py-1 text-center font-mono-keeb text-sm font-extrabold text-[#F5C84C] tabular-nums"
                      />
                      <span className="font-mono-keeb text-xs text-[#F4EBDD]/70">
                        {lang === 'id' ? 'Menang' : 'Wins'}
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={winTarget}
                    onChange={(e) => handleWinTargetChange(Number(e.target.value))}
                    className="w-full accent-[#8CCF8A] cursor-pointer"
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] px-4 py-2.5 text-xs text-[#F5C84C] font-semibold">
                    {lang === 'id'
                      ? 'Petualangan Endless berjalan melintasi Tahap 1, 2, 3... (Boss Glitch + Kontrak tiap tahap ke-3) hingga PCB Utama 0 HP.'
                      : 'Endless Adventure scales across Stage 1, 2, 3... (Boss Glitch + Contract Draft every 3rd stage) until Main PCB hits 0 HP.'}
                  </div>

                  {/* Run Harian (Daily Seeded Run) Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onChangeDailyRun(!dailyRunActive);
                    }}
                    className={`w-full rounded-xl border-2 p-3 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                      dailyRunActive
                        ? 'border-[#8CCF8A] bg-[#163325]'
                        : 'border-[#181822] bg-[#20202C] hover:bg-[#272738]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CalendarDays
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          dailyRunActive ? 'text-[#8CCF8A]' : 'text-[#57DCE0]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-pixel text-[11px] text-white">
                            {lang === 'id' ? '[D] RUN HARIAN' : '[D] DAILY SEEDED RUN'}
                          </span>
                          <span className="rounded border border-[#181822] bg-[#14151F] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                            {todayKey}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#F4EBDD]/75 mt-0.5 leading-snug">
                          {lang === 'id'
                            ? 'Seed kata, bengkel, & kontrak identik untuk semua pemain hari ini. Bebas penalti absen!'
                            : 'Shared deterministic words, shops & contracts for today. Zero missed-day penalty!'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {hasTodayDailyScore && (
                        <span className="rounded-lg border border-[#F5C84C]/50 bg-[#181822] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#F5C84C] tabular-nums">
                          {lang === 'id'
                            ? `Hari ini: Tahap ${profile.dailyBestStage}`
                            : `Today: Stage ${profile.dailyBestStage}`}{' '}
                          · {profile.dailyBestWpm} WPM
                        </span>
                      )}
                      <span
                        className={`rounded-lg border-2 border-[#181822] px-2.5 py-1 font-pixel text-[10px] ${
                          dailyRunActive
                            ? 'bg-[#8CCF8A] text-[#181822]'
                            : 'bg-[#2F2F40] text-[#F4EBDD]/75'
                        }`}
                      >
                        {dailyRunActive
                          ? lang === 'id'
                            ? 'AKTIF ✓'
                            : 'ON ✓'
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
            <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40]/95 p-4 keeb-shadow space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-xs text-[#57DCE0]">
                  {lang === 'id' ? '2. LIGA KECEPATAN [4/L]' : '2. SPEED LEAGUE [4/L]'}
                </span>
                <span className="text-[11px] font-mono-keeb text-[#F4EBDD]/65">
                  {lang === 'id' ? 'Tekan 4 atau L untuk ganti' : 'Press 4 or L to cycle'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
                          active ? 'text-[#181822]/85 font-semibold' : 'text-[#F4EBDD]/70'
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
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40]/95 p-5 keeb-shadow flex-1 flex flex-col justify-between gap-4">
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
                  <div className="pt-2 border-t border-[#323244] text-[11px] font-mono-keeb text-[#F4EBDD]/75 space-y-1">
                    <div>
                      {lang === 'id' ? 'Proyektil:' : 'Shot:'} {activeChar.shotStyle[lang]}
                    </div>
                    <div>
                      {lang === 'id' ? 'Tameng:' : 'Shield:'} {activeChar.shieldName[lang]}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-[#F4EBDD]/65 leading-snug">
                {lang === 'id'
                  ? 'Setiap Karakter Keyboard sudah mencakup bentuk bodi, suara switch, pasif tempur, dan jenis tembakan unik.'
                  : 'Each Keyboard Character bundles body shape, switch audio, combat trait, and projectile style.'}
              </div>
            </div>

            <button
              type="button"
              onClick={launchGame}
              className="w-full flex items-center justify-between rounded-2xl border-[3px] border-[#181822] bg-[#F5C84C] px-5 py-4 text-left text-[#181822] keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer"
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
                      : lang === 'id'
                      ? 'Petualangan Endless'
                      : 'Endless Adventure'
                    : effectiveMode === 'team_2v2'
                    ? `Arena 2v2 (${lang === 'id' ? `Menang ${winTarget}` : `First to ${winTarget}`})`
                    : `Duel vs Bot (${lang === 'id' ? `Menang ${winTarget}` : `First to ${winTarget}`})`}{' '}
                  · {league.toUpperCase()} · {activeChar.name}
                </div>
              </div>
              <Play className="w-6 h-6 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
