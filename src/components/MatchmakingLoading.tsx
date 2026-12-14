import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, Radar, Shield, Sparkles, Swords, X } from 'lucide-react';
import { KEYBOARD_CHARACTERS, KEYBOARD_SKINS } from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import { DEFAULT_RANK_POINTS, generateRankedBotOpponent, getRankedTier } from '../data/ranked';
import { getPlayerTitleLabel } from '../data/titles';
import { soundEngine } from '../engine/audio';
import {
  ArenaBackgroundId,
  Language,
  PlayerProfile,
  RankedOpponent,
  SkinId,
} from '../types/game';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { MascotPixel, TypaholicLogoPixel } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { RankEmblemArt } from './assets/RankEmblemArt';

interface MatchmakingLoadingProps {
  lang: Language;
  backgroundId?: ArenaBackgroundId;
  playerRankPoints?: number;
  profile: PlayerProfile;
  skinId?: SkinId;
  onFound: (opponent: RankedOpponent) => void;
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
  const effectiveBgId = backgroundId || profile.equippedBackgroundId || 'cutting_mat_senja';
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

  const playerAvatar = profile.avatarId || profile.avatarVariant || 'cat_cool';
  const playerUsername = profile.username?.trim() || 'Montir';
  const playerTitle = getPlayerTitleLabel(profile, lang);

  const opponentRef = useRef<RankedOpponent | null>(null);
  if (!opponentRef.current) {
    opponentRef.current = generateRankedBotOpponent(effectiveRp);
  }
  const matchedOpponent = opponentRef.current;
  const oppTier = useMemo(() => getRankedTier(matchedOpponent.rp), [matchedOpponent.rp]);
  const oppChar = useMemo(
    () =>
      KEYBOARD_CHARACTERS.find((c) => c.id === matchedOpponent.characterId) ||
      KEYBOARD_CHARACTERS[1],
    [matchedOpponent.characterId]
  );
  const oppSkin = useMemo(
    () =>
      KEYBOARD_SKINS.find((s) => s.id === matchedOpponent.skinId) || KEYBOARD_SKINS[1],
    [matchedOpponent.skinId]
  );
  const oppDeskmat = useMemo(
    () => getDeskmatById(matchedOpponent.backgroundId),
    [matchedOpponent.backgroundId]
  );

  const [elapsedMs, setElapsedMs] = useState(0);
  const [locked, setLocked] = useState(false);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const finishedRef = useRef(false);
  const lockedRef = useRef(false);

  const handleProceed = useCallback(() => {
    if (finishedRef.current || !lockedRef.current) return;
    finishedRef.current = true;
    soundEngine.playKeystroke(3);
    onFound(matchedOpponent);
  }, [matchedOpponent, onFound]);

  useEffect(() => {
    soundEngine.unlock();
    const start = performance.now();
    const lockAtMs = 1550;
    const totalMs = 2400;

    const tickId = setInterval(() => {
      const elapsed = performance.now() - start;
      setElapsedMs(Math.min(totalMs, elapsed));
      if (!lockedRef.current && elapsed >= lockAtMs) {
        lockedRef.current = true;
        setLocked(true);
        soundEngine.playMatchFound();
      }
      if (!finishedRef.current && elapsed >= totalMs) {
        finishedRef.current = true;
        clearInterval(tickId);
        onFound(matchedOpponent);
      }
    }, 50);

    const cycleId = setInterval(() => {
      if (!lockedRef.current) {
        setCandidateIdx((idx) => (idx + 1) % SCAN_CANDIDATE_NAMES.length);
      }
    }, 240);

    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) return;
      if (e.key === 'Escape' && !lockedRef.current) {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onCancel();
      } else if ((e.key === ' ' || e.key === 'Enter') && lockedRef.current) {
        e.preventDefault();
        handleProceed();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearInterval(tickId);
      clearInterval(cycleId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleProceed, matchedOpponent, onCancel, onFound]);

  const progressPct = Math.min(100, Math.round((elapsedMs / 2400) * 100));
  const timerSec = (elapsedMs / 1000).toFixed(1);

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 py-3 sm:px-4 sm:py-6 flex items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      <div className="relative z-10 w-full max-w-[980px] rounded-2xl border-[3px] border-[#181822] bg-[#1E2130]/95 p-3 sm:p-7 keeb-shadow-lg space-y-3 sm:space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b-2 border-[#343B52] pb-2.5 sm:pb-3.5">
          <TypaholicLogoPixel version="RANKED 1V1 // MATCHMAKING" lang={lang} />
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#8CCF8A]/45 bg-[#15281F] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#8CCF8A]">
              <Shield className="w-3.5 h-3.5" />
              <span>
                {lang === 'id'
                  ? 'Mode Ranked: 0% Efek Skin & Deskmat (Adil!)'
                  : 'Ranked Mode: 0% Skin & Deskmat Effects (Fair!)'}
              </span>
            </div>
            {!locked && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(0);
                  onCancel();
                }}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-[#181822] bg-[#2F2F40] px-3 py-1 font-pixel text-[10px] text-[#F4EBDD] hover:bg-[#3B3B50] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>[ESC] {lang === 'id' ? 'Batal' : 'Cancel'}</span>
              </button>
            )}
          </div>
        </header>

        {/* Left Full Player Profile Card vs Center Radar vs Right Scanning/Matched Rival */}
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-2.5 sm:gap-4 items-stretch">
          {/* LEFT: FULL PLAYER PROFILE CARD */}
          <div
            className={`relative lg:col-span-5 rounded-2xl border-[3px] border-[#181822] p-3 sm:p-4 keeb-shadow flex flex-col justify-between gap-2 sm:gap-3 overflow-hidden ${activeDeskmat.cssClass}`}
            style={{ boxShadow: `4px 4px 0 #181822, inset 0 0 0 2px ${activeDeskmat.stitchColor}` }}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
              <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="card" />
              <div className="absolute inset-0 bg-[#0E111B]/45" />
            </div>

            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-12 w-12 rounded-xl border-2 border-[#181822] bg-[#141724] flex items-center justify-center shrink-0">
                  <MascotPixel variant={playerAvatar} size={38} />
                </div>
                <div className="min-w-0">
                  <div className="font-pixel text-[9px] text-[#57DCE0]">
                    {lang === 'id' ? 'PROFIL PENANTANG · KAMU' : 'YOUR PROFILE'}
                  </div>
                  <div className="font-display text-xl font-extrabold text-white truncate leading-tight">
                    {playerUsername}
                  </div>
                  <div className="font-mono-keeb text-[11px] text-[#F5C84C] font-bold truncate">
                    Lv.{profile.level} · {playerTitle}
                  </div>
                </div>
              </div>

              <span
                className="inline-flex items-center gap-1.5 rounded-lg border-2 px-2 py-1 font-pixel text-[9px] shrink-0"
                style={{
                  backgroundColor: playerTier.bgColor,
                  color: playerTier.color,
                  borderColor: playerTier.borderColor,
                }}
              >
                <RankEmblemArt tierId={playerTier.id} size={16} />
                <span>
                  {playerTier.shortLabel} · {effectiveRp} RP
                </span>
              </span>
            </div>

            <div className="relative z-10 w-full max-w-[210px] sm:max-w-[280px] mx-auto rounded-xl border border-[#181822] bg-[#111520]/85 p-1.5 sm:p-2">
              <KeyboardVisual
                shape={playerChar.shape}
                skin={playerSkin}
                wpm={profile.bestWpm}
                compact
              />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#181822] bg-[#141724]/90 px-3 py-2 font-mono-keeb text-[11px] tabular-nums">
              <span className="text-[#F4EBDD]/90 truncate">
                <strong className="text-white">{playerChar.name}</strong> · {playerSkin.name}
              </span>
              <span className="text-[#57DCE0] font-bold shrink-0">
                {lang === 'id' ? 'Rekor' : 'Best'} {profile.bestWpm || 0} WPM
              </span>
              <span
                className="w-full text-[10px] font-bold truncate"
                style={{ color: activeDeskmat.accentColor }}
              >
                Deskmat: {activeDeskmat.name[lang]}
              </span>
            </div>
          </div>

          {/* CENTER: RADAR / VS BADGE */}
          <div className="lg:col-span-1 flex flex-col items-center justify-center gap-1.5 sm:gap-2 py-0.5 sm:py-1">
            <div className="relative h-14 w-14 sm:h-20 sm:w-20 rounded-full border-[3px] border-[#57DCE0]/70 bg-[#0F131E] flex items-center justify-center overflow-hidden shadow-[0_0_24px_rgba(87,220,224,0.22)]">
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
            <span className="font-mono-keeb text-[11px] font-extrabold text-white tabular-nums">
              {timerSec}s
            </span>
          </div>

          {/* RIGHT: SCANNING -> LOCKED RIVAL REVEAL */}
          <div className="lg:col-span-5 flex flex-col">
            {!locked ? (
              <div className="flex-1 rounded-2xl border-2 border-dashed border-[#57DCE0]/45 bg-[#151724] p-3 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-[10px] text-[#F5C84C]">
                    {lang === 'id' ? 'KALIBRASI ±60 RP...' : 'CALIBRATING ±60 RP...'}
                  </span>
                  <span className="font-mono-keeb text-xs font-bold text-[#57DCE0] animate-pulse">
                    {SCAN_CANDIDATE_NAMES[candidateIdx]}
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#2C3347] bg-[#1C2030] p-4 opacity-80">
                  <div className="h-12 w-12 rounded-xl border-2 border-[#343B52] bg-[#141722] flex items-center justify-center shrink-0">
                    <MascotPixel variant="penguin_king" size={34} />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-36 rounded bg-[#2D354A] animate-pulse" />
                    <div className="h-2.5 w-48 rounded bg-[#242B3D] animate-pulse" />
                  </div>
                </div>

                <div className="rounded-xl border border-[#283044] bg-[#111520] px-3 py-2.5 text-xs font-mono-keeb text-[#F4EBDD]/75 space-y-1">
                  <div className="font-bold text-[#57DCE0]">
                    {lang === 'id'
                      ? `Mencari lawan Tier ${playerTier.name}...`
                      : `Scanning ${playerTier.name} Tier...`}
                  </div>
                  <div>
                    {lang === 'id'
                      ? `Rentang lawan: ${Math.max(0, effectiveRp - 60)}–${
                          effectiveRp + 60
                        } RP · Format FT2 (Best of 3)`
                      : `Match window: ${Math.max(0, effectiveRp - 60)}–${
                          effectiveRp + 60
                        } RP · FT2 Format`}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`relative flex-1 rounded-2xl border-[3px] border-[#8CCF8A] p-3 sm:p-4 keeb-shadow flex flex-col justify-between gap-2 sm:gap-3 overflow-hidden animate-slide-up-fade ${oppDeskmat.cssClass}`}
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                  <DeskmatArtOverlay deskmatId={oppDeskmat.id} variant="card" />
                  <div className="absolute inset-0 bg-[#0F1B17]/55" />
                </div>

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-12 w-12 rounded-xl border-2 border-[#181822] bg-[#141724] flex items-center justify-center shrink-0">
                      <MascotPixel variant="penguin_king" size={38} />
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#8CCF8A]">
                        <Sparkles className="w-3 h-3" />
                        <span>{lang === 'id' ? 'LAWAN TERKUNCI' : 'MATCH LOCKED'}</span>
                      </div>
                      <div className="font-display text-xl font-extrabold text-white truncate leading-tight">
                        {matchedOpponent.name}
                      </div>
                      <div className="font-mono-keeb text-[11px] text-[#F4EBDD]/85 truncate">
                        {oppChar.name} · {oppSkin.name}
                      </div>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 rounded-lg border-2 px-2 py-1 font-pixel text-[9px] shrink-0"
                    style={{
                      backgroundColor: oppTier.bgColor,
                      color: oppTier.color,
                      borderColor: oppTier.borderColor,
                    }}
                  >
                    <RankEmblemArt tierId={oppTier.id} size={16} />
                    <span>
                      {oppTier.shortLabel} · {matchedOpponent.rp} RP
                    </span>
                  </span>
                </div>

                <div className="relative z-10 w-full max-w-[210px] sm:max-w-[280px] mx-auto rounded-xl border border-[#181822] bg-[#12161E]/85 p-1.5 sm:p-2">
                  <KeyboardVisual
                    shape={oppChar.shape}
                    skin={oppSkin}
                    isRival
                    wpm={matchedOpponent.targetWpm}
                    compact
                  />
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#181822] bg-[#141724]/90 px-3 py-2 font-mono-keeb text-[11px] tabular-nums">
                  <span style={{ color: oppDeskmat.accentColor }} className="font-bold truncate">
                    Deskmat: {oppDeskmat.name[lang]}
                  </span>
                  <span className="text-[#FF9159] font-bold shrink-0">
                    Target {matchedOpponent.targetWpm} WPM
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Progress Bar + [SPACE] Skip once locked */}
        <div className="sticky bottom-2 z-30 rounded-xl border border-[#343B52] bg-[#1E2130]/95 p-2 sm:p-0 sm:border-0 sm:bg-transparent sm:static space-y-2">
          <div className="relative h-3.5 rounded-lg border-2 border-[#181822] bg-[#12141E] overflow-hidden">
            <div
              className={`h-full transition-all duration-75 ${
                locked ? 'bg-[#8CCF8A]' : 'bg-[#57DCE0]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
            <div className="absolute inset-0 hp-segments pointer-events-none" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-keeb text-[#F4EBDD]/75">
            <span>
              {locked
                ? lang === 'id'
                  ? 'Lawan terkunci! Menyiapkan arena duel Ranked...'
                  : 'Opponent locked! Entering Ranked Face-Off...'
                : lang === 'id'
                ? 'Memindai montir dengan RP setara...'
                : 'Matching players with similar RP...'}
            </span>
            {locked && (
              <button
                type="button"
                onClick={handleProceed}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#8CCF8A] px-3.5 py-2 sm:py-1.5 font-pixel text-[10px] text-[#181822] keeb-shadow-sm cursor-pointer hover:brightness-105"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span className="hidden md:inline">[SPACE] {lang === 'id' ? 'Lewati' : 'Skip'}</span>
                <span className="md:hidden">{lang === 'id' ? 'Lewati' : 'Skip'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
