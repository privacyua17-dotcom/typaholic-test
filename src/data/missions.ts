import {
  DailyMission,
  DailyMissionKind,
  Language,
  MatchStats,
  SoloContractDef,
  SoloContractId,
} from '../types/game';
import { createSeededRng, getTodayDateKey, seededShuffle } from '../utils/seededRandom';

export interface MissionTemplate {
  templateId: string;
  kind: DailyMissionKind;
  target: number;
  rewardCoins: number;
  title: Record<Language, string>;
}

export const DAILY_MISSION_POOL: MissionTemplate[] = [
  {
    templateId: 'm_clean_30',
    kind: 'clean_words',
    target: 30,
    rewardCoins: 45,
    title: {
      id: 'Ketik 30 kata mulus tanpa typo',
      en: 'Type 30 clean words with zero typos',
    },
  },
  {
    templateId: 'm_merge_1',
    kind: 'hybrid_merges',
    target: 1,
    rewardCoins: 60,
    title: {
      id: 'Lakukan 1x Merge Hybrid di Bengkel',
      en: 'Perform 1x Hybrid Merge in Workshop',
    },
  },
  {
    templateId: 'm_parry_5',
    kind: 'parries',
    target: 5,
    rewardCoins: 50,
    title: {
      id: 'Lakukan 5x Tangkis Balik sukses',
      en: 'Land 5x successful Counter-Parries',
    },
  },
  {
    templateId: 'm_words_55',
    kind: 'words_completed',
    target: 55,
    rewardCoins: 45,
    title: {
      id: 'Selesaikan 55 kata target di arena',
      en: 'Complete 55 target words in battle',
    },
  },
  {
    templateId: 'm_dmg_1200',
    kind: 'damage_dealt',
    target: 1200,
    rewardCoins: 45,
    title: {
      id: 'Hasilkan 1.200 total damage ke lawan',
      en: 'Deal 1,200 total damage to rivals',
    },
  },
  {
    templateId: 'm_jurus_3',
    kind: 'jurus_used',
    target: 3,
    rewardCoins: 40,
    title: {
      id: 'Lepaskan Jurus [ENTER] sebanyak 3 kali',
      en: 'Activate [ENTER] Ultimate 3 times',
    },
  },
  {
    templateId: 'm_stages_3',
    kind: 'stages_cleared',
    target: 3,
    rewardCoins: 50,
    title: {
      id: 'Menangkan 3 tahap di mode apa saja',
      en: 'Clear 3 stages in any mode',
    },
  },
  {
    templateId: 'm_wpm_45',
    kind: 'best_match_wpm',
    target: 45,
    rewardCoins: 40,
    title: {
      id: 'Tutup 1 duel dengan rata-rata >= 45 WPM',
      en: 'Finish a match with >= 45 avg WPM',
    },
  },
  {
    templateId: 'm_acc_92',
    kind: 'high_accuracy_match',
    target: 1,
    rewardCoins: 50,
    title: {
      id: 'Selesaikan 1 duel dengan akurasi >= 92%',
      en: 'Finish 1 match with >= 92% accuracy',
    },
  },
];

export function generateDailyMissions(dateKey: string = getTodayDateKey()): DailyMission[] {
  const rng = createSeededRng(`missions_${dateKey}`);
  const picked: MissionTemplate[] = [];
  const usedKinds = new Set<DailyMissionKind>();

  for (const tpl of seededShuffle(DAILY_MISSION_POOL, rng)) {
    if (usedKinds.has(tpl.kind)) continue;
    usedKinds.add(tpl.kind);
    picked.push(tpl);
    if (picked.length >= 3) break;
  }

  return picked.map((tpl) => ({
    id: `${dateKey}_${tpl.templateId}`,
    templateId: tpl.templateId,
    kind: tpl.kind,
    target: tpl.target,
    progress: 0,
    rewardCoins: tpl.rewardCoins,
    completed: false,
    claimed: false,
    title: tpl.title,
  }));
}

export function pickRerollMission(
  currentMissions: DailyMission[],
  replaceMissionId: string,
  dateKey: string = getTodayDateKey()
): DailyMission[] {
  const currentKinds = new Set(currentMissions.map((m) => m.kind));
  const currentTemplates = new Set(currentMissions.map((m) => m.templateId));
  const candidates = DAILY_MISSION_POOL.filter(
    (tpl) => !currentTemplates.has(tpl.templateId) && !currentKinds.has(tpl.kind)
  );
  const pool =
    candidates.length > 0
      ? candidates
      : DAILY_MISSION_POOL.filter((tpl) => !currentTemplates.has(tpl.templateId));

  if (pool.length === 0) return currentMissions;
  const replacement = pool[Math.floor(Math.random() * pool.length)];
  return currentMissions.map((m) =>
    m.id === replaceMissionId
      ? {
          id: `${dateKey}_${replacement.templateId}_rr_${Date.now()}`,
          templateId: replacement.templateId,
          kind: replacement.kind,
          target: replacement.target,
          progress: 0,
          rewardCoins: replacement.rewardCoins,
          completed: false,
          claimed: false,
          title: replacement.title,
        }
      : m
  );
}

export function applyMatchToDailyMissions(
  missions: DailyMission[],
  stats: MatchStats
): { updated: DailyMission[]; newlyClaimedCoins: number } {
  const wordsCompleted = stats.roundHistory.reduce((s, r) => s + r.wordsCompleted, 0);
  const cleanWords =
    stats.cleanWordsCompleted ??
    stats.roundHistory.reduce((s, r) => s + (r.cleanWordsCompleted || 0), 0);
  const mergesDone =
    stats.mergesDone ?? stats.roundHistory.reduce((s, r) => s + (r.mergesDone || 0), 0);
  const jurusUsed = stats.roundHistory.reduce((s, r) => s + (r.jurusUsed || 0), 0);
  let newlyClaimedCoins = 0;

  const updated = missions.map((m) => {
    if (m.completed && m.claimed) return m;

    let nextProgress = m.progress;
    switch (m.kind) {
      case 'words_completed':
        nextProgress = Math.min(m.target, m.progress + wordsCompleted);
        break;
      case 'clean_words':
        nextProgress = Math.min(m.target, m.progress + cleanWords);
        break;
      case 'hybrid_merges':
        nextProgress = Math.min(m.target, m.progress + mergesDone);
        break;
      case 'damage_dealt':
        nextProgress = Math.min(m.target, m.progress + stats.totalDamageDealt);
        break;
      case 'parries':
        nextProgress = Math.min(m.target, m.progress + stats.totalParries);
        break;
      case 'jurus_used':
        nextProgress = Math.min(m.target, m.progress + jurusUsed);
        break;
      case 'stages_cleared':
        nextProgress = Math.min(m.target, m.progress + stats.roundsWon);
        break;
      case 'best_match_wpm':
        nextProgress = Math.min(m.target, Math.max(m.progress, stats.avgWpm));
        break;
      case 'high_accuracy_match':
        if (stats.accuracy >= 92 && stats.roundHistory.length > 0) {
          nextProgress = m.target;
        }
        break;
    }

    const completed = nextProgress >= m.target;
    let claimed = m.claimed;
    if (completed && !claimed) {
      claimed = true;
      newlyClaimedCoins += m.rewardCoins;
    }

    return {
      ...m,
      progress: nextProgress,
      completed,
      claimed,
    };
  });

  return { updated, newlyClaimedCoins };
}

export const SOLO_CONTRACTS: SoloContractDef[] = [
  {
    id: 'heavy_bunker',
    name: { id: 'Kontrak Rangka Baja', en: 'Steel Bunker Contract' },
    tag: { id: 'KETAHANAN', en: 'ENDURANCE' },
    accentColor: '#8CCF8A',
    upside: {
      id: '+25% Max HP seluruh blok & +$4 Dana langsung',
      en: '+25% Max HP on all blocks & +$4 Cash now',
    },
    tradeoff: {
      id: 'Cooldown kartu SERANG bertambah +0.4s (total 2.9s)',
      en: 'ATTACK card cooldown +0.4s (2.9s total)',
    },
    maxHpBonusPct: 25,
    cashBonus: 4,
    serangCooldownDeltaMs: 400,
  },
  {
    id: 'glass_overdrive',
    name: { id: 'Kontrak Overclock Serang', en: 'Glass Overclock Contract' },
    tag: { id: 'AGRESIF', en: 'AGGRO' },
    accentColor: '#FF5559',
    upside: {
      id: '+22% DMG seluruh serangan SERANG & +15% DMG Jurus',
      en: '+22% ATTACK card DMG & +15% Ultimate DMG',
    },
    tradeoff: {
      id: 'HP Rival Tahap berikutnya +10%',
      en: 'Rival HP on upcoming stages +10%',
    },
    serangDmgMult: 1.22,
    jurusDmgMult: 1.15,
    rivalHpBonusPct: 10,
  },
  {
    id: 'macro_tempo',
    name: { id: 'Kontrak Dinamo Jurus', en: 'Jurus Dynamo Contract' },
    tag: { id: 'TEMPO', en: 'TEMPO' },
    accentColor: '#F5C84C',
    upside: {
      id: '+30% laju pengisian Bar Jurus & +1 Jatah SPASI per fase',
      en: '+30% Ultimate Bar charge rate & +1 SPACE Reroll per phase',
    },
    tradeoff: {
      id: 'Max HP seluruh blok berkurang -10%',
      en: 'All block Max HP reduced by -10%',
    },
    jurusGainMult: 1.3,
    extraFlushes: 1,
    maxHpBonusPct: -10,
  },
  {
    id: 'mirror_artisan',
    name: { id: 'Kontrak Cermin Tangkis', en: 'Mirror Parry Contract' },
    tag: { id: 'TANGKIS', en: 'PARRY' },
    accentColor: '#57DCE0',
    upside: {
      id: '+15% Pantulan Tangkis Balik & +35 Tameng di awal tiap tahap',
      en: '+15% Counter-Parry Reflect & +35 Shield at stage start',
    },
    tradeoff: {
      id: 'Hadiah $ Dana antar tahap -10% (min tetap cair)',
      en: 'Stage clear Cash bonus -10%',
    },
    parryReflectBonus: 0.15,
    startingShieldBonus: 35,
  },
  {
    id: 'scholar_typebar',
    name: { id: 'Kontrak Leksikon Panjang', en: 'Long-Word Ledger Contract' },
    tag: { id: 'KATA 7+', en: '7+ WORDS' },
    accentColor: '#A98BEF',
    upside: {
      id: 'Kata 7+ huruf memberi +35% DMG & +$3 Dana langsung',
      en: '7+ letter words deal +35% DMG & +$3 Cash now',
    },
    tradeoff: {
      id: 'Kata <= 4 huruf memberi -10% DMG',
      en: 'Short words (<= 4 letters) deal -10% DMG',
    },
    longWordDmgMult: 1.35,
    shortWordDmgMult: 0.9,
    cashBonus: 3,
  },
  {
    id: 'bengkel_investor',
    name: { id: 'Kontrak Investor Bengkel', en: 'Workshop Investor Contract' },
    tag: { id: 'EKONOMI', en: 'ECONOMY' },
    accentColor: '#FF91B5',
    upside: {
      id: '+$7 Dana langsung untuk borong Skill Card & modifikasi',
      en: '+$7 Cash immediately for Skill Cards & upgrades',
    },
    tradeoff: {
      id: 'HP Rival Tahap berikutnya +12%',
      en: 'Rival HP on upcoming stages +12%',
    },
    cashBonus: 7,
    rivalHpBonusPct: 12,
  },
  {
    id: 'perk_glass_pack',
    name: { id: 'Paket 2 Keycap Kaca', en: 'Dual Glass Keycap Pack' },
    tag: { id: 'BONUS GRATIS', en: 'FREE BONUS' },
    accentColor: '#57DCE0',
    upside: {
      id: '+2 Kata ber-Keycap Kaca (×1.75 DMG) ke Dek & +$4 Dana langsung',
      en: '+2 Glass Keycap Words (×1.75 DMG) to Deck & +$4 Cash now',
    },
    tradeoff: {
      id: 'Gratis tanpa penalti tambahan (Hadiah Bos)',
      en: 'Free Boss Reward — zero tradeoff!',
    },
    freeGlassWords: 2,
    cashBonus: 4,
  },
  {
    id: 'perk_rare_artisan',
    name: { id: 'Kejutan Skill Card Langka', en: 'Random Rare Skill Card' },
    tag: { id: 'BONUS GRATIS', en: 'FREE BONUS' },
    accentColor: '#A98BEF',
    upside: {
      id: 'Pasang 1 Skill Card Langka acak gratis (+$3 jika slot penuh)',
      en: 'Equip 1 random Rare Skill Card free (+$3 if squad full)',
    },
    tradeoff: {
      id: 'Gratis tanpa penalti tambahan (Hadiah Bos)',
      en: 'Free Boss Reward — zero tradeoff!',
    },
    freeRareSkill: true,
  },
  {
    id: 'perk_full_repair',
    name: { id: 'Servis Total +15% Max HP', en: 'Full Repair +15% Max HP' },
    tag: { id: 'BONUS GRATIS', en: 'FREE BONUS' },
    accentColor: '#8CCF8A',
    upside: {
      id: 'Pulihkan penuh seluruh blok & tambah +15% Max HP permanen',
      en: 'Full repair all blocks & +15% permanent Max HP',
    },
    tradeoff: {
      id: 'Gratis tanpa penalti tambahan (Hadiah Bos)',
      en: 'Free Boss Reward — zero tradeoff!',
    },
    maxHpBonusPct: 15,
    freeFullRepairPct: 100,
  },
];

export function pickThreeContracts(
  alreadyOwned: SoloContractId[],
  seedStr?: string
): SoloContractDef[] {
  const pool = SOLO_CONTRACTS.filter((c) => !alreadyOwned.includes(c.id));
  const source = pool.length >= 3 ? pool : SOLO_CONTRACTS;
  const rng = seedStr ? createSeededRng(seedStr) : Math.random;
  return seededShuffle(source, rng).slice(0, 3);
}
