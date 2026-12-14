import { Language, PlayerProfile } from '../types/game';
import {
  ARTISANS,
  KEYCAP_ENHANCEMENTS,
  MERGE_RECIPES,
  ORING_CLIPS,
} from './catalog';
import { DEFAULT_RANK_POINTS } from './ranked';

export interface UnlockableTitleDef {
  id: string;
  label: Record<Language, string>;
  reqHint: Record<Language, string>;
  unlocked: boolean;
}

export function getUnlockableTitles(
  profile: Pick<
    PlayerProfile,
    'bestEndlessStage' | 'totalWins' | 'bestWpm' | 'unlockedBackgrounds' | 'rankPoints'
  >
): UnlockableTitleDef[] {
  const rankPoints = profile.rankPoints ?? DEFAULT_RANK_POINTS;
  return [
    {
      id: 'montir_baru',
      label: { id: 'Montir Bengkel', en: 'Workshop Tinkerer' },
      reqHint: { id: 'Gelar bawaan', en: 'Starter title' },
      unlocked: true,
    },
    {
      id: 'perakit_handal',
      label: { id: 'Perakit Handal', en: 'Master Builder' },
      reqHint: {
        id: 'Capai Endless Tahap 3 atau 5 Kemenangan',
        en: 'Reach Endless Stage 3 or 5 Wins',
      },
      unlocked: (profile.bestEndlessStage || 0) >= 3 || (profile.totalWins || 0) >= 5,
    },
    {
      id: 'jarimaut_80',
      label: { id: 'Jari Kilat 80+ WPM', en: '80+ WPM Speedster' },
      reqHint: { id: 'Capai 80 WPM dalam duel', en: 'Hit 80+ WPM in a match' },
      unlocked: (profile.bestWpm || 0) >= 80,
    },
    {
      id: 'kolektor_meja',
      label: { id: 'Kolektor Deskmat', en: 'Deskmat Collector' },
      reqHint: { id: 'Miliki 4+ Deskmat', en: 'Own 4+ Deskmats' },
      unlocked: (profile.unlockedBackgrounds || []).length >= 4,
    },
    {
      id: 'cherry_perak_title',
      label: { id: 'Penjelajah Cherry Perak', en: 'Cherry Silver Tactician' },
      reqHint: { id: 'Capai 600+ RP Ranked', en: 'Reach 600+ Ranked RP' },
      unlocked: rankPoints >= 600,
    },
    {
      id: 'endgame_title',
      label: { id: 'Legenda Endgame', en: 'Endgame Legend' },
      reqHint: { id: 'Capai 2100+ RP Ranked', en: 'Reach 2100+ Ranked RP' },
      unlocked: rankPoints >= 2100,
    },
  ];
}

export function getTitleLabelById(titleId: string | undefined, lang: Language): string {
  const fallback = lang === 'id' ? 'Montir Bengkel' : 'Workshop Tinkerer';
  if (!titleId) return fallback;
  const defs = getUnlockableTitles({
    bestEndlessStage: 0,
    totalWins: 0,
    bestWpm: 0,
    unlockedBackgrounds: [],
    rankPoints: 0,
  });
  const found = defs.find((d) => d.id === titleId);
  if (found) return found.label[lang];
  return titleId.trim() || fallback;
}

export function getPlayerTitleLabel(
  profile: Pick<PlayerProfile, 'title' | 'titleId'>,
  lang: Language
): string {
  return getTitleLabelById(profile.title || profile.titleId || 'montir_baru', lang);
}

export function getCompendiumStats(profile: Pick<PlayerProfile, 'discoveredItems'>): {
  discoveredCount: number;
  totalCatalogCount: number;
  discoveryPct: number;
} {
  const totalCatalogCount =
    ARTISANS.length +
    KEYCAP_ENHANCEMENTS.length +
    ORING_CLIPS.length +
    MERGE_RECIPES.length;
  const discoveredCount = Math.min(
    totalCatalogCount,
    (profile.discoveredItems || []).length
  );
  const discoveryPct =
    totalCatalogCount > 0
      ? Math.round((discoveredCount / totalCatalogCount) * 100)
      : 0;
  return { discoveredCount, totalCatalogCount, discoveryPct };
}
