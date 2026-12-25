import { DEFAULT_RANK_POINTS } from './ranked';
import { Language, PlayerProfile } from '../types/game';

export interface AchievementDefinition {
  id: string;
  title: Record<Language, string>;
  desc: Record<Language, string>;
  target: number;
  rewardCoins: number;
  color: string;
  getCur: (profile: PlayerProfile) => number;
}

export interface AchievementProgressItem {
  id: string;
  title: Record<Language, string>;
  desc: Record<Language, string>;
  cur: number;
  target: number;
  rewardCoins: number;
  color: string;
  unlocked: boolean;
  claimed: boolean;
}

export interface NewlyUnlockedAchievement {
  id: string;
  title: Record<Language, string>;
  rewardCoins: number;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_win',
    title: { id: 'Kemenangan Perdana', en: 'First Victory' },
    desc: { id: 'Menangkan 1 duel arena', en: 'Win 1 arena duel' },
    target: 1,
    rewardCoins: 20,
    color: '#78C87A',
    getCur: (p) => p.totalWins || 0,
  },
  {
    id: 'win_10',
    title: { id: 'Veteran Meja', en: 'Bench Veteran' },
    desc: { id: 'Raih 10 total kemenangan', en: 'Reach 10 total wins' },
    target: 10,
    rewardCoins: 40,
    color: '#52D6DE',
    getCur: (p) => p.totalWins || 0,
  },
  {
    id: 'wpm_60',
    title: { id: 'Ritme Stabil', en: 'Steady Tempo' },
    desc: { id: 'Capai rekor 60 WPM', en: 'Hit 60 peak WPM' },
    target: 60,
    rewardCoins: 25,
    color: '#52D6DE',
    getCur: (p) => p.bestWpm || 0,
  },
  {
    id: 'wpm_90',
    title: { id: 'Switch Kilat', en: 'Lightning Switch' },
    desc: { id: 'Capai rekor 90 WPM', en: 'Hit 90 peak WPM' },
    target: 90,
    rewardCoins: 50,
    color: '#F0B93C',
    getCur: (p) => p.bestWpm || 0,
  },
  {
    id: 'endless_3',
    title: { id: 'Tahan Banting', en: 'Stage Runner' },
    desc: { id: 'Capai Tahap 3 Endless', en: 'Reach Endless Stage 3' },
    target: 3,
    rewardCoins: 25,
    color: '#78C87A',
    getCur: (p) => p.bestEndlessStage || 0,
  },
  {
    id: 'endless_6',
    title: { id: 'Bos Bengkel', en: 'Boss Breaker' },
    desc: { id: 'Capai Tahap 6 Endless', en: 'Reach Endless Stage 6' },
    target: 6,
    rewardCoins: 50,
    color: '#EB5358',
    getCur: (p) => p.bestEndlessStage || 0,
  },
  {
    id: 'dmg_400',
    title: { id: 'Hentakan Keras', en: 'Heavy Bottom-Out' },
    desc: { id: 'Cetak 400 DMG dalam 1 duel', en: 'Deal 400 DMG in 1 match' },
    target: 400,
    rewardCoins: 30,
    color: '#EB5358',
    getCur: (p) => p.bestDuelDamage || 0,
  },
  {
    id: 'rp_600',
    title: { id: 'Cherry Perak', en: 'Cherry Silver' },
    desc: { id: 'Capai 600 RP di Ranked', en: 'Reach 600 Ranked RP' },
    target: 600,
    rewardCoins: 35,
    color: '#9F7AEA',
    getCur: (p) => p.rankPoints ?? DEFAULT_RANK_POINTS,
  },
  {
    id: 'parry_10',
    title: { id: 'Tangkis Refleks', en: 'Parry Tactician' },
    desc: { id: 'Kumpulkan 10 tangkis balik', en: 'Land 10 counter-parries' },
    target: 10,
    rewardCoins: 20,
    color: '#78C87A',
    getCur: (p) =>
      (p.matchHistory || []).reduce((sum, h) => sum + (h.totalParries || 0), 0),
  },
  {
    id: 'words_100',
    title: { id: 'Jari Rajin', en: 'Active Fingers' },
    desc: { id: 'Selesaikan 100 kata tercatat', en: 'Clear 100 recorded words' },
    target: 100,
    rewardCoins: 25,
    color: '#52D6DE',
    getCur: (p) =>
      (p.matchHistory || []).reduce((sum, h) => sum + (h.wordsCompleted || 0), 0),
  },
  {
    id: 'collector_mat',
    title: { id: 'Kolektor Deskmat', en: 'Deskmat Collector' },
    desc: { id: 'Miliki 4 deskmat berbeda', en: 'Own 4 different deskmats' },
    target: 4,
    rewardCoins: 20,
    color: '#F0B93C',
    getCur: (p) => (p.unlockedBackgrounds || []).length,
  },
  {
    id: 'stylist',
    title: { id: 'Gaya Montir', en: 'Workshop Stylist' },
    desc: { id: 'Buka 6 avatar atau bingkai', en: 'Unlock 6 avatars or frames' },
    target: 6,
    rewardCoins: 15,
    color: '#9F7AEA',
    getCur: (p) => {
      const totalWins = p.totalWins || 0;
      const totalMatches = Math.max(totalWins, (p.matchHistory || []).length);
      return (
        (p.unlockedAvatars || []).length +
        (p.unlockedAvatarFrames || []).length +
        (totalMatches > 0 ? 1 : 0)
      );
    },
  },
];

export function evaluateAchievements(
  profile: PlayerProfile,
  overrideCounts?: {
    unlockedAvatarsCount?: number;
    unlockedFramesCount?: number;
  }
): {
  items: AchievementProgressItem[];
  unlockedCount: number;
  newlyClaimedIds: string[];
  newlyClaimed: NewlyUnlockedAchievement[];
  totalRewardCoins: number;
  claimedAchievements: string[];
} {
  const claimedSet = new Set(profile.claimedAchievements || []);
  const newlyClaimedIds: string[] = [];
  const newlyClaimed: NewlyUnlockedAchievement[] = [];
  let totalRewardCoins = 0;

  const items: AchievementProgressItem[] = ACHIEVEMENTS.map((def) => {
    let cur = def.getCur(profile);
    if (
      def.id === 'stylist' &&
      overrideCounts &&
      (overrideCounts.unlockedAvatarsCount !== undefined ||
        overrideCounts.unlockedFramesCount !== undefined)
    ) {
      const totalWins = profile.totalWins || 0;
      const totalMatches = Math.max(totalWins, (profile.matchHistory || []).length);
      cur =
        (overrideCounts.unlockedAvatarsCount ?? (profile.unlockedAvatars || []).length) +
        (overrideCounts.unlockedFramesCount ?? (profile.unlockedAvatarFrames || []).length) +
        (totalMatches > 0 ? 1 : 0);
    }
    const unlocked = cur >= def.target;
    const alreadyClaimed = claimedSet.has(def.id);
    if (unlocked && !alreadyClaimed) {
      claimedSet.add(def.id);
      newlyClaimedIds.push(def.id);
      newlyClaimed.push({
        id: def.id,
        title: def.title,
        rewardCoins: def.rewardCoins,
      });
      totalRewardCoins += def.rewardCoins;
    }
    return {
      id: def.id,
      title: def.title,
      desc: def.desc,
      cur,
      target: def.target,
      rewardCoins: def.rewardCoins,
      color: def.color,
      unlocked,
      claimed: unlocked || alreadyClaimed,
    };
  });

  return {
    items,
    unlockedCount: items.filter((a) => a.unlocked).length,
    newlyClaimedIds,
    newlyClaimed,
    totalRewardCoins,
    claimedAchievements: Array.from(claimedSet),
  };
}
