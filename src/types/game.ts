export type GameState =
  | 'STATE_WELCOME'
  | 'STATE_MENU'
  | 'STATE_SOLO_SETUP'
  | 'STATE_SETTINGS'
  | 'STATE_TUTORIAL'
  | 'STATE_MATCHMAKING'
  | 'STATE_FACEOFF'
  | 'STATE_BATTLE'
  | 'STATE_RESULT'
  | 'STATE_COLLECTION'
  | 'STATE_LAN_LOBBY'
  | 'STATE_PROFILE'
  | 'STATE_MATCH_HISTORY'
  | 'STATE_TYPING_PRACTICE'
  | 'STATE_LEADERBOARD';

export type GameMode =
  | 'pvp_duel'
  | 'solo_roguelike'
  | 'lan_duel'
  | 'team_2v2'
  | 'lan_2v2'
  | 'ranked_1v1';

export type LayoutMode = 'vertical' | 'horizontal';

export type RoundOption = number; // 0 = Endless Survival, 1..9 = Best-of / First-to Round Target

export type RoundEndRule = 'timer_score' | 'until_ko';
export type MatchFormatMode = 'best_of' | 'first_to';

export interface MatchCustomSettings {
  formatMode: MatchFormatMode;
  roundLimit: number; // 1..9
  roundSeconds: 30 | 45 | 60 | 90;
  buySeconds: 0 | 15 | 20 | 30;
  endRule: RoundEndRule;
  hpScalePct: 75 | 100 | 140;
  startingCash: 4 | 6 | 10 | 15;
  allowDisruptions: boolean;
  allowCharPassives: boolean;
}

export interface LanTeamBlockSnapshot {
  left: number;
  leftMax: number;
  main: number;
  mainMax: number;
  right: number;
  rightMax: number;
  guard: number;
  guardCap: number;
  overdrive: number;
}

export type LeagueId = 'beginner' | 'standard' | 'pro';

export type Language = 'id' | 'en';

export type AvatarId =
  | 'cat_cool'
  | 'cat_happy'
  | 'penguin_king'
  | 'duck_code'
  | 'shiba_thock'
  | 'fox_cyber'
  | 'owl_night'
  | 'bot_solder'
  | 'cat_glitch'
  | 'dragon_switch'
  | 'knight_cherry'
  | 'crown_endgame';

export type AvatarFrameId =
  | 'frame_basic'
  | 'frame_cyan_led'
  | 'frame_brass_pcb'
  | 'frame_cat_ears'
  | 'frame_sakura_blossom'
  | 'frame_cyber_glitch'
  | 'frame_rank_sync'
  | 'frame_endgame_prismatic';

export type BgmPreset =
  | 'lofi_warnet'
  | 'arcade_16bit'
  | 'synthwave_cyber'
  | 'cyber_breakbeat'
  | 'bossa_workshop'
  | 'chiptune_jazz'
  | 'asmr_only';

export type SwitchSoundProfile =
  | 'linear_red'
  | 'tactile_brown'
  | 'clicky_blue'
  | 'typewriter_classic';

export type KeyboardShapeId =
  | 'office_tkl'
  | 'laptop_chiclet'
  | 'full_104'
  | 'typewriter_mansion'
  | 'typewriter_vintage'
  | 'maltron_3d'
  | 'ergo_wave'
  | 'true_split'
  | 'oled_65'
  | 'calculator';

export type KeyboardCharacterId =
  | 'classic_office_tkl'
  | 'laptop_chiclet_75'
  | 'vintage_full_104'
  | 'gaming_65_oled'
  | 'true_split_rgb'
  | 'ergo_wave'
  | 'maltron_3d'
  | 'retro_typewriter_1985'
  | 'antique_typewriter_1910'
  | 'calc_2005';

export type LaneType = 'MAIN' | 'SIDE' | 'DEFENSE';

export type WordTier = 'short' | 'standard' | 'complex' | 'giant' | 'palindrome';

export type KeycapEnhancementId =
  | 'gold'
  | 'glass'
  | 'steel'
  | 'ceramic'
  | 'bandaged'
  | 'soaked'
  | 'obsidian'
  | 'vampire';

export type ORingClipId = 'red' | 'blue' | 'black' | 'gold' | 'violet' | 'emerald';

export type DisruptionType = 'blind_spot' | 'overheat' | 'glare';

export type BossBlindId =
  | 'rattling_spacebar'
  | 'cat_on_keeb'
  | 'the_coda'
  | 'lamp_flicker'
  | 'kopi_tumpah'
  | 'overheat_boss';

export type SkinTrailStyle = 'bolt' | 'petal' | 'spark' | 'ink' | 'gold';

export type SkinId =
  | 'office_matte_black'
  | 'office_classic_white'
  | 'office_slate_cream'
  | 'chiclet_silver_white'
  | 'chiclet_space_gray'
  | 'chiclet_milk_white'
  | 'full_104_cream'
  | 'full_104_black'
  | 'full_104_white'
  | 'retro_beige'
  | 'cyberpunk_neon'
  | 'sakura_pastel'
  | 'industrial_metal'
  | 'gold_edition'
  | 'bubblegum'
  | 'save_room_typewriter'
  | 'ibm_model_m'
  | 'warnet_2008'
  | 'kalkulator_raksasa'
  | 'noir_keeb'
  | 'keychron_88'
  | 'oled_aurora'
  | 'split_glacier'
  | 'maltron_emerald'
  | 'vintage_cobalt_1985'
  | 'mansion_mahogany_1910'
  | 'mansion_ivory_brass'
  | 'calc_solar_mint'
  | 'calc_clear_90s'
  | 'ergo_botanical';

export type DeskmatRarity = 'BIASA' | 'JARANG' | 'LANGKA' | 'LEGENDARIS';

export type ArenaBackgroundId =
  | 'polos_hitam'
  | 'polos_putih_mint'
  | 'polos_abu_studio'
  | 'cutting_mat_senja'
  | 'kayu_walnut'
  | 'warnet_2005'
  | 'glasspad_frost'
  | 'hutan_pixel'
  | 'cetak_biru_switch'
  | 'kopi_latte'
  | 'taman_zen_pasir'
  | 'terrazzo_kafe'
  | 'sakura_kelopak'
  | 'batik_parang'
  | 'topografi_kontur'
  | 'komik_manga'
  | 'astro_luar_angkasa'
  | 'karbon_balap'
  | 'marmer_zamrud'
  | 'marmer_tembaga'
  | 'terminal_crt_1984'
  | 'mecha_hangar'
  | 'synthwave_horizon'
  | 'neon_tokyo_hujan'
  | 'save_room_mansion'
  | 'ombak_ukiyoe'
  | 'kolam_koi'
  | 'perpus_klasik'
  | 'kuarsa_aurora'
  | 'marmer_emas'
  | 'sirkuit_emas'
  | 'prismatik_holo';

export type DeskmatMaterialArchetype = 'balanced' | 'speed' | 'control' | 'heavy';

export interface DeskmatMaterialMods {
  archetype: DeskmatMaterialArchetype;
  jurusGainMult: number;
  shieldCapMult: number;
  serangCooldownDeltaMs: number;
  longWordDmgMult: number;
  cashPerPhaseBonus: number;
  mainHpMult: number;
}

export interface ArenaBackground {
  id: ArenaBackgroundId;
  rarity: DeskmatRarity;
  name: Record<Language, string>;
  tagline: Record<Language, string>;
  cost: number; // 0 = default unlocked
  cssClass: string;
  previewColor: string;
  accentColor: string;
  material: DeskmatMaterialArchetype;
  materialLabel: Record<Language, string>;
  materialEffect: Record<Language, string>;
  materialMods: DeskmatMaterialMods;
}

export interface KeyboardSkinVfx {
  accentColor: string;
  trailStyle: SkinTrailStyle;
}

export interface KeyboardSkin {
  id: SkinId;
  ownerCharacterId: KeyboardCharacterId;
  characterId: KeyboardCharacterId;
  name: string;
  tagline: string;
  cost: number; // 0 = free starter; >0 = Koin Bengkel; -1 = promo code only
  promoCode?: string;
  recommendedSwitch?: SwitchSoundProfile;
  caseBg: string;
  caseBorder: string;
  plateBg: string;
  alphaKeyBg: string;
  alphaKeyText: string;
  modKeyBg: string;
  modKeyText: string;
  accentKeyBg: string;
  accentKeyText: string;
  underglowColor: string;
  deskmatAccent: string;
  finisherColor: string;
  vfx: KeyboardSkinVfx;
}

export type KeyboardCategory = 'classic' | 'custom' | 'vintage';

export interface KeyboardCharacter {
  id: KeyboardCharacterId;
  name: string;
  shortName?: string;
  category?: KeyboardCategory;
  isStarter?: boolean;
  cost: number; // 0 = starter, >0 = Koin Bengkel
  promoCode?: string;
  skinId: SkinId;
  shape: KeyboardShapeId;
  spritePath?: string;
  switchName: string;
  switchFreqLabel: string;
  switchProfile: SwitchSoundProfile;
  traitTitle: Record<Language, string>;
  traitDesc: Record<Language, string>;
  pros: Record<Language, string>;
  cons: Record<Language, string>;
  shotStyle: Record<Language, string>;
  shieldName: Record<Language, string>;
}

export interface PlayerProfile {
  xp: number;
  level: number;
  keebCoins: number;
  unlockedCharacters: KeyboardCharacterId[];
  equippedCharacter: KeyboardCharacterId;
  equippedSkinId?: SkinId;
  equippedSkinByCharacter?: Partial<Record<KeyboardCharacterId, SkinId>>;
  equippedBackgroundId?: ArenaBackgroundId;
  unlockedSkins: SkinId[];
  unlockedBackgrounds: ArenaBackgroundId[];
  claimedCodes: string[];
  discoveredItems: string[];
  discoveredMerges: string[];
  bestDuelDamage: number;
  bestEndlessStage: number;
  bestWpm: number;
  totalWins: number;
  lang?: Language;
  layoutMode?: LayoutMode;
  mobileKeyboardMode?: 'web_pad' | 'device_keyboard';
  bgmPreset: BgmPreset;
  bgmVolume: number; // 0..100
  sfxVolume: number; // 0..100
  dailyMissionsDate?: string;
  dailyMissions?: DailyMission[];
  dailyRerollsLeft?: number;
  matchHistory?: MatchHistoryEntry[];
  dailyBestDate?: string;
  dailyBestStage?: number;
  dailyBestWpm?: number;
  rankPoints?: number;
  username?: string;
  avatarId?: AvatarId;
  avatarVariant?: AvatarId;
  unlockedAvatars?: AvatarId[];
  avatarFrameId?: AvatarFrameId;
  unlockedAvatarFrames?: AvatarFrameId[];
  avatarBgColor?: string;
  customAvatarDataUrl?: string | null;
  title?: string;
  titleId?: string;
  rankedWins?: number;
  rankedLosses?: number;
  matchesPlayed?: number;
  ownerUserId?: string | null;
  guestLeaderboardId?: string;
  hasCompletedOnboarding?: boolean;
  dailyPracticeBonusDate?: string;
  masteredWords?: string[];
  claimedAchievements?: string[];
  keyConfidence?: Record<string, KeyConfidenceEntry>;
  updatedAt?: number;
}

export interface KeyConfidenceEntry {
  score: number; // 0..100 EMA confidence
  samples: number;
  avgMs: number; // EMA reaction latency (ms)
}

export type DailyMissionKind =
  | 'words_completed'
  | 'clean_words'
  | 'hybrid_merges'
  | 'damage_dealt'
  | 'parries'
  | 'jurus_used'
  | 'stages_cleared'
  | 'best_match_wpm'
  | 'high_accuracy_match';

export interface DailyMission {
  id: string;
  templateId: string;
  kind: DailyMissionKind;
  target: number;
  progress: number;
  rewardCoins: number;
  completed: boolean;
  claimed: boolean;
  title: Record<Language, string>;
}

export interface MatchHistoryEntry {
  id: string;
  playedAt: number;
  mode: GameMode;
  league: LeagueId;
  won: boolean;
  avgWpm: number;
  accuracy: number;
  totalDamageDealt: number;
  roundsWon: number;
  isDailyRun?: boolean;
  dailySeed?: string;
  opponentName?: string;
  opponentCharacterId?: KeyboardCharacterId;
  opponentSkinId?: SkinId;
  opponentRp?: number;
  partnerName?: string;
  playerCharacterId?: KeyboardCharacterId;
  playerSkinId?: SkinId;
  buildSkillIds?: string[];
  biggestHit?: number;
  totalParries?: number;
  jurusUsed?: number;
  wordsCompleted?: number;
  cleanWordsCompleted?: number;
  durationSec?: number;
  endReason?: string;
  rankBefore?: number;
  rankAfter?: number;
  rankDelta?: number;
  roundDetails?: RoundSummary[];
  missedWords?: Array<{ word: string; typos: number }>;
  missedTargetChars?: Record<string, number>;
  missedKeyPairs?: Array<{ expected: string; typed: string; count: number }>;
}

export type SoloContractId =
  | 'heavy_bunker'
  | 'glass_overdrive'
  | 'macro_tempo'
  | 'mirror_artisan'
  | 'scholar_typebar'
  | 'bengkel_investor'
  | 'perk_glass_pack'
  | 'perk_rare_artisan'
  | 'perk_full_repair';

export interface SoloContractDef {
  id: SoloContractId;
  name: Record<Language, string>;
  tag: Record<Language, string>;
  accentColor: string;
  upside: Record<Language, string>;
  tradeoff: Record<Language, string>;
  maxHpBonusPct?: number;
  cashBonus?: number;
  serangCooldownDeltaMs?: number;
  serangDmgMult?: number;
  jurusDmgMult?: number;
  rivalHpBonusPct?: number;
  jurusGainMult?: number;
  extraFlushes?: number;
  parryReflectBonus?: number;
  startingShieldBonus?: number;
  longWordDmgMult?: number;
  shortWordDmgMult?: number;
  freeGlassWords?: number;
  freeRareSkill?: boolean;
  freeFullRepairPct?: number;
}

export type SkillCategory =
  | 'SWITCH'
  | 'MOD_PCB'
  | 'AKSESORI'
  | 'MOD_KEYCAP'
  | 'HYBRID';

export type SkillRarity =
  | 'BIASA'
  | 'JARANG'
  | 'LANGKA'
  | 'HYBRID'
  | 'LEGENDARIS';

export interface ArtisanItem {
  id: string;
  name: string;
  category: SkillCategory;
  rarity: SkillRarity;
  cost: number;
  description: Record<Language, string>;
  badgeCode: string;
  accentColor: string;
  isFoil?: boolean;
}

export interface MergeRecipe {
  id: string;
  ingredientA: string;
  ingredientB: string;
  resultId: string;
  result: ArtisanItem;
}

export interface KeycapEnhancement {
  id: KeycapEnhancementId;
  name: string;
  cost: number;
  description: Record<Language, string>;
  color: string;
  shortTag: string;
}

export interface ORingClip {
  id: ORingClipId;
  name: string;
  cost: number;
  description: Record<Language, string>;
  color: string;
  shortTag: string;
}

export interface BossBlind {
  id: BossBlindId;
  name: Record<Language, string>;
  description: Record<Language, string>;
  badge: Record<Language, string>;
}

export interface WordEntry {
  word: string;
  tier: WordTier;
  tags: ('defense' | 'side' | 'tech' | 'palindrome')[];
}

export interface WordCard {
  uid: string;
  word: string;
  tier: WordTier;
  enhancement: KeycapEnhancementId | null;
  clip: ORingClipId | null;
  debuffed?: boolean;
}

export interface ActiveDisruption {
  type: DisruptionType;
  expiresAt: number;
  targetLetters?: string[];
}

export interface Projectile {
  id: string;
  source: 'player' | 'rival';
  lane: LaneType;
  word: string;
  damage: number;
  guardBreakMultiplier: number;
  disruption?: DisruptionType;
  createdAt: number;
  arrivalAt: number;
  parried?: boolean;
  color: string;
}

export interface FloatingHit {
  id: string;
  target: 'player' | 'rival';
  text: string;
  subtext?: string;
  color: string;
  isMega?: boolean;
}

export interface CombatFeedEntry {
  id: string;
  text: string;
  tone: 'player' | 'rival' | 'parry' | 'system' | 'disruption';
}

export interface ShopSlot {
  id: string;
  kind: 'artisan' | 'word_pack' | 'enhancement' | 'clip' | 'trim';
  price: number;
  sold: boolean;
  artisan?: ArtisanItem;
  wordCards?: WordCard[];
  enhancement?: KeycapEnhancement;
  clip?: ORingClip;
}

export interface RoundSummary {
  round: number;
  won: boolean;
  reason: 'KO' | 'TIMER_HP' | 'TIMER_DAMAGE' | 'LOSS_KO' | 'LOSS_TIMER' | 'SURRENDER';
  playerHpLeft: number;
  rivalHpLeft: number;
  damageDealt: number;
  wordsCompleted: number;
  parries: number;
  avgWpm: number;
  accuracy: number;
  biggestHit: number;
  cashEarned: number;
  goldBonus: number;
  interestEarned: number;
  brokenItems: string[];
  streakBonusCoins?: number;
  maxStreakTier?: number;
  jurusUsed?: number;
  cleanWordsCompleted?: number;
  mergesDone?: number;
}

export interface MatchStats {
  mode: GameMode;
  league: LeagueId;
  totalRounds: number;
  won: boolean;
  roundsWon: number;
  roundsLost: number;
  totalDamageDealt: number;
  avgWpm: number;
  accuracy: number;
  biggestHit: number;
  totalParries: number;
  coinsEarned: number;
  streakBonusCoins?: number;
  dailyMissionCoins?: number;
  achievementCoins?: number;
  newlyUnlockedAchievements?: Array<{
    id: string;
    title: Record<Language, string>;
    rewardCoins: number;
  }>;
  xpEarned: number;
  newlyDiscoveredItems?: string[];
  isDailyRun?: boolean;
  dailySeed?: string;
  contractsTaken?: SoloContractId[];
  cleanWordsCompleted?: number;
  mergesDone?: number;
  roundHistory: RoundSummary[];
  rankBefore?: number;
  rankAfter?: number;
  rankDelta?: number;
  rankBonusReason?: 'ko' | 'accuracy' | 'membran_shield' | null;
  rankedOpponentName?: string;
  rankedOpponentRp?: number;
  abandonedEarly?: boolean;
  opponentName?: string;
  opponentCharacterId?: KeyboardCharacterId;
  opponentSkinId?: SkinId;
  opponentRp?: number;
  partnerName?: string;
  playerCharacterId?: KeyboardCharacterId;
  playerSkinId?: SkinId;
  buildSkillIds?: string[];
  jurusUsed?: number;
  wordsCompleted?: number;
  durationSec?: number;
  endReason?: string;
  missedWords?: Array<{ word: string; typos: number }>;
  missedTargetChars?: Record<string, number>;
  missedKeyPairs?: Array<{ expected: string; typed: string; count: number }>;
  learnedWords?: LearnedVocabWord[];
}

export type VocabPartOfSpeech = 'n' | 'v' | 'adj';

export interface LearnedVocabWord {
  word: string;
  pos: VocabPartOfSpeech;
  meaning: Record<Language, string>;
  translation: string;
}

export interface RankedOpponent {
  name: string;
  rp: number;
  characterId: KeyboardCharacterId;
  skinId: SkinId;
  backgroundId: ArenaBackgroundId;
  targetWpm: number;
  league: LeagueId;
}

export interface HighScoreRecord {
  bestDuelDamage: number;
  bestEndlessStage: number;
  bestWpm: number;
  totalWins: number;
}

export type QuickbuyItem =
  | { id: string; kind: 'artisan'; price: number; artisan: ArtisanItem }
  | { id: string; kind: 'repair'; price: number }
  | { id: string; kind: 'word_pack'; price: number; wordCards: WordCard[] }
  | { id: string; kind: 'enhancement'; price: number; enhancement: KeycapEnhancement }
  | { id: string; kind: 'clip'; price: number; clip: ORingClip };

export type LanEmoteId = 'gg' | 'fast' | 'ouch' | 'wink';

export interface LanEmoteDef {
  id: LanEmoteId;
  hotkey: string;
  label: Record<Language, string>;
  variant: 'cat_happy' | 'cat_cool' | 'cat_sad' | 'cat_stretch';
  color: string;
}

export const LAN_EMOTES: LanEmoteDef[] = [
  {
    id: 'gg',
    hotkey: 'F1',
    label: { id: 'MANTAP!', en: 'NICE!' },
    variant: 'cat_happy',
    color: '#8CCF8A',
  },
  {
    id: 'fast',
    hotkey: 'F2',
    label: { id: 'GAS!', en: "LET'S GO!" },
    variant: 'cat_cool',
    color: '#57DCE0',
  },
  {
    id: 'ouch',
    hotkey: 'F3',
    label: { id: 'WADUH!', en: 'WHOOPS!' },
    variant: 'cat_sad',
    color: '#FF5559',
  },
  {
    id: 'wink',
    hotkey: 'F4',
    label: { id: 'AWAS!', en: 'WATCH OUT!' },
    variant: 'cat_stretch',
    color: '#F5C84C',
  },
];

export type LanAvatarId = AvatarId;

export interface LanRoomParticipant {
  id: string;
  name: string;
  username?: string;
  avatarId?: LanAvatarId;
  avatarFrameId?: AvatarFrameId;
  avatarBgColor?: string;
  customAvatarDataUrl?: string | null;
  title?: string;
  level?: number;
  rankPoints?: number;
  bestWpm?: number;
  totalWins?: number;
  team: 'aqua' | 'coral';
  slotIndex: number; // 0=P1 Aqua, 1=P2 Aqua, 2=R1 Coral, 3=R2 Coral
  ready: boolean;
  characterId?: KeyboardCharacterId;
  skinId?: SkinId;
  backgroundId?: ArenaBackgroundId;
}

export interface LanRoomConfig {
  roomCode: string;
  role: 'host' | 'guest';
  teamMode?: '1v1' | '2v2';
  isRanked?: boolean;
  myTeam?: 'aqua' | 'coral';
  mySlotIndex?: number;
  league: LeagueId;
  lang: Language;
  totalRounds: RoundOption;
  opponentName: string;
  opponentAvatarId?: LanAvatarId;
  opponentAvatarFrameId?: AvatarFrameId;
  opponentAvatarBgColor?: string;
  opponentCustomAvatarDataUrl?: string | null;
  opponentTitle?: string;
  opponentLevel?: number;
  opponentRankPoints?: number;
  opponentBestWpm?: number;
  opponentTotalWins?: number;
  opponentCharacterId?: KeyboardCharacterId;
  opponentSkinId?: SkinId;
  opponentBackgroundId?: ArenaBackgroundId;
  partnerName?: string;
  partnerAvatarId?: LanAvatarId;
  partnerAvatarFrameId?: AvatarFrameId;
  partnerAvatarBgColor?: string;
  partnerCustomAvatarDataUrl?: string | null;
  partnerTitle?: string;
  partnerLevel?: number;
  partnerRankPoints?: number;
  partnerBestWpm?: number;
  partnerTotalWins?: number;
  partnerCharacterId?: KeyboardCharacterId;
  partnerSkinId?: SkinId;
  partnerBackgroundId?: ArenaBackgroundId;
  rival2Name?: string;
  rival2AvatarId?: LanAvatarId;
  rival2AvatarFrameId?: AvatarFrameId;
  rival2AvatarBgColor?: string;
  rival2CustomAvatarDataUrl?: string | null;
  rival2Title?: string;
  rival2Level?: number;
  rival2RankPoints?: number;
  rival2BestWpm?: number;
  rival2TotalWins?: number;
  rival2CharacterId?: KeyboardCharacterId;
  rival2SkinId?: SkinId;
  rival2BackgroundId?: ArenaBackgroundId;
  participants?: LanRoomParticipant[];
  customSettings?: MatchCustomSettings;
  initialAqua?: LanTeamBlockSnapshot;
  initialCoral?: LanTeamBlockSnapshot;
}

