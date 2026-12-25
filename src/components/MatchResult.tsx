import React, { useEffect, useState } from 'react';
import {
  ALL_CATALOG_SKILLS,
  ARTISANS,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
  KEYCAP_ENHANCEMENTS,
  MERGE_RECIPES,
  ORING_CLIPS,
  getStageLabel,
} from '../data/catalog';
import { DESKMATS, getDeskmatById } from '../data/deskmats';
import { SOLO_CONTRACTS } from '../data/missions';
import { getNextRankedTier, getRankedTier, getTierProgressPct } from '../data/ranked';
import { soundEngine } from '../engine/audio';
import { getPosLabel } from '../data/vocabGloss';
import { ArenaBackgroundId, Language, MatchStats, PlayerProfile } from '../types/game';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { AvatarWithFrame } from './AvatarWithFrame';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { SkillCardArt } from './SkillCardArt';
import { WpmSparkline } from './WpmSparkline';
import { RankEmblemArt } from './assets/RankEmblemArt';
import { PixelCoinIcon } from './PixelHudIcons';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Flame,
  History,
  Home,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { PracticeSeed } from './TypingPracticeScreen';

interface MatchResultProps {
  lang: Language;
  backgroundId?: ArenaBackgroundId;
  stats: MatchStats;
  profile: PlayerProfile;
  onOpenCollection: () => void;
  onOpenHistory?: () => void;
  onOpenLeaderboard?: () => void;
  onPracticeWeakness?: (seed: PracticeSeed) => void;
  onPlayAgain: () => void;
  onReturnMenu: () => void;
}

export const MatchResult: React.FC<MatchResultProps> = ({
  lang,
  backgroundId = 'polos_hitam',
  stats,
  profile,
  onOpenCollection,
  onOpenHistory,
  onOpenLeaderboard,
  onPracticeWeakness,
  onPlayAgain,
  onReturnMenu,
}) => {
  const activeDeskmat = getDeskmatById(backgroundId || profile.equippedBackgroundId);
  const [expBarWidth, setExpBarWidth] = useState(0);
  const [rankBarWidth, setRankBarWidth] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [wordVaultOpen, setWordVaultOpen] = useState(false);
  const avatarVariant = profile.avatarId || profile.avatarVariant || 'cat_cool';
  const resultRankPoints = stats.rankAfter ?? profile.rankPoints ?? 150;

  const xpNeeded = Math.max(100, profile.level * 100);
  const targetExpPct = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));
  const targetRankPct =
    typeof stats.rankAfter === 'number' ? getTierProgressPct(stats.rankAfter) : 0;

  useEffect(() => {
    soundEngine.playResultStinger(stats.won);
  }, [stats.won]);

  useEffect(() => {
    const t = setTimeout(() => {
      setExpBarWidth(targetExpPct);
      setRankBarWidth(targetRankPct);
    }, 90);
    return () => clearTimeout(t);
  }, [targetExpPct, targetRankPct]);

  const unlockedChars = KEYBOARD_CHARACTERS.filter(
    (c) => c.cost > 0 && !profile.unlockedCharacters.includes(c.id)
  ).sort((a, b) => a.cost - b.cost);
  const cheapestLocked = unlockedChars[0];
  const canUnlockCharacter = Boolean(
    cheapestLocked && profile.keebCoins >= cheapestLocked.cost
  );

  // Near-Miss Hook: closest locked Character/Skin/Deskmat + next undiscovered Hybrid Merge
  const lockedUnlockables = [
    ...KEYBOARD_CHARACTERS.filter(
      (c) => c.cost > 0 && !profile.unlockedCharacters.includes(c.id)
    ).map((c) => ({ kind: 'char' as const, name: c.name, cost: c.cost })),
    ...KEYBOARD_SKINS.filter(
      (s) => s.cost > 0 && !profile.unlockedSkins.includes(s.id)
    ).map((s) => ({ kind: 'skin' as const, name: s.name, cost: s.cost })),
    ...DESKMATS.filter(
      (d) => d.cost > 0 && !profile.unlockedBackgrounds.includes(d.id)
    ).map((d) => ({ kind: 'deskmat' as const, name: d.name[lang], cost: d.cost })),
  ];
  const nearMissGoal = lockedUnlockables
    .map((item) => ({ ...item, gap: item.cost - profile.keebCoins }))
    .sort((a, b) => {
      const aPositive = a.gap > 0 ? 0 : 1;
      const bPositive = b.gap > 0 ? 0 : 1;
      if (aPositive !== bPositive) return aPositive - bPositive;
      return Math.abs(a.gap) - Math.abs(b.gap);
    })[0];

  const nextMergeGoal = MERGE_RECIPES.find(
    (r) => !(profile.discoveredMerges || []).includes(r.id)
  );
  const nextMergeIngA = nextMergeGoal
    ? ARTISANS.find((a) => a.id === nextMergeGoal.ingredientA)?.name
    : undefined;
  const nextMergeIngB = nextMergeGoal
    ? ARTISANS.find((a) => a.id === nextMergeGoal.ingredientB)?.name
    : undefined;

  // Previous 5 matches excluding the just-finished one at index 0
  const prev5 = (profile.matchHistory || []).slice(1, 6);
  const prev5AvgWpm =
    prev5.length > 0
      ? Math.round(prev5.reduce((s, e) => s + e.avgWpm, 0) / prev5.length)
      : null;
  const wpmDelta = prev5AvgWpm !== null ? stats.avgWpm - prev5AvgWpm : null;

  const highestStage = stats.roundHistory.reduce(
    (max, r) => (r.won ? Math.max(max, r.round) : max),
    0
  );

  const handleCopySummary = React.useCallback(() => {
    const modeTitle = stats.isDailyRun
      ? `${lang === 'id' ? 'RUN HARIAN' : 'DAILY RUN'} (${stats.dailySeed?.replace('daily_', '') || 'TODAY'})`
      : stats.mode.toUpperCase();
    const deltaStr =
      wpmDelta !== null
        ? ` (${wpmDelta >= 0 ? '+' : ''}${wpmDelta} vs 5-match avg)`
        : '';
    const text = [
      `TYPAHOLIC · ${modeTitle} · ${stats.league.toUpperCase()}`,
      lang === 'id'
        ? `${stats.won ? 'MENANG' : 'SELESAI'} · ${stats.roundsWon} Tahap`
        : `${stats.won ? 'VICTORY' : 'FINISHED'} · ${stats.roundsWon} Stages`,
      lang === 'id'
        ? `WPM: ${stats.avgWpm}${deltaStr} | Akurasi: ${stats.accuracy}% | Total DMG: ${stats.totalDamageDealt} | Pukulan Max: ${stats.biggestHit}`
        : `WPM: ${stats.avgWpm}${deltaStr} | Accuracy: ${stats.accuracy}% | Total DMG: ${stats.totalDamageDealt} | Biggest Hit: ${stats.biggestHit}`,
    ].join('\n');
    try {
      navigator.clipboard?.writeText(text);
      setCopiedSummary(true);
      soundEngine.playCashChime();
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  }, [lang, stats, wpmDelta]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '1' || e.key === 'Enter') {
        e.preventDefault();
        soundEngine.playKeystroke(2);
        onPlayAgain();
      } else if (e.key === '2') {
        e.preventDefault();
        soundEngine.playKeystroke(3);
        onOpenCollection();
      } else if (e.key === '3' || e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onReturnMenu();
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopySummary();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCopySummary, onOpenCollection, onPlayAgain, onReturnMenu]);

  const discoveredEntries = (stats.newlyDiscoveredItems || []).map((rawId) => {
    if (rawId.startsWith('clip_')) {
      const clipId = rawId.replace('clip_', '');
      const clip = ORING_CLIPS.find((c) => c.id === clipId);
      return {
        id: rawId,
        artId: rawId,
        name: clip?.name || rawId,
        tag: lang === 'id' ? 'KLIP O-RING' : 'O-RING CLIP',
      };
    }
    const enh = KEYCAP_ENHANCEMENTS.find((e) => e.id === rawId);
    if (enh) {
      return {
        id: rawId,
        artId: rawId,
        name: enh.name,
        tag: 'KEYCAP',
      };
    }
    const skill = ALL_CATALOG_SKILLS.find((s) => s.id === rawId);
    return {
      id: rawId,
      artId: rawId,
      name: skill?.name || rawId,
      tag: skill?.rarity || 'ITEM',
    };
  });

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 py-4 sm:px-4 sm:py-8 flex items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/78 lg:bg-black/25" />
      </div>
      <div className="relative z-10 w-full max-w-[780px] rounded-xl sm:rounded-2xl border-2 border-[#0D0E17] sm:border-[3px] bg-[#1A1C2E]/96 sm:bg-[#242740]/96 p-2.5 sm:p-8 keeb-shadow-lg space-y-3 sm:space-y-5">
        {/* Mobile Sunburst Hero Result Banner (< sm) */}
        <div className="sm:hidden relative overflow-hidden rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-4 text-center flex flex-col items-center gap-2">
          {/* CSS Conic Sunburst Glow */}
          <div
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 h-52 w-52 rounded-full opacity-30"
            style={{
              background: stats.won
                ? 'repeating-conic-gradient(from 0deg, #F0B93C 0deg 15deg, transparent 15deg 30deg)'
                : 'repeating-conic-gradient(from 0deg, #EB5358 0deg 15deg, transparent 15deg 30deg)',
              maskImage: 'radial-gradient(circle, black 10%, transparent 72%)',
              WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 72%)',
            }}
          />
          <div className="relative z-10 font-mono-keeb text-[10px] font-bold text-[#F0B93C]">
            {stats.isDailyRun
              ? lang === 'id'
                ? 'RUN HARIAN'
                : 'DAILY RUN'
              : stats.mode === 'solo_roguelike'
              ? 'SOLO ENDLESS'
              : stats.mode === 'ranked_1v1'
              ? 'RANKED 1V1'
              : stats.mode === 'lan_duel'
              ? 'LAN 1V1'
              : stats.mode === 'lan_2v2'
              ? 'LAN 2V2'
              : 'DUEL'}{' '}
            · {stats.league.toUpperCase()}
          </div>
          <div className="relative z-10 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full blur-md opacity-55"
              style={{
                backgroundColor: stats.won ? '#F0B93C' : '#EB5358',
              }}
            />
            <div className="relative">
              <AvatarWithFrame
                avatarId={avatarVariant}
                customPhotoUrl={profile.customAvatarDataUrl}
                frameId={profile.avatarFrameId}
                bgColor={profile.avatarBgColor}
                rankPoints={resultRankPoints}
                size={48}
              />
            </div>
          </div>
          <h1
            className={`relative z-10 font-pixel text-xl tracking-wide leading-tight ${
              stats.won ? 'text-[#FFE074]' : 'text-[#EB5358]'
            }`}
          >
            {stats.won
              ? lang === 'id'
                ? 'MENANG!'
                : 'VICTORY!'
              : stats.abandonedEarly
              ? lang === 'id'
                ? 'KELUAR DINI'
                : 'FORFEIT'
              : lang === 'id'
              ? 'KALAH'
              : 'DEFEAT'}
          </h1>

          {/* Compact Reward Chips */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 font-mono-keeb text-[11px] font-extrabold tabular-nums pt-0.5">
            {stats.mode === 'ranked_1v1' && typeof stats.rankDelta === 'number' && (
              <span
                className={`rounded-md border border-[#0D0E17] px-2 py-0.5 ${
                  stats.rankDelta >= 0
                    ? 'bg-[#173024] text-[#78C87A]'
                    : 'bg-[#3A1E24] text-[#EB5358]'
                }`}
              >
                {stats.rankDelta >= 0 ? `+${stats.rankDelta}` : stats.rankDelta} RP
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-md border border-[#0D0E17] bg-[#2D2512] px-2 py-0.5 text-[#F0B93C]">
              +<PixelCoinIcon size={13} />
              {stats.coinsEarned}
            </span>
            <span className="rounded-md border border-[#0D0E17] bg-[#14281E] px-2 py-0.5 text-[#78C87A]">
              +{stats.xpEarned} XP
            </span>
          </div>
        </div>

        {/* Desktop Header Banner (sm+) */}
        <div className="hidden sm:flex items-center justify-between gap-4 border-b-2 border-[#3E3E54] pb-4">
          <div>
            <div className="font-pixel text-xs text-[#F5C84C]">
              {stats.isDailyRun
                ? `${lang === 'id' ? 'RUN HARIAN' : 'DAILY RUN'} (${stats.dailySeed?.replace('daily_', '') || ''})`
                : stats.mode === 'solo_roguelike'
                ? 'SOLO ENDLESS'
                : stats.mode === 'lan_duel'
                ? 'LAN 1V1 MATCH'
                : stats.mode === 'lan_2v2'
                ? 'LAN 2V2 SQUAD'
                : stats.mode === 'team_2v2'
                ? '2V2 TEAM ARENA'
                : stats.mode === 'ranked_1v1'
                ? 'RANKED 1V1'
                : 'DUEL VS BOT'}{' '}
              · {stats.league.toUpperCase()}
              {stats.mode === 'solo_roguelike' && highestStage > 0
                ? ` · ${getStageLabel(highestStage, lang)}`
                : ''}
            </div>
            <h1
              className={`font-display text-3xl sm:text-4xl font-extrabold mt-1 ${
                stats.won ? 'text-[#57DCE0]' : 'text-[#FF5559]'
              }`}
            >
              {stats.won
                ? lang === 'id'
                  ? 'KAMU MENANG!'
                  : 'CHAMPION VICTORY!'
                : stats.abandonedEarly
                ? lang === 'id'
                  ? 'KELUAR DINI — TANPA HADIAH'
                  : 'EARLY FORFEIT — NO REWARDS'
                : lang === 'id'
                ? 'RUN SELESAI — HADIAH DITERIMA!'
                : 'RUN ENDED — REWARDS EARNED!'}
            </h1>
          </div>
          {stats.won ? (
            <Trophy className="w-12 h-12 text-[#F5C84C] shrink-0" />
          ) : (
            <ShieldAlert className="w-12 h-12 text-[#FF5559] shrink-0" />
          )}
        </div>

        {/* Permanent Rewards + Animated EXP Level Bar */}
        <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-4 space-y-3">
          {stats.abandonedEarly && (
            <div className="rounded-lg border border-[#FF5559]/50 bg-[#3A1E24] px-3 py-2 text-xs text-[#FF91B5]">
              {lang === 'id'
                ? 'Keluar sebelum 20 detik / 5 kata / 150 DMG tidak memberikan Koin, EXP, maupun progres Misi Harian.'
                : 'Leaving before 20s / 5 words / 150 DMG grants 0 Coins, 0 EXP, and no Daily Mission progress.'}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-pixel text-xs text-[#F4EBDD]">
              {lang === 'id' ? 'HADIAH PROFIL PERMANEN:' : 'PERMANENT ACCOUNT REWARDS:'}
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono-keeb text-sm font-extrabold">
              <span className="text-[#F5C84C]">
                +🪙 {stats.coinsEarned} {lang === 'id' ? 'Koin Bengkel' : 'Workshop Coins'}
              </span>
              {(stats.dailyMissionCoins || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded border border-[#8CCF8A]/50 bg-[#15281F] px-2 py-0.5 text-[11px] text-[#8CCF8A]">
                  +🪙 {stats.dailyMissionCoins} {lang === 'id' ? 'Misi Harian' : 'Daily Mission'}
                </span>
              )}
              {(stats.newlyUnlockedAchievements?.length || 0) > 0 && (
                <span
                  title={stats.newlyUnlockedAchievements!.map((a) => a.title[lang]).join(', ')}
                  className="inline-flex items-center gap-1 rounded border border-[#F0B93C]/70 bg-[#3A2E14] px-2 py-0.5 text-[11px] text-[#F0B93C]"
                >
                  🏆 {lang === 'id' ? 'PENCAPAIAN BARU!' : 'NEW ACHIEVEMENT!'} +🪙{' '}
                  {stats.achievementCoins || 0}
                </span>
              )}
              {(stats.streakBonusCoins || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded border border-[#F5C84C]/50 bg-[#F5C84C]/15 px-2 py-0.5 text-[11px] text-[#F5C84C]">
                  <Flame className="w-3 h-3" />
                  +{stats.streakBonusCoins} {lang === 'id' ? 'Kombo Mulus' : 'Clean Streak'}
                </span>
              )}
              <span className="text-[#8CCF8A]">+{stats.xpEarned} XP</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-keeb">
              <span className="font-pixel text-[11px] text-[#57DCE0]">
                LEVEL {profile.level}
              </span>
              <span className="text-[#F4EBDD]/80 tabular-nums">
                {profile.xp} / {xpNeeded} EXP · Total 🪙 {profile.keebCoins}{' '}
                {lang === 'id' ? 'Koin' : 'Coins'}
              </span>
            </div>
            <div className="relative h-3.5 rounded-md border-2 border-[#181822] bg-[#14141D] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8CCF8A] via-[#57DCE0] to-[#F5C84C] transition-all duration-700 ease-out"
                style={{ width: `${expBarWidth}%` }}
              />
              <div className="absolute inset-0 hp-segments pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Ranked RP Progression Card */}
        {stats.mode === 'ranked_1v1' &&
          typeof stats.rankBefore === 'number' &&
          typeof stats.rankAfter === 'number' &&
          (() => {
            const beforeTier = getRankedTier(stats.rankBefore);
            const afterTier = getRankedTier(stats.rankAfter);
            const nextTier = getNextRankedTier(stats.rankAfter);
            const delta = stats.rankDelta ?? stats.rankAfter - stats.rankBefore;
            const promoted = afterTier.minRp > beforeTier.minRp;
            const demoted = afterTier.minRp < beforeTier.minRp;
            return (
              <div
                className="rounded-xl border-2 p-4 space-y-2.5"
                style={{
                  backgroundColor: afterTier.bgColor,
                  borderColor: afterTier.borderColor,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl border-2 border-[#181822] bg-[#141622]/90 flex items-center justify-center shrink-0">
                      <RankEmblemArt tierId={afterTier.id} size={36} />
                    </div>
                    <div>
                      <div className="font-pixel text-xs" style={{ color: afterTier.color }}>
                        {afterTier.label[lang].toUpperCase()} · {stats.rankAfter} RP
                      </div>
                      {stats.rankedOpponentName && (
                        <div className="font-mono-keeb text-[11px] text-[#F4EBDD]/75">
                          vs {stats.rankedOpponentName} ({stats.rankedOpponentRp} RP)
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {stats.rankBonusReason === 'membran_shield' ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#8CCF8A]/55 bg-[#15281F] px-2.5 py-1 font-pixel text-[10px] text-[#8CCF8A]">
                        <Shield className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'id' ? 'Membran Shield: 0 RP Hilang' : 'Membrane Shield: 0 RP Lost'}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`rounded-md border border-[#181822] px-2.5 py-1 font-pixel text-xs tabular-nums ${
                          delta >= 0 ? 'bg-[#8CCF8A] text-[#181822]' : 'bg-[#FF5559] text-white'
                        }`}
                      >
                        {delta >= 0 ? `+${delta}` : delta} RP
                      </span>
                    )}
                    {(stats.rankBonusReason === 'ko' || stats.rankBonusReason === 'accuracy') && (
                      <span className="rounded-md border border-[#F5C84C]/60 bg-[#312814] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                        {stats.rankBonusReason === 'ko' ? '+5 RP KO BONUS' : '+5 RP 95%+ ACC'}
                      </span>
                    )}
                  </div>
                </div>

                {(promoted || demoted) && (
                  <div
                    className={`rounded-lg border px-3 py-1.5 font-pixel text-[10px] ${
                      promoted
                        ? 'border-[#F5C84C] bg-[#F5C84C]/15 text-[#F5C84C]'
                        : 'border-[#FF9159] bg-[#2C1F1A] text-[#FF9159]'
                    }`}
                  >
                    {promoted
                      ? lang === 'id'
                        ? `NAIK TIER! ${beforeTier.label.id} -> ${afterTier.label.id}!`
                        : `TIER PROMOTED! ${beforeTier.label.en} -> ${afterTier.label.en}!`
                      : lang === 'id'
                      ? `TURUN TIER: ${beforeTier.label.id} -> ${afterTier.label.id}`
                      : `TIER DEMOTED: ${beforeTier.label.en} -> ${afterTier.label.en}`}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between font-mono-keeb text-[11px] text-[#F4EBDD]/80 tabular-nums">
                    <span>
                      {stats.rankBefore} RP → {stats.rankAfter} RP
                    </span>
                    <span>
                      {nextTier
                        ? lang === 'id'
                          ? `Menuju ${nextTier.label.id} (${nextTier.minRp} RP)`
                          : `Next: ${nextTier.label.en} (${nextTier.minRp} RP)`
                        : lang === 'id'
                        ? 'Tier Tertinggi Tercapai!'
                        : 'Top Tier Reached!'}
                    </span>
                  </div>
                  <div className="relative h-3 rounded-md border-2 border-[#181822] bg-[#12141E] overflow-hidden">
                    <div
                      className="h-full transition-all duration-700 ease-out"
                      style={{ width: `${rankBarWidth}%`, backgroundColor: afterTier.color }}
                    />
                    <div className="absolute inset-0 hp-segments pointer-events-none" />
                  </div>
                </div>
              </div>
            );
          })()}

        {/* Near-Miss Hook: Closest Character/Skin/Deskmat & Hybrid Merge */}
        {(nearMissGoal || nextMergeGoal) && (
          <div className="rounded-xl border-2 border-[#57DCE0]/60 bg-[#17212C] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="space-y-1 min-w-0">
              <div className="font-pixel text-[10px] text-[#F5C84C]">
                {lang === 'id' ? 'HAMPIR TERBUKA!' : 'ALMOST UNLOCKED!'}
              </div>
              {nearMissGoal && (
                <div className="font-mono-keeb text-xs font-bold text-[#F4EBDD]">
                  {nearMissGoal.gap > 0
                    ? lang === 'id'
                      ? `Kurang 🪙 ${nearMissGoal.gap} Koin lagi untuk ${nearMissGoal.name}!`
                      : `Only 🪙 ${nearMissGoal.gap} more Coins for ${nearMissGoal.name}!`
                    : lang === 'id'
                    ? `Koinmu cukup (🪙 ${nearMissGoal.cost}) untuk membuka ${nearMissGoal.name}!`
                    : `Enough Coins (🪙 ${nearMissGoal.cost}) to unlock ${nearMissGoal.name}!`}
                </div>
              )}
              {nextMergeGoal && (
                <div className="font-mono-keeb text-[11px] text-[#57DCE0]">
                  {lang === 'id' ? 'Resep Merge Berikutnya: ' : 'Next Hybrid Merge: '}
                  <span className="font-bold text-white">
                    {nextMergeIngA} + {nextMergeIngB} → {nextMergeGoal.result.name}
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenCollection}
              className="shrink-0 rounded-lg border-2 border-[#181822] bg-[#57DCE0] px-3 py-1.5 font-pixel text-[10px] text-[#181822] hover:brightness-105 cursor-pointer"
            >
              {lang === 'id' ? 'CEK TOKO' : 'OPEN SHOP'}
            </button>
          </div>
        )}

        {/* Newly Discovered ??? Items from this match */}
        {discoveredEntries.length > 0 && (
          <div className="rounded-xl border-2 border-[#F5C84C] bg-[#312A1B] p-3.5 space-y-2.5">
            <div className="flex items-center gap-2 font-pixel text-[11px] text-[#F5C84C]">
              <Sparkles className="w-4 h-4" />
              <span>
                {lang === 'id'
                  ? `PENEMUAN BARU DI BUKU MONTIR (${discoveredEntries.length} ITEM ??? TERBUKA!)`
                  : `NEW COMPENDIUM DISCOVERIES (${discoveredEntries.length} UNLOCKED!)`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {discoveredEntries.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border-2 border-[#181822] bg-[#20202C] px-2.5 py-2 flex items-center gap-2.5"
                >
                  <SkillCardArt artId={item.artId} size={36} />
                  <div className="min-w-0">
                    <div className="font-pixel text-[10px] text-[#57DCE0]">{item.tag}</div>
                    <div className="font-display text-xs font-extrabold text-white truncate">
                      {item.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Word Vault: Collapsible on Mobile (< sm), Expanded on sm+ */}
        {stats.learnedWords && stats.learnedWords.length > 0 && (
          <div className="rounded-xl border-2 border-[#57DCE0]/75 bg-[#122631]/95 p-2.5 sm:p-3.5 space-y-2.5">
            <button
              type="button"
              onClick={() => setWordVaultOpen((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-left sm:pointer-events-none cursor-pointer"
            >
              <div className="flex items-center gap-2 font-mono-keeb text-xs font-extrabold sm:font-pixel sm:text-[11px] text-[#57DCE0]">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'id'
                    ? 'Word Vault (Kata Baru)'
                    : 'Word Vault (New Words)'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded-md border border-[#57DCE0]/45 bg-[#0D1B23] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#8CCF8A]">
                  {stats.learnedWords.slice(0, 3).length} · {profile.masteredWords?.length ?? 0}
                </span>
                <span className="sm:hidden text-[#57DCE0]">
                  {wordVaultOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </div>
            </button>
            <div
              className={`${
                wordVaultOpen ? 'grid' : 'hidden'
              } sm:grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5`}
            >
              {stats.learnedWords.slice(0, 3).map((item) => (
                <div
                  key={item.word}
                  className="rounded-lg border-2 border-[#181822] bg-[#1C2131] p-2.5 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono-keeb text-sm font-extrabold tracking-wide text-[#F5C84C]">
                      {item.word}
                    </span>
                    <span className="rounded border border-[#353C54] bg-[#121622] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#57DCE0]">
                      [{getPosLabel(item.pos, lang)}]
                    </span>
                  </div>
                  <p className="font-display text-xs font-bold text-[#F4EBDD] leading-snug">
                    {item.meaning[lang]}
                  </p>
                  <p className="font-mono-keeb text-[10px] text-[#8CCF8A]/90">
                    {lang === 'id' ? `EN: ${item.translation}` : `ID: ${item.translation}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4 Summary Metrics + WPM Delta vs Last-5 Average */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: 'AVG WPM',
              value: `${stats.avgWpm}`,
              color: '#57DCE0',
              sub:
                wpmDelta !== null
                  ? `${wpmDelta >= 0 ? '+' : ''}${wpmDelta} vs 5-avg`
                  : undefined,
              subColor: wpmDelta !== null && wpmDelta >= 0 ? '#8CCF8A' : '#FF9159',
            },
            {
              label: lang === 'id' ? 'AKURASI' : 'ACCURACY',
              value: `${stats.accuracy}%`,
              color: '#8CCF8A',
            },
            {
              label: lang === 'id' ? 'PUKULAN TERBESAR' : 'BIGGEST HIT',
              value: `${stats.biggestHit}`,
              color: '#F5C84C',
            },
            {
              label: 'TOTAL DMG',
              value: `${stats.totalDamageDealt}`,
              color: '#FF91B5',
            },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3 text-center"
            >
              <div className="text-[11px] font-mono-keeb text-[#F4EBDD]/65">{m.label}</div>
              <div
                className="font-mono-keeb text-2xl font-extrabold mt-1 tabular-nums"
                style={{ color: m.color }}
              >
                {m.value}
              </div>
              {m.sub && (
                <div
                  className="font-mono-keeb text-[10px] font-extrabold mt-0.5 tabular-nums"
                  style={{ color: m.subColor }}
                >
                  {m.sub}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 10-Match WPM Sparkline + Copyable Summary */}
        <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] p-3.5 space-y-2.5">
          <WpmSparkline entries={profile.matchHistory || []} lang={lang} height={48} />

          {stats.contractsTaken && stats.contractsTaken.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#2E2E42] text-[10px] font-mono-keeb">
              <span className="text-[#F4EBDD]/65">
                {lang === 'id' ? 'Kontrak Aktif:' : 'Contracts:'}
              </span>
              {stats.contractsTaken.map((cId) => {
                const c = SOLO_CONTRACTS.find((x) => x.id === cId);
                return (
                  <span
                    key={cId}
                    className="rounded border border-[#181822] px-1.5 py-0.5 font-bold text-[#181822]"
                    style={{ backgroundColor: c?.accentColor || '#F5C84C' }}
                  >
                    {c?.name[lang] || cId}
                  </span>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  onOpenLeaderboard();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#2D2414] px-3 py-1.5 font-pixel text-[10px] text-[#F5C84C] hover:bg-[#3A2E1A] cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Peringkat Global' : 'Leaderboard'}</span>
              </button>
            )}
            {onOpenHistory && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  onOpenHistory();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#162732] px-3 py-1.5 font-pixel text-[10px] text-[#57DCE0] hover:bg-[#1E3544] cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id' ? 'Evaluasi Ketikan & Riwayat' : 'Error Reflection & History'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopySummary}
              className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] px-3 py-1.5 font-pixel text-[10px] cursor-pointer transition-colors ${
                copiedSummary
                  ? 'bg-[#8CCF8A] text-[#181822]'
                  : 'bg-[#2F2F40] text-[#F5C84C] hover:bg-[#3A3A52]'
              }`}
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedSummary
                  ? lang === 'id'
                    ? 'Tersalin!'
                    : 'Copied!'
                  : lang === 'id'
                  ? '[C] Salin Ringkasan'
                  : '[C] Copy Summary'}
              </span>
            </button>
          </div>
        </div>

        {/* Round-by-Round Breakdown */}
        <div className="space-y-2">
          <h3 className="font-pixel text-xs text-white">
            {lang === 'id' ? 'RINGKASAN STAGE / RONDE' : 'STAGE / ROUND BREAKDOWN'}
          </h3>
          <div className="space-y-2 max-h-[175px] overflow-y-auto pr-1">
            {stats.roundHistory.map((r) => (
              <div
                key={r.round}
                className="rounded-xl border-2 border-[#181822] bg-[#20202C] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-xs"
              >
                <span className="font-bold text-white">
                  {stats.mode === 'solo_roguelike'
                    ? getStageLabel(r.round, lang)
                    : `${lang === 'id' ? 'Ronde' : 'Round'} ${r.round}`}{' '}
                  ·{' '}
                  <span
                    className={
                      r.won
                        ? 'text-[#8CCF8A]'
                        : r.reason === 'SURRENDER'
                        ? 'text-[#F5C84C]'
                        : 'text-[#FF5559]'
                    }
                  >
                    {r.won
                      ? lang === 'id'
                        ? 'MENANG'
                        : 'WIN'
                      : r.reason === 'SURRENDER'
                      ? lang === 'id'
                        ? 'AKHIRI RUN'
                        : 'RETREAT'
                      : lang === 'id'
                      ? 'KALAH'
                      : 'LOSS'}{' '}
                    ({r.reason})
                  </span>
                </span>
                <span className="text-[#F4EBDD]/75">
                  {r.avgWpm} WPM · {r.accuracy}% · {r.damageDealt} DMG · {r.parries}{' '}
                  {lang === 'id' ? 'Tangkis' : 'Parries'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        {/* Mobile (< sm): Compact Secondary Row + 2 Bold Bottom CTAs */}
        <div className="sm:hidden space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(3);
                onOpenCollection();
              }}
              className={`pixel-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 font-mono-keeb text-[11px] font-extrabold cursor-pointer ${
                canUnlockCharacter
                  ? 'bg-[#F0B93C] text-[#0D0E17]'
                  : 'bg-[#2D2144] text-[#EFEAD8]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{lang === 'id' ? 'Toko' : 'Shop'}</span>
            </button>
            {onPracticeWeakness &&
              ((stats.missedWords && stats.missedWords.length > 0) ||
                (stats.missedTargetChars && Object.keys(stats.missedTargetChars).length > 0)) && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    const weakWords = (stats.missedWords || []).map((w) => w.word.toUpperCase());
                    const weakLetters = Object.entries(stats.missedTargetChars || {})
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 6)
                      .map(([ch]) => ch.toUpperCase());
                    onPracticeWeakness({ weakWords, weakLetters });
                  }}
                  className="pixel-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3A2E14] px-2.5 py-2 font-mono-keeb text-[11px] font-extrabold text-[#F0B93C] cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{lang === 'id' ? 'Latih Typo' : 'Replay Typos'}</span>
                </button>
              )}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReturnMenu}
              className="pixel-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#242740] px-4 py-3 font-mono-keeb text-xs font-extrabold text-[#EFEAD8] cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{lang === 'id' ? 'Menu' : 'Menu'}</span>
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="pixel-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#52D6DE] px-4 py-3 font-pixel text-xs text-[#0D0E17] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'id' ? 'Main Lagi' : 'Play Again'}</span>
            </button>
          </div>
        </div>

        {/* Desktop (sm+): Original Action Buttons Row */}
        <div className="hidden sm:flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(3);
              onOpenCollection();
            }}
            className={`inline-flex items-center gap-2 rounded-xl border-[3px] border-[#181822] px-4 py-3 font-pixel text-[11px] keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer ${
              canUnlockCharacter
                ? 'bg-[#F5C84C] text-[#181822]'
                : 'bg-[#A98BEF] text-[#181822]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {canUnlockCharacter && cheapestLocked
                ? lang === 'id'
                  ? `[2] Toko (Buka ${cheapestLocked.name} · 🪙${cheapestLocked.cost})`
                  : `[2] Shop (Unlock ${cheapestLocked.name} · 🪙${cheapestLocked.cost})`
                : lang === 'id'
                ? '[2] Toko & Koleksi'
                : '[2] Workshop & Shop'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {onPracticeWeakness &&
              ((stats.missedWords && stats.missedWords.length > 0) ||
                (stats.missedTargetChars && Object.keys(stats.missedTargetChars).length > 0)) && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    const weakWords = (stats.missedWords || []).map((w) => w.word.toUpperCase());
                    const weakLetters = Object.entries(stats.missedTargetChars || {})
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 6)
                      .map(([ch]) => ch.toUpperCase());
                    onPracticeWeakness({ weakWords, weakLetters });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border-[3px] border-[#181822] bg-[#F5C84C] px-4 py-3 font-pixel text-[10px] text-[#181822] keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {lang === 'id' ? 'Latih Ulang Kata Salah' : 'Replay Missed Words'}
                  </span>
                </button>
              )}
            <button
              type="button"
              onClick={onReturnMenu}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#181822] bg-[#20202C] px-5 py-3 font-display text-sm font-bold text-white hover:bg-[#29293A] cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{lang === 'id' ? '[3] Menu [ESC]' : '[3] Menu [ESC]'}</span>
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 rounded-xl border-[3px] border-[#181822] bg-[#57DCE0] px-6 py-3 font-pixel text-xs text-[#181822] keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'id' ? '[1] Main Lagi [ENTER]' : '[1] Play Again [ENTER]'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
