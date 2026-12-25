import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOSS_CYCLE,
  BOT_INTERCEPT,
  DISRUPTION_TIMERS,
  JURUS_COOLDOWN_MS,
  JURUS_DAMAGE,
  JURUS_GAUGE,
  RIVAL_GUARD_CAP_RATIO,
  RIVAL_GUARD_CHANCE,
  RIVAL_GUARD_RATIO,
  SERANG_COOLDOWN_MS,
  SHOT_TRAVEL_MS,
  SIGNATURE_JURUS_NAMES,
  TANGKIS_COOLDOWN_MS,
  TANGKIS_PARRY_COOLDOWN_MS,
  TYPO_IFRAME_MS,
  getCharacterBalance,
} from '../data/balance';
import {
  ARTISANS,
  BOSS_BLINDS,
  DISRUPTION_INFO,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
  MAX_SKILL_SLOTS,
  getStageLabel,
  getWordTravelMs,
  playerBlockHps,
  rivalBlockHps,
} from '../data/catalog';
import {
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  computeMatchWinLimits,
  formatMatchFormatShort,
  normalizeMatchCustomSettings,
  resolveRoundByBlocks,
} from '../data/matchRules';
import { anyModalOpen, isTextInputElement, isTopModal, popModal, pushModal } from '../utils/inputGuard';
import {
  DESKMATS,
  getDeskmatByCssClass,
  getDeskmatById,
  getDeskmatMaterialBadgeStyle,
} from '../data/deskmats';
import { getLexicon, nextCardUid } from '../data/lexicon';
import { VOCAB_GLOSS } from '../data/vocabGloss';
import { SOLO_CONTRACTS, pickThreeContracts } from '../data/missions';
import { createSeededRng } from '../utils/seededRandom';
import { soundEngine } from '../engine/audio';
import {
  useMobileTypingInput,
  useVisualViewportHeight,
} from '../hooks/useMobileTypingInput';
import { lanClient, LanServerEvent } from '../engine/lanClient';
import {
  SiegeLaneId,
  SiegePacketKind,
  draftRivalArtisans,
  get2v2SquadProfiles,
  getRivalProfile,
  getSiegeSpawnMs,
  pickSiegeEnemyPacket,
} from '../engine/rivalAI';
import { computeWordScore, getComboTierInfo } from '../engine/scoring';
import { ARENA_I18N } from '../data/i18n';
import {
  ActiveDisruption,
  ArenaBackgroundId,
  ArtisanItem,
  BossBlindId,
  CombatFeedEntry,
  DisruptionType,
  FloatingHit,
  GameMode,
  KeyboardCharacterId,
  KeyboardSkin,
  LAN_EMOTES,
  LanEmoteId,
  LanRoomConfig,
  LanTeamBlockSnapshot,
  Language,
  LeagueId,
  MatchCustomSettings,
  PlayerProfile,
  QuickbuyItem,
  RankedOpponent,
  RoundSummary,
  SkinId,
  SoloContractDef,
  SoloContractId,
  WordCard,
} from '../types/game';
import { CatPawSprite, MascotPixel, ProjectilePixelArt } from './BrandAndVfxAssets';
import { ContractDraftModal } from './ContractDraftModal';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardBlocksHp, KeyboardVisual } from './KeyboardVisual';
import { SkillCardArt } from './SkillCardArt';
import { InspectableSkill, SkillMergePopover } from './SkillMergePopover';
import { WorkshopShop } from './WorkshopShop';
import { ArenaHeader } from './arena/ArenaHeader';
import {
  BattleTrackStage,
  computePacketXPx,
  computeShotXPx,
} from './arena/BattleTrackStage';
import { BottomActionDock } from './arena/BottomActionDock';
import { MobileArcadeKeyboard } from './arena/MobileArcadeKeyboard';
import {
  ActionCardSlot,
  ActiveEmoteBubble,
  ActiveUltSweepBeam,
  ComboShatterEvent,
  CounterSiegeProjectile,
  DamageBreakdownToast,
  EnemySiegePacket,
  KeyLaserBeam,
  LANE_LABEL,
  LANE_ORDER,
  MAX_PACKETS_PER_ROW,
  MIN_ROW_GAP,
  ManualActionFocus,
  PartnerLiveWordState,
  SparkBurst,
  SuperFlashBannerData,
} from './arena/arenaTypes';
import {
  Flame,
  Home,
  Pause,
  Play,
  RotateCcw,
  Users,
} from 'lucide-react';

interface ArenaBoardProps {
  round: number;
  totalRounds: number;
  mode: GameMode;
  league: LeagueId;
  lang: Language;
  skin: KeyboardSkin;
  backgroundCssClass?: string;
  backgroundId?: ArenaBackgroundId;
  characterId?: KeyboardCharacterId;
  playerUsername?: string;
  deck: WordCard[];
  artisans: ArtisanItem[];
  cash: number;
  bossBlind: BossBlindId | null;
  rivalStartsWithGuardBonus?: number;
  playerStartingShieldBonus?: number;
  maxHpBonusPct?: number;
  dailySeed?: string | null;
  lanRoom?: LanRoomConfig | null;
  rankedOpponent?: RankedOpponent | null;
  customSettings?: MatchCustomSettings;
  pinnedQuickbuy?: QuickbuyItem | null;
  discoveredMerges?: string[];
  profile?: PlayerProfile;
  skinId?: SkinId;
  mobileKeyboardMode?: 'web_pad' | 'device_keyboard';
  onChangeMobileKeyboardMode?: (mode: 'web_pad' | 'device_keyboard') => void;
  onEquipCharacter?: (id: KeyboardCharacterId) => void;
  onEquipSkin?: (id: SkinId) => void;
  onEquipBackground?: (id: ArenaBackgroundId) => void;
  onPurchaseCharacter?: (id: KeyboardCharacterId, cost: number) => void;
  onPurchaseSkin?: (id: SkinId, cost: number) => void;
  onPurchaseBackground?: (id: ArenaBackgroundId, cost: number) => void;
  onPinQuickbuy?: (item: QuickbuyItem | null) => void;
  onDiscoverItem?: (itemId: string) => void;
  onDiscoverMerge?: (mergeId: string, resultId: string) => void;
  onOpenCompendium?: () => void;
  onRestartMatch: () => void;
  onQuitToMenu: () => void;
  onStageProgress?: (stagesCleared: number) => void;
  onStageAdvance?: (
    nextRound: number,
    snapshot: {
      cash: number;
      artisans: ArtisanItem[];
      deck: WordCard[];
      addedMaxHpPct: number;
    }
  ) => void;
  onMatchFinish: (
    history: RoundSummary[],
    wonMatch: boolean,
    contractsTaken?: SoloContractId[],
    opts?: {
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
      cleanWordsCompleted?: number;
      durationSec?: number;
      endReason?: string;
      missedWords?: Array<{ word: string; typos: number }>;
      missedTargetChars?: Record<string, number>;
      missedKeyPairs?: Array<{ expected: string; typed: string; count: number }>;
      encounteredVocabWords?: string[];
    }
  ) => void;
}

function buildBlindIndices(
  word: string,
  activeDisruptions: ActiveDisruption[]
): number[] {
  const blindIndices: number[] = [];
  if (activeDisruptions.some((d) => d.type === 'blind_spot') && word.length >= 6) {
    blindIndices.push(Math.floor(word.length / 2));
  }
  return blindIndices;
}

function pickUniqueCardFromPool(
  deck: WordCard[],
  lang: Language,
  league: LeagueId,
  usedFirstLetters: Set<string>,
  tierHint: 'short' | 'standard' | 'complex' | 'any',
  rng: () => number = Math.random
): WordCard {
  const matchesTier = (w: string) =>
    tierHint === 'any'
      ? true
      : tierHint === 'short'
      ? w.length <= 4
      : tierHint === 'standard'
      ? w.length >= 4 && w.length <= 6
      : w.length >= 5 && w.length <= 8;

  const deckDistinct = deck.filter(
    (c) => matchesTier(c.word) && !usedFirstLetters.has(c.word[0].toUpperCase())
  );
  if (deckDistinct.length > 0) {
    return deckDistinct[Math.floor(rng() * deckDistinct.length)];
  }

  const deckAnyDistinct = deck.filter(
    (c) => !usedFirstLetters.has(c.word[0].toUpperCase())
  );
  if (deckAnyDistinct.length > 0) {
    return deckAnyDistinct[Math.floor(rng() * deckAnyDistinct.length)];
  }

  const lex = getLexicon(lang, league);
  const lexDistinct = lex.filter(
    (e) => matchesTier(e.word) && !usedFirstLetters.has(e.word[0].toUpperCase())
  );
  if (lexDistinct.length > 0) {
    const entry = lexDistinct[Math.floor(rng() * lexDistinct.length)];
    return {
      uid: nextCardUid(),
      word: entry.word.toUpperCase(),
      tier: entry.tier,
      enhancement: null,
      clip: null,
    };
  }

  const anyDistinct = lex.filter(
    (e) => !usedFirstLetters.has(e.word[0].toUpperCase())
  );
  const fallbackPool = anyDistinct.length > 0 ? anyDistinct : lex;
  const entry = fallbackPool[Math.floor(rng() * fallbackPool.length)];
  return {
    uid: nextCardUid(),
    word: entry.word.toUpperCase(),
    tier: entry.tier,
    enhancement: null,
    clip: null,
  };
}

export const ArenaBoard: React.FC<ArenaBoardProps> = ({
  round,
  totalRounds,
  mode,
  league,
  lang,
  skin,
  backgroundCssClass = 'deskmat-polos-hitam',
  backgroundId,
  characterId = 'classic_office_tkl',
  playerUsername,
  deck,
  artisans,
  cash,
  bossBlind,
  rivalStartsWithGuardBonus = 0,
  playerStartingShieldBonus = 0,
  maxHpBonusPct = 0,
  dailySeed = null,
  lanRoom = null,
  rankedOpponent = null,
  customSettings: customSettingsProp,
  pinnedQuickbuy = null,
  discoveredMerges = [],
  profile,
  skinId,
  mobileKeyboardMode,
  onChangeMobileKeyboardMode,
  onEquipCharacter,
  onEquipSkin,
  onEquipBackground,
  onPurchaseCharacter,
  onPurchaseSkin,
  onPurchaseBackground,
  onPinQuickbuy,
  onDiscoverItem,
  onDiscoverMerge,
  onOpenCompendium,
  onRestartMatch,
  onQuitToMenu,
  onStageProgress,
  onStageAdvance,
  onMatchFinish,
}) => {
  const dailyRunRngRef = useRef<() => number>(
    dailySeed ? createSeededRng(`${dailySeed}_arena_${league}_${lang}`) : Math.random
  );
  const matchStartTimeRef = useRef(Date.now());
  const resolvedPlayerName = playerUsername?.trim() || 'Montir';
  const is2v2 = mode === 'team_2v2' || mode === 'lan_2v2';
  const isLan =
    mode === 'lan_duel' ||
    mode === 'lan_2v2' ||
    (mode === 'ranked_1v1' && Boolean(lanRoom));
  const isRankedFair = mode === 'ranked_1v1';
  const isPvpMode =
    mode === 'ranked_1v1' ||
    mode === 'pvp_duel' ||
    mode === 'lan_duel' ||
    mode === 'lan_2v2' ||
    mode === 'team_2v2';
  const myLanTeam = lanRoom?.myTeam || 'aqua';
  const hasHumanPartner = mode === 'lan_2v2' && Boolean(lanRoom?.partnerName);
  const hasHumanRival = isLan
    ? mode === 'lan_duel' || (mode === 'ranked_1v1' && Boolean(lanRoom))
      ? true
      : Boolean(
          lanRoom?.participants?.some((p) => p.team !== myLanTeam) ||
            (lanRoom?.opponentName && lanRoom.opponentName !== 'Guest P2')
        )
    : false;

  const effectiveSettings = useMemo<MatchCustomSettings>(() => {
    if (isLan && lanRoom?.customSettings) {
      return normalizeMatchCustomSettings(lanRoom.customSettings);
    }
    if (isRankedFair || mode === 'solo_roguelike') {
      return DEFAULT_MATCH_CUSTOM_SETTINGS;
    }
    return normalizeMatchCustomSettings(customSettingsProp);
  }, [customSettingsProp, isLan, isRankedFair, lanRoom?.customSettings, mode]);

  const matchWinLimits = useMemo(
    () => computeMatchWinLimits(effectiveSettings),
    [effectiveSettings]
  );

  const rawCharBal = useMemo(() => getCharacterBalance(characterId), [characterId]);
  const charBal = useMemo(
    () =>
      effectiveSettings.allowCharPassives
        ? rawCharBal
        : {
            ...rawCharBal,
            hpMult: 1.0,
            maxFlushes: 2,
            shieldCapRatio: 0.5,
            parryReflectRatio: 0.4,
            jurusGainMult: 1.0,
            serangDmgMult: 1.0,
            longWordMult: 1.0,
            sideLaneMult: 1.0,
            streak5Mult: 1.0,
            packetKillCash: 0,
            startingCash: 6,
            interestCap: 5,
          },
    [effectiveSettings.allowCharPassives, rawCharBal]
  );

  const lanMatchOverRef = useRef<{
    matchOver: boolean;
    matchWinnerTeam?: 'aqua' | 'coral';
  } | null>(null);
  const lanAuthoritativeWinsRef = useRef<{
    playerWins: number;
    rivalWins: number;
  } | null>(null);

  const [activeStage, setActiveStage] = useState(() => Math.max(1, round));
  const activeStageRef = useRef(activeStage);
  activeStageRef.current = activeStage;

  const [stageMode, setStageMode] = useState<
    'combat' | 'stage_clear_banner' | 'contract_draft' | 'stage_shop'
  >('combat');
  const stageModeRef = useRef(stageMode);
  stageModeRef.current = stageMode;

  const [activeContracts, setActiveContracts] = useState<SoloContractId[]>([]);
  const activeContractsRef = useRef<SoloContractId[]>([]);
  activeContractsRef.current = activeContracts;
  const [contractDraftOptions, setContractDraftOptions] = useState<SoloContractDef[]>([]);

  const contractMods = useMemo(() => {
    let maxHpPct = 0;
    let rivalHpPct = 0;
    let serangCooldownDeltaMs = 0;
    let serangDmgMult = 1;
    let jurusDmgMult = 1;
    let jurusGainMult = 1;
    let extraFlushes = 0;
    let parryReflectBonus = 0;
    let startingShieldBonus = 0;
    let longWordDmgMult = 1;
    let shortWordDmgMult = 1;
    for (const cId of activeContracts) {
      const def = SOLO_CONTRACTS.find((c) => c.id === cId);
      if (!def) continue;
      if (def.maxHpBonusPct) maxHpPct += def.maxHpBonusPct;
      if (def.rivalHpBonusPct) rivalHpPct += def.rivalHpBonusPct;
      if (def.serangCooldownDeltaMs) serangCooldownDeltaMs += def.serangCooldownDeltaMs;
      if (def.serangDmgMult) serangDmgMult *= def.serangDmgMult;
      if (def.jurusDmgMult) jurusDmgMult *= def.jurusDmgMult;
      if (def.jurusGainMult) jurusGainMult *= def.jurusGainMult;
      if (def.extraFlushes) extraFlushes += def.extraFlushes;
      if (def.parryReflectBonus) parryReflectBonus += def.parryReflectBonus;
      if (def.startingShieldBonus) startingShieldBonus += def.startingShieldBonus;
      if (def.longWordDmgMult) longWordDmgMult *= def.longWordDmgMult;
      if (def.shortWordDmgMult) shortWordDmgMult *= def.shortWordDmgMult;
    }
    return {
      maxHpPct,
      rivalHpPct,
      serangCooldownDeltaMs,
      serangDmgMult,
      jurusDmgMult,
      jurusGainMult,
      extraFlushes,
      parryReflectBonus,
      startingShieldBonus,
      longWordDmgMult,
      shortWordDmgMult,
      stageCashMult: activeContracts.includes('mirror_artisan') ? 0.9 : 1,
    };
  }, [activeContracts]);
  const contractModsRef = useRef(contractMods);
  contractModsRef.current = contractMods;

  const [stageHistory, setStageHistory] = useState<RoundSummary[]>([]);
  const stageHistoryRef = useRef(stageHistory);
  stageHistoryRef.current = stageHistory;

  const [playerStageWins, setPlayerStageWins] = useState(0);
  const playerStageWinsRef = useRef(playerStageWins);
  playerStageWinsRef.current = playerStageWins;

  const [rivalStageWins, setRivalStageWins] = useState(0);
  const rivalStageWinsRef = useRef(rivalStageWins);
  rivalStageWinsRef.current = rivalStageWins;

  const [stageSummary, setStageSummary] = useState<RoundSummary | null>(null);
  const [waitingLanStageReady, setWaitingLanStageReady] = useState(false);

  const [activeBossBlind, setActiveBossBlind] = useState<BossBlindId | null>(() =>
    bossBlind ??
    (mode === 'solo_roguelike' && round % 3 === 0
      ? BOSS_CYCLE[(Math.floor(round / 3) - 1) % BOSS_CYCLE.length]
      : null)
  );
  const activeBossBlindRef = useRef(activeBossBlind);
  activeBossBlindRef.current = activeBossBlind;

  const [activeArtisans, setActiveArtisans] = useState<ArtisanItem[]>(() =>
    artisans.slice(0, MAX_SKILL_SLOTS)
  );
  const activeArtisansRef = useRef(activeArtisans);
  activeArtisansRef.current = activeArtisans;

  const [buyPhaseHpBonus, setBuyPhaseHpBonus] = useState(0);

  const hasKonslet = activeArtisans.some((a) => a.id === 'kabel_konslet');
  const hasPoronShield = activeArtisans.some(
    (a) => a.id === 'poron_foam' || a.id === 'silent_clicky_hybrid'
  );
  const hasHolee = activeArtisans.some((a) => a.id === 'holee_mod');
  const hasKrytoxStab = activeArtisans.some((a) => a.id === 'stabilizer_krytox');
  const hasTankerBrass = activeArtisans.some((a) => a.id === 'tanker_brass_build');
  const hasDoubleShotArtisan = activeArtisans.some((a) => a.id === 'double_shot_pbt');
  const macroSerangDeltaMs = useMemo(() => {
    if (activeArtisans.some((a) => a.id === 'command_deck_overdrive')) return -700;
    if (activeArtisans.some((a) => a.id === 'macro_pad_usb')) return -500;
    return 0;
  }, [activeArtisans]);

  const playerDeskmat = useMemo(
    () =>
      backgroundId
        ? getDeskmatById(backgroundId)
        : getDeskmatByCssClass(backgroundCssClass),
    [backgroundId, backgroundCssClass]
  );
  const deskmatMods = useMemo(
    () =>
      isRankedFair
        ? {
            mainHpMult: 1,
            shieldCapMult: 1,
            serangCooldownDeltaMs: 0,
            jurusGainMult: 1,
            longWordDmgMult: 1,
            cashPerPhaseBonus: 0,
          }
        : playerDeskmat.materialMods,
    [isRankedFair, playerDeskmat.materialMods]
  );

  const playerCapBlock = useMemo(() => {
    const raw = playerBlockHps(
      activeStage,
      charBal.hpMult,
      hasKonslet,
      maxHpBonusPct + buyPhaseHpBonus + contractMods.maxHpPct / 100,
      is2v2,
      effectiveSettings.allowCharPassives ? charBal.sideHpMult : 1.0
    );
    const hpScale = effectiveSettings.hpScalePct / 100;
    return {
      leftMax: Math.max(25, Math.round(raw.leftMax * hpScale)),
      mainMax: Math.max(40, Math.round(raw.mainMax * deskmatMods.mainHpMult * hpScale)),
      rightMax: Math.max(25, Math.round(raw.rightMax * hpScale)),
    };
  }, [
    activeStage,
    buyPhaseHpBonus,
    charBal.hpMult,
    charBal.sideHpMult,
    contractMods.maxHpPct,
    deskmatMods.mainHpMult,
    effectiveSettings.allowCharPassives,
    effectiveSettings.hpScalePct,
    hasKonslet,
    is2v2,
    maxHpBonusPct,
  ]);
  const rivalCapBlock = useMemo(() => {
    const base = rivalBlockHps(activeStage, league, is2v2);
    const rScale = (1 + contractMods.rivalHpPct / 100) * (effectiveSettings.hpScalePct / 100);
    return {
      leftMax: Math.max(25, Math.round(base.leftMax * rScale)),
      mainMax: Math.max(40, Math.round(base.mainMax * rScale)),
      rightMax: Math.max(25, Math.round(base.rightMax * rScale)),
    };
  }, [
    activeStage,
    contractMods.rivalHpPct,
    effectiveSettings.hpScalePct,
    is2v2,
    league,
  ]);

  const playerChar = useMemo(
    () => KEYBOARD_CHARACTERS.find((c) => c.id === characterId) || KEYBOARD_CHARACTERS[0],
    [characterId]
  );

  const shieldCapRatio = charBal.shieldCapRatio + (hasTankerBrass ? 0.3 : 0);
  const playerGuardCap = Math.round(
    playerCapBlock.mainMax * shieldCapRatio * deskmatMods.shieldCapMult
  );
  const rivalGuardCap = Math.round(rivalCapBlock.mainMax * RIVAL_GUARD_CAP_RATIO);

  const rivalDeskmat = useMemo(() => {
    if (isLan && lanRoom?.opponentBackgroundId) {
      return getDeskmatById(lanRoom.opponentBackgroundId);
    }
    if (mode === 'ranked_1v1' && rankedOpponent) {
      return getDeskmatById(rankedOpponent.backgroundId);
    }
    return DESKMATS[(activeStage + 2) % DESKMATS.length];
  }, [activeStage, isLan, lanRoom?.opponentBackgroundId, mode, rankedOpponent]);

  const rivalChar = useMemo(() => {
    if (isLan && lanRoom?.opponentCharacterId) {
      return (
        KEYBOARD_CHARACTERS.find((c) => c.id === lanRoom.opponentCharacterId) ||
        KEYBOARD_CHARACTERS[1]
      );
    }
    if (mode === 'ranked_1v1' && rankedOpponent) {
      return (
        KEYBOARD_CHARACTERS.find((c) => c.id === rankedOpponent.characterId) ||
        KEYBOARD_CHARACTERS[1]
      );
    }
    return KEYBOARD_CHARACTERS[(activeStage + 1) % KEYBOARD_CHARACTERS.length];
  }, [activeStage, isLan, lanRoom?.opponentCharacterId, mode, rankedOpponent]);

  const rivalSkin = useMemo(
    () =>
      (isLan && lanRoom?.opponentSkinId
        ? KEYBOARD_SKINS.find((s) => s.id === lanRoom.opponentSkinId)
        : mode === 'ranked_1v1' && rankedOpponent
        ? KEYBOARD_SKINS.find((s) => s.id === rankedOpponent.skinId)
        : undefined) ||
      KEYBOARD_SKINS.find((s) => s.id === rivalChar.skinId) ||
      KEYBOARD_SKINS[1],
    [isLan, lanRoom?.opponentSkinId, mode, rankedOpponent, rivalChar.skinId]
  );

  const squadProfiles = useMemo(
    () => get2v2SquadProfiles(activeStage, league),
    [activeStage, league]
  );

  const partnerChar = useMemo(() => {
    if (isLan && lanRoom?.partnerCharacterId) {
      return (
        KEYBOARD_CHARACTERS.find((c) => c.id === lanRoom.partnerCharacterId) ||
        KEYBOARD_CHARACTERS[2]
      );
    }
    return KEYBOARD_CHARACTERS[(activeStage + 3) % KEYBOARD_CHARACTERS.length];
  }, [activeStage, isLan, lanRoom?.partnerCharacterId]);

  const partnerSkin = useMemo(
    () =>
      (isLan && lanRoom?.partnerSkinId
        ? KEYBOARD_SKINS.find((s) => s.id === lanRoom.partnerSkinId)
        : undefined) ||
      KEYBOARD_SKINS.find((s) => s.id === partnerChar.skinId) ||
      KEYBOARD_SKINS[2],
    [isLan, lanRoom?.partnerSkinId, partnerChar.skinId]
  );

  const partnerName =
    isLan && lanRoom?.partnerName ? lanRoom.partnerName : squadProfiles.partner.name;

  const rival2Char = useMemo(() => {
    if (isLan && lanRoom?.rival2CharacterId) {
      return (
        KEYBOARD_CHARACTERS.find((c) => c.id === lanRoom.rival2CharacterId) ||
        KEYBOARD_CHARACTERS[4]
      );
    }
    return KEYBOARD_CHARACTERS[(activeStage + 4) % KEYBOARD_CHARACTERS.length];
  }, [activeStage, isLan, lanRoom?.rival2CharacterId]);

  const rival2Skin = useMemo(
    () =>
      (isLan && lanRoom?.rival2SkinId
        ? KEYBOARD_SKINS.find((s) => s.id === lanRoom.rival2SkinId)
        : undefined) ||
      KEYBOARD_SKINS.find((s) => s.id === rival2Char.skinId) ||
      KEYBOARD_SKINS[3],
    [isLan, lanRoom?.rival2SkinId, rival2Char.skinId]
  );

  const partnerDeskmat = useMemo(() => {
    if (isLan && lanRoom?.partnerBackgroundId) {
      return getDeskmatById(lanRoom.partnerBackgroundId);
    }
    const cand = DESKMATS[(activeStage + 1) % DESKMATS.length];
    return cand.id === playerDeskmat.id ? DESKMATS[(activeStage + 2) % DESKMATS.length] : cand;
  }, [activeStage, isLan, lanRoom?.partnerBackgroundId, playerDeskmat.id]);

  const rival2Deskmat = useMemo(() => {
    const cand = DESKMATS[(activeStage + 4) % DESKMATS.length];
    return cand.id === rivalDeskmat.id ? DESKMATS[(activeStage + 5) % DESKMATS.length] : cand;
  }, [activeStage, rivalDeskmat.id]);

  const rival2Name =
    isLan && lanRoom?.rival2Name ? lanRoom.rival2Name : squadProfiles.rival2.name;

  const aiProfile = useMemo(
    () =>
      is2v2
        ? squadProfiles.rival1
        : getRivalProfile(
            activeStage,
            mode,
            league,
            mode === 'ranked_1v1' && rankedOpponent
              ? { name: rankedOpponent.name, targetWpm: rankedOpponent.targetWpm }
              : undefined
          ),
    [activeStage, is2v2, league, mode, rankedOpponent, squadProfiles.rival1]
  );
  const rivalProfile = useMemo(
    () =>
      isLan && lanRoom
        ? { ...aiProfile, name: lanRoom.opponentName, baseWpm: hasHumanRival ? 0 : aiProfile.baseWpm }
        : aiProfile,
    [aiProfile, hasHumanRival, isLan, lanRoom]
  );
  const rivalArtisans = useMemo(() => draftRivalArtisans(activeStage), [activeStage]);
  const partnerArtisans = useMemo(() => draftRivalArtisans(activeStage + 2), [activeStage]);
  const bossInfo = activeBossBlind ? BOSS_BLINDS.find((b) => b.id === activeBossBlind) : null;

  const [stageBannerText, setStageBannerText] = useState<string | null>(
    () => `${lang === 'id' ? 'TAHAP' : 'STAGE'} ${Math.max(1, round)} · vs ${rivalProfile.name}`
  );
  useEffect(() => {
    const t = setTimeout(() => setStageBannerText(null), 1500);
    return () => clearTimeout(t);
  }, []);

  const [roundDeck, setRoundDeck] = useState<WordCard[]>(() => [...deck]);
  const [playerBlocks, setPlayerBlocks] = useState<KeyboardBlocksHp>(() => {
    const initTeam =
      isLan && lanRoom?.initialAqua && lanRoom?.initialCoral
        ? myLanTeam === 'aqua'
          ? lanRoom.initialAqua
          : lanRoom.initialCoral
        : null;
    if (initTeam) {
      return {
        left: initTeam.left,
        leftMax: initTeam.leftMax,
        main: initTeam.main,
        mainMax: initTeam.mainMax,
        right: initTeam.right,
        rightMax: initTeam.rightMax,
      };
    }
    return {
      left: playerCapBlock.leftMax,
      leftMax: playerCapBlock.leftMax,
      main: playerCapBlock.mainMax,
      mainMax: playerCapBlock.mainMax,
      right: playerCapBlock.rightMax,
      rightMax: playerCapBlock.rightMax,
    };
  });
  const [rivalBlocks, setRivalBlocks] = useState<KeyboardBlocksHp>(() => {
    const initOpp =
      isLan && lanRoom?.initialAqua && lanRoom?.initialCoral
        ? myLanTeam === 'aqua'
          ? lanRoom.initialCoral
          : lanRoom.initialAqua
        : null;
    if (initOpp) {
      return {
        left: initOpp.left,
        leftMax: initOpp.leftMax,
        main: initOpp.main,
        mainMax: initOpp.mainMax,
        right: initOpp.right,
        rightMax: initOpp.rightMax,
      };
    }
    return {
      left: rivalCapBlock.leftMax,
      leftMax: rivalCapBlock.leftMax,
      main: rivalCapBlock.mainMax,
      mainMax: rivalCapBlock.mainMax,
      right: rivalCapBlock.rightMax,
      rightMax: rivalCapBlock.rightMax,
    };
  });

  const beginnerStage1Shield =
    mode === 'solo_roguelike' && league === 'beginner' && Math.max(1, round) === 1 ? 25 : 0;
  const [playerGuard, setPlayerGuard] = useState(() =>
    Math.min(playerGuardCap, playerStartingShieldBonus + beginnerStage1Shield)
  );
  const [rivalGuard, setRivalGuard] = useState(rivalStartsWithGuardBonus);
  const [overdrive, setOverdrive] = useState(0);
  const [partnerOverdrive, setPartnerOverdrive] = useState(0);
  const [rivalOverdrive, setRivalOverdrive] = useState(0);
  const [matchCash, setMatchCash] = useState(cash);
  const [phase, setPhase] = useState(1);
  const [timeLeft, setTimeLeft] = useState<number>(() => effectiveSettings.roundSeconds);
  const timeLeftRef = useRef(timeLeft);
  timeLeftRef.current = timeLeft;
  const [isBuyPhase, setIsBuyPhase] = useState(false);
  const [buySecondsLeft, setBuySecondsLeft] = useState<number>(() => effectiveSettings.buySeconds);
  const [waitingLanPhaseReady, setWaitingLanPhaseReady] = useState(false);
  const [phaseSummary, setPhaseSummary] = useState<RoundSummary | null>(null);
  const [readyCountdownText, setReadyCountdownText] = useState<string | null>(null);
  const readyCountdownRef = useRef<string | null>(null);
  readyCountdownRef.current = readyCountdownText;
  const [shopTransitionBanner, setShopTransitionBanner] = useState<string | null>(null);
  const shopTransitionBannerRef = useRef<string | null>(null);
  shopTransitionBannerRef.current = shopTransitionBanner;
  const readyTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const shopTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWarnBeepSecRef = useRef<number | null>(null);
  const lastOpeningWaveKeyRef = useRef<string>('');
  const [flushesLeft, setFlushesLeft] = useState(
    charBal.maxFlushes + (hasHolee ? 1 : 0) + (hasKrytoxStab ? 1 : 0) + contractMods.extraFlushes
  );

  const [duoOverclockUntil, setDuoOverclockUntil] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const duoOverclockActive = is2v2 && nowTick < duoOverclockUntil;
  const pvpOtStartPhase = effectiveSettings.buySeconds === 0 ? 2 : 3;
  const overtimeSpeedMult = isPvpMode
    ? phase >= pvpOtStartPhase
      ? Math.min(2.4, 1 + (phase - (pvpOtStartPhase - 1)) * 0.2)
      : 1.0
    : phase >= 4
    ? Math.min(2.2, 1 + (phase - 3) * 0.16)
    : 1.0;

  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(soundEngine.isMuted());

  const [enemyPackets, setEnemyPackets] = useState<EnemySiegePacket[]>([]);
  const [counterShots, setCounterShots] = useState<CounterSiegeProjectile[]>([]);

  // Bottom 2 Word Action Cards (SERANG & TANGKIS) initialized with distinct first letters ([ENTER] triggers JURUS)
  const initialActionSlots = useMemo(() => {
    const usedLetters = new Set<string>();
    const serangCard = pickUniqueCardFromPool(
      deck,
      lang,
      league,
      usedLetters,
      'standard',
      dailyRunRngRef.current
    );
    usedLetters.add(serangCard.word[0].toUpperCase());
    const tangkisCard = pickUniqueCardFromPool(
      deck,
      lang,
      league,
      usedLetters,
      'short',
      dailyRunRngRef.current
    );
    return { serangCard, tangkisCard };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [serangSlot, setSerangSlot] = useState<ActionCardSlot>(() => ({
    kind: 'SERANG',
    card: initialActionSlots.serangCard,
    hadTypo: false,
    startTimeMs: null,
  }));
  const [defenseSlot, setDefenseSlot] = useState<ActionCardSlot>(() => ({
    kind: 'TANGKIS',
    card: initialActionSlots.tangkisCard,
    hadTypo: false,
    startTimeMs: null,
  }));

  const [defenseCooldownUntil, setDefenseCooldownUntil] = useState(0);
  const defenseCooldownUntilRef = useRef(0);
  const [defenseCooldownDurationMs, setDefenseCooldownDurationMs] = useState(TANGKIS_COOLDOWN_MS);
  const [jurusCooldownUntil, setJurusCooldownUntil] = useState(0);
  const jurusCooldownUntilRef = useRef(0);
  const [serangCooldownUntil, setSerangCooldownUntil] = useState(0);
  const serangCooldownUntilRef = useRef(0);
  const [superFlashBanner, setSuperFlashBanner] = useState<SuperFlashBannerData | null>(null);
  const [activeUltSweep, setActiveUltSweep] = useState<ActiveUltSweepBeam | null>(null);
  const [cleanSweepCallout, setCleanSweepCallout] = useState<string | null>(null);
  const [typedBuffer, setTypedBuffer] = useState('');
  const [lastTypoChar, setLastTypoChar] = useState<string | null>(null);
  const lastTypoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typoIFrameUntilRef = useRef(0);
  const [manualFocus, setManualFocus] = useState<ManualActionFocus>(null);
  const [popTargetId, setPopTargetId] = useState<string | null>(null);
  const [squashedId, setSquashedId] = useState<string | null>(null);
  const [stageHitFlash, setStageHitFlash] = useState(false);
  const [streakBanner, setStreakBanner] = useState<{ text: string; tier: number } | null>(null);
  const [streakPulseActive, setStreakPulseActive] = useState(false);
  const [inspectedSkill, setInspectedSkill] = useState<InspectableSkill | null>(null);
  const [sparks, setSparks] = useState<SparkBurst[]>([]);
  const [keyLasers, setKeyLasers] = useState<KeyLaserBeam[]>([]);
  const [cleanStreak, setCleanStreak] = useState(0);
  const [comboShatter, setComboShatter] = useState<ComboShatterEvent | null>(null);
  const [comboColdShatter, setComboColdShatter] = useState(false);
  const [partnerLiveTyping, setPartnerLiveTyping] = useState<PartnerLiveWordState | null>(null);
  const [screenShake, setScreenShake] = useState<'none' | 'light' | 'heavy'>('none');
  const [damageBreakdown, setDamageBreakdown] = useState<DamageBreakdownToast | null>(null);
  const [isNarrowViewport, setIsNarrowViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );
  const [isCompactScreen, setIsCompactScreen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [viewportNoticeDismissed, setViewportNoticeDismissed] = useState(false);

  useVisualViewportHeight({
    lockScroll: stageMode === 'combat' && !isBuyPhase && !isPaused,
  });

  const [mobileInputMode, setMobileInputMode] = useState<'arcade' | 'os'>(() => {
    const propMode = mobileKeyboardMode ?? profile?.mobileKeyboardMode;
    if (propMode === 'device_keyboard') return 'os';
    if (propMode === 'web_pad') return 'arcade';
    try {
      const saved = window.localStorage.getItem('typaholic_mobile_input_mode');
      return saved === 'os' ? 'os' : 'arcade';
    } catch {
      return 'arcade';
    }
  });
  useEffect(() => {
    const propMode = mobileKeyboardMode ?? profile?.mobileKeyboardMode;
    if (propMode === 'device_keyboard') {
      setMobileInputMode('os');
    } else if (propMode === 'web_pad') {
      setMobileInputMode('arcade');
    }
  }, [mobileKeyboardMode, profile?.mobileKeyboardMode]);

  const mobileInputModeRef = useRef(mobileInputMode);
  mobileInputModeRef.current = mobileInputMode;

  const handleToggleMobileInputMode = useCallback(() => {
    const next: 'arcade' | 'os' = mobileInputModeRef.current === 'arcade' ? 'os' : 'arcade';
    mobileInputModeRef.current = next;
    setMobileInputMode(next);
    try {
      window.localStorage.setItem('typaholic_mobile_input_mode', next);
    } catch {
      // ignore storage errors
    }
    onChangeMobileKeyboardMode?.(next === 'os' ? 'device_keyboard' : 'web_pad');
  }, [onChangeMobileKeyboardMode]);

  const [skillPulseEvent, setSkillPulseEvent] = useState<{
    id: number;
    indices: number[];
  } | null>(null);
  const skillPulseSeqRef = useRef(0);
  const triggerSkillPulse = useCallback((indices: number[]) => {
    if (!indices || indices.length === 0) return;
    skillPulseSeqRef.current += 1;
    setSkillPulseEvent({ id: skillPulseSeqRef.current, indices });
  }, []);

  const encounteredVocabWordsRef = useRef<Set<string>>(new Set());
  const seenVocabWordsRef = useRef<Set<string>>(new Set());
  const recordEncounteredVocabWord = useCallback((rawWord: string, cleanWord: boolean) => {
    const clean = rawWord.trim().toUpperCase();
    if (!VOCAB_GLOSS[clean]) return;
    seenVocabWordsRef.current.add(clean);
    if (cleanWord) {
      encounteredVocabWordsRef.current.add(clean);
    }
  }, []);
  const getEncounteredVocabList = useCallback(() => {
    const cleanList = Array.from(encounteredVocabWordsRef.current);
    if (cleanList.length >= 3) return cleanList.slice(0, 12);
    const merged = new Set(cleanList);
    for (const w of seenVocabWordsRef.current) {
      merged.add(w);
    }
    return Array.from(merged).slice(0, 12);
  }, []);

  // LAN Authoritative Reconnect, Emotes & Shop Feed States
  const [lanReconnectNotice, setLanReconnectNotice] = useState<{
    playerName: string;
    expiresAt: number;
  } | null>(null);
  const lanPausedRef = useRef(false);
  const [activeEmotes, setActiveEmotes] = useState<ActiveEmoteBubble[]>([]);
  const [emotesMuted, setEmotesMuted] = useState(false);
  const emotesMutedRef = useRef(false);
  emotesMutedRef.current = emotesMuted;
  const [emoteCooldownUntil, setEmoteCooldownUntil] = useState(0);
  const emoteCooldownUntilRef = useRef(0);
  const [lanShopToasts, setLanShopToasts] = useState<
    Array<{ id: string; playerName: string; itemLabel: string; isReady?: boolean }>
  >([]);
  const claimedServerPacketIdRef = useRef<string | null>(null);

  // DOM ref maps for 60fps requestAnimationFrame translate3d updates without React setState churn
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const packetNodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const shotNodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const trackWidthsRef = useRef<Record<SiegeLaneId, number>>({
    left: 680,
    main: 680,
    right: 680,
  });
  const trackHeightsRef = useRef<Record<SiegeLaneId, number>>({
    left: 320,
    main: 320,
    right: 320,
  });
  const packetWidthsRef = useRef<Map<string, number>>(new Map());
  const packetHeightsRef = useRef<Map<string, number>>(new Map());

  const [activeDisruptions, setActiveDisruptions] = useState<ActiveDisruption[]>([]);
  const [immunityUntil, setImmunityUntil] = useState(0);
  const [catBlockedCard, setCatBlockedCard] = useState<'SERANG' | 'TANGKIS' | null>(() =>
    bossBlind === 'cat_on_keeb' ? (Math.random() < 0.5 ? 'SERANG' : 'TANGKIS') : null
  );
  const [catPawLane, setCatPawLane] = useState<SiegeLaneId | null>(() =>
    bossBlind === 'cat_on_keeb' ? LANE_ORDER[Math.floor(Math.random() * LANE_ORDER.length)] : null
  );
  const [showSurrenderConfirm, setShowSurrenderConfirm] = useState(false);
  const showSurrenderConfirmRef = useRef(showSurrenderConfirm);
  showSurrenderConfirmRef.current = showSurrenderConfirm;
  const [earlySurrenderWarning, setEarlySurrenderWarning] = useState(false);
  const [lampDimmed, setLampDimmed] = useState(false);

  // Diegetic animation triggers
  const [playerRecoil, setPlayerRecoil] = useState(false);
  const [playerHitAnim, setPlayerHitAnim] = useState(false);
  const [playerUltSweep, setPlayerUltSweep] = useState(false);
  const [partnerRecoil, setPartnerRecoil] = useState(false);
  const [rivalHitAnim, setRivalHitAnim] = useState(false);
  const [rivalRecoil, setRivalRecoil] = useState(false);
  const [rival2Recoil, setRival2Recoil] = useState(false);
  const [rivalUltSweep, setRivalUltSweep] = useState(false);

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [partnerPressedKeys, setPartnerPressedKeys] = useState<Set<string>>(new Set());
  const [rivalPressedKeys, setRivalPressedKeys] = useState<Set<string>>(new Set());
  const [rival2PressedKeys, setRival2PressedKeys] = useState<Set<string>>(new Set());
  const [floatingHits, setFloatingHits] = useState<FloatingHit[]>([]);
  const [combatFeed, setCombatFeed] = useState<CombatFeedEntry[]>([]);
  const [liveWpm, setLiveWpm] = useState(0);

  // Mutable refs for 60fps rAF loop & async callbacks
  const playerBlocksRef = useRef(playerBlocks);
  playerBlocksRef.current = playerBlocks;
  const rivalBlocksRef = useRef(rivalBlocks);
  rivalBlocksRef.current = rivalBlocks;
  const playerGuardRef = useRef(playerGuard);
  playerGuardRef.current = playerGuard;
  const rivalGuardRef = useRef(rivalGuard);
  rivalGuardRef.current = rivalGuard;
  const enemyPacketsRef = useRef(enemyPackets);
  enemyPacketsRef.current = enemyPackets;
  const counterShotsRef = useRef(counterShots);
  counterShotsRef.current = counterShots;
  const serangSlotRef = useRef(serangSlot);
  serangSlotRef.current = serangSlot;
  const defenseSlotRef = useRef(defenseSlot);
  defenseSlotRef.current = defenseSlot;
  const typedBufferRef = useRef(typedBuffer);
  typedBufferRef.current = typedBuffer;
  const manualFocusRef = useRef(manualFocus);
  manualFocusRef.current = manualFocus;
  const activeDisruptionsRef = useRef(activeDisruptions);
  activeDisruptionsRef.current = activeDisruptions;
  const immunityUntilRef = useRef(immunityUntil);
  immunityUntilRef.current = immunityUntil;
  const matchCashRef = useRef(matchCash);
  matchCashRef.current = matchCash;
  const roundDeckRef = useRef(roundDeck);
  roundDeckRef.current = roundDeck;
  const overdriveRef = useRef(overdrive);
  overdriveRef.current = overdrive;
  const partnerOverdriveRef = useRef(partnerOverdrive);
  partnerOverdriveRef.current = partnerOverdrive;
  const rivalOverdriveRef = useRef(rivalOverdrive);
  rivalOverdriveRef.current = rivalOverdrive;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const isBuyPhaseRef = useRef(isBuyPhase);
  isBuyPhaseRef.current = isBuyPhase;
  const overtimeSpeedMultRef = useRef(overtimeSpeedMult);
  overtimeSpeedMultRef.current = overtimeSpeedMult;
  const duoOverclockUntilRef = useRef(duoOverclockUntil);
  duoOverclockUntilRef.current = duoOverclockUntil;
  const p1LastUltAtRef = useRef(0);
  const p2LastUltAtRef = useRef(0);
  const p1LockedCenterWordRef = useRef<string | null>(null);
  const partnerTargetIdRef = useRef<string | null>(null);
  const partnerStepsDoneRef = useRef(0);
  const recentWordDamagesRef = useRef<number[]>([]);

  // Sekring Darurat (Emergency Fuse) flags
  const playerFuseUsedRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const rivalFuseUsedRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const cleanStreakRef = useRef(0);
  const luckyCatStacksRef = useRef(0);
  const parryDmgBonusRef = useRef(0);
  const poronShieldRef = useRef(hasPoronShield ? 2 : 0);
  const lastWordCompletedAtRef = useRef(0);
  const lastCleanWordAtRef = useRef(0);
  const invulnUntilRef = useRef(0);
  const phaseTypoCountRef = useRef(0);
  const tempestTriggeredPhaseRef = useRef(false);
  const queuedBufferKeyRef = useRef<{ ch: string; expiresAt: number } | null>(null);
  const hitstopUntilRef = useRef(0);
  const untouchedClearsRef = useRef(0);
  const lowHpRescueCooldownRef = useRef(0);
  const maxStreakTierRef = useRef(0);
  const streakBonusCoinsRef = useRef(0);
  const roundFinishedRef = useRef(false);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const nextAttackLaneIdxRef = useRef(0);

  const matchMissedWordsRef = useRef<Record<string, number>>({});
  const matchMissedTargetCharsRef = useRef<Record<string, number>>({});
  const matchMissedKeyPairsRef = useRef<Record<string, number>>({});

  const statsRef = useRef({
    damageDealt: 0,
    wordsCompleted: 0,
    cleanWordsCompleted: 0,
    mergesDone: 0,
    parries: 0,
    jurusUsed: 0,
    biggestHit: 0,
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    wpmSamples: [] as number[],
    brokenItems: [] as string[],
  });

  const getUsedFirstLetters = useCallback(
    (excludeAction?: 'SERANG' | 'TANGKIS'): Set<string> => {
      const used = new Set<string>();
      for (const p of enemyPacketsRef.current) {
        if (p.word[0]) used.add(p.word[0].toUpperCase());
      }
      if (excludeAction !== 'SERANG' && serangSlotRef.current.card.word[0]) {
        used.add(serangSlotRef.current.card.word[0].toUpperCase());
      }
      if (excludeAction !== 'TANGKIS' && defenseSlotRef.current.card.word[0]) {
        used.add(defenseSlotRef.current.card.word[0].toUpperCase());
      }
      return used;
    },
    []
  );

  const pushFeed = useCallback((text: string, tone: CombatFeedEntry['tone']) => {
    const id = `feed_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setCombatFeed((prev) => [{ id, text, tone }, ...prev].slice(0, 4));
  }, []);

  const pushFloating = useCallback(
    (target: 'player' | 'rival', text: string, color: string, subtext?: string, isMega = false) => {
      const id = `fh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setFloatingHits((prev) => [...prev, { id, target, text, subtext, color, isMega }]);
      setTimeout(() => {
        setFloatingHits((prev) => prev.filter((f) => f.id !== id));
      }, 950);
    },
    []
  );

  const emitSpark = useCallback((color: string, rowHint?: SiegeLaneId | 'dock') => {
    const id = `sp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const tx = rowHint === 'dock' ? 140 : 210 + Math.round(Math.random() * 90);
    const ty =
      rowHint === 'left'
        ? -90
        : rowHint === 'main'
        ? -20
        : rowHint === 'right'
        ? 60
        : 90;
    setSparks((prev) => [...prev.slice(-6), { id, tx, ty, color }]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== id));
    }, 250);
  }, []);

  const emitKeyLaser = useCallback(
    (
      color: string,
      target:
        | { kind: 'packet'; pktId: string; lane: SiegeLaneId; progress: number }
        | { kind: 'dock'; actionKind: 'SERANG' | 'TANGKIS' }
    ) => {
      const stageEl = stageContainerRef.current;
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x1 = 4;
      const y1 =
        target.kind === 'packet'
          ? rect.height *
            (target.lane === 'left' ? 0.16 : target.lane === 'main' ? 0.5 : 0.84)
          : rect.height * 0.84;
      let x2 = rect.width * 0.5;
      let y2 = rect.height * 0.5;

      if (target.kind === 'packet') {
        const pktEl = packetNodeRefs.current.get(target.pktId);
        if (pktEl) {
          const pRect = pktEl.getBoundingClientRect();
          x2 = pRect.left - rect.left + pRect.width / 2;
          y2 = pRect.top - rect.top + pRect.height / 2;
        } else {
          const laneIdx = target.lane === 'left' ? 0 : target.lane === 'main' ? 1 : 2;
          x2 = 8 + (1 - target.progress) * Math.max(120, rect.width - 156) + 70;
          y2 = rect.height * ((laneIdx + 0.5) / 3);
        }
      } else {
        x2 = target.actionKind === 'SERANG' ? rect.width * 0.34 : rect.width * 0.66;
        y2 = rect.height - 6;
      }

      const id = `kl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setKeyLasers((prev) => [...prev.slice(-4), { id, x1, y1, x2, y2, color }]);
      setTimeout(() => {
        setKeyLasers((prev) => prev.filter((item) => item.id !== id));
      }, 125);
    },
    []
  );

  const emitRivalLaser = useCallback((lane: SiegeLaneId, color = '#FF5559') => {
    const stageEl = stageContainerRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x1 = rect.width - 4;
    const y1 =
      rect.height * (lane === 'left' ? 0.16 : lane === 'main' ? 0.5 : 0.84);
    const x2 = Math.max(rect.width * 0.62, rect.width - 108);
    const y2 = y1;

    const id = `rl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setKeyLasers((prev) => [...prev.slice(-4), { id, x1, y1, x2, y2, color }]);
    setTimeout(() => {
      setKeyLasers((prev) => prev.filter((item) => item.id !== id));
    }, 140);
  }, []);

  const triggerCardPop = useCallback((targetId: string) => {
    setPopTargetId(targetId);
    setTimeout(() => {
      setPopTargetId((cur) => (cur === targetId ? null : cur));
    }, 110);
  }, []);

  const triggerScreenShake = useCallback((intensity: 'light' | 'heavy') => {
    setScreenShake(intensity);
    setTimeout(() => {
      setScreenShake((cur) => (cur === intensity ? 'none' : cur));
    }, intensity === 'heavy' ? 220 : 140);
  }, []);

  const showDamageBreakdown = useCallback((toast: DamageBreakdownToast) => {
    setDamageBreakdown(toast);
    setTimeout(() => {
      setDamageBreakdown((cur) => (cur?.id === toast.id ? null : cur));
    }, 1050);
  }, []);

  const triggerSuperFlashBanner = useCallback((banner: Omit<SuperFlashBannerData, 'id'>) => {
    const id = `sfb_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setSuperFlashBanner({ ...banner, id });
    setTimeout(() => {
      setSuperFlashBanner((cur) => (cur?.id === id ? null : cur));
    }, 1400);
  }, []);

  const triggerSweepOverlay = useCallback((sweep: Omit<ActiveUltSweepBeam, 'id'>) => {
    const id = `usw_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setActiveUltSweep({ ...sweep, id });
    setTimeout(() => {
      setActiveUltSweep((cur) => (cur?.id === id ? null : cur));
    }, 720);
  }, []);

  const triggerImpactFeel = useCallback(
    (targetId: string, heavy = false) => {
      hitstopUntilRef.current = performance.now() + 25;
      setSquashedId(targetId);
      setStageHitFlash(true);
      triggerScreenShake(heavy ? 'heavy' : 'light');
      setTimeout(() => {
        setSquashedId((cur) => (cur === targetId ? null : cur));
      }, 200);
      setTimeout(() => {
        setStageHitFlash(false);
      }, 90);
    },
    [triggerScreenShake]
  );

  // Track viewport width & auto-pause combat when tab loses focus
  useEffect(() => {
    const onResize = () => {
      setIsNarrowViewport(window.innerWidth < 900);
      setIsCompactScreen(window.innerWidth < 1024);
    };
    const onVisibilityChange = () => {
      if (
        document.hidden &&
        !isLan &&
        !roundFinishedRef.current &&
        !isBuyPhaseRef.current &&
        stageModeRef.current === 'combat' &&
        !isPausedRef.current
      ) {
        setIsPaused(true);
      }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isLan]);

  const handleStreakMilestoneCheck = useCallback(
    (streak: number) => {
      const info = getComboTierInfo(streak);
      if (info.tier > maxStreakTierRef.current) {
        maxStreakTierRef.current = info.tier;
      }

      if (streak === 3) {
        soundEngine.playStreakMilestone(1);
        setStreakBanner({
          text:
            lang === 'id'
              ? '3× OVERCLOCK I! ×1.12 DMG · +10% ULT'
              : '3× OVERCLOCK I! ×1.12 DMG · +10% ULT',
          tier: 1,
        });
        pushFloating(
          'player',
          'OVERCLOCK I',
          '#57DCE0',
          '×1.12 DMG',
          false
        );
        setTimeout(() => setStreakBanner(null), 1500);
        return;
      }

      if (streak === 6) {
        soundEngine.playStreakMilestone(2);
        setStreakBanner({
          text:
            lang === 'id'
              ? '6× MEMBARA II! ×1.25 DMG · +20% ULT'
              : '6× BLAZING II! ×1.25 DMG · +20% ULT',
          tier: 2,
        });
        setStreakPulseActive(true);
        pushFloating(
          'player',
          lang === 'id' ? 'MEMBARA II!' : 'BLAZING II!',
          '#FF9159',
          '×1.25 DMG',
          true
        );
        setTimeout(() => setStreakBanner(null), 1800);
        setTimeout(() => setStreakPulseActive(false), 1400);
        return;
      }

      if (streak === 10 || streak === 15 || (streak > 15 && streak % 5 === 0)) {
        const tier = streak >= 15 ? 4 : 3;
        const coinBonus = streak >= 15 ? 4 : 3;
        streakBonusCoinsRef.current += coinBonus;
        soundEngine.playStreakMilestone(tier);
        const label =
          streak === 10
            ? lang === 'id'
              ? `10× APEX HYPER! ×1.38 DMG · +$${coinBonus}`
              : `10× APEX HYPER! ×1.38 DMG · +$${coinBonus}`
            : streak === 15
            ? lang === 'id'
              ? `15× SINGULARITY! ×1.52 DMG · +$${coinBonus}`
              : `15× SINGULARITY! ×1.52 DMG · +$${coinBonus}`
            : lang === 'id'
            ? `${streak}× SINGULARITY! ×1.52 DMG · +$${coinBonus}`
            : `${streak}× SINGULARITY! ×1.52 DMG · +$${coinBonus}`;
        setStreakBanner({ text: label, tier });
        setStreakPulseActive(true);
        setMatchCash((c) => c + coinBonus);
        soundEngine.playCashChime();
        setScreenShake('light');
        setTimeout(() => setScreenShake('none'), 220);
        pushFloating(
          'player',
          streak >= 15 ? `${streak}× SINGULARITY!` : `${streak}× APEX HYPER!`,
          streak >= 15 ? '#F5C84C' : '#FF70A6',
          lang === 'id' ? `+$${coinBonus} KOIN!` : `+$${coinBonus} COINS!`,
          true
        );
        setTimeout(() => setStreakBanner(null), 1850);
        setTimeout(() => setStreakPulseActive(false), 1500);
      }
    },
    [lang, pushFloating]
  );

  const flashKey = useCallback(
    (key: string, side: 'player' | 'partner' | 'rival' | 'rival2' = 'player') => {
      const k = key.toUpperCase();
      const setter =
        side === 'player'
          ? setPressedKeys
          : side === 'partner'
          ? setPartnerPressedKeys
          : side === 'rival2'
          ? setRival2PressedKeys
          : setRivalPressedKeys;
      setter((prev) => new Set(prev).add(k));
      setTimeout(() => {
        setter((prev) => {
          const next = new Set(prev);
          next.delete(k);
          return next;
        });
      }, 120);
    },
    []
  );

  const triggerAnim = useCallback(
    (which: 'pRecoil' | 'pHit' | 'pUlt' | 'partnerRecoil' | 'rHit' | 'rRecoil' | 'r2Recoil' | 'rUlt') => {
      const map = {
        pRecoil: [setPlayerRecoil, 200],
        pHit: [setPlayerHitAnim, 280],
        pUlt: [setPlayerUltSweep, 550],
        partnerRecoil: [setPartnerRecoil, 200],
        rHit: [setRivalHitAnim, 280],
        rRecoil: [setRivalRecoil, 200],
        r2Recoil: [setRival2Recoil, 200],
        rUlt: [setRivalUltSweep, 550],
      } as const;
      const [setter, ms] = map[which];
      setter(true);
      setTimeout(() => setter(false), ms);
    },
    []
  );

  const triggerReadyCountdown = useCallback(() => {
    readyTimersRef.current.forEach((id) => clearTimeout(id));
    readyTimersRef.current = [];
    const goLabel = lang === 'id' ? 'KETIK!' : 'TYPE!';
    const steps: Array<{ delay: number; label: string | null; isFinal?: boolean }> = [
      { delay: 0, label: '3', isFinal: false },
      { delay: 520, label: '2', isFinal: false },
      { delay: 1040, label: '1', isFinal: false },
      { delay: 1560, label: goLabel, isFinal: true },
      { delay: 2080, label: null },
    ];
    readyCountdownRef.current = '3';
    setReadyCountdownText('3');
    soundEngine.playCountdownTick(false);
    steps.slice(1).forEach((step) => {
      const tid = setTimeout(() => {
        readyCountdownRef.current = step.label;
        setReadyCountdownText(step.label);
        if (step.label) {
          soundEngine.playCountdownTick(Boolean(step.isFinal));
        }
      }, step.delay);
      readyTimersRef.current.push(tid);
    });
  }, [lang]);

  useEffect(() => {
    triggerReadyCountdown();
    return () => {
      readyTimersRef.current.forEach((id) => clearTimeout(id));
      readyTimersRef.current = [];
      if (shopTransitionTimerRef.current) {
        clearTimeout(shopTransitionTimerRef.current);
        shopTransitionTimerRef.current = null;
      }
    };
  }, [triggerReadyCountdown]);

  // Subtle tick chimes on final 5..1 seconds during active combat
  useEffect(() => {
    if (
      stageMode !== 'combat' ||
      isBuyPhase ||
      isPaused ||
      Boolean(readyCountdownText) ||
      Boolean(shopTransitionBanner)
    ) {
      return;
    }
    if (timeLeft >= 1 && timeLeft <= 5 && lastWarnBeepSecRef.current !== timeLeft) {
      lastWarnBeepSecRef.current = timeLeft;
      soundEngine.playCountdownTick(timeLeft === 1);
    } else if (timeLeft > 5 || timeLeft <= 0) {
      lastWarnBeepSecRef.current = null;
    }
  }, [isBuyPhase, isPaused, readyCountdownText, shopTransitionBanner, stageMode, timeLeft]);

  // Sync Adaptive BGM intensity & switch cleanly across battle_kroco / battle_elite / battle_boss / shop
  const battleBgmScene = useMemo(() => {
    if (isBuyPhase || stageMode === 'stage_shop') return 'shop' as const;
    const mainRatio = playerBlocks.main / Math.max(1, playerBlocks.mainMax);
    if (activeBossBlind !== null || timeLeft <= 15 || mainRatio < 0.35) {
      return 'battle_boss' as const;
    }
    if (mode === 'ranked_1v1' || phase >= 3 || activeStage % 3 === 2) {
      return 'battle_elite' as const;
    }
    return 'battle_kroco' as const;
  }, [
    activeBossBlind,
    activeStage,
    isBuyPhase,
    mode,
    phase,
    playerBlocks.main,
    playerBlocks.mainMax,
    stageMode,
    timeLeft,
  ]);

  useEffect(() => {
    const mainRatio = playerBlocks.main / Math.max(1, playerBlocks.mainMax);
    const isClimax = timeLeft <= 15 || mainRatio < 0.35 || phase >= 4 || activeBossBlind !== null;
    const intensity = isClimax
      ? 0.9
      : Math.min(0.75, 0.25 + overdrive / 220 + enemyPackets.length * 0.08);
    soundEngine.setBgmIntensity(intensity);
  }, [
    activeBossBlind,
    enemyPackets.length,
    overdrive,
    phase,
    playerBlocks.main,
    playerBlocks.mainMax,
    timeLeft,
  ]);

  useEffect(() => {
    soundEngine.setBgmPaused(isPaused);
    if (!isPaused) {
      soundEngine.startBgm(
        battleBgmScene,
        battleBgmScene === 'shop' ? 0.2 : battleBgmScene === 'battle_boss' ? 0.85 : 0.4
      );
    }
    return () => {
      soundEngine.setBgmPaused(false);
      soundEngine.setComboTier(0);
    };
  }, [battleBgmScene, isPaused]);

  // Lamp Flicker Boss: dim stage every 7000ms for 1200ms while keeping word pills lit
  useEffect(() => {
    if (
      activeBossBlind !== 'lamp_flicker' ||
      stageMode !== 'combat' ||
      isPaused ||
      isBuyPhase
    ) {
      setLampDimmed(false);
      return;
    }
    let offTimer: ReturnType<typeof setTimeout> | null = null;
    const id = setInterval(() => {
      setLampDimmed(true);
      soundEngine.playDisruptionStatic();
      offTimer = setTimeout(() => setLampDimmed(false), 1200);
    }, 7000);
    return () => {
      clearInterval(id);
      if (offTimer) clearTimeout(offTimer);
    };
  }, [activeBossBlind, isBuyPhase, isPaused, stageMode]);

  const advanceToStage = useCallback(
    (
      nextStage: number,
      nextRivalBonusGuard: number,
      nextStartingShieldBonus: number,
      addedMaxHpPct: number,
      restHealPct: number,
      nextArtisansList: ArtisanItem[],
      nextDeckList: WordCard[],
      lanSyncOverride?: {
        aqua?: LanTeamBlockSnapshot;
        coral?: LanTeamBlockSnapshot;
      }
    ) => {
      const nextBoss: BossBlindId | null =
        mode === 'solo_roguelike' && nextStage % 3 === 0
          ? BOSS_CYCLE[(Math.floor(nextStage / 3) - 1) % BOSS_CYCLE.length]
          : null;
      const nextHasKonslet = nextArtisansList.some((a) => a.id === 'kabel_konslet');
      const cm = contractModsRef.current;
      const nextTotalBonusHp = maxHpBonusPct + addedMaxHpPct + cm.maxHpPct / 100;
      const hpScale = effectiveSettings.hpScalePct / 100;
      const nextPCapRaw = playerBlockHps(
        nextStage,
        charBal.hpMult,
        nextHasKonslet,
        nextTotalBonusHp,
        is2v2,
        effectiveSettings.allowCharPassives ? charBal.sideHpMult : 1.0
      );
      const nextPCap = {
        leftMax: Math.max(25, Math.round(nextPCapRaw.leftMax * hpScale)),
        mainMax: Math.max(
          40,
          Math.round(nextPCapRaw.mainMax * deskmatMods.mainHpMult * hpScale)
        ),
        rightMax: Math.max(25, Math.round(nextPCapRaw.rightMax * hpScale)),
      };
      const nextRCapRaw = rivalBlockHps(nextStage, league, is2v2);
      const rScale = (1 + cm.rivalHpPct / 100) * hpScale;
      const nextRCap = {
        leftMax: Math.max(25, Math.round(nextRCapRaw.leftMax * rScale)),
        mainMax: Math.max(40, Math.round(nextRCapRaw.mainMax * rScale)),
        rightMax: Math.max(25, Math.round(nextRCapRaw.rightMax * rScale)),
      };
      const nextGuardRatio =
        charBal.shieldCapRatio +
        (nextArtisansList.some((a) => a.id === 'tanker_brass_build') ? 0.3 : 0);
      const nextPGuardCap = Math.round(
        nextPCap.mainMax * nextGuardRatio * deskmatMods.shieldCapMult
      );
      const nextRGuardCap = Math.round(nextRCap.mainMax * RIVAL_GUARD_CAP_RATIO);

      const lanMySnap =
        isLan && lanSyncOverride?.aqua && lanSyncOverride?.coral
          ? myLanTeam === 'aqua'
            ? lanSyncOverride.aqua
            : lanSyncOverride.coral
          : null;
      const lanOppSnap =
        isLan && lanSyncOverride?.aqua && lanSyncOverride?.coral
          ? myLanTeam === 'aqua'
            ? lanSyncOverride.coral
            : lanSyncOverride.aqua
          : null;

      const prevPb = playerBlocksRef.current;
      const computeCarriedHp = (curHp: number, curMax: number, nextMax: number) => {
        if (curHp <= 0 && restHealPct <= 0) return 0;
        const nextRatio = Math.min(1, Math.max(0, curHp / Math.max(1, curMax)) + restHealPct);
        return Math.max(
          curHp > 0 || restHealPct > 0 ? 1 : 0,
          Math.min(nextMax, Math.round(nextMax * nextRatio))
        );
      };

      const pBlocksInit: KeyboardBlocksHp = lanMySnap
        ? {
            left: lanMySnap.left,
            leftMax: lanMySnap.leftMax,
            main: lanMySnap.main,
            mainMax: lanMySnap.mainMax,
            right: lanMySnap.right,
            rightMax: lanMySnap.rightMax,
          }
        : mode === 'solo_roguelike' && !isLan
        ? {
            left: computeCarriedHp(prevPb.left, prevPb.leftMax, nextPCap.leftMax),
            leftMax: nextPCap.leftMax,
            main: computeCarriedHp(prevPb.main, prevPb.mainMax, nextPCap.mainMax),
            mainMax: nextPCap.mainMax,
            right: computeCarriedHp(prevPb.right, prevPb.rightMax, nextPCap.rightMax),
            rightMax: nextPCap.rightMax,
          }
        : {
            left: nextPCap.leftMax,
            leftMax: nextPCap.leftMax,
            main: nextPCap.mainMax,
            mainMax: nextPCap.mainMax,
            right: nextPCap.rightMax,
            rightMax: nextPCap.rightMax,
          };
      const rBlocksInit: KeyboardBlocksHp = lanOppSnap
        ? {
            left: lanOppSnap.left,
            leftMax: lanOppSnap.leftMax,
            main: lanOppSnap.main,
            mainMax: lanOppSnap.mainMax,
            right: lanOppSnap.right,
            rightMax: lanOppSnap.rightMax,
          }
        : {
            left: nextRCap.leftMax,
            leftMax: nextRCap.leftMax,
            main: nextRCap.mainMax,
            mainMax: nextRCap.mainMax,
            right: nextRCap.rightMax,
            rightMax: nextRCap.rightMax,
          };

      setBuyPhaseHpBonus(0);
      lanMatchOverRef.current = null;
      activeStageRef.current = nextStage;
      setActiveStage(nextStage);
      activeBossBlindRef.current = nextBoss;
      setActiveBossBlind(nextBoss);
      setCatBlockedCard(
        nextBoss === 'cat_on_keeb' ? (dailyRunRngRef.current() < 0.5 ? 'SERANG' : 'TANGKIS') : null
      );
      setCatPawLane(
        nextBoss === 'cat_on_keeb'
          ? LANE_ORDER[Math.floor(dailyRunRngRef.current() * LANE_ORDER.length)]
          : null
      );

      playerBlocksRef.current = pBlocksInit;
      setPlayerBlocks(pBlocksInit);
      rivalBlocksRef.current = rBlocksInit;
      setRivalBlocks(rBlocksInit);

      const beginnerBonusStage1 =
        mode === 'solo_roguelike' && league === 'beginner' && nextStage === 1 ? 25 : 0;
      const nextPG = Math.min(
        nextPGuardCap,
        nextStartingShieldBonus + cm.startingShieldBonus + beginnerBonusStage1
      );
      playerGuardRef.current = nextPG;
      setPlayerGuard(nextPG);
      const nextRG = Math.min(nextRGuardCap, nextRivalBonusGuard);
      rivalGuardRef.current = nextRG;
      setRivalGuard(nextRG);

      setOverdrive(0);
      overdriveRef.current = 0;
      setPartnerOverdrive(0);
      setRivalOverdrive(0);
      setPhase(1);
      phaseRef.current = 1;
      timeLeftRef.current = effectiveSettings.roundSeconds;
      setTimeLeft(effectiveSettings.roundSeconds);
      setIsBuyPhase(false);
      isBuyPhaseRef.current = false;
      setPhaseSummary(null);
      setStageSummary(null);
      setWaitingLanStageReady(false);
      setActiveDisruptions([]);
      setImmunityUntil(0);
      setEnemyPackets([]);
      enemyPacketsRef.current = [];
      setCounterShots([]);
      counterShotsRef.current = [];
      setTypedBuffer('');
      typedBufferRef.current = '';
      setManualFocus(null);
      manualFocusRef.current = null;
      defenseCooldownUntilRef.current = 0;
      setDefenseCooldownUntil(0);
      setDefenseCooldownDurationMs(TANGKIS_COOLDOWN_MS);
      jurusCooldownUntilRef.current = 0;
      setJurusCooldownUntil(0);
      serangCooldownUntilRef.current = 0;
      setSerangCooldownUntil(0);
      setSuperFlashBanner(null);
      setActiveUltSweep(null);
      setCleanSweepCallout(null);
      setPartnerLiveTyping(null);
      setFlushesLeft(
        charBal.maxFlushes +
          (nextArtisansList.some((a) => a.id === 'holee_mod') ? 1 : 0) +
          (nextArtisansList.some((a) => a.id === 'stabilizer_krytox') ? 1 : 0) +
          cm.extraFlushes
      );

      playerFuseUsedRef.current = { left: false, right: false };
      rivalFuseUsedRef.current = { left: false, right: false };
      poronShieldRef.current = nextArtisansList.some(
        (a) => a.id === 'poron_foam' || a.id === 'silent_clicky_hybrid'
      )
        ? 2
        : 0;
      recentWordDamagesRef.current = [];
      phaseTypoCountRef.current = 0;
      tempestTriggeredPhaseRef.current = false;
      roundFinishedRef.current = false;
      statsRef.current = {
        damageDealt: 0,
        wordsCompleted: 0,
        cleanWordsCompleted: 0,
        mergesDone: 0,
        parries: 0,
        jurusUsed: 0,
        biggestHit: 0,
        correctKeystrokes: 0,
        totalKeystrokes: 0,
        wpmSamples: [],
        brokenItems: [],
      };

      const used = new Set<string>();
      const nextSerang = pickUniqueCardFromPool(
        nextDeckList,
        lang,
        league,
        used,
        'standard',
        dailyRunRngRef.current
      );
      used.add(nextSerang.word[0].toUpperCase());
      const nextDef = pickUniqueCardFromPool(
        nextDeckList,
        lang,
        league,
        used,
        'short',
        dailyRunRngRef.current
      );
      const sSlot: ActionCardSlot = {
        kind: 'SERANG',
        card: nextSerang,
        hadTypo: false,
        startTimeMs: null,
      };
      const dSlot: ActionCardSlot = {
        kind: 'TANGKIS',
        card: nextDef,
        hadTypo: false,
        startTimeMs: null,
      };
      serangSlotRef.current = sSlot;
      setSerangSlot(sSlot);
      defenseSlotRef.current = dSlot;
      setDefenseSlot(dSlot);

      stageModeRef.current = 'combat';
      setStageMode('combat');

      const nextRivalObj = getRivalProfile(nextStage, mode, league);
      const bannerTitle = isLan && lanRoom ? lanRoom.opponentName : nextRivalObj.name;
      setStageBannerText(
        `${lang === 'id' ? 'TAHAP' : 'STAGE'} ${nextStage} · vs ${bannerTitle}`
      );
      setTimeout(() => setStageBannerText(null), 1500);
      lastOpeningWaveKeyRef.current = '';
      triggerReadyCountdown();

      onStageAdvance?.(nextStage, {
        cash: matchCashRef.current,
        artisans: nextArtisansList,
        deck: nextDeckList,
        addedMaxHpPct,
      });
    },
    [
      charBal.hpMult,
      charBal.maxFlushes,
      charBal.shieldCapRatio,
      deskmatMods.mainHpMult,
      deskmatMods.shieldCapMult,
      effectiveSettings.hpScalePct,
      effectiveSettings.roundSeconds,
      is2v2,
      isLan,
      lanRoom,
      lang,
      league,
      maxHpBonusPct,
      mode,
      myLanTeam,
      onStageAdvance,
      triggerReadyCountdown,
    ]
  );

  const pendingLanShopStateRef = useRef<{
    nextRivalBonusGuard: number;
    nextStartingShieldBonus: number;
    addedMaxHpPct: number;
    restHealPct: number;
    nextArtisans: ArtisanItem[];
    nextDeck: WordCard[];
  } | null>(null);

  const handleStageShopContinue = useCallback(
    (
      nextCash: number,
      nextArtisans: ArtisanItem[],
      nextDeck: WordCard[],
      nextRivalBonusGuard: number,
      addedMaxHpPct: number,
      nextStartingShieldBonus = 0,
      restHealPct = 0
    ) => {
      setMatchCash(nextCash);
      matchCashRef.current = nextCash;
      const clampedArtisans = nextArtisans.slice(0, MAX_SKILL_SLOTS);
      setActiveArtisans(clampedArtisans);
      activeArtisansRef.current = clampedArtisans;
      setRoundDeck(nextDeck);
      roundDeckRef.current = nextDeck;

      if (isLan) {
        pendingLanShopStateRef.current = {
          nextRivalBonusGuard,
          nextStartingShieldBonus,
          addedMaxHpPct,
          restHealPct,
          nextArtisans: clampedArtisans,
          nextDeck,
        };
        setWaitingLanStageReady(true);
        lanClient.send({ type: 'SHOP_READY' });
        return;
      }

      advanceToStage(
        activeStageRef.current + 1,
        nextRivalBonusGuard,
        nextStartingShieldBonus,
        addedMaxHpPct,
        restHealPct,
        clampedArtisans,
        nextDeck
      );
    },
    [advanceToStage, isLan]
  );

  const finishRound = useCallback(
    (won: boolean, reason: RoundSummary['reason']) => {
      if (roundFinishedRef.current) return;
      roundFinishedRef.current = true;
      soundEngine.playKO();

      const stageNum = activeStageRef.current;
      const st = statsRef.current;
      const avgWpm =
        st.wpmSamples.length > 0
          ? Math.round(st.wpmSamples.reduce((a, b) => a + b, 0) / st.wpmSamples.length)
          : 0;
      const accuracy =
        st.totalKeystrokes > 0
          ? Math.round((st.correctKeystrokes / st.totalKeystrokes) * 100)
          : 100;

      const interestCap = charBal.interestCap;
      const interestEarned = Math.min(interestCap, Math.floor(matchCashRef.current / 5));
      const baseRewardRaw = won ? 5 + Math.min(4, stageNum) : 3;
      const baseReward = Math.max(1, Math.round(baseRewardRaw * contractModsRef.current.stageCashMult));
      const streakBonusCoins =
        Math.round(baseReward * (maxStreakTierRef.current * 0.05)) +
        streakBonusCoinsRef.current;
      const totalEarned = baseReward + interestEarned + streakBonusCoins;
      const nextCash = matchCashRef.current + totalEarned;
      setMatchCash(nextCash);
      matchCashRef.current = nextCash;

      const pTotal =
        playerBlocksRef.current.left +
        playerBlocksRef.current.main +
        playerBlocksRef.current.right;
      const rTotal =
        rivalBlocksRef.current.left +
        rivalBlocksRef.current.main +
        rivalBlocksRef.current.right;

      // Balsem Jari Pegal (bandaged) 1/5 chance to wear off after a completed stage
      const brokenItemsList = [...st.brokenItems];
      const nextDeck = roundDeckRef.current.map((c) => {
        if (c.enhancement === 'bandaged' && dailyRunRngRef.current() < 0.2) {
          brokenItemsList.push(`Balsem Jari Pegal (${c.word})`);
          return { ...c, enhancement: null };
        }
        return c;
      });
      roundDeckRef.current = nextDeck;
      setRoundDeck(nextDeck);

      const summary: RoundSummary = {
        round: stageNum,
        won,
        reason,
        playerHpLeft: Math.max(0, pTotal),
        rivalHpLeft: Math.max(0, rTotal),
        damageDealt: st.damageDealt,
        wordsCompleted: st.wordsCompleted,
        cleanWordsCompleted: st.cleanWordsCompleted,
        mergesDone: st.mergesDone,
        parries: st.parries,
        avgWpm,
        accuracy,
        biggestHit: st.biggestHit,
        cashEarned: totalEarned,
        goldBonus: 0,
        interestEarned,
        brokenItems: brokenItemsList,
        streakBonusCoins,
        maxStreakTier: maxStreakTierRef.current,
        jurusUsed: st.jurusUsed,
      };

      const nextHistory = [...stageHistoryRef.current, summary];
      stageHistoryRef.current = nextHistory;
      setStageHistory(nextHistory);

      const nextPWins = lanAuthoritativeWinsRef.current
        ? lanAuthoritativeWinsRef.current.playerWins
        : playerStageWinsRef.current + (won ? 1 : 0);
      const nextRWins = lanAuthoritativeWinsRef.current
        ? lanAuthoritativeWinsRef.current.rivalWins
        : rivalStageWinsRef.current + (won ? 0 : 1);
      lanAuthoritativeWinsRef.current = null;
      playerStageWinsRef.current = nextPWins;
      rivalStageWinsRef.current = nextRWins;
      setPlayerStageWins(nextPWins);
      setRivalStageWins(nextRWins);

      if (won && mode === 'solo_roguelike') {
        onStageProgress?.(stageNum);
      }

      const willOpenShopAfterBanner =
        !(
          ((mode === 'solo_roguelike' || totalRounds === 0) && !won) ||
          (isLan && lanMatchOverRef.current?.matchOver) ||
          nextPWins >= matchWinLimits.winsNeeded ||
          nextRWins >= matchWinLimits.winsNeeded ||
          (totalRounds > 0 && stageNum >= matchWinLimits.maxRounds)
        );

      stageModeRef.current = 'stage_clear_banner';
      setStageMode('stage_clear_banner');
      if (willOpenShopAfterBanner) {
        const shopMsg =
          lang === 'id'
            ? `🏆 TAHAP ${stageNum} SELESAI! BUKA BENGKEL...`
            : `🏆 STAGE ${stageNum} CLEAR! OPENING WORKSHOP...`;
        shopTransitionBannerRef.current = shopMsg;
        setShopTransitionBanner(shopMsg);
      }
      setStageBannerText(
        won
          ? lang === 'id'
            ? `TAHAP ${stageNum} BERSIH!`
            : `STAGE ${stageNum} CLEAR!`
          : lang === 'id'
          ? `TAHAP ${stageNum} KALAH!`
          : `STAGE ${stageNum} LOST!`
      );

      const buildTelemetryOpts = (
        historyList: RoundSummary[],
        endReasonValue?: string,
        abandonedEarly?: boolean
      ) => {
        const missedWords = Object.entries(matchMissedWordsRef.current)
          .map(([word, typos]) => ({ word, typos }))
          .sort((a, b) => b.typos - a.typos)
          .slice(0, 12);
        const missedKeyPairs = Object.entries(matchMissedKeyPairsRef.current)
          .map(([pair, count]) => {
            const [expected, typed] = pair.split('->');
            return { expected, typed, count };
          })
          .sort((a, b) => b.count - a.count)
          .slice(0, 12);
        return {
          abandonedEarly,
          opponentName: rivalProfile.name,
          opponentCharacterId: rivalChar.id,
          opponentSkinId: rivalSkin.id,
          opponentRp: mode === 'ranked_1v1' ? rankedOpponent?.rp : undefined,
          partnerName: is2v2 ? partnerName : undefined,
          playerCharacterId: characterId,
          playerSkinId: skin.id,
          buildSkillIds: activeArtisansRef.current.map((a) => a.id),
          jurusUsed: historyList.reduce((acc, r) => acc + (r.jurusUsed ?? 0), 0),
          wordsCompleted: historyList.reduce((acc, r) => acc + r.wordsCompleted, 0),
          cleanWordsCompleted: historyList.reduce((acc, r) => acc + (r.cleanWordsCompleted ?? 0), 0),
          durationSec: Math.max(1, Math.floor((Date.now() - matchStartTimeRef.current) / 1000)),
          endReason: endReasonValue,
          missedWords,
          missedTargetChars: { ...matchMissedTargetCharsRef.current },
          missedKeyPairs,
          encounteredVocabWords: getEncounteredVocabList(),
        };
      };

      setTimeout(() => {
        setStageBannerText(null);
        shopTransitionBannerRef.current = null;
        setShopTransitionBanner(null);
        setEnemyPackets([]);
        enemyPacketsRef.current = [];
        setCounterShots([]);
        counterShotsRef.current = [];
        if (mode === 'solo_roguelike' || totalRounds === 0) {
          if (!won) {
            onMatchFinish(
              nextHistory,
              false,
              activeContractsRef.current,
              buildTelemetryOpts(nextHistory, reason)
            );
            return;
          }
          setStageSummary(summary);
          if (mode === 'solo_roguelike' && stageNum % 3 === 0) {
            const draftChoices = pickThreeContracts(
              activeContractsRef.current,
              dailySeed ? `${dailySeed}_contract_${stageNum}` : undefined
            );
            setContractDraftOptions(draftChoices);
            stageModeRef.current = 'contract_draft';
            setStageMode('contract_draft');
            return;
          }
          stageModeRef.current = 'stage_shop';
          setStageMode('stage_shop');
          return;
        }

        if (isLan && lanMatchOverRef.current) {
          if (lanMatchOverRef.current.matchOver) {
            const mWin =
              lanMatchOverRef.current.matchWinnerTeam !== undefined
                ? lanMatchOverRef.current.matchWinnerTeam === myLanTeam
                : nextPWins >= nextRWins;
            onMatchFinish(
              nextHistory,
              mWin,
              activeContractsRef.current,
              buildTelemetryOpts(nextHistory, reason)
            );
            return;
          }
          setStageSummary(summary);
          stageModeRef.current = 'stage_shop';
          setStageMode('stage_shop');
          return;
        }

        if (nextPWins >= matchWinLimits.winsNeeded) {
          onMatchFinish(
            nextHistory,
            true,
            activeContractsRef.current,
            buildTelemetryOpts(nextHistory, reason)
          );
          return;
        }
        if (nextRWins >= matchWinLimits.winsNeeded) {
          onMatchFinish(
            nextHistory,
            false,
            activeContractsRef.current,
            buildTelemetryOpts(nextHistory, reason)
          );
          return;
        }
        if (stageNum >= matchWinLimits.maxRounds) {
          onMatchFinish(
            nextHistory,
            nextPWins >= nextRWins,
            activeContractsRef.current,
            buildTelemetryOpts(nextHistory, reason)
          );
          return;
        }

        setStageSummary(summary);
        stageModeRef.current = 'stage_shop';
        setStageMode('stage_shop');
      }, 1200);
    },
    [
      charBal.interestCap,
      characterId,
      dailySeed,
      getEncounteredVocabList,
      is2v2,
      isLan,
      lang,
      matchWinLimits.maxRounds,
      matchWinLimits.winsNeeded,
      mode,
      myLanTeam,
      onMatchFinish,
      onStageProgress,
      partnerName,
      rankedOpponent?.rp,
      rivalChar.id,
      rivalProfile.name,
      rivalSkin.id,
      skin.id,
      totalRounds,
    ]
  );

  const surrenderMatch = useCallback(() => {
    if (roundFinishedRef.current) return;
    roundFinishedRef.current = true;
    soundEngine.playKeystroke(0);

    if (isLan) {
      lanClient.send({ type: 'SURRENDER' });
    }

    const stageNum = activeStageRef.current;
    const st = statsRef.current;
    const shouldIncludeCurrent =
      stageHistoryRef.current.length === 0 ||
      stageModeRef.current === 'combat' ||
      st.wordsCompleted > 0 ||
      st.damageDealt > 0;

    let finalHistory = [...stageHistoryRef.current];
    if (shouldIncludeCurrent && !finalHistory.some((r) => r.round === stageNum)) {
      const avgWpm =
        st.wpmSamples.length > 0
          ? Math.round(st.wpmSamples.reduce((a, b) => a + b, 0) / st.wpmSamples.length)
          : 0;
      const accuracy =
        st.totalKeystrokes > 0
          ? Math.round((st.correctKeystrokes / st.totalKeystrokes) * 100)
          : 100;
      const pTotal =
        playerBlocksRef.current.left +
        playerBlocksRef.current.main +
        playerBlocksRef.current.right;
      const rTotal =
        rivalBlocksRef.current.left +
        rivalBlocksRef.current.main +
        rivalBlocksRef.current.right;
      finalHistory = [
        ...finalHistory,
        {
          round: stageNum,
          won: false,
          reason: 'SURRENDER',
          playerHpLeft: Math.max(0, pTotal),
          rivalHpLeft: Math.max(0, rTotal),
          damageDealt: st.damageDealt,
          wordsCompleted: st.wordsCompleted,
          cleanWordsCompleted: st.cleanWordsCompleted,
          mergesDone: st.mergesDone,
          parries: st.parries,
          avgWpm,
          accuracy,
          biggestHit: st.biggestHit,
          cashEarned: 0,
          goldBonus: 0,
          interestEarned: 0,
          brokenItems: [...st.brokenItems],
          streakBonusCoins:
            stageHistoryRef.current.length === 0 || stageModeRef.current === 'combat'
              ? streakBonusCoinsRef.current
              : 0,
          maxStreakTier: maxStreakTierRef.current,
          jurusUsed: st.jurusUsed,
        },
      ];
    }

    const elapsedMatchSeconds = Math.floor(
      (Date.now() - matchStartTimeRef.current) / 1000
    );
    const totalWordsCompleted =
      stageHistoryRef.current.reduce((s, r) => s + r.wordsCompleted, 0) +
      st.wordsCompleted;
    const totalDmgDealt =
      stageHistoryRef.current.reduce((s, r) => s + r.damageDealt, 0) + st.damageDealt;
    const abandonedEarly =
      elapsedMatchSeconds < 20 && totalWordsCompleted < 5 && totalDmgDealt < 150;

    const missedWords = Object.entries(matchMissedWordsRef.current)
      .map(([word, typos]) => ({ word, typos }))
      .sort((a, b) => b.typos - a.typos)
      .slice(0, 12);
    const missedKeyPairs = Object.entries(matchMissedKeyPairsRef.current)
      .map(([pair, count]) => {
        const [expected, typed] = pair.split('->');
        return { expected, typed, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);

    onMatchFinish(finalHistory, false, activeContractsRef.current, {
      abandonedEarly,
      opponentName: rivalProfile.name,
      opponentCharacterId: rivalChar.id,
      opponentSkinId: rivalSkin.id,
      opponentRp: mode === 'ranked_1v1' ? rankedOpponent?.rp : undefined,
      partnerName: is2v2 ? partnerName : undefined,
      playerCharacterId: characterId,
      playerSkinId: skin.id,
      buildSkillIds: activeArtisansRef.current.map((a) => a.id),
      jurusUsed: finalHistory.reduce((acc, r) => acc + (r.jurusUsed ?? 0), 0),
      wordsCompleted: finalHistory.reduce((acc, r) => acc + r.wordsCompleted, 0),
      cleanWordsCompleted: finalHistory.reduce((acc, r) => acc + (r.cleanWordsCompleted ?? 0), 0),
      durationSec: Math.max(1, elapsedMatchSeconds),
      endReason: 'SURRENDER',
      missedWords,
      missedTargetChars: { ...matchMissedTargetCharsRef.current },
      missedKeyPairs,
      encounteredVocabWords: getEncounteredVocabList(),
    });
  }, [
    characterId,
    getEncounteredVocabList,
    is2v2,
    isLan,
    mode,
    onMatchFinish,
    partnerName,
    rankedOpponent?.rp,
    rivalChar.id,
    rivalProfile.name,
    rivalSkin.id,
    skin.id,
  ]);

  // Apply damage to a Player Block with Tameng + Sekring Darurat
  const applyDamageToPlayerBlock = useCallback(
    (lane: SiegeLaneId, rawAmount: number, disruption?: DisruptionType) => {
      if (roundFinishedRef.current || Date.now() < invulnUntilRef.current) return;
      let dmg = Math.max(1, rawAmount);

      if (playerGuardRef.current > 0) {
        const absorbed = Math.min(playerGuardRef.current, dmg);
        dmg -= absorbed;
        const nextGuard = playerGuardRef.current - absorbed;
        playerGuardRef.current = nextGuard;
        setPlayerGuard(nextGuard);
        soundEngine.playGuardClank();
      }

      if (
        disruption &&
        effectiveSettings.allowDisruptions &&
        Date.now() >= immunityUntilRef.current
      ) {
        const durMs = DISRUPTION_TIMERS[disruption];
        setActiveDisruptions((prev) => {
          const filtered = prev.filter((d) => d.type !== disruption);
          return [...filtered, { type: disruption, expiresAt: Date.now() + durMs }];
        });
        soundEngine.playDisruptionStatic();
        pushFeed(
          lang === 'id'
            ? `Gangguan masuk: ${DISRUPTION_INFO[disruption].name.id}!`
            : `Glitch hit: ${DISRUPTION_INFO[disruption].name.en}!`,
          'disruption'
        );
      }

      if (dmg <= 0) {
        pushFloating('player', lang === 'id' ? 'TERTAHAN TAMENG!' : 'SHIELDED!', '#8CCF8A');
        return;
      }

      untouchedClearsRef.current = 0;
      triggerAnim('pHit');
      triggerScreenShake(dmg >= 45 ? 'heavy' : 'light');
      soundEngine.playHitImpact(dmg >= 45);

      const cur = playerBlocksRef.current;
      let targetLane: SiegeLaneId = lane;
      if (
        (lane === 'left' && cur.left <= 0) ||
        (lane === 'right' && cur.right <= 0)
      ) {
        targetLane = 'main';
      }

      const next = { ...cur };
      if (targetLane === 'left') {
        const rem = Math.max(0, cur.left - dmg);
        next.left = rem;
        if (rem === 0 && !playerFuseUsedRef.current.left) {
          playerFuseUsedRef.current.left = true;
          setEnemyPackets((prev) => prev.filter((p) => p.lane !== 'left'));
          soundEngine.playParryRing();
          pushFeed(
            lang === 'id'
              ? 'SEKRING DARURAT KIRI! Paket baris kiri dibersihkan sekali.'
              : 'LEFT FUSE BLOWN! Cleared incoming left-row packets.',
            'system'
          );
          pushFloating(
            'player',
            lang === 'id' ? 'SEKRING DARURAT!' : 'FUSE BLOWN!',
            '#F5C84C',
            lang === 'id' ? 'BLOK KIRI 0 HP' : 'LEFT BLOCK 0 HP'
          );
        }
      } else if (targetLane === 'right') {
        const rem = Math.max(0, cur.right - dmg);
        next.right = rem;
        if (rem === 0 && !playerFuseUsedRef.current.right) {
          playerFuseUsedRef.current.right = true;
          setEnemyPackets((prev) => prev.filter((p) => p.lane !== 'right'));
          soundEngine.playParryRing();
          pushFeed(
            lang === 'id'
              ? 'SEKRING DARURAT KANAN! Paket baris kanan dibersihkan sekali.'
              : 'RIGHT FUSE BLOWN! Cleared incoming right-row packets.',
            'system'
          );
          pushFloating(
            'player',
            lang === 'id' ? 'SEKRING DARURAT!' : 'FUSE BLOWN!',
            '#F5C84C',
            lang === 'id' ? 'BLOK KANAN 0 HP' : 'RIGHT BLOCK 0 HP'
          );
        }
      } else {
        next.main = Math.max(0, cur.main - dmg);
      }

      playerBlocksRef.current = next;
      setPlayerBlocks(next);
      pushFloating(
        'player',
        `-${dmg}`,
        '#FF5559',
        LANE_LABEL[targetLane][lang],
        dmg >= 45
      );

      if (isLan) {
        lanClient.send({
          type: 'DAMAGE_DELTA',
          targetTeam: myLanTeam,
          lane: targetLane,
          damage: rawAmount,
          eventId: `hit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        });
      }

      if (next.main <= 0) {
        const saveRoomCard = activeArtisansRef.current.find(
          (a) => a.id === 'solderan_konslet'
        );
        if (saveRoomCard) {
          next.main = 1;
          playerBlocksRef.current = next;
          setPlayerBlocks(next);
          invulnUntilRef.current = Date.now() + 2000;
          enemyPacketsRef.current = [];
          setEnemyPackets([]);
          const remainingArtisans = activeArtisansRef.current.filter(
            (a) => a.id !== 'solderan_konslet'
          );
          activeArtisansRef.current = remainingArtisans;
          setActiveArtisans(remainingArtisans);
          statsRef.current.brokenItems.push(
            lang === 'id' ? 'Pita Tinta Save Room' : 'Save Room Ink Ribbon'
          );
          soundEngine.playParryRing();
          pushFloating(
            'player',
            'SAVE ROOM! 1 HP',
            '#F5C84C',
            lang === 'id' ? 'KEBAL 2 DETIK!' : '2s IMMUNITY!'
          );
          pushFeed(
            lang === 'id'
              ? 'Pita Tinta Save Room aktif! Selamat di 1 HP, paket dibersihkan & kebal 2 detik.'
              : 'Save Room Ribbon triggered! Survived at 1 HP, cleared packets & 2s invulnerability.',
            'system'
          );
          if (isLan) {
            lanClient.send({
              type: 'HEAL_DELTA',
              team: myLanTeam,
              lane: 'main',
              amount: 1,
              eventId: `save_${Date.now().toString(36)}`,
            });
          }
          return;
        }
        if (isLan) {
          next.main = 1;
          playerBlocksRef.current = next;
          setPlayerBlocks(next);
          return;
        }
        finishRound(false, 'LOSS_KO');
      }
    },
    [
      effectiveSettings.allowDisruptions,
      finishRound,
      isLan,
      lang,
      myLanTeam,
      pushFeed,
      pushFloating,
      triggerAnim,
      triggerScreenShake,
    ]
  );

  // Apply damage to Rival Block
  const applyDamageToRivalBlock = useCallback(
    (
      lane: SiegeLaneId,
      rawAmount: number,
      guardBreakMult = 1.0,
      parried = false
    ) => {
      if (roundFinishedRef.current) return;
      let dmg = Math.max(1, rawAmount);

      if (rivalGuardRef.current > 0) {
        const shieldBreakDmg = Math.round(dmg * guardBreakMult);
        const absorbed = Math.min(rivalGuardRef.current, shieldBreakDmg);
        const nextRGuard = rivalGuardRef.current - absorbed;
        rivalGuardRef.current = nextRGuard;
        setRivalGuard(nextRGuard);
        dmg = Math.max(0, dmg - Math.round(absorbed / guardBreakMult));
      }

      if (dmg <= 0) {
        pushFloating('rival', lang === 'id' ? 'TAMENG LAWAN' : 'BLOCKED', '#F5C84C');
        return;
      }

      triggerAnim('rHit');
      soundEngine.playHitImpact(dmg >= 55);
      statsRef.current.damageDealt += dmg;
      if (dmg > statsRef.current.biggestHit) statsRef.current.biggestHit = dmg;

      const cur = rivalBlocksRef.current;
      let targetLane: SiegeLaneId = lane;
      if (
        (lane === 'left' && cur.left <= 0) ||
        (lane === 'right' && cur.right <= 0)
      ) {
        targetLane = 'main';
      }

      const next = { ...cur };
      if (targetLane === 'left') {
        const rem = Math.max(0, cur.left - dmg);
        next.left = rem;
        if (rem === 0 && !rivalFuseUsedRef.current.left) {
          rivalFuseUsedRef.current.left = true;
          setCounterShots((prev) => prev.filter((c) => c.lane !== 'left'));
        }
      } else if (targetLane === 'right') {
        const rem = Math.max(0, cur.right - dmg);
        next.right = rem;
        if (rem === 0 && !rivalFuseUsedRef.current.right) {
          rivalFuseUsedRef.current.right = true;
          setCounterShots((prev) => prev.filter((c) => c.lane !== 'right'));
        }
      } else {
        next.main = isLan
          ? Math.max(1, cur.main - dmg)
          : Math.max(0, cur.main - dmg);
      }

      rivalBlocksRef.current = next;
      setRivalBlocks(next);
      pushFloating(
        'rival',
        `-${dmg}`,
        parried ? '#8CCF8A' : '#57DCE0',
        `${LANE_LABEL[targetLane][lang]}${parried ? (lang === 'id' ? ' · PANTUL!' : ' · REFLECT!') : ''}`,
        dmg >= 55
      );

      if (isLan && hasHumanRival) {
        lanClient.send({
          type: 'DAMAGE_DELTA',
          targetTeam: myLanTeam === 'aqua' ? 'coral' : 'aqua',
          lane: targetLane,
          damage: rawAmount,
          guardBreakMultiplier: guardBreakMult,
          eventId: `rhit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        });
      }

      if (next.main <= 0 && !isLan) {
        finishRound(true, 'KO');
      }
    },
    [finishRound, hasHumanRival, isLan, lang, myLanTeam, pushFloating, triggerAnim]
  );

  // Spawn an enemy packet cleanly with anti-overlap check and unique first letter
  const spawnEnemyPacket = useCallback(
    (forcedKind?: SiegePacketKind, forcedLane?: SiegeLaneId) => {
      if (roundFinishedRef.current) return;

      // Pick a row that has room (strict anti-overlap: < MAX_PACKETS_PER_ROW & min progress >= MIN_ROW_GAP)
      const rowCounts = new Map<SiegeLaneId, EnemySiegePacket[]>();
      LANE_ORDER.forEach((l) => rowCounts.set(l, []));
      for (const p of enemyPacketsRef.current) {
        rowCounts.get(p.lane)?.push(p);
      }

      const candidateLanes = forcedLane ? [forcedLane] : LANE_ORDER;
      const openLanes = candidateLanes.filter((l) => {
        const list = rowCounts.get(l) || [];
        if (list.length >= MAX_PACKETS_PER_ROW) return false;
        const minProg = list.reduce((m, p) => Math.min(m, p.progress), 1);
        return minProg >= MIN_ROW_GAP + 0.02;
      });

      if (openLanes.length === 0) return;
      const chosenLane =
        forcedLane && openLanes.includes(forcedLane)
          ? forcedLane
          : openLanes[Math.floor(dailyRunRngRef.current() * openLanes.length)];

      const usedFirstLetters = getUsedFirstLetters();
      const spec = pickSiegeEnemyPacket(
        activeStageRef.current,
        lang,
        league,
        forcedKind,
        chosenLane,
        usedFirstLetters
      );
      const blindIndices = buildBlindIndices(
        spec.word,
        activeDisruptionsRef.current
      );

      const packet: EnemySiegePacket = {
        id: `pkt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        lane: chosenLane,
        kind: spec.kind,
        word: spec.word.toUpperCase(),
        nextWord: spec.nextWord?.toUpperCase(),
        layer: 1,
        hadTypo: false,
        startTimeMs: null,
        spawnedAt: Date.now(),
        progress: 0.02,
        speedMultiplier: spec.speedMultiplier,
        damage: spec.damage,
        disruption: effectiveSettings.allowDisruptions ? spec.disruption : undefined,
        blindIndices,
      };
      setEnemyPackets((prev) => [...prev, packet]);
      const useR2 = is2v2 && (chosenLane === 'right' || Math.random() < 0.45);
      triggerAnim(useR2 ? 'r2Recoil' : 'rRecoil');
      flashKey(spec.word[0] || 'A', useR2 ? 'rival2' : 'rival');
      emitRivalLaser(chosenLane, spec.kind === 'gold_keycap' ? '#F5C84C' : '#FF5559');
    },
    [
      effectiveSettings.allowDisruptions,
      emitRivalLaser,
      flashKey,
      getUsedFirstLetters,
      is2v2,
      lang,
      league,
      triggerAnim,
    ]
  );

  // Trigger Duo Overclock if both teammates pop Ultimate within 4 seconds
  const checkAndTriggerDuoOverclock = useCallback(
    (who: 'P1' | 'P2'): boolean => {
      if (!is2v2) return false;
      const now = Date.now();
      if (who === 'P1') {
        p1LastUltAtRef.current = now;
        if (now - p2LastUltAtRef.current <= 4000) {
          const until = now + 10000;
          duoOverclockUntilRef.current = until;
          setDuoOverclockUntil(until);
          setNowTick(now);
          soundEngine.playParryRing();
          triggerScreenShake('heavy');
          pushFloating('player', 'DUO OVERCLOCK!', '#F5C84C', '+25% TEAM DMG', true);
          pushFeed(
            lang === 'id'
              ? 'DUO OVERCLOCK AKTIF! +25% Damage Tim selama 10 detik!'
              : 'DUO OVERCLOCK! +25% Team Damage for 10s!',
            'system'
          );
          return true;
        }
      } else {
        p2LastUltAtRef.current = now;
        if (now - p1LastUltAtRef.current <= 4000) {
          const until = now + 10000;
          duoOverclockUntilRef.current = until;
          setDuoOverclockUntil(until);
          setNowTick(now);
          soundEngine.playParryRing();
          triggerScreenShake('heavy');
          pushFloating('player', 'DUO OVERCLOCK!', '#F5C84C', '+25% TEAM DMG', true);
          pushFeed(
            lang === 'id'
              ? 'DUO OVERCLOCK AKTIF! +25% Damage Tim selama 10 detik!'
              : 'DUO OVERCLOCK! +25% Team Damage for 10s!',
            'system'
          );
          return true;
        }
      }
      return false;
    },
    [is2v2, lang, pushFeed, pushFloating, triggerScreenShake]
  );

  // Mid-battle TAB Quickbuy execution
  const executeQuickbuy = useCallback(() => {
    if (!pinnedQuickbuy || isBuyPhaseRef.current || roundFinishedRef.current) return;
    if (matchCashRef.current < pinnedQuickbuy.price) {
      soundEngine.playTypo();
      pushFloating(
        'player',
        lang === 'id' ? `BUTUH $${pinnedQuickbuy.price}` : `NEED $${pinnedQuickbuy.price}`,
        '#FF5559'
      );
      return;
    }

    if (pinnedQuickbuy.kind === 'repair') {
      soundEngine.playGuardClank();
      setMatchCash((c) => c - pinnedQuickbuy.price);
      const nextPb = {
        ...playerBlocksRef.current,
        main: Math.min(playerBlocksRef.current.mainMax, playerBlocksRef.current.main + 25),
      };
      playerBlocksRef.current = nextPb;
      setPlayerBlocks(nextPb);
      const nextG = Math.min(playerGuardCap, playerGuardRef.current + 25);
      playerGuardRef.current = nextG;
      setPlayerGuard(nextG);
      if (isLan) {
        const evId = `qheal_${Date.now().toString(36)}`;
        lanClient.send({
          type: 'HEAL_DELTA',
          team: myLanTeam,
          lane: 'main',
          amount: 25,
          eventId: evId,
        });
        lanClient.send({
          type: 'SHIELD_ADD',
          team: myLanTeam,
          amount: 25,
          eventId: `${evId}_s`,
        });
      }
      pushFloating(
        'player',
        lang === 'en' ? '+25 HP · +25 SHLD' : '+25 HP · +25 TAMENG',
        '#8CCF8A',
        lang === 'en' ? 'QUICKBUY SERVICE' : 'QUICKBUY SERVIS'
      );
      pushFeed(
        lang === 'id'
          ? 'Quickbuy [TAB]: Servis Keyboard (+25 HP & +25 Tameng)!'
          : 'Quickbuy [TAB]: Serviced Keyboard (+25 HP & +25 Shield)!',
        'system'
      );
      return;
    }

    if (pinnedQuickbuy.kind === 'artisan') {
      const cap = MAX_SKILL_SLOTS;
      if (activeArtisansRef.current.some((a) => a.id === pinnedQuickbuy.artisan.id)) {
        onPinQuickbuy?.(null);
        return;
      }
      if (activeArtisansRef.current.length >= cap) {
        soundEngine.playTypo();
        pushFloating(
          'player',
          lang === 'id' ? `SLOT PENUH (${cap}/${cap})` : `SLOTS FULL (${cap}/${cap})`,
          '#FF5559'
        );
        return;
      }
      soundEngine.playCashChime();
      setMatchCash((c) => c - pinnedQuickbuy.price);
      setActiveArtisans((prev) => [...prev, pinnedQuickbuy.artisan].slice(0, cap));
      onDiscoverItem?.(pinnedQuickbuy.artisan.id);
      pushFloating('player', pinnedQuickbuy.artisan.name.toUpperCase(), '#F5C84C', 'QUICKBUY!');
      pushFeed(
        lang === 'id'
          ? `Quickbuy [TAB]: Membeli ${pinnedQuickbuy.artisan.name}!`
          : `Quickbuy [TAB]: Bought ${pinnedQuickbuy.artisan.name}!`,
        'player'
      );
      onPinQuickbuy?.(null);
      return;
    }

    if (pinnedQuickbuy.kind === 'word_pack') {
      soundEngine.playCashChime();
      setMatchCash((c) => c - pinnedQuickbuy.price);
      setRoundDeck((prev) => [...prev, ...pinnedQuickbuy.wordCards]);
      pushFloating(
        'player',
        lang === 'id' ? '+2 KARTU KATA' : '+2 WORD CARDS',
        '#57DCE0',
        'QUICKBUY!'
      );
      onPinQuickbuy?.(null);
      return;
    }

    if (pinnedQuickbuy.kind === 'enhancement') {
      soundEngine.playCashChime();
      setMatchCash((c) => c - pinnedQuickbuy.price);
      const target =
        roundDeckRef.current.find((c) => !c.enhancement) || roundDeckRef.current[0];
      if (target) {
        setRoundDeck((prev) =>
          prev.map((c) =>
            c.uid === target.uid ? { ...c, enhancement: pinnedQuickbuy.enhancement.id } : c
          )
        );
      }
      onDiscoverItem?.(pinnedQuickbuy.enhancement.id);
      pushFloating('player', pinnedQuickbuy.enhancement.name.toUpperCase(), '#A98BEF', 'QUICKBUY!');
      onPinQuickbuy?.(null);
      return;
    }

    if (pinnedQuickbuy.kind === 'clip') {
      soundEngine.playCashChime();
      setMatchCash((c) => c - pinnedQuickbuy.price);
      const target = roundDeckRef.current.find((c) => !c.clip) || roundDeckRef.current[0];
      if (target) {
        setRoundDeck((prev) =>
          prev.map((c) => (c.uid === target.uid ? { ...c, clip: pinnedQuickbuy.clip.id } : c))
        );
      }
      onDiscoverItem?.(`clip_${pinnedQuickbuy.clip.id}`);
      pushFloating('player', pinnedQuickbuy.clip.name.toUpperCase(), '#8CCF8A', 'QUICKBUY!');
      onPinQuickbuy?.(null);
    }
  }, [
    isLan,
    lang,
    onDiscoverItem,
    onPinQuickbuy,
    pinnedQuickbuy,
    playerGuardCap,
    pushFeed,
    pushFloating,
  ]);

  // Trigger Seamless 1.1s Banner -> Timed Hover Buy Phase at the end of a combat phase
  const enterBuyPhase = useCallback(() => {
    if (roundFinishedRef.current || isBuyPhaseRef.current || shopTransitionBannerRef.current) {
      return;
    }
    const st = statsRef.current;
    const avgWpm =
      st.wpmSamples.length > 0
        ? Math.round(st.wpmSamples.reduce((a, b) => a + b, 0) / st.wpmSamples.length)
        : 0;
    const accuracy =
      st.totalKeystrokes > 0
        ? Math.round((st.correctKeystrokes / st.totalKeystrokes) * 100)
        : 100;

    const interestCap = charBal.interestCap;
    const interestEarned = Math.min(interestCap, Math.floor(matchCashRef.current / 5));
    const phaseReward = 4 + Math.min(4, phaseRef.current) + deskmatMods.cashPerPhaseBonus;
    const totalEarned = phaseReward + interestEarned;
    const nextCash = matchCashRef.current + totalEarned;
    setMatchCash(nextCash);
    soundEngine.playCashChime();

    const pTotal =
      playerBlocksRef.current.left +
      playerBlocksRef.current.main +
      playerBlocksRef.current.right;
    const rTotal =
      rivalBlocksRef.current.left +
      rivalBlocksRef.current.main +
      rivalBlocksRef.current.right;

    setPhaseSummary({
      round: phaseRef.current,
      won: true,
      reason: 'TIMER_HP',
      playerHpLeft: Math.max(0, pTotal),
      rivalHpLeft: Math.max(0, rTotal),
      damageDealt: st.damageDealt,
      wordsCompleted: st.wordsCompleted,
      parries: st.parries,
      avgWpm,
      accuracy,
      biggestHit: st.biggestHit,
      cashEarned: totalEarned,
      goldBonus: deskmatMods.cashPerPhaseBonus,
      interestEarned,
      brokenItems: [],
    });

    setTypedBuffer('');
    setManualFocus(null);
    p1LockedCenterWordRef.current = null;
    partnerTargetIdRef.current = null;
    setPartnerLiveTyping(null);
    setWaitingLanPhaseReady(false);
    if (!isLan) {
      setBuySecondsLeft(effectiveSettings.buySeconds);
    }

    const msg =
      lang === 'id'
        ? '⏱️ WAKTU HABIS! MENUJU BENGKEL...'
        : '⏱️ TIME UP! OPENING WORKSHOP...';
    shopTransitionBannerRef.current = msg;
    setShopTransitionBanner(msg);

    if (shopTransitionTimerRef.current) {
      clearTimeout(shopTransitionTimerRef.current);
    }
    shopTransitionTimerRef.current = setTimeout(() => {
      shopTransitionTimerRef.current = null;
      shopTransitionBannerRef.current = null;
      setShopTransitionBanner(null);
      if (roundFinishedRef.current) return;
      setEnemyPackets([]);
      enemyPacketsRef.current = [];
      setCounterShots([]);
      counterShotsRef.current = [];
      setIsBuyPhase(true);
    }, 1100);
  }, [charBal.interestCap, deskmatMods.cashPerPhaseBonus, effectiveSettings.buySeconds, isLan, lang]);

  const handleBuyPhaseRepairNow = useCallback(() => {
    const nextPb = {
      ...playerBlocksRef.current,
      main: Math.min(playerBlocksRef.current.mainMax, playerBlocksRef.current.main + 25),
    };
    playerBlocksRef.current = nextPb;
    setPlayerBlocks(nextPb);
    const nextG = Math.min(playerGuardCap, playerGuardRef.current + 25);
    playerGuardRef.current = nextG;
    setPlayerGuard(nextG);
    if (isLan) {
      const evId = `repair_${Date.now().toString(36)}`;
      lanClient.send({
        type: 'HEAL_DELTA',
        team: myLanTeam,
        lane: 'main',
        amount: 25,
        eventId: evId,
      });
      lanClient.send({
        type: 'SHIELD_ADD',
        team: myLanTeam,
        amount: 25,
        eventId: `${evId}_s`,
      });
    }
  }, [isLan, myLanTeam, playerGuardCap]);

  const handleBuyPhaseComplete = useCallback(
    (
      nextCash: number,
      nextArtisans: ArtisanItem[],
      nextDeck: WordCard[],
      nextRivalBonusGuard: number,
      addedMaxHpPct: number
    ) => {
      setMatchCash(nextCash);
      setActiveArtisans(nextArtisans.slice(0, MAX_SKILL_SLOTS));
      poronShieldRef.current = nextArtisans.some(
        (a) => a.id === 'poron_foam' || a.id === 'silent_clicky_hybrid'
      )
        ? 2
        : 0;
      phaseTypoCountRef.current = 0;
      tempestTriggeredPhaseRef.current = false;
      setRoundDeck(nextDeck);
      if (nextRivalBonusGuard > 0) {
        setRivalGuard((g) => Math.min(rivalGuardCap, g + nextRivalBonusGuard));
      }
      if (addedMaxHpPct > 0) {
        setBuyPhaseHpBonus((s) => s + addedMaxHpPct);
        const pb = playerBlocksRef.current;
        const boostMain = Math.round(pb.mainMax * addedMaxHpPct);
        const boostSide = Math.round(pb.leftMax * addedMaxHpPct);
        const nextPb = {
          left: pb.left + boostSide,
          leftMax: pb.leftMax + boostSide,
          main: pb.main + boostMain,
          mainMax: pb.mainMax + boostMain,
          right: pb.right + boostSide,
          rightMax: pb.rightMax + boostSide,
        };
        playerBlocksRef.current = nextPb;
        setPlayerBlocks(nextPb);
      }

      if (isLan) {
        setWaitingLanPhaseReady(true);
        lanClient.send({ type: 'BUY_PHASE_READY' });
        return;
      }

      setPhase((p) => p + 1);
      timeLeftRef.current = effectiveSettings.roundSeconds;
      setTimeLeft(effectiveSettings.roundSeconds);
      setFlushesLeft(
        charBal.maxFlushes +
          (nextArtisans.some((a) => a.id === 'holee_mod') ? 1 : 0) +
          (nextArtisans.some((a) => a.id === 'stabilizer_krytox') ? 1 : 0) +
          contractModsRef.current.extraFlushes
      );
      setPhaseSummary(null);
      setIsBuyPhase(false);
      triggerReadyCountdown();
    },
    [charBal.maxFlushes, effectiveSettings.roundSeconds, isLan, rivalGuardCap, triggerReadyCountdown]
  );

  // Initial opening wave for solo/bot (fires once Ready Countdown completes)
  useEffect(() => {
    if (isLan && hasHumanRival) return;
    if (stageMode !== 'combat' || isBuyPhase || readyCountdownText !== null || shopTransitionBanner !== null) {
      return;
    }
    const waveKey = `${activeStage}_${phase}`;
    if (lastOpeningWaveKeyRef.current === waveKey) return;
    lastOpeningWaveKeyRef.current = waveKey;
    const t = setTimeout(() => {
      if (!roundFinishedRef.current && !readyCountdownRef.current && !shopTransitionBannerRef.current) {
        spawnEnemyPacket('standard', 'main');
      }
    }, 450);
    return () => clearTimeout(t);
  }, [
    activeStage,
    hasHumanRival,
    isBuyPhase,
    isLan,
    phase,
    readyCountdownText,
    shopTransitionBanner,
    spawnEnemyPacket,
    stageMode,
  ]);

  // 1-second Combat & Timed Buy Phase Timer, Cooldowns, and Disruption Expiry
  useEffect(() => {
    const id = setInterval(() => {
      if (isPausedRef.current || lanPausedRef.current) {
        setNowTick(Date.now());
        return;
      }
      const now = Date.now();
      setNowTick(now);

      if (
        stageModeRef.current === 'stage_clear_banner' ||
        stageModeRef.current === 'contract_draft' ||
        stageModeRef.current === 'stage_shop'
      ) {
        return;
      }

      if (isBuyPhaseRef.current) {
        if (!isLan) {
          setBuySecondsLeft((s) => (s > 0 ? s - 1 : 0));
        }
        return;
      }

      if (roundFinishedRef.current || readyCountdownRef.current || shopTransitionBannerRef.current) {
        return;
      }

      const prevDisruptions = activeDisruptionsRef.current;
      if (prevDisruptions.length > 0) {
        const filtered = prevDisruptions.filter((d) => d.expiresAt > now);
        if (filtered.length < prevDisruptions.length) {
          activeDisruptionsRef.current = filtered;
          setActiveDisruptions(filtered);
          const imUntil = now + DISRUPTION_TIMERS.immunityMs;
          immunityUntilRef.current = imUntil;
          setImmunityUntil(imUntil);
        }
      }

      if (!isLan) {
        const nextSec = timeLeftRef.current - 1;
        if (nextSec <= 0) {
          timeLeftRef.current = 0;
          setTimeLeft(0);
          if (
            mode === 'solo_roguelike' ||
            (isPvpMode && effectiveSettings.endRule === 'timer_score')
          ) {
            const outcome = resolveRoundByBlocks(
              playerBlocksRef.current,
              rivalBlocksRef.current
            );
            const won = outcome.winningTeam === 'aqua';
            finishRound(won, won ? 'TIMER_HP' : 'LOSS_TIMER');
          } else if (effectiveSettings.buySeconds === 0) {
            const nextPh = phaseRef.current + 1;
            phaseRef.current = nextPh;
            setPhase(nextPh);
            timeLeftRef.current = effectiveSettings.roundSeconds;
            setTimeLeft(effectiveSettings.roundSeconds);
            phaseTypoCountRef.current = 0;
            tempestTriggeredPhaseRef.current = false;
            poronShieldRef.current = activeArtisansRef.current.some(
              (a) => a.id === 'poron_foam' || a.id === 'silent_clicky_hybrid'
            )
              ? 2
              : 0;
            setFlushesLeft(
              charBal.maxFlushes +
                (activeArtisansRef.current.some((a) => a.id === 'holee_mod') ? 1 : 0) +
                (activeArtisansRef.current.some((a) => a.id === 'stabilizer_krytox') ? 1 : 0) +
                contractModsRef.current.extraFlushes
            );
            pushFeed(
              lang === 'id'
                ? `Fase ${nextPh} dimulai! Laju paket meningkat!`
                : `Phase ${nextPh} started! Packet speed increased!`,
              'system'
            );
          } else {
            enterBuyPhase();
          }
        } else {
          timeLeftRef.current = nextSec;
          setTimeLeft(nextSec);
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [
    charBal.maxFlushes,
    effectiveSettings.buySeconds,
    effectiveSettings.endRule,
    effectiveSettings.roundSeconds,
    enterBuyPhase,
    finishRound,
    isLan,
    isPvpMode,
    lang,
    mode,
    pushFeed,
  ]);

  // Smooth 100ms ticker for sweeping cooldown curtains & countdown timers
  useEffect(() => {
    if (isPaused || isBuyPhase || stageMode !== 'combat') return;
    const hasActiveCooldown =
      nowTick < serangCooldownUntil ||
      nowTick < defenseCooldownUntil ||
      nowTick < jurusCooldownUntil ||
      nowTick < emoteCooldownUntil ||
      Boolean(lanReconnectNotice);
    if (!hasActiveCooldown) return;
    const id = setInterval(() => {
      setNowTick(Date.now());
    }, 100);
    return () => clearInterval(id);
  }, [
    defenseCooldownUntil,
    emoteCooldownUntil,
    isBuyPhase,
    isPaused,
    jurusCooldownUntil,
    lanReconnectNotice,
    nowTick,
    serangCooldownUntil,
    stageMode,
  ]);

  // 60fps requestAnimationFrame Packet & Counter-Projectile Loop (dt <= 50ms) driving DOM translate3d without per-frame React churn
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (nowPerf: number) => {
      const rawDt = nowPerf - lastTs;
      lastTs = nowPerf;
      const dtMs = Math.min(50, Math.max(0, rawDt));

      if (
        dtMs > 0 &&
        !roundFinishedRef.current &&
        !isPausedRef.current &&
        !lanPausedRef.current &&
        !isBuyPhaseRef.current &&
        !readyCountdownRef.current &&
        !shopTransitionBannerRef.current &&
        stageModeRef.current === 'combat' &&
        !document.hidden &&
        nowPerf >= hitstopUntilRef.current
      ) {
        const nowMs = Date.now();
        const reachedEnemy: EnemySiegePacket[] = [];
        const advancedByRow: Record<SiegeLaneId, EnemySiegePacket[]> = {
          left: [],
          main: [],
          right: [],
        };
        const otMult = overtimeSpeedMultRef.current;
        const pbMainRatio =
          playerBlocksRef.current.main / Math.max(1, playerBlocksRef.current.mainMax);
        const adaptiveFlowMult =
          pbMainRatio < 0.35 ? 0.88 : untouchedClearsRef.current >= 4 ? 1.1 : 1.0;

        // Adaptive Rescue Opportunity: below 35% PCB HP, spawn 1 Gold Keycap (+HP / +$3)
        if (
          pbMainRatio < 0.35 &&
          nowMs >= lowHpRescueCooldownRef.current &&
          !(isLan && hasHumanRival) &&
          !enemyPacketsRef.current.some((p) => p.kind === 'gold_keycap')
        ) {
          lowHpRescueCooldownRef.current = nowMs + 14000;
          spawnEnemyPacket('gold_keycap', 'main');
        }

        const isKopiBoss = activeBossBlindRef.current === 'kopi_tumpah';
        const beginnerStage1SpeedMult =
          mode === 'solo_roguelike' && league === 'beginner' && activeStageRef.current === 1
            ? 0.88
            : 1.0;
        let needsPacketReactSync = false;

        for (const pkt of enemyPacketsRef.current) {
          const prevProg = pkt.progress;
          const travelMs = getWordTravelMs(pkt.word.length, league);
          const vowelCount = pkt.word.match(/[AIUEO]/gi)?.length ?? 0;
          const kopiMult = isKopiBoss && vowelCount >= 3 ? 1.15 : 1.0;
          const step =
            (dtMs / travelMs) *
            pkt.speedMultiplier *
            kopiMult *
            otMult *
            adaptiveFlowMult *
            beginnerStage1SpeedMult;
          const nextProg = prevProg + step;
          if (nextProg >= 1.0) {
            reachedEnemy.push(pkt);
            needsPacketReactSync = true;
          } else {
            if (
              (prevProg < 0.5 && nextProg >= 0.5 && pkt.kind === 'jammer') ||
              (prevProg < 0.75 && nextProg >= 0.75)
            ) {
              needsPacketReactSync = true;
            }
            pkt.progress = nextProg;
            advancedByRow[pkt.lane].push(pkt);
          }
        }

        // Enforce pixel-exact dynamic anti-overlap gap per track using measured card & track dimensions (16%-84% span)
        const nextPackets: EnemySiegePacket[] = [];
        for (const lane of LANE_ORDER) {
          const trackW = Math.max(320, trackWidthsRef.current[lane] || 680);
          const rowList = advancedByRow[lane].sort((a, b) => b.progress - a.progress);
          for (let i = 1; i < rowList.length; i++) {
            const front = rowList[i - 1];
            const back = rowList[i];
            const frontSize = packetWidthsRef.current.get(front.id) ?? 150;
            const backSize = packetWidthsRef.current.get(back.id) ?? 150;
            const requiredGapPx = Math.max(frontSize, (frontSize + backSize) / 2) + 18;
            const wordLenGap = 0.22 + front.word.length * 0.022;
            const spanPx = Math.max(120, trackW - backSize - 16);
            const dynamicGapProg = Math.min(
              0.44,
              Math.max(MIN_ROW_GAP, wordLenGap, requiredGapPx / spanPx)
            );
            const maxAllowed = Math.max(-0.04, front.progress - dynamicGapProg);
            if (back.progress > maxAllowed) {
              back.progress = maxAllowed;
            }
          }
          for (const pkt of rowList) {
            const el = packetNodeRefs.current.get(pkt.id);
            if (el) {
              const cardW = packetWidthsRef.current.get(pkt.id) ?? el.offsetWidth ?? 150;
              const xPx = computePacketXPx(pkt.progress, trackW, cardW);
              el.style.transform = `translate3d(${xPx}px, -50%, 0)`;
            }
            nextPackets.push(pkt);
          }
        }

        enemyPacketsRef.current = nextPackets;
        if (needsPacketReactSync) {
          setEnemyPackets([...nextPackets]);
        }

        for (const hit of reachedEnemy) {
          if (hit.kind === 'gold_keycap') {
            pushFeed(
              lang === 'id' ? 'Keycap Emas lewat!' : 'Gold Keycap flew past!',
              'system'
            );
            continue;
          }
          applyDamageToPlayerBlock(
            hit.lane,
            Math.round(hit.damage * otMult),
            hit.disruption
          );
        }

        // Counter-shots: 1100ms for SERANG shots (interceptable by bot!), 600ms for packet counters/reflects
        const reachedShots: CounterSiegeProjectile[] = [];
        const nextShots: CounterSiegeProjectile[] = [];
        const botCanDefend = !(isLan && hasHumanRival);
        const botCharStepMs = Math.max(
          85,
          Math.round(12000 / Math.max(20, rivalProfile.baseWpm || 40))
        );
        let needsShotReactSync = false;

        for (const shot of counterShotsRef.current) {
          const travelMs =
            shot.source === 'serang' ? SHOT_TRAVEL_MS.serang : SHOT_TRAVEL_MS.packetCounter;
          const shotStep = dtMs / travelMs;
          shot.progress += shotStep;

          // Bot SERANG Interception simulation
          if (
            botCanDefend &&
            shot.source === 'serang' &&
            shot.botWillIntercept &&
            shot.botNextCharAt &&
            nowMs >= shot.botNextCharAt
          ) {
            const isTypoStall = Math.random() < rivalProfile.typoChance;
            if (isTypoStall) {
              shot.botNextCharAt = nowMs + botCharStepMs * 1.4;
            } else {
              const nextTyped = (shot.botTypedCount || 0) + 1;
              const ch = shot.word[Math.min(shot.word.length - 1, nextTyped - 1)] || 'A';
              flashKey(ch, 'rival');
              if (nextTyped >= shot.word.length) {
                soundEngine.playParryRing();
                triggerAnim('rRecoil');
                setRivalOverdrive((od) => Math.min(100, od + BOT_INTERCEPT.rivalJurusGain));
                pushFloating('rival', lang === 'id' ? 'DITANGKIS LAWAN!' : 'INTERCEPTED!', '#F5C84C');
                pushFeed(
                  lang === 'id'
                    ? `${rivalProfile.name} mengetik & memblokir ${shot.word}! (+${BOT_INTERCEPT.rivalJurusGain}% Jurus)`
                    : `${rivalProfile.name} typed & intercepted ${shot.word}!`,
                  'rival'
                );
                needsShotReactSync = true;
                continue;
              }
              shot.botTypedCount = nextTyped;
              shot.botNextCharAt = nowMs + botCharStepMs;
              needsShotReactSync = true;
            }
          }

          // Rival Parry Telegraph at 75% progress
          if (
            botCanDefend &&
            !shot.parried &&
            !shot.botWillIntercept &&
            !shot.botParriedTelegraph &&
            shot.progress >= 0.75
          ) {
            shot.botParriedTelegraph = Math.random() < rivalProfile.parryChance;
            if (shot.botParriedTelegraph) {
              soundEngine.playGuardClank();
              needsShotReactSync = true;
            }
          }

          if (shot.progress >= 1.0) {
            reachedShots.push(shot);
            needsShotReactSync = true;
          } else {
            const el = shotNodeRefs.current.get(shot.id);
            if (el) {
              const trackW = Math.max(320, trackWidthsRef.current[shot.lane] || 680);
              const shotX = computeShotXPx(shot.progress, trackW);
              el.style.transform = `translate3d(${shotX}px, -50%, 0)`;
            }
            nextShots.push(shot);
          }
        }

        counterShotsRef.current = nextShots;
        if (needsShotReactSync) {
          setCounterShots([...nextShots]);
        }

        for (const shot of reachedShots) {
          if (shot.botParriedTelegraph) {
            const reducedDmg = Math.max(4, Math.round(shot.damage * 0.4));
            applyDamageToRivalBlock(
              shot.lane,
              reducedDmg,
              shot.guardBreakMultiplier,
              false
            );
            pushFloating('rival', lang === 'id' ? 'DITANGKIS! -60%' : 'PARRIED! -60%', '#F5C84C');
          } else {
            applyDamageToRivalBlock(
              shot.lane,
              shot.damage,
              shot.guardBreakMultiplier,
              shot.parried
            );
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    applyDamageToPlayerBlock,
    applyDamageToRivalBlock,
    flashKey,
    hasHumanRival,
    is2v2,
    isLan,
    lang,
    league,
    mode,
    pushFeed,
    pushFloating,
    rivalProfile.baseWpm,
    rivalProfile.name,
    rivalProfile.parryChance,
    rivalProfile.typoChance,
    spawnEnemyPacket,
    triggerAnim,
  ]);

  // Auto-clear typedBuffer if targeted words vanish (e.g. packet hit or cleared by Jurus/Fuse)
  useEffect(() => {
    if (typedBuffer.length === 0) return;
    const prefix = typedBuffer;
    const serangReady = Date.now() >= serangCooldownUntilRef.current;
    const catSerangBlocked = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'SERANG';
    const catTangkisBlocked = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'TANGKIS';
    const hasMatch =
      serangReady &&
      !catSerangBlocked &&
      (manualFocus === null || manualFocus === 'SERANG') &&
      serangSlot.card.word.startsWith(prefix)
        ? true
        : !catTangkisBlocked &&
          (manualFocus === null || manualFocus === 'TANGKIS') &&
          Date.now() >= defenseCooldownUntilRef.current &&
          defenseSlot.card.word.startsWith(prefix)
        ? true
        : manualFocus === null &&
          enemyPackets.some(
            (p) => p.lockedBy !== 'P2' && p.word.startsWith(prefix)
          );

    if (!hasMatch) {
      setTypedBuffer('');
      setManualFocus(null);
      if (p1LockedCenterWordRef.current) {
        const released = p1LockedCenterWordRef.current;
        p1LockedCenterWordRef.current = null;
        setEnemyPackets((prev) =>
          prev.map((p) => (p.lockedBy === 'P1' ? { ...p, lockedBy: null } : p))
        );
        if (mode === 'lan_2v2') {
          lanClient.send({ type: 'PACKET_LOCK', word: released, lockedBy: null });
        }
      }
    }
  }, [
    activeBossBlind,
    catBlockedCard,
    defenseCooldownUntil,
    defenseSlot.card.word,
    enemyPackets,
    manualFocus,
    mode,
    serangCooldownUntil,
    serangSlot.card.word,
    typedBuffer,
  ]);

  // Zero-collision reroll helper: keeps SERANG / TANGKIS first letters distinct from incoming packets
  const rerollCollidingActionCards = useCallback(
    (incomingWord?: string) => {
      const incomingStart = incomingWord?.[0]?.toUpperCase();
      const pktStarts = new Set(
        enemyPacketsRef.current.map((p) => p.word[0]?.toUpperCase()).filter(Boolean)
      );
      if (incomingStart) pktStarts.add(incomingStart);
      if (pktStarts.size === 0) return;

      const buf = typedBufferRef.current;
      const serangWord = serangSlotRef.current.card.word;
      const tangkisWord = defenseSlotRef.current.card.word;
      const typingSerang = buf.length > 0 && serangWord.startsWith(buf);
      const typingTangkis = buf.length > 0 && tangkisWord.startsWith(buf);

      const serangStart = serangWord[0]?.toUpperCase();
      const tangkisStart = tangkisWord[0]?.toUpperCase();
      const used = new Set(pktStarts);

      if (serangStart && pktStarts.has(serangStart) && !typingSerang) {
        if (tangkisStart && !pktStarts.has(tangkisStart)) used.add(tangkisStart);
        const nextCard = pickUniqueCardFromPool(roundDeckRef.current, lang, league, used, 'standard');
        const nextSlot: ActionCardSlot = {
          kind: 'SERANG',
          card: nextCard,
          hadTypo: false,
          startTimeMs: null,
        };
        serangSlotRef.current = nextSlot;
        setSerangSlot(nextSlot);
        used.add(nextCard.word[0].toUpperCase());
      } else if (serangStart) {
        used.add(serangStart);
      }

      const activeSerangStart = serangSlotRef.current.card.word[0]?.toUpperCase();
      if (
        tangkisStart &&
        !typingTangkis &&
        (pktStarts.has(tangkisStart) || tangkisStart === activeSerangStart)
      ) {
        const nextCard = pickUniqueCardFromPool(roundDeckRef.current, lang, league, used, 'short');
        const nextSlot: ActionCardSlot = {
          kind: 'TANGKIS',
          card: nextCard,
          hadTypo: false,
          startTimeMs: null,
        };
        defenseSlotRef.current = nextSlot;
        setDefenseSlot(nextSlot);
      }
    },
    [lang, league]
  );

  // Automatic Action-Card Reroll if an enemy packet collides on starting letter
  useEffect(() => {
    if (enemyPackets.length === 0) return;
    rerollCollidingActionCards();
  }, [defenseSlot.card.word, enemyPackets, rerollCollidingActionCards, serangSlot.card.word]);

  // Rival AI Packet Spawner (~85% pacing per player in 2v2 + Phase 4+ Overtime tightening)
  useEffect(() => {
    if (isLan && (hasHumanRival || lanRoom?.role !== 'host')) return;

    const spawnMs = getSiegeSpawnMs(
      league,
      activeStage,
      is2v2,
      phase,
      isPvpMode ? 3 : 4
    );

    const id = setInterval(() => {
      if (
        roundFinishedRef.current ||
        isPausedRef.current ||
        isBuyPhaseRef.current ||
        readyCountdownRef.current ||
        shopTransitionBannerRef.current ||
        stageModeRef.current !== 'combat'
      ) {
        return;
      }
      const maxSimultaneous =
        (league === 'beginner' ? 4 : league === 'standard' ? 5 : 6) + (is2v2 ? 2 : 0);
      if (enemyPacketsRef.current.length >= maxSimultaneous) return;

      const nextOD = rivalOverdriveRef.current + JURUS_GAUGE.aiActionGain;
      if (nextOD >= 100) {
        setRivalOverdrive(0);
        triggerAnim('rUlt');
        triggerSuperFlashBanner({
          casterTag: is2v2 ? '[RIVAL 1]' : '[RIVAL]',
          casterName: rivalProfile.name,
          signatureName: SIGNATURE_JURUS_NAMES[rivalChar.id][lang],
          teamColor: '#FF5559',
          variant: 'penguin_king',
          team: 'rival',
        });
        triggerSweepOverlay({
          shape: rivalChar.shape,
          skinId: rivalSkin.id,
          color: '#FF5559',
          isDuo: false,
          team: 'rival',
        });
        setTimeout(() => {
          if (!roundFinishedRef.current && stageModeRef.current === 'combat') {
            spawnEnemyPacket('giant', 'main');
          }
        }, 380);
        pushFeed(
          lang === 'id'
            ? `${rivalProfile.name} meluncurkan PAKET RAKSASA!`
            : `${rivalProfile.name} launched a GIANT PACKET!`,
          'rival'
        );
      } else {
        setRivalOverdrive(nextOD);
        if (Math.random() < RIVAL_GUARD_CHANCE) {
          const guardGain = Math.round(rivalCapBlock.mainMax * RIVAL_GUARD_RATIO);
          setRivalGuard((g) => Math.min(rivalGuardCap, g + guardGain));
        }
        spawnEnemyPacket();
      }
    }, spawnMs);

    return () => clearInterval(id);
  }, [
    activeStage,
    hasHumanRival,
    is2v2,
    isLan,
    isPvpMode,
    lanRoom?.role,
    lang,
    league,
    phase,
    pushFeed,
    rivalCapBlock.mainMax,
    rivalChar.id,
    rivalChar.shape,
    rivalGuardCap,
    rivalProfile.name,
    rivalSkin.id,
    spawnEnemyPacket,
    triggerSuperFlashBanner,
    triggerSweepOverlay,
  ]);

  // AI Partner ([P2]) Loop in 2v2 (Host-managed only in LAN 2v2; protects Jalur 3 Bawah & unlocked Jalur 2 Tengah)
  useEffect(() => {
    if (!is2v2 || hasHumanPartner || (isLan && lanRoom?.role !== 'host')) return;

    const stepMs = Math.max(
      260,
      Math.round(780 - squadProfiles.partner.baseWpm * 5.2)
    );

    const id = setInterval(() => {
      if (
        roundFinishedRef.current ||
        isPausedRef.current ||
        isBuyPhaseRef.current ||
        readyCountdownRef.current ||
        shopTransitionBannerRef.current ||
        stageModeRef.current !== 'combat'
      ) {
        return;
      }

      const pkts = enemyPacketsRef.current;
      let target = pkts.find((p) => p.id === partnerTargetIdRef.current);

      if (!target || target.lockedBy === 'P1') {
        partnerTargetIdRef.current = null;
        partnerStepsDoneRef.current = 0;
        const botCandidates = pkts
          .filter((p) => p.lane === 'right' && p.lockedBy !== 'P1')
          .sort((a, b) => b.progress - a.progress);
        const centerCandidates = pkts
          .filter((p) => p.lane === 'main' && p.lockedBy !== 'P1')
          .sort((a, b) => b.progress - a.progress);
        const emergencyLeft = pkts
          .filter((p) => p.lane === 'left' && p.progress >= 0.72 && p.lockedBy !== 'P1')
          .sort((a, b) => b.progress - a.progress);

        target = botCandidates[0] || centerCandidates[0] || emergencyLeft[0];
        if (!target) {
          setPartnerLiveTyping(null);
          return;
        }

        partnerTargetIdRef.current = target.id;
        partnerStepsDoneRef.current = 0;

        if (target.lane === 'main') {
          const targetId = target.id;
          setEnemyPackets((prev) =>
            prev.map((p) => (p.id === targetId ? { ...p, lockedBy: 'P2' } : p))
          );
        }
      }

      const nextStep = partnerStepsDoneRef.current + 1;
      partnerStepsDoneRef.current = nextStep;
      const ch = target.word[Math.min(target.word.length - 1, nextStep - 1)] || 'A';
      flashKey(ch, 'partner');

      const neededSteps = Math.max(2, Math.ceil(target.word.length * 0.7));
      if (nextStep < neededSteps) {
        setPartnerLiveTyping({
          word: target.word,
          typedCount: Math.min(target.word.length, nextStep),
        });
        return;
      }

      // Partner completes the packet!
      partnerTargetIdRef.current = null;
      partnerStepsDoneRef.current = 0;
      setPartnerLiveTyping(null);
      const completed = target;

      if (completed.kind === 'doubleshot' && completed.layer === 1 && completed.nextWord) {
        const nextWord = completed.nextWord;
        const promotedAt = Date.now();
        setEnemyPackets((prev) =>
          prev.map((p) =>
            p.id === completed.id
              ? {
                  ...p,
                  layer: 2,
                  word: nextWord,
                  spawnedAt: promotedAt,
                  progress: Math.max(0.08, p.progress - 0.18),
                  lockedBy: null,
                }
              : p
          )
        );
        return;
      }

      setEnemyPackets((prev) => prev.filter((p) => p.id !== completed.id));
      if (isLan && completed.serverPacketId) {
        lanClient.send({ type: 'COMPLETE_PACKET', packetId: completed.serverPacketId });
      }
      triggerAnim('partnerRecoil');

      const partnerDmg = Math.round(
        (18 + completed.word.length * 2.2) *
          Math.pow(1.18, Math.max(0, activeStageRef.current - 1))
      );

      setCounterShots((prev) => [
        ...prev,
        {
          id: `pshot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          lane: completed.lane,
          word: completed.word,
          damage: partnerDmg,
          guardBreakMultiplier: 1.0,
          isGiant: false,
          source: 'packet',
          progress: 0.06,
          color: '#8CCF8A',
        },
      ]);
      if (isLan) {
        lanClient.send({
          type: 'SPAWN_PACKET',
          lane: completed.lane,
          kind: 'standard',
          word: completed.word,
          damage: partnerDmg,
          speedMultiplier: 1.0,
        });
      }
      pushFeed(`P2 (${partnerName}): ${completed.word} -> ${partnerDmg} DMG`, 'parry');

      const nextPod = Math.min(100, partnerOverdriveRef.current + JURUS_GAUGE.aiActionGain);
      if (nextPod >= 100) {
        setPartnerOverdrive(0);
        if (isLan) {
          lanClient.send({ type: 'TEAM_ULTIMATE' });
        }
        const isDuoNow = checkAndTriggerDuoOverclock('P2');
        const effectiveDuoMult =
          isDuoNow || Date.now() < duoOverclockUntilRef.current
            ? JURUS_DAMAGE.duoOverclockMult
            : 1.0;
        const rawPartnerUltDmg = Math.round(
          JURUS_DAMAGE.minBase *
            Math.pow(JURUS_DAMAGE.stageGrowth, Math.max(0, activeStageRef.current - 1)) *
            effectiveDuoMult
        );
        const partnerUltCap = Math.max(
          45,
          Math.round(rivalBlocksRef.current.mainMax * (effectiveDuoMult > 1 ? 0.48 : 0.4))
        );
        const ultDmg = Math.min(rawPartnerUltDmg, partnerUltCap);
        triggerSuperFlashBanner({
          casterTag: `[${ARENA_I18N[lang].partnerTag}]`,
          casterName: partnerName,
          signatureName: SIGNATURE_JURUS_NAMES[partnerChar.id][lang],
          teamColor: '#8CCF8A',
          variant: 'cat_happy',
          isDuo: isDuoNow,
          team: 'player',
        });
        triggerSweepOverlay({
          shape: partnerChar.shape,
          skinId: partnerSkin.id,
          color: partnerSkin.vfx?.accentColor || '#8CCF8A',
          isDuo: isDuoNow,
          team: 'player',
        });
        soundEngine.playParryRing();
        setTimeout(() => {
          if (roundFinishedRef.current || stageModeRef.current !== 'combat') return;
          const activePrefix = typedBufferRef.current;
          const isP1TypingPacket = (p: EnemySiegePacket) =>
            p.lockedBy === 'P1' ||
            (activePrefix.length > 0 &&
              p.word.startsWith(activePrefix) &&
              p.lockedBy !== 'P2');
          const preserved = enemyPacketsRef.current.filter(isP1TypingPacket);
          const nextPkts = preserved.slice(0, 3);
          enemyPacketsRef.current = nextPkts;
          setEnemyPackets(nextPkts);
          emitSpark('#8CCF8A', 'main');
          triggerImpactFeel('p2_ult', isDuoNow);
          setCleanSweepCallout(lang === 'id' ? 'SAPU BERSIH [P2]!' : 'CLEAN SWEEP [P2]!');
          setTimeout(() => setCleanSweepCallout(null), 850);
          setCounterShots((prev) => [
            ...prev,
            {
              id: `p2ult_${Date.now()}`,
              lane: 'main',
              word: 'SYNC JURUS',
              damage: ultDmg,
              guardBreakMultiplier: JURUS_DAMAGE.guardBreak,
              isGiant: true,
              source: 'packet',
              progress: 0.08,
              color: isDuoNow ? '#F5C84C' : '#8CCF8A',
            },
          ]);
          if (isLan) {
            lanClient.send({
              type: 'SPAWN_PACKET',
              lane: 'main',
              kind: 'giant',
              word: 'SYNC JURUS',
              damage: ultDmg,
              speedMultiplier: 0.72,
            });
          }
          pushFeed(
            lang === 'id'
              ? `P2 (${partnerName}) melepaskan JURUS! (${ultDmg} DMG)`
              : `P2 (${partnerName}) unleashed ULTIMATE! (${ultDmg} DMG)`,
            'parry'
          );
        }, 380);
      } else {
        setPartnerOverdrive(nextPod);
      }
    }, stepMs);

    return () => clearInterval(id);
  }, [
    checkAndTriggerDuoOverclock,
    emitSpark,
    flashKey,
    hasHumanPartner,
    is2v2,
    isLan,
    lanRoom?.role,
    lang,
    partnerChar.id,
    partnerChar.shape,
    partnerName,
    partnerSkin.id,
    partnerSkin.vfx?.accentColor,
    pushFeed,
    squadProfiles.partner.baseWpm,
    triggerAnim,
    triggerImpactFeel,
    triggerSuperFlashBanner,
    triggerSweepOverlay,
  ]);

  const pushEmoteBubble = useCallback(
    (emoteId: LanEmoteId, senderName: string, side: 'player' | 'rival') => {
      if (emotesMutedRef.current) return;
      const id = `em_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setActiveEmotes((prev) => [...prev.slice(-4), { id, emoteId, senderName, side }]);
      soundEngine.playKeystroke(4);
      setTimeout(() => {
        setActiveEmotes((prev) => prev.filter((item) => item.id !== id));
      }, 2800);
    },
    []
  );

  const sendLanEmote = useCallback(
    (emoteId: LanEmoteId) => {
      if (!isLan) return;
      const now = Date.now();
      if (now < emoteCooldownUntilRef.current) return;
      const cd = now + 3000;
      emoteCooldownUntilRef.current = cd;
      setEmoteCooldownUntil(cd);
      lanClient.send({ type: 'EMOTE', emoteId });
      pushEmoteBubble(emoteId, resolvedPlayerName, 'player');
    },
    [isLan, pushEmoteBubble, resolvedPlayerName]
  );

  // LAN Duel & 2v2 WebSocket Sync Listeners
  useEffect(() => {
    if (!isLan) return;
    const unsub = lanClient.subscribe((evt: LanServerEvent) => {
      if (evt.type === 'TIMER_SYNC') {
        if (evt.mode === 'combat') {
          setTimeLeft(evt.combatSecondsLeft);
        } else if (evt.mode === 'buy') {
          setBuySecondsLeft(evt.buySecondsLeft);
        }
        return;
      }
      if (evt.type === 'ENTER_BUY_PHASE') {
        setBuySecondsLeft(evt.buySecondsLeft);
        enterBuyPhase();
        return;
      }
      if (evt.type === 'PAUSE_SYNC') {
        lanPausedRef.current = evt.paused;
        if (evt.paused && evt.expiresAt) {
          setLanReconnectNotice({ playerName: evt.playerName, expiresAt: evt.expiresAt });
        } else {
          setLanReconnectNotice(null);
        }
        return;
      }
      if (evt.type === 'REJOIN_ACCEPTED') {
        lanPausedRef.current = false;
        setLanReconnectNotice(null);
        setPhase(evt.phase);
        setTimeLeft(evt.combatSecondsLeft);
        setBuySecondsLeft(evt.buySecondsLeft);
        const myT = myLanTeam === 'aqua' ? evt.aqua : evt.coral;
        const oppT = myLanTeam === 'aqua' ? evt.coral : evt.aqua;
        const pSync = {
          left: myT.left,
          leftMax: myT.leftMax,
          main: myT.main,
          mainMax: myT.mainMax,
          right: myT.right,
          rightMax: myT.rightMax,
        };
        const rSync = {
          left: oppT.left,
          leftMax: oppT.leftMax,
          main: oppT.main,
          mainMax: oppT.mainMax,
          right: oppT.right,
          rightMax: oppT.rightMax,
        };
        playerBlocksRef.current = pSync;
        setPlayerBlocks(pSync);
        playerGuardRef.current = myT.guard;
        setPlayerGuard(myT.guard);
        rivalBlocksRef.current = rSync;
        setRivalBlocks(rSync);
        rivalGuardRef.current = oppT.guard;
        setRivalGuard(oppT.guard);
        return;
      }
      if (evt.type === 'TEAM_STATE') {
        const myT = myLanTeam === 'aqua' ? evt.aqua : evt.coral;
        const oppT = myLanTeam === 'aqua' ? evt.coral : evt.aqua;
        const pSync = {
          left: myT.left,
          leftMax: myT.leftMax,
          main: myT.main,
          mainMax: myT.mainMax,
          right: myT.right,
          rightMax: myT.rightMax,
        };
        const rSync = {
          left: oppT.left,
          leftMax: oppT.leftMax,
          main: oppT.main,
          mainMax: oppT.mainMax,
          right: oppT.right,
          rightMax: oppT.rightMax,
        };
        playerBlocksRef.current = pSync;
        setPlayerBlocks(pSync);
        playerGuardRef.current = myT.guard;
        setPlayerGuard(myT.guard);
        rivalBlocksRef.current = rSync;
        setRivalBlocks(rSync);
        rivalGuardRef.current = oppT.guard;
        setRivalGuard(oppT.guard);
        return;
      }
      if (evt.type === 'START_PHASE') {
        setWaitingLanPhaseReady(false);
        setLanShopToasts([]);
        setPhase(evt.phase);
        timeLeftRef.current = effectiveSettings.roundSeconds;
        setTimeLeft(effectiveSettings.roundSeconds);
        setFlushesLeft(
          charBal.maxFlushes +
            (activeArtisansRef.current.some((a) => a.id === 'holee_mod') ? 1 : 0) +
            contractModsRef.current.extraFlushes
        );
        setPhaseSummary(null);
        setIsBuyPhase(false);
        triggerReadyCountdown();
        return;
      }
      if (evt.type === 'START_ROUND') {
        setLanShopToasts([]);
        const pending = pendingLanShopStateRef.current;
        pendingLanShopStateRef.current = null;
        advanceToStage(
          evt.round,
          pending?.nextRivalBonusGuard || 0,
          pending?.nextStartingShieldBonus || 0,
          pending?.addedMaxHpPct || 0,
          pending?.restHealPct || 0,
          pending?.nextArtisans || activeArtisansRef.current,
          pending?.nextDeck || roundDeckRef.current,
          evt.aqua && evt.coral ? { aqua: evt.aqua, coral: evt.coral } : undefined
        );
        return;
      }

      if (evt.type === 'SHOP_PICK_EVENT') {
        const toastId = `sp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        setLanShopToasts((prev) => [
          ...prev.slice(-4),
          {
            id: toastId,
            playerName: evt.playerName,
            itemLabel: evt.itemLabel,
            isReady: evt.isReady,
          },
        ]);
        return;
      }

      if (roundFinishedRef.current) return;
      const fromTeammate = is2v2 && 'fromTeam' in evt && evt.fromTeam === myLanTeam;

      if (evt.type === 'EMOTE') {
        const sameTeam = evt.fromTeam === myLanTeam;
        pushEmoteBubble(
          evt.emoteId,
          evt.fromName || (sameTeam ? partnerName : rivalProfile.name),
          sameTeam ? 'player' : 'rival'
        );
      } else if (evt.type === 'NEUTRAL_PACKET' || evt.type === 'AMBIENT_PACKET') {
        const upperWord = evt.word.toUpperCase();
        const blindIndices = buildBlindIndices(upperWord, activeDisruptionsRef.current);
        const rowPackets = enemyPacketsRef.current.filter((p) => p.lane === evt.lane);
        const minProg = rowPackets.reduce((m, p) => Math.min(m, p.progress), 1);
        const startProg =
          rowPackets.length > 0 ? Math.min(0.02, minProg - MIN_ROW_GAP) : 0.02;
        const packet: EnemySiegePacket = {
          id: evt.packetId,
          serverPacketId: evt.packetId,
          claimedById: null,
          claimedByName: null,
          lane: evt.lane,
          kind: evt.kind,
          word: upperWord,
          nextWord: evt.nextWord?.toUpperCase(),
          layer: 1,
          hadTypo: false,
          startTimeMs: null,
          spawnedAt: Date.now(),
          progress: startProg,
          speedMultiplier: evt.speedMultiplier ?? 1.0,
          damage: evt.damage,
          disruption: evt.disruption,
          blindIndices,
        };
        setEnemyPackets((prev) =>
          prev.some((p) => p.serverPacketId === evt.packetId)
            ? prev
            : [...prev.slice(-8), packet]
        );
        rerollCollidingActionCards(upperWord);
      } else if (evt.type === 'CLAIM_RESULT') {
        setEnemyPackets((prev) =>
          prev.map((p) =>
            p.serverPacketId === evt.packetId
              ? {
                  ...p,
                  claimedById: evt.claimedBy,
                  claimedByName: evt.claimedByName,
                  lockedBy:
                    evt.claimedBy === lanClient.getPlayerId()
                      ? 'P1'
                      : evt.claimedByTeam === myLanTeam
                      ? 'P2'
                      : null,
                }
              : p
          )
        );
      } else if (evt.type === 'RELEASE_CLAIM') {
        setEnemyPackets((prev) =>
          prev.map((p) =>
            p.serverPacketId === evt.packetId
              ? { ...p, claimedById: null, claimedByName: null, lockedBy: null }
              : p
          )
        );
      } else if (evt.type === 'COMPLETE_PACKET') {
        setEnemyPackets((prev) =>
          prev.filter((p) => p.serverPacketId !== evt.packetId)
        );
      } else if (evt.type === 'KEY_TAP') {
        if (fromTeammate) {
          flashKey(evt.key, 'partner');
        } else {
          const isSecondRival = is2v2 && typeof evt.fromSlot === 'number' && evt.fromSlot % 2 === 1;
          flashKey(evt.key, isSecondRival ? 'rival2' : 'rival');
        }
      } else if (evt.type === 'PACKET_LOCK' && fromTeammate) {
        setEnemyPackets((prev) =>
          prev.map((p) => {
            if (p.word !== evt.word) return p;
            if (evt.lockedBy === 'P1') return { ...p, lockedBy: 'P2' };
            if (evt.lockedBy === null && p.lockedBy === 'P2') return { ...p, lockedBy: null };
            return p;
          })
        );
      } else if (evt.type === 'TEAM_ULTIMATE' && fromTeammate) {
        const isDuoNow = checkAndTriggerDuoOverclock('P2');
        triggerSuperFlashBanner({
          casterTag: `[${ARENA_I18N[lang].partnerTag}]`,
          casterName: partnerName,
          signatureName: SIGNATURE_JURUS_NAMES[partnerChar.id][lang],
          teamColor: '#8CCF8A',
          variant: 'cat_happy',
          isDuo: isDuoNow,
          team: 'player',
        });
        triggerSweepOverlay({
          shape: partnerChar.shape,
          skinId: partnerSkin.id,
          color: partnerSkin.vfx?.accentColor || '#8CCF8A',
          isDuo: isDuoNow,
          team: 'player',
        });
      } else if (evt.type === 'SPAWN_PACKET' || evt.type === 'PACKET_EVENT') {
        const upperWord = evt.word.toUpperCase();
        if (fromTeammate) {
          setCounterShots((prev) => [
            ...prev,
            {
              id: `lan_pshot_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              lane: evt.lane,
              word: upperWord,
              damage: evt.damage,
              guardBreakMultiplier: 1.0,
              isGiant: evt.kind === 'giant',
              source: 'packet',
              progress: 0.06,
              color: '#8CCF8A',
              parried: evt.parried,
            },
          ]);
          triggerAnim('partnerRecoil');
          return;
        }

        const blindIndices = buildBlindIndices(
          upperWord,
          activeDisruptionsRef.current
        );
        const rowPackets = enemyPacketsRef.current.filter((p) => p.lane === evt.lane);
        const minProg = rowPackets.reduce((m, p) => Math.min(m, p.progress), 1);
        const startProg =
          rowPackets.length > 0 ? Math.min(0.02, minProg - MIN_ROW_GAP) : 0.02;

        const packet: EnemySiegePacket = {
          id: `lan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          lane: evt.lane,
          kind: evt.kind,
          word: upperWord,
          nextWord: evt.nextWord?.toUpperCase(),
          layer: 1,
          hadTypo: false,
          startTimeMs: null,
          spawnedAt: Date.now(),
          progress: startProg,
          speedMultiplier: evt.speedMultiplier ?? (evt.kind === 'giant' ? 0.72 : 1.0),
          damage: evt.damage,
          disruption: effectiveSettings.allowDisruptions ? evt.disruption : undefined,
          blindIndices,
        };
        setEnemyPackets((prev) => [...prev.slice(-8), packet]);
        rerollCollidingActionCards(upperWord);
        triggerAnim('rRecoil');
        flashKey(upperWord[0] || 'A', 'rival');
        emitRivalLaser(evt.lane, evt.kind === 'gold_keycap' ? '#F5C84C' : '#FF5559');
        if (evt.kind === 'giant') {
          triggerAnim('rUlt');
          triggerSuperFlashBanner({
            casterTag: is2v2 ? '[RIVAL 1]' : '[RIVAL]',
            casterName: rivalProfile.name,
            signatureName: SIGNATURE_JURUS_NAMES[rivalChar.id][lang],
            teamColor: '#FF5559',
            variant: 'penguin_king',
            team: 'rival',
          });
          triggerSweepOverlay({
            shape: rivalChar.shape,
            skinId: rivalSkin.id,
            color: '#FF5559',
            isDuo: false,
            team: 'rival',
          });
        }
        if (evt.parried) {
          pushFeed(
            lang === 'id'
              ? `${rivalProfile.name} MEMANTULKAN paket (${upperWord})!`
              : `${rivalProfile.name} COUNTER-PARRIED (${upperWord})!`,
            'rival'
          );
        }
      } else if (evt.type === 'BLOCK_HP_SYNC') {
        // Authoritative HP & shield updates arrive via TEAM_STATE deltas; ignore teammate snapshots
        if (fromTeammate) {
          setPartnerOverdrive(evt.overdrive);
          return;
        }
        const synced = {
          left: evt.left,
          leftMax: evt.leftMax,
          main: evt.main,
          mainMax: evt.mainMax,
          right: evt.right,
          rightMax: evt.rightMax,
        };
        rivalBlocksRef.current = synced;
        setRivalBlocks(synced);
        rivalGuardRef.current = evt.guard;
        setRivalGuard(evt.guard);
        setRivalOverdrive(evt.overdrive);
      } else if (evt.type === 'SHIELD_SYNC') {
        if (fromTeammate) {
          setPartnerOverdrive(evt.overdrive);
          return;
        }
        rivalGuardRef.current = evt.guard;
        setRivalGuard(evt.guard);
        setRivalOverdrive(evt.overdrive);
      } else if (evt.type === 'DISRUPTION' || evt.type === 'DISRUPTION_EVENT') {
        if (fromTeammate || !effectiveSettings.allowDisruptions) return;
        if (Date.now() >= immunityUntilRef.current) {
          const durMs = DISRUPTION_TIMERS[evt.disruption];
          setActiveDisruptions((prev) => {
            const filtered = prev.filter((d) => d.type !== evt.disruption);
            return [
              ...filtered,
              { type: evt.disruption, expiresAt: Date.now() + durMs },
            ];
          });
          soundEngine.playDisruptionStatic();
          pushFeed(
            lang === 'id'
              ? `Gangguan masuk: ${DISRUPTION_INFO[evt.disruption].name.id}!`
              : `Glitch hit: ${DISRUPTION_INFO[evt.disruption].name.en}!`,
            'disruption'
          );
        }
      } else if (evt.type === 'ROUND_RESULT') {
        if (typeof evt.matchOver === 'boolean') {
          lanMatchOverRef.current = {
            matchOver: evt.matchOver,
            matchWinnerTeam: evt.matchWinnerTeam,
          };
        }
        if (typeof evt.aquaWins === 'number' && typeof evt.coralWins === 'number') {
          const syncedPlayerWins = myLanTeam === 'aqua' ? evt.aquaWins : evt.coralWins;
          const syncedRivalWins = myLanTeam === 'aqua' ? evt.coralWins : evt.aquaWins;
          lanAuthoritativeWinsRef.current = {
            playerWins: syncedPlayerWins,
            rivalWins: syncedRivalWins,
          };
          playerStageWinsRef.current = syncedPlayerWins;
          rivalStageWinsRef.current = syncedRivalWins;
          setPlayerStageWins(syncedPlayerWins);
          setRivalStageWins(syncedRivalWins);
        }
        if (evt.lostByKo || evt.reason === 'TIMER_HP' || evt.winningTeam) {
          const won = evt.winningTeam
            ? evt.winningTeam === myLanTeam
            : evt.losingTeam
            ? evt.losingTeam !== myLanTeam
            : !fromTeammate;
          if (evt.surrenderedBy) {
            pushFeed(
              lang === 'id'
                ? `${evt.surrenderedBy} menyerah — Kemenangan untuk timmu!`
                : `${evt.surrenderedBy} surrendered — Victory for your team!`,
              'system'
            );
          }
          const reason =
            evt.reason === 'TIMER_HP'
              ? won
                ? 'TIMER_HP'
                : 'LOSS_TIMER'
              : evt.reason === 'SURRENDER'
              ? 'SURRENDER'
              : won
              ? 'KO'
              : 'LOSS_KO';
          finishRound(won, reason);
        }
      } else if (evt.type === 'WORD_COMPLETE') {
        if (fromTeammate) return;
        const lane: SiegeLaneId =
          evt.lane === 'MAIN' ? 'main' : Math.random() < 0.5 ? 'left' : 'right';
        const upperWord = evt.word.toUpperCase();
        const packet: EnemySiegePacket = {
          id: `lan_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          lane,
          kind: evt.word.length >= 8 ? 'giant' : evt.disruption ? 'jammer' : 'standard',
          word: upperWord,
          layer: 1,
          hadTypo: false,
          startTimeMs: null,
          spawnedAt: Date.now(),
          progress: 0.02,
          speedMultiplier: 1.0,
          damage: evt.damage,
          disruption: evt.disruption,
          blindIndices: [],
        };
        setEnemyPackets((prev) => [...prev.slice(-8), packet]);
        rerollCollidingActionCards(upperWord);
        triggerAnim('rRecoil');
        emitRivalLaser(lane, '#FF5559');
      } else if (evt.type === 'PARRY_TRIGGER') {
        if (!fromTeammate) {
          applyDamageToPlayerBlock('main', evt.reflectedDamage);
        }
      } else if (evt.type === 'HP_SYNC') {
        if (!fromTeammate) {
          rivalGuardRef.current = evt.guard;
          setRivalGuard(evt.guard);
        }
      } else if (evt.type === 'OPPONENT_LEFT') {
        finishRound(true, 'KO');
      }
    });
    return () => unsub();
  }, [
    advanceToStage,
    applyDamageToPlayerBlock,
    charBal.maxFlushes,
    checkAndTriggerDuoOverclock,
    effectiveSettings.allowDisruptions,
    effectiveSettings.roundSeconds,
    emitRivalLaser,
    enterBuyPhase,
    finishRound,
    flashKey,
    is2v2,
    isLan,
    lang,
    myLanTeam,
    partnerChar.id,
    partnerChar.shape,
    partnerName,
    partnerSkin.id,
    partnerSkin.vfx?.accentColor,
    pushEmoteBubble,
    pushFeed,
    rerollCollidingActionCards,
    rivalChar.id,
    rivalChar.shape,
    rivalProfile.name,
    rivalSkin.id,
    triggerAnim,
    triggerReadyCountdown,
    triggerSuperFlashBanner,
    triggerSweepOverlay,
  ]);

  const spawnCounterShot = useCallback(
    (
      lane: SiegeLaneId,
      word: string,
      damage: number,
      guardBreakMultiplier = 1.0,
      isGiant = false,
      parried = false,
      source: 'serang' | 'packet' | 'reflect' = 'packet'
    ) => {
      let botWillIntercept = false;
      let botNextCharAt: number | undefined;
      if (source === 'serang' && !(isLan && hasHumanRival)) {
        const wpm = rivalProfile.baseWpm || 40;
        const baseChance = Math.min(
          BOT_INTERCEPT.maxChance,
          Math.max(
            BOT_INTERCEPT.minChance,
            (wpm - BOT_INTERCEPT.wpmOffset) / BOT_INTERCEPT.wpmDiv
          )
        );
        const finalChance =
          word.length > BOT_INTERCEPT.longWordThreshold
            ? baseChance * BOT_INTERCEPT.longWordChanceScale
            : baseChance;
        if (Math.random() < finalChance) {
          botWillIntercept = true;
          const stepMs = Math.max(85, Math.round(12000 / Math.max(20, wpm)));
          botNextCharAt = Date.now() + stepMs;
        }
      }

      const shotColor = parried
        ? '#8CCF8A'
        : isGiant
        ? '#F5C84C'
        : skin.vfx?.accentColor || skin.finisherColor;

      const shot: CounterSiegeProjectile = {
        id: `shot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        lane,
        word,
        damage,
        guardBreakMultiplier,
        isGiant,
        source,
        progress: 0.06,
        color: shotColor,
        parried,
        botWillIntercept,
        botTypedCount: 0,
        botNextCharAt,
      };
      setCounterShots((prev) => [...prev, shot]);
      triggerAnim('pRecoil');
      soundEngine.playAttackLaunch(isGiant);

      if (isLan) {
        lanClient.send({
          type: 'SPAWN_PACKET',
          lane,
          kind: isGiant ? 'giant' : 'standard',
          word,
          damage,
          speedMultiplier: isGiant ? 0.72 : 1.0,
          parried,
        });
      }
    },
    [hasHumanRival, isLan, rivalProfile.baseWpm, skin.finisherColor, triggerAnim]
  );

  // Instant [ENTER] JURUS Ultimate with 1.4s Super Flash Banner & 380ms Two-Stage Beam Sweep
  const activateJurusUltimate = useCallback(() => {
    const now = Date.now();
    if (
      overdriveRef.current < 100 ||
      now < jurusCooldownUntilRef.current ||
      roundFinishedRef.current ||
      isBuyPhaseRef.current ||
      stageModeRef.current !== 'combat'
    ) {
      return;
    }
    lastWordCompletedAtRef.current = performance.now();
    typedBufferRef.current = '';
    manualFocusRef.current = null;
    overdriveRef.current = 0;
    setOverdrive(0);
    const coolUntil = now + JURUS_COOLDOWN_MS;
    jurusCooldownUntilRef.current = coolUntil;
    setJurusCooldownUntil(coolUntil);
    setNowTick(now);

    setTypedBuffer('');
    setManualFocus(null);
    p1LockedCenterWordRef.current = null;
    triggerAnim('pUlt');
    soundEngine.playUltimateSfx(playerChar.shape);

    const isDuoNow = is2v2 ? checkAndTriggerDuoOverclock('P1') : false;
    if (is2v2 && mode === 'lan_2v2') {
      lanClient.send({ type: 'TEAM_ULTIMATE' });
    }

    const duoMult =
      is2v2 && (isDuoNow || now < duoOverclockUntilRef.current)
        ? JURUS_DAMAGE.duoOverclockMult
        : 1.0;
    const beamColor = isDuoNow
      ? '#F5C84C'
      : skin.vfx?.accentColor || skin.finisherColor;

    triggerSuperFlashBanner({
      casterTag: lang === 'id' ? '[P1 KAMU]' : '[P1 YOU]',
      casterName: resolvedPlayerName,
      signatureName: SIGNATURE_JURUS_NAMES[playerChar.id][lang],
      teamColor: '#57DCE0',
      variant: 'cat_cool',
      isDuo: isDuoNow,
      team: 'player',
    });
    triggerSweepOverlay({
      shape: playerChar.shape,
      skinId: skin.id,
      color: beamColor,
      isDuo: isDuoNow,
      team: 'player',
    });

    const recent = recentWordDamagesRef.current;
    const avgRecent =
      recent.length > 0 ? recent.reduce((a, b) => a + b, 0) / recent.length : 0;
    const minFloor = Math.round(
      JURUS_DAMAGE.minBase *
        Math.pow(JURUS_DAMAGE.stageGrowth, Math.max(0, activeStageRef.current - 1))
    );
    const rawUltDamage = Math.round(
      Math.max(minFloor, JURUS_DAMAGE.mult * avgRecent) *
        duoMult *
        contractModsRef.current.jurusDmgMult
    );
    const maxUltPct = duoMult > 1 ? 0.48 : 0.4;
    const maxUltCap = Math.max(45, Math.round(rivalBlocksRef.current.mainMax * maxUltPct));
    const ultDamage = Math.min(rawUltDamage, maxUltCap);
    statsRef.current.jurusUsed += 1;

    setTimeout(() => {
      if (roundFinishedRef.current || stageModeRef.current !== 'combat') return;
      const cleared = enemyPacketsRef.current.length;
      enemyPacketsRef.current = [];
      setEnemyPackets([]);
      if (catBlockedCard) setCatBlockedCard(null);
      setCatPawLane((prev) => (prev ? null : prev));

      triggerImpactFeel('jur_ult', true);
      emitSpark('#F5C84C', 'main');
      setCleanSweepCallout(
        lang === 'id'
          ? `SAPU BERSIH! ${cleared} PAKET`
          : `CLEAN SWEEP! ${cleared} PACKETS`
      );
      setTimeout(() => setCleanSweepCallout(null), 900);

      spawnCounterShot(
        'main',
        lang === 'id' ? 'JURUS PAMUNGKAS' : 'FINAL ULTIMATE',
        ultDamage,
        JURUS_DAMAGE.guardBreak,
        true,
        false,
        'packet'
      );

      if (hasDoubleShotArtisan) {
        spawnCounterShot(
          'left',
          'SPLASH',
          Math.round(ultDamage * 0.45),
          1.25,
          false,
          false,
          'packet'
        );
        spawnCounterShot(
          'right',
          'SPLASH',
          Math.round(ultDamage * 0.45),
          1.25,
          false,
          false,
          'packet'
        );
      }

      pushFloating(
        'player',
        lang === 'id' ? 'JURUS PAMUNGKAS!' : 'FINAL ULTIMATE!',
        '#F5C84C',
        lang === 'id' ? `BERSIH ${cleared} PAKET` : `CLEARED ${cleared} PACKETS`,
        true
      );
      pushFeed(
        lang === 'id'
          ? `JURUS AKTIF! Sapu ${cleared} paket & serang ${ultDamage} DMG!`
          : `ULTIMATE! Cleared ${cleared} packets & fired ${ultDamage} DMG!`,
        'player'
      );
    }, 330);
  }, [
    catBlockedCard,
    checkAndTriggerDuoOverclock,
    emitSpark,
    hasDoubleShotArtisan,
    is2v2,
    lang,
    mode,
    playerChar.id,
    playerChar.shape,
    resolvedPlayerName,
    pushFeed,
    pushFloating,
    skin.finisherColor,
    skin.id,
    skin.vfx?.accentColor,
    spawnCounterShot,
    triggerAnim,
    triggerImpactFeel,
    triggerSuperFlashBanner,
    triggerSweepOverlay,
  ]);

  const releaseActiveClaims = useCallback(() => {
    if (claimedServerPacketIdRef.current && isLan) {
      lanClient.send({
        type: 'RELEASE_CLAIM',
        packetId: claimedServerPacketIdRef.current,
      });
      claimedServerPacketIdRef.current = null;
    }
    if (p1LockedCenterWordRef.current) {
      const rel = p1LockedCenterWordRef.current;
      p1LockedCenterWordRef.current = null;
      setEnemyPackets((prev) =>
        prev.map((p) => (p.lockedBy === 'P1' ? { ...p, lockedBy: null } : p))
      );
      if (mode === 'lan_2v2') {
        lanClient.send({ type: 'PACKET_LOCK', word: rel, lockedBy: null });
      }
    }
  }, [isLan, mode]);

  // Complete an enemy packet
  const completeEnemyPacket = useCallback(
    (pkt: EnemySiegePacket, hadTypo: boolean) => {
      lastWordCompletedAtRef.current = performance.now();
      typedBufferRef.current = '';
      manualFocusRef.current = null;
      setTypedBuffer('');
      setManualFocus(null);
      triggerImpactFeel(pkt.id);

      if (p1LockedCenterWordRef.current) {
        const released = p1LockedCenterWordRef.current;
        p1LockedCenterWordRef.current = null;
        if (mode === 'lan_2v2') {
          lanClient.send({ type: 'PACKET_LOCK', word: released, lockedBy: null });
        }
      }

      // Handle Double-Shot layer 1 -> layer 2 cleanly (next normal word)
      if (pkt.kind === 'doubleshot' && pkt.layer === 1 && pkt.nextWord) {
        const nextWord = pkt.nextWord;
        const blindIndices = buildBlindIndices(nextWord, activeDisruptionsRef.current);
        const promotedAt = Date.now();
        const promotedPackets = enemyPacketsRef.current.map((item) =>
          item.id === pkt.id
            ? {
                ...item,
                layer: 2 as const,
                word: nextWord,
                hadTypo: false,
                startTimeMs: null,
                spawnedAt: promotedAt,
                progress: Math.max(0.08, item.progress - 0.18),
                blindIndices,
                lockedBy: null,
              }
            : item
        );
        enemyPacketsRef.current = promotedPackets;
        setEnemyPackets(promotedPackets);
        soundEngine.playGuardClank();
        pushFloating(
          'player',
          lang === 'id' ? 'LAPIS 1 PECAH!' : 'LAYER 1 SHATTERED!',
          '#A98BEF'
        );
        return;
      }

      if (pkt.serverPacketId && isLan) {
        if (claimedServerPacketIdRef.current === pkt.serverPacketId) {
          claimedServerPacketIdRef.current = null;
        }
        lanClient.send({ type: 'COMPLETE_PACKET', packetId: pkt.serverPacketId });
      }

      const remainingPackets = enemyPacketsRef.current.filter((item) => item.id !== pkt.id);
      enemyPacketsRef.current = remainingPackets;
      setEnemyPackets(remainingPackets);
      serangCooldownUntilRef.current = 0;
      setSerangCooldownUntil(0);
      setCatBlockedCard(null);
      setCatPawLane((prev) => (prev ? null : prev));

      untouchedClearsRef.current += 1;
      const elapsedSec = pkt.startTimeMs
        ? Math.max(0.3, (Date.now() - pkt.startTimeMs) / 1000)
        : 1.4;
      const allPerfect = !hadTypo;

      if (allPerfect) {
        cleanStreakRef.current += 1;
        setCleanStreak(cleanStreakRef.current);
        soundEngine.setComboTier(getComboTierInfo(cleanStreakRef.current).tier);
        luckyCatStacksRef.current += 1;
        handleStreakMilestoneCheck(cleanStreakRef.current);
      } else {
        cleanStreakRef.current = 0;
        setCleanStreak(0);
        soundEngine.setComboTier(0);
        luckyCatStacksRef.current = 0;
      }

      if (pkt.kind === 'gold_keycap') {
        const hasKoi = activeArtisansRef.current.some((a) => a.id === 'artisan_koi');
        const bonusCash = hasKoi ? 2 : 0;
        const bonusHp = hasKoi ? 6 : 0;
        const totalCashGain = 3 + bonusCash;
        const totalHpGain = 15 + bonusHp;
        setMatchCash((c) => c + totalCashGain);
        const healedMain = Math.min(
          playerBlocksRef.current.mainMax,
          playerBlocksRef.current.main + totalHpGain
        );
        const nextPb = { ...playerBlocksRef.current, main: healedMain };
        playerBlocksRef.current = nextPb;
        setPlayerBlocks(nextPb);
        if (isLan) {
          lanClient.send({
            type: 'HEAL_DELTA',
            team: myLanTeam,
            lane: 'main',
            amount: totalHpGain,
            eventId: `gold_${Date.now().toString(36)}`,
          });
        }
        soundEngine.playCashChime();
        pushFloating(
          'player',
          `+$${totalCashGain} · +${totalHpGain} HP`,
          '#F5C84C',
          lang === 'id' ? 'KEYCAP EMAS!' : 'GOLD KEYCAP!'
        );
        pushFeed(
          lang === 'id'
            ? `Keycap Emas! +$${totalCashGain} Dana & +${totalHpGain} HP PCB Utama.`
            : `Gold Keycap! +$${totalCashGain} Cash & +${totalHpGain} Center PCB HP.`,
          'player'
        );
        return;
      }

      const nowPerf = performance.now();
      const isRedClipChain =
        lastCleanWordAtRef.current > 0 && nowPerf - lastCleanWordAtRef.current <= 1500;
      if (allPerfect) {
        lastCleanWordAtRef.current = nowPerf;
      }

      const card: WordCard = {
        uid: pkt.id,
        word: pkt.word,
        tier: pkt.word.length <= 4 ? 'short' : pkt.word.length <= 6 ? 'standard' : 'complex',
        enhancement: null,
        clip: null,
      };
      const defIsReady = Date.now() >= defenseCooldownUntilRef.current;
      const otherActiveWordsCount =
        remainingPackets.length + 1 + (defIsReady ? 1 : 0);
      const hasOtherGoldClip =
        serangSlotRef.current.card.clip === 'gold' ||
        (defIsReady && defenseSlotRef.current.card.clip === 'gold');
      const breakdown = computeWordScore({
        lane: 'MAIN',
        card,
        typingSeconds: elapsedSec,
        allPerfect,
        cleanStreak: cleanStreakRef.current,
        luckyCatStacks: luckyCatStacksRef.current,
        artisans: activeArtisansRef.current,
        defenseReady: defIsReady,
        sideSetupMultBonus: 0,
        otherActiveWordsCount,
        isRedClipChain,
        hasOtherGoldClip,
        characterId,
        deskmatId: isRankedFair ? undefined : playerDeskmat.id,
        blockLane: pkt.lane,
        allowCharPassives: effectiveSettings.allowCharPassives,
        shieldAmount: playerGuardRef.current,
        parryDmgBonus: parryDmgBonusRef.current,
        lang,
      });

      const cmPkt = contractModsRef.current;
      const lenMult =
        pkt.word.length >= 7
          ? cmPkt.longWordDmgMult
          : pkt.word.length <= 4
          ? cmPkt.shortWordDmgMult
          : 1.0;
      const finalDmg = Math.round(breakdown.finalDamage * lenMult);
      recentWordDamagesRef.current = [
        ...recentWordDamagesRef.current,
        finalDmg,
      ].slice(-JURUS_DAMAGE.avgCount);
      showDamageBreakdown({
        id: `db_${Date.now()}`,
        word: pkt.word,
        baseChips: breakdown.baseChips + breakdown.bonusChips,
        mult: Number(((breakdown.baseMult + breakdown.bonusMult) * breakdown.xMultProduct).toFixed(2)),
        speedBonus: breakdown.speedBonus,
        finalDamage: finalDmg,
        wpm: breakdown.wpmRaw,
        color: skin.vfx?.accentColor || skin.finisherColor,
        sourceTag: breakdown.notes.slice(0, 2).join(' · ') || undefined,
      });

      statsRef.current.wordsCompleted += 1;
      if (allPerfect) {
        statsRef.current.cleanWordsCompleted += 1;
      }
      recordEncounteredVocabWord(pkt.word, allPerfect);
      statsRef.current.wpmSamples.push(breakdown.wpmRaw);
      setLiveWpm(breakdown.wpmRaw);

      if (charBal.packetKillCash > 0) {
        setMatchCash((c) => c + charBal.packetKillCash);
      }

      if (breakdown.cashGain > 0) {
        setMatchCash((c) => c + breakdown.cashGain);
      }
      if (breakdown.notes.length > 0 || breakdown.cashGain > 0) {
        soundEngine.playSkillTriggerChain(breakdown.notes.length, breakdown.cashGain > 0);
      }
      if (breakdown.triggeredArtisanIndices.length > 0) {
        triggerSkillPulse(breakdown.triggeredArtisanIndices);
      }
      if (breakdown.healHp > 0) {
        const nextPb = {
          ...playerBlocksRef.current,
          main: Math.min(
            playerBlocksRef.current.mainMax,
            playerBlocksRef.current.main + breakdown.healHp
          ),
        };
        playerBlocksRef.current = nextPb;
        setPlayerBlocks(nextPb);
        if (isLan) {
          lanClient.send({
            type: 'HEAL_DELTA',
            team: myLanTeam,
            lane: 'main',
            amount: breakdown.healHp,
            eventId: `pkt_heal_${Date.now().toString(36)}`,
          });
        }
      }
      const hasKucingBegadang = activeArtisansRef.current.some(
        (a) => a.id === 'kucing_begadang'
      );
      if (hasKucingBegadang && allPerfect && cleanStreakRef.current >= 3 && cleanStreakRef.current % 3 === 0) {
        pushFloating(
          'player',
          lang === 'id' ? '+$2 · TINTA BUTA!' : '+$2 · BLIND INK!',
          '#FF91B5',
          lang === 'id' ? 'KUCING BEGADANG' : 'NIGHT OWL CAT'
        );
        if (isLan && effectiveSettings.allowDisruptions) {
          lanClient.send({
            type: 'PACKET_EVENT',
            lane: pkt.lane,
            kind: 'standard',
            word: pkt.word,
            damage: finalDmg,
            disruption: 'blind_spot',
          });
        }
      }

      if (Date.now() >= jurusCooldownUntilRef.current) {
        const clampedJurusMult = Math.min(1.6, cmPkt.jurusGainMult);
        setOverdrive((od) =>
          Math.min(100, od + Math.round(breakdown.overdriveGain * clampedJurusMult))
        );
      }

      spawnCounterShot(
        pkt.lane,
        pkt.word,
        finalDmg,
        breakdown.guardBreakMultiplier,
        pkt.kind === 'giant',
        false,
        'packet'
      );

      pushFeed(
        `${LANE_LABEL[pkt.lane][lang]}: ${pkt.word} -> ${finalDmg} DMG`,
        'player'
      );
    },
    [
      charBal.packetKillCash,
      characterId,
      effectiveSettings.allowCharPassives,
      effectiveSettings.allowDisruptions,
      handleStreakMilestoneCheck,
      isLan,
      isRankedFair,
      lang,
      mode,
      myLanTeam,
      playerDeskmat.id,
      pushFeed,
      pushFloating,
      recordEncounteredVocabWord,
      showDamageBreakdown,
      skin.finisherColor,
      skin.vfx?.accentColor,
      spawnCounterShot,
      triggerImpactFeel,
      triggerSkillPulse,
    ]
  );

  // Complete [1] SERANG Action Card (triggers 2.5s cooldown & bot-interceptable projectile)
  const completeSerangAction = useCallback(
    (slot: ActionCardSlot, hadTypo: boolean) => {
      lastWordCompletedAtRef.current = performance.now();
      typedBufferRef.current = '';
      manualFocusRef.current = null;
      setTypedBuffer('');
      setManualFocus(null);
      releaseActiveClaims();
      setCatBlockedCard(null);
      setCatPawLane((prev) => (prev ? null : prev));

      const macroCooldownDelta = activeArtisansRef.current.some(
        (a) => a.id === 'command_deck_overdrive'
      )
        ? -700
        : activeArtisansRef.current.some((a) => a.id === 'macro_pad_usb')
        ? -500
        : 0;
      const cdUntil =
        Date.now() +
        Math.max(
          900,
          SERANG_COOLDOWN_MS +
            contractModsRef.current.serangCooldownDeltaMs +
            deskmatMods.serangCooldownDeltaMs +
            macroCooldownDelta
        );
      serangCooldownUntilRef.current = cdUntil;
      setSerangCooldownUntil(cdUntil);

      // Rotate attack row across intact rival blocks (main -> left -> right)
      const rb = rivalBlocksRef.current;
      const intactLanes: SiegeLaneId[] = (['main', 'left', 'right'] as SiegeLaneId[]).filter((l) =>
        l === 'main' ? rb.main > 0 : l === 'left' ? rb.left > 0 : rb.right > 0
      );
      const targetLane =
        intactLanes.length > 0
          ? intactLanes[nextAttackLaneIdxRef.current % intactLanes.length]
          : 'main';
      nextAttackLaneIdxRef.current += 1;

      const elapsedSec = slot.startTimeMs
        ? Math.max(0.3, (Date.now() - slot.startTimeMs) / 1000)
        : 1.4;
      const allPerfect = !hadTypo;

      if (allPerfect) {
        cleanStreakRef.current += 1;
        setCleanStreak(cleanStreakRef.current);
        soundEngine.setComboTier(getComboTierInfo(cleanStreakRef.current).tier);
        luckyCatStacksRef.current += 1;
        handleStreakMilestoneCheck(cleanStreakRef.current);
      } else {
        cleanStreakRef.current = 0;
        setCleanStreak(0);
        soundEngine.setComboTier(0);
        luckyCatStacksRef.current = 0;
      }

      const nowPerf = performance.now();
      const isRedClipChain =
        lastCleanWordAtRef.current > 0 && nowPerf - lastCleanWordAtRef.current <= 1500;
      if (allPerfect) {
        lastCleanWordAtRef.current = nowPerf;
      }

      const defIsReady = Date.now() >= defenseCooldownUntilRef.current;
      const otherActiveWordsCount =
        enemyPacketsRef.current.length + (defIsReady ? 1 : 0);
      const hasOtherGoldClip =
        defIsReady && defenseSlotRef.current.card.clip === 'gold';

      const breakdown = computeWordScore({
        lane: 'MAIN',
        card: slot.card,
        typingSeconds: elapsedSec,
        allPerfect,
        cleanStreak: cleanStreakRef.current,
        luckyCatStacks: luckyCatStacksRef.current,
        artisans: activeArtisansRef.current,
        defenseReady: defIsReady,
        sideSetupMultBonus: 0,
        otherActiveWordsCount,
        isRedClipChain,
        hasOtherGoldClip,
        characterId,
        deskmatId: isRankedFair ? undefined : playerDeskmat.id,
        blockLane: targetLane,
        isSerangCard: true,
        allowCharPassives: effectiveSettings.allowCharPassives,
        shieldAmount: playerGuardRef.current,
        parryDmgBonus: parryDmgBonusRef.current,
        lang,
      });

      const cmSerang = contractModsRef.current;
      const lenMult =
        slot.card.word.length >= 7
          ? cmSerang.longWordDmgMult
          : slot.card.word.length <= 4
          ? cmSerang.shortWordDmgMult
          : 1.0;
      const finalDmg = Math.round(
        breakdown.finalDamage * cmSerang.serangDmgMult * lenMult
      );
      recentWordDamagesRef.current = [
        ...recentWordDamagesRef.current,
        finalDmg,
      ].slice(-JURUS_DAMAGE.avgCount);
      showDamageBreakdown({
        id: `db_${Date.now()}`,
        word: slot.card.word,
        baseChips: breakdown.baseChips + breakdown.bonusChips,
        mult: Number(((breakdown.baseMult + breakdown.bonusMult) * breakdown.xMultProduct).toFixed(2)),
        speedBonus: breakdown.speedBonus,
        finalDamage: finalDmg,
        wpm: breakdown.wpmRaw,
        color: skin.vfx?.accentColor || '#57DCE0',
        sourceTag: breakdown.notes.slice(0, 2).join(' · ') || undefined,
      });

      statsRef.current.wordsCompleted += 1;
      if (allPerfect) {
        statsRef.current.cleanWordsCompleted += 1;
      }
      recordEncounteredVocabWord(slot.card.word, allPerfect);
      statsRef.current.wpmSamples.push(breakdown.wpmRaw);
      setLiveWpm(breakdown.wpmRaw);
      if (Date.now() >= jurusCooldownUntilRef.current) {
        const clampedJurusMult = Math.min(1.6, cmSerang.jurusGainMult);
        setOverdrive((od) =>
          Math.min(100, od + Math.round(breakdown.overdriveGain * clampedJurusMult))
        );
      }

      if (breakdown.cashGain > 0) {
        setMatchCash((c) => c + breakdown.cashGain);
      }
      if (breakdown.notes.length > 0 || breakdown.cashGain > 0) {
        soundEngine.playSkillTriggerChain(breakdown.notes.length, breakdown.cashGain > 0);
      }
      if (breakdown.triggeredArtisanIndices.length > 0) {
        triggerSkillPulse(breakdown.triggeredArtisanIndices);
      }
      if (breakdown.healHp > 0) {
        const nextPb = {
          ...playerBlocksRef.current,
          main: Math.min(
            playerBlocksRef.current.mainMax,
            playerBlocksRef.current.main + breakdown.healHp
          ),
        };
        playerBlocksRef.current = nextPb;
        setPlayerBlocks(nextPb);
      }
      if (breakdown.guardGain > 0) {
        const nextG = Math.min(playerGuardCap, playerGuardRef.current + breakdown.guardGain);
        playerGuardRef.current = nextG;
        setPlayerGuard(nextG);
      }
      if (isLan && (breakdown.healHp > 0 || breakdown.guardGain > 0)) {
        const evId = `ser_${Date.now().toString(36)}`;
        if (breakdown.healHp > 0) {
          lanClient.send({
            type: 'HEAL_DELTA',
            team: myLanTeam,
            lane: 'main',
            amount: breakdown.healHp,
            eventId: evId,
          });
        }
        if (breakdown.guardGain > 0) {
          lanClient.send({
            type: 'SHIELD_ADD',
            team: myLanTeam,
            amount: breakdown.guardGain,
            overdrive: overdriveRef.current,
            eventId: `${evId}_s`,
          });
        }
      }

      if (
        (slot.card.enhancement === 'glass' && hadTypo && poronShieldRef.current <= 0) ||
        breakdown.ceramicShattered
      ) {
        soundEngine.playGlassShatter();
        setRoundDeck((d) => d.filter((c) => c.uid !== slot.card.uid));
      }

      if (breakdown.retriggerSideEffect) {
        pushFloating(
          'player',
          lang === 'id' ? 'TINTA BUTA!' : 'BLIND INK!',
          '#C084FC',
          lang === 'id' ? 'KLIP UNGU' : 'VIOLET CLIP'
        );
        if (isLan && effectiveSettings.allowDisruptions) {
          lanClient.send({
            type: 'PACKET_EVENT',
            lane: targetLane,
            kind: 'standard',
            word: slot.card.word,
            damage: finalDmg,
            disruption: 'blind_spot',
          });
        }
      }

      spawnCounterShot(
        targetLane,
        slot.card.word,
        finalDmg,
        breakdown.guardBreakMultiplier,
        false,
        false,
        'serang'
      );
      pushFeed(
        lang === 'id'
          ? `SERANG -> ${LANE_LABEL[targetLane][lang]}: ${finalDmg} DMG`
          : `ATTACK -> ${LANE_LABEL[targetLane][lang]}: ${finalDmg} DMG`,
        'player'
      );

      const used = getUsedFirstLetters('SERANG');
      const nextCard = pickUniqueCardFromPool(
        roundDeckRef.current,
        lang,
        league,
        used,
        'standard'
      );
      const nextSlot: ActionCardSlot = {
        kind: 'SERANG',
        card: nextCard,
        hadTypo: false,
        startTimeMs: null,
      };
      serangSlotRef.current = nextSlot;
      setSerangSlot(nextSlot);
    },
    [
      characterId,
      deskmatMods.serangCooldownDeltaMs,
      effectiveSettings.allowCharPassives,
      effectiveSettings.allowDisruptions,
      getUsedFirstLetters,
      handleStreakMilestoneCheck,
      isLan,
      isRankedFair,
      lang,
      league,
      myLanTeam,
      playerDeskmat.id,
      playerGuardCap,
      pushFeed,
      pushFloating,
      recordEncounteredVocabWord,
      releaseActiveClaims,
      showDamageBreakdown,
      skin.vfx?.accentColor,
      spawnCounterShot,
      triggerSkillPulse,
    ]
  );

  // Complete [2] TANGKIS Action Card (runs through computeWordScore for clips & enhancements)
  const completeDefenseAction = useCallback(
    (hadTypo: boolean) => {
      lastWordCompletedAtRef.current = performance.now();
      typedBufferRef.current = '';
      manualFocusRef.current = null;
      setTypedBuffer('');
      setManualFocus(null);
      releaseActiveClaims();
      setCatBlockedCard(null);
      setCatPawLane((prev) => (prev ? null : prev));

      const slot = defenseSlotRef.current;
      const elapsedSec = slot.startTimeMs
        ? Math.max(0.3, (Date.now() - slot.startTimeMs) / 1000)
        : 1.2;
      const allPerfect = !hadTypo;
      const nowPerf = performance.now();
      const isRedClipChain =
        lastCleanWordAtRef.current > 0 && nowPerf - lastCleanWordAtRef.current <= 1500;
      if (allPerfect) {
        cleanStreakRef.current += 1;
        setCleanStreak(cleanStreakRef.current);
        soundEngine.setComboTier(getComboTierInfo(cleanStreakRef.current).tier);
        luckyCatStacksRef.current += 1;
        lastCleanWordAtRef.current = nowPerf;
        handleStreakMilestoneCheck(cleanStreakRef.current);
      } else {
        cleanStreakRef.current = 0;
        setCleanStreak(0);
        soundEngine.setComboTier(0);
        luckyCatStacksRef.current = 0;
      }

      const breakdown = computeWordScore({
        lane: 'DEFENSE',
        card: slot.card,
        typingSeconds: elapsedSec,
        allPerfect,
        cleanStreak: cleanStreakRef.current,
        luckyCatStacks: luckyCatStacksRef.current,
        artisans: activeArtisansRef.current,
        otherActiveWordsCount: enemyPacketsRef.current.length + 1,
        isRedClipChain,
        hasOtherGoldClip: serangSlotRef.current.card.clip === 'gold',
        defenseReady: true,
        sideSetupMultBonus: 0,
        characterId,
        deskmatId: isRankedFair ? undefined : playerDeskmat.id,
        blockLane: 'main',
        allowCharPassives: effectiveSettings.allowCharPassives,
        shieldAmount: playerGuardRef.current,
        parryDmgBonus: parryDmgBonusRef.current,
        lang,
      });

      statsRef.current.wordsCompleted += 1;
      if (allPerfect) {
        statsRef.current.cleanWordsCompleted += 1;
      }
      recordEncounteredVocabWord(slot.card.word, allPerfect);
      statsRef.current.wpmSamples.push(breakdown.wpmRaw);
      setLiveWpm(breakdown.wpmRaw);

      const shieldGrant =
        Math.round(playerCapBlock.mainMax * 0.3) +
        (hasHolee ? 10 : 0) +
        breakdown.guardGain;
      const nextGuardVal = Math.min(playerGuardCap, playerGuardRef.current + shieldGrant);
      playerGuardRef.current = nextGuardVal;
      setPlayerGuard(nextGuardVal);

      if (breakdown.cashGain > 0) {
        setMatchCash((c) => c + breakdown.cashGain);
      }
      if (breakdown.notes.length > 0 || breakdown.cashGain > 0) {
        soundEngine.playSkillTriggerChain(breakdown.notes.length, breakdown.cashGain > 0);
      }
      if (breakdown.triggeredArtisanIndices.length > 0) {
        triggerSkillPulse(breakdown.triggeredArtisanIndices);
      }
      if (breakdown.healHp > 0) {
        const nextPb = {
          ...playerBlocksRef.current,
          main: Math.min(
            playerBlocksRef.current.mainMax,
            playerBlocksRef.current.main + breakdown.healHp
          ),
        };
        playerBlocksRef.current = nextPb;
        setPlayerBlocks(nextPb);
      }
      if (isLan) {
        const evId = `def_${Date.now().toString(36)}`;
        if (breakdown.healHp > 0) {
          lanClient.send({
            type: 'HEAL_DELTA',
            team: myLanTeam,
            lane: 'main',
            amount: breakdown.healHp,
            eventId: evId,
          });
        }
        lanClient.send({
          type: 'SHIELD_ADD',
          team: myLanTeam,
          amount: shieldGrant,
          overdrive: overdriveRef.current,
          eventId: `${evId}_s`,
        });
      }

      if (
        (slot.card.enhancement === 'glass' && hadTypo && poronShieldRef.current <= 0) ||
        breakdown.ceramicShattered
      ) {
        soundEngine.playGlassShatter();
        setRoundDeck((d) => d.filter((c) => c.uid !== slot.card.uid));
      }

      setActiveDisruptions((prev) => prev.slice(1));
      const imUntil = Date.now() + DISRUPTION_TIMERS.immunityMs;
      immunityUntilRef.current = imUntil;
      setImmunityUntil(imUntil);

      if (breakdown.retriggerSideEffect) {
        pushFloating(
          'player',
          lang === 'id' ? 'TINTA BUTA!' : 'BLIND INK!',
          '#C084FC',
          lang === 'id' ? 'KLIP UNGU' : 'VIOLET CLIP'
        );
        if (isLan && effectiveSettings.allowDisruptions) {
          lanClient.send({
            type: 'PACKET_EVENT',
            lane: 'main',
            kind: 'standard',
            word: slot.card.word,
            damage: 24,
            disruption: 'blind_spot',
          });
        }
      }

      const criticalPackets = enemyPacketsRef.current.filter(
        (p) => p.progress >= 0.75 && p.kind !== 'gold_keycap'
      );

      const isParry = criticalPackets.length > 0;
      if (isParry) {
        triggerImpactFeel('TANGKIS');
        const hasGasketPoron = activeArtisansRef.current.some(
          (a) => a.id === 'gasket_mount_poron'
        );
        const reflectRatio =
          charBal.parryReflectRatio +
          contractModsRef.current.parryReflectBonus +
          (hasGasketPoron ? 0.1 : 0);
        const hasHolyPanda = activeArtisansRef.current.some((a) => a.id === 'holy_panda');
        const hasTactilePanda = activeArtisansRef.current.some(
          (a) => a.id === 'tactile_panda_raw'
        );
        if (hasHolyPanda) {
          parryDmgBonusRef.current += 12;
        } else if (hasTactilePanda) {
          parryDmgBonusRef.current += 8;
        }
        const critIds = new Set(criticalPackets.map((p) => p.id));
        setEnemyPackets((prev) =>
          prev
            .filter((p) => !critIds.has(p.id))
            .map((p) => ({ ...p, progress: Math.max(0.04, p.progress - 0.35) }))
        );
        soundEngine.playParryRing();
        statsRef.current.parries += 1;

        for (const crit of criticalPackets) {
          const reflected = Math.max(12, Math.round(crit.damage * reflectRatio));
          spawnCounterShot(
            crit.lane,
            `${lang === 'id' ? 'PANTUL' : 'REFLECT'} ${crit.word}`,
            reflected,
            1.35,
            false,
            true,
            'reflect'
          );
        }
        pushFloating(
          'player',
          lang === 'id' ? 'TANGKIS BALIK!' : 'COUNTER PARRY!',
          '#8CCF8A',
          lang === 'id'
            ? `+${JURUS_GAUGE.parryBonus}% JRS · CD 3.5s`
            : `+${JURUS_GAUGE.parryBonus}% ULT · 3.5s CD`
        );
        pushFeed(
          lang === 'id'
            ? `TANGKIS BALIK! ${criticalPackets.length} paket dipantulkan! (+${JURUS_GAUGE.parryBonus}% Jurus, CD 3.5s)`
            : `COUNTER PARRY! Reflected ${criticalPackets.length} packet(s)! (+${JURUS_GAUGE.parryBonus}% Ult, 3.5s CD)`,
          'parry'
        );
      } else {
        setEnemyPackets((prev) =>
          prev.map((p) => ({ ...p, progress: Math.max(0.04, p.progress - 0.35) }))
        );
        soundEngine.playGuardClank();
        pushFloating(
          'player',
          lang === 'id'
            ? `+${shieldGrant} TAMENG · MUNDUR 35%`
            : `+${shieldGrant} SHIELD · KNOCKBACK 35%`,
          '#8CCF8A'
        );
        pushFeed(
          lang === 'id'
            ? `Tangkis: +${shieldGrant} Tameng & paket mundur 35%.`
            : `Shield: +${shieldGrant} & knocked packets back 35%.`,
          'parry'
        );
      }

      const nowMs = Date.now();
      if (nowMs >= jurusCooldownUntilRef.current) {
        const clampedJurusMult = Math.min(1.6, contractModsRef.current.jurusGainMult);
        const odGain =
          Math.round(breakdown.overdriveGain * clampedJurusMult) +
          (isParry ? JURUS_GAUGE.parryBonus : 0);
        setOverdrive((od) => Math.min(100, od + odGain));
      }
      const defCdMs = isParry ? TANGKIS_PARRY_COOLDOWN_MS : TANGKIS_COOLDOWN_MS;
      const defUntil = nowMs + defCdMs;
      defenseCooldownUntilRef.current = defUntil;
      setDefenseCooldownUntil(defUntil);
      setDefenseCooldownDurationMs(defCdMs);
      setNowTick(nowMs);

      const used = getUsedFirstLetters('TANGKIS');
      const nextDef = pickUniqueCardFromPool(roundDeckRef.current, lang, league, used, 'short');
      const nextDefSlot: ActionCardSlot = {
        kind: 'TANGKIS',
        card: nextDef,
        hadTypo: false,
        startTimeMs: null,
      };
      defenseSlotRef.current = nextDefSlot;
      setDefenseSlot(nextDefSlot);
    },
    [
      charBal.parryReflectRatio,
      characterId,
      effectiveSettings.allowCharPassives,
      effectiveSettings.allowDisruptions,
      getUsedFirstLetters,
      handleStreakMilestoneCheck,
      hasHolee,
      isLan,
      isRankedFair,
      lang,
      league,
      myLanTeam,
      playerCapBlock.mainMax,
      playerDeskmat.id,
      playerGuardCap,
      pushFeed,
      pushFloating,
      recordEncounteredVocabWord,
      releaseActiveClaims,
      spawnCounterShot,
      triggerImpactFeel,
      triggerSkillPulse,
    ]
  );

  // Acak Kata [SPACE] with unique first-letter guarantees across active cards
  const handleFlushDeck = useCallback(() => {
    if (
      flushesLeft <= 0 ||
      roundFinishedRef.current ||
      isPausedRef.current ||
      isBuyPhaseRef.current ||
      stageModeRef.current !== 'combat'
    ) {
      return;
    }
    if (activeBossBlindRef.current === 'rattling_spacebar') {
      if (matchCashRef.current < 2) {
        soundEngine.playTypo();
        return;
      }
      setMatchCash((c) => c - 2);
    }

    soundEngine.playKeystroke(2);
    setFlushesLeft((f) => f - 1);
    typedBufferRef.current = '';
    manualFocusRef.current = null;
    setTypedBuffer('');
    setManualFocus(null);
    releaseActiveClaims();

    if (activeArtisansRef.current.some((a) => a.id === 'tanker_brass_build')) {
      const nextPb = {
        ...playerBlocksRef.current,
        main: Math.min(playerBlocksRef.current.mainMax, playerBlocksRef.current.main + 12),
      };
      playerBlocksRef.current = nextPb;
      setPlayerBlocks(nextPb);
      pushFloating('player', '+12 HP PCB', '#F5C84C', 'TANKER BRASS');
      if (isLan) {
        lanClient.send({
          type: 'HEAL_DELTA',
          team: myLanTeam,
          lane: 'main',
          amount: 12,
          eventId: `flush_${Date.now().toString(36)}`,
        });
      }
    }

    if (activeArtisansRef.current.some((a) => a.id === 'stabilizer_krytox')) {
      const nextGuardVal = Math.min(playerGuardCap, playerGuardRef.current + 15);
      playerGuardRef.current = nextGuardVal;
      setPlayerGuard(nextGuardVal);
      pushFloating('player', '+15 TAMENG', '#57DCE0', 'KRYTOX STAB');
      if (isLan) {
        lanClient.send({
          type: 'SHIELD_ADD',
          team: myLanTeam,
          amount: 15,
          overdrive: overdriveRef.current,
          eventId: `flush_s_${Date.now().toString(36)}`,
        });
      }
    }

    setEnemyPackets((prev) =>
      prev.map((p) => ({ ...p, progress: Math.max(0.03, p.progress - 0.12) }))
    );

    const used = new Set<string>();
    for (const p of enemyPacketsRef.current) {
      if (p.word[0]) used.add(p.word[0].toUpperCase());
    }
    const nextSerang = pickUniqueCardFromPool(roundDeckRef.current, lang, league, used, 'standard');
    used.add(nextSerang.word[0].toUpperCase());
    const nextTangkis = pickUniqueCardFromPool(roundDeckRef.current, lang, league, used, 'short');

    const sSlot: ActionCardSlot = {
      kind: 'SERANG',
      card: nextSerang,
      hadTypo: false,
      startTimeMs: null,
    };
    const dSlot: ActionCardSlot = {
      kind: 'TANGKIS',
      card: nextTangkis,
      hadTypo: false,
      startTimeMs: null,
    };
    serangSlotRef.current = sSlot;
    defenseSlotRef.current = dSlot;
    setSerangSlot(sSlot);
    setDefenseSlot(dSlot);
  }, [flushesLeft, isLan, lang, league, myLanTeam, playerGuardCap, pushFloating, releaseActiveClaims]);

  // Unified dynamic prefix matching targets (skips P2-locked packets in 2v2, respects cooldowns & cat paw)
  const matchingSet = useMemo(() => {
    const prefix = typedBuffer;
    const focus = manualFocus;
    const serangReady = nowTick >= serangCooldownUntil;
    const catSerangBlocked = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'SERANG';
    const catTangkisBlocked = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'TANGKIS';

    const pktMatches =
      focus !== null
        ? []
        : enemyPackets
            .filter((p) => p.lockedBy !== 'P2' && (prefix ? p.word.startsWith(prefix) : false))
            .sort((a, b) => b.progress - a.progress);

    const serangMatches =
      serangReady &&
      !catSerangBlocked &&
      (focus === null || focus === 'SERANG') &&
      (prefix ? serangSlot.card.word.startsWith(prefix) : focus === 'SERANG');

    const tangkisMatches =
      nowTick >= defenseCooldownUntil &&
      !catTangkisBlocked &&
      (focus === null || focus === 'TANGKIS') &&
      (prefix ? defenseSlot.card.word.startsWith(prefix) : focus === 'TANGKIS');

    return {
      packetIds: new Set(pktMatches.map((p) => p.id)),
      topPacket: pktMatches[0] ?? null,
      serangMatches,
      tangkisMatches,
      matchCount:
        pktMatches.length + (serangMatches ? 1 : 0) + (tangkisMatches ? 1 : 0),
    };
  }, [
    activeBossBlind,
    catBlockedCard,
    defenseCooldownUntil,
    defenseSlot.card.word,
    enemyPackets,
    manualFocus,
    nowTick,
    serangCooldownUntil,
    serangSlot.card.word,
    typedBuffer,
  ]);

  const targetLockLabel = useMemo(() => {
    if (manualFocus === 'SERANG') {
      return `${lang === 'id' ? 'SERANG' : 'ATTACK'} (${serangSlot.card.word})`;
    }
    if (manualFocus === 'TANGKIS') {
      return `${lang === 'id' ? 'TANGKIS' : 'PARRY'} (${defenseSlot.card.word})`;
    }
    if (!typedBuffer) return null;
    if (matchingSet.topPacket) {
      const rowNum = LANE_ORDER.indexOf(matchingSet.topPacket.lane) + 1;
      return `${matchingSet.topPacket.word} (${lang === 'id' ? 'Baris' : 'Lane'} ${rowNum})`;
    }
    if (matchingSet.serangMatches) {
      return `${lang === 'id' ? 'SERANG' : 'ATTACK'} (${serangSlot.card.word})`;
    }
    if (matchingSet.tangkisMatches) {
      return `${lang === 'id' ? 'TANGKIS' : 'PARRY'} (${defenseSlot.card.word})`;
    }
    return null;
  }, [
    defenseSlot.card.word,
    lang,
    manualFocus,
    matchingSet,
    serangSlot.card.word,
    typedBuffer,
  ]);

  const hasCriticalPacket = useMemo(
    () => enemyPackets.some((p) => p.kind !== 'gold_keycap' && p.progress >= 0.75),
    [enemyPackets]
  );

  // Highlight next valid key(s) on Player Keyboard
  const targetLetters = useMemo(() => {
    const out: string[] = [];
    const idx = typedBuffer.length;
    const serangReady = nowTick >= serangCooldownUntil;
    const catSerangBlocked = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'SERANG';
    const catTangkisBlocked = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'TANGKIS';

    if (idx === 0 && manualFocus === null) {
      const myId = lanClient.getPlayerId();
      enemyPackets.forEach((p) => {
        if (p.lockedBy !== 'P2' && (!p.claimedById || p.claimedById === myId) && p.word[0]) {
          out.push(p.word[0]);
        }
      });
      if (serangReady && !catSerangBlocked && serangSlot.card.word[0]) {
        out.push(serangSlot.card.word[0]);
      }
      if (nowTick >= defenseCooldownUntil && !catTangkisBlocked && defenseSlot.card.word[0]) {
        out.push(defenseSlot.card.word[0]);
      }
    } else {
      if (matchingSet.serangMatches && serangSlot.card.word[idx]) {
        out.push(serangSlot.card.word[idx]);
      }
      if (matchingSet.tangkisMatches && defenseSlot.card.word[idx]) {
        out.push(defenseSlot.card.word[idx]);
      }
      enemyPackets.forEach((p) => {
        if (matchingSet.packetIds.has(p.id) && p.word[idx]) {
          out.push(p.word[idx]);
        }
      });
    }
    return Array.from(new Set(out));
  }, [
    activeBossBlind,
    catBlockedCard,
    defenseCooldownUntil,
    defenseSlot.card.word,
    enemyPackets,
    manualFocus,
    matchingSet,
    nowTick,
    serangCooldownUntil,
    serangSlot.card.word,
    typedBuffer.length,
  ]);

  const processCombatLetter = useCallback(
    (ch: string, isFromBuffer = false) => {
      const curBuf = typedBufferRef.current;
      const focus = manualFocusRef.current;
      const nextBuf = curBuf + ch;
      if (!isFromBuffer) {
        statsRef.current.totalKeystrokes += 1;
      }

      type Candidate =
        | { kind: 'packet'; word: string; pkt: EnemySiegePacket }
        | { kind: 'SERANG'; word: string; slot: ActionCardSlot }
        | { kind: 'TANGKIS'; word: string; slot: ActionCardSlot };

      const serangReady = Date.now() >= serangCooldownUntilRef.current;
      const catSerangBlocked =
        activeBossBlindRef.current === 'cat_on_keeb' && catBlockedCard === 'SERANG';
      const catTangkisBlocked =
        activeBossBlindRef.current === 'cat_on_keeb' && catBlockedCard === 'TANGKIS';

      const pool: Candidate[] = [];
      if (focus === null) {
        const myId = lanClient.getPlayerId();
        const sortedPkts = [...enemyPacketsRef.current]
          .filter(
            (p) =>
              p.lockedBy !== 'P2' &&
              (!p.claimedById || p.claimedById === myId)
          )
          .sort((a, b) => b.progress - a.progress);
        for (const pkt of sortedPkts) {
          pool.push({ kind: 'packet', word: pkt.word, pkt });
        }
      }
      if ((focus === null || focus === 'SERANG') && serangReady && !catSerangBlocked) {
        pool.push({
          kind: 'SERANG',
          word: serangSlotRef.current.card.word,
          slot: serangSlotRef.current,
        });
      }
      if (
        (focus === null || focus === 'TANGKIS') &&
        Date.now() >= defenseCooldownUntilRef.current &&
        !catTangkisBlocked
      ) {
        pool.push({
          kind: 'TANGKIS',
          word: defenseSlotRef.current.card.word,
          slot: defenseSlotRef.current,
        });
      }

      const matches = pool.filter((c) => c.word.startsWith(nextBuf));

      if (matches.length === 0) {
        // 80ms Input Buffer: if a key arrives within 80ms after word completion, queue cleanly so first letter is never dropped!
        const nowPerf = performance.now();
        if (!isFromBuffer && curBuf.length === 0 && nowPerf - lastWordCompletedAtRef.current <= 80) {
          queuedBufferKeyRef.current = { ch, expiresAt: nowPerf + 80 };
          return;
        }
        // Record typo telemetry for Match History & Error Reflection
        let expectedTargetWord: string | null = null;
        let expectedChar: string | null = null;
        if (curBuf.length > 0) {
          const cand = pool.find((c) => c.word.startsWith(curBuf) && c.word.length > curBuf.length);
          if (cand) {
            expectedTargetWord = cand.word;
            expectedChar = cand.word[curBuf.length];
          }
        } else if (focus === 'SERANG' && serangSlotRef.current.card.word[0]) {
          expectedTargetWord = serangSlotRef.current.card.word;
          expectedChar = expectedTargetWord[0];
        } else if (focus === 'TANGKIS' && defenseSlotRef.current.card.word[0]) {
          expectedTargetWord = defenseSlotRef.current.card.word;
          expectedChar = expectedTargetWord[0];
        }
        if (expectedTargetWord && expectedChar) {
          const normExp = expectedChar.toUpperCase();
          const normTyped = ch.toUpperCase();
          matchMissedWordsRef.current[expectedTargetWord] =
            (matchMissedWordsRef.current[expectedTargetWord] ?? 0) + 1;
          matchMissedTargetCharsRef.current[normExp] =
            (matchMissedTargetCharsRef.current[normExp] ?? 0) + 1;
          const pairKey = `${normExp}->${normTyped}`;
          matchMissedKeyPairsRef.current[pairKey] =
            (matchMissedKeyPairsRef.current[pairKey] ?? 0) + 1;
        }

        setLastTypoChar(ch);
        if (lastTypoTimerRef.current) clearTimeout(lastTypoTimerRef.current);
        lastTypoTimerRef.current = setTimeout(() => {
          setLastTypoChar(null);
        }, 280);
        if (poronShieldRef.current > 0) {
          poronShieldRef.current -= 1;
          soundEngine.playGuardClank();
        } else {
          const nowMs = Date.now();
          const inTypoIFrame = nowMs < typoIFrameUntilRef.current;
          if (!inTypoIFrame) {
            typoIFrameUntilRef.current = nowMs + TYPO_IFRAME_MS;
            const brokenStreak = cleanStreakRef.current;
            cleanStreakRef.current = 0;
            setCleanStreak(0);
            soundEngine.setComboTier(0);
            luckyCatStacksRef.current = 0;
            if (brokenStreak >= 3) {
              const csId = `cs_${nowMs}_${Math.random().toString(36).slice(2, 5)}`;
              setComboShatter({ id: csId, count: brokenStreak });
              setComboColdShatter(true);
              soundEngine.playComboShatter(brokenStreak);
              soundEngine.triggerComboBreakDip();
              setTimeout(() => {
                setComboShatter((prev) => (prev?.id === csId ? null : prev));
              }, 640);
              setTimeout(() => {
                setComboColdShatter(false);
              }, 360);
              pushFeed(
                lang === 'id'
                  ? `Kombo ${brokenStreak}x pecah karena salah ketik!`
                  : `${brokenStreak}x combo shattered on typo!`,
                'disruption'
              );
            } else {
              soundEngine.playTypo();
            }
            if (curBuf.length > 0) {
              setEnemyPackets((prev) =>
                prev.map((p) => (p.word.startsWith(curBuf) ? { ...p, hadTypo: true } : p))
              );
              if (serangSlotRef.current.card.word.startsWith(curBuf)) {
                setSerangSlot((s) => ({ ...s, hadTypo: true }));
              }
              if (defenseSlotRef.current.card.word.startsWith(curBuf)) {
                setDefenseSlot((s) => ({ ...s, hadTypo: true }));
              }
            }
            if (
              activeDisruptionsRef.current.some((d) => d.type === 'overheat') ||
              activeBossBlindRef.current === 'overheat_boss'
            ) {
              applyDamageToPlayerBlock('main', 4);
              if (nowMs >= jurusCooldownUntilRef.current) {
                setOverdrive((od) => Math.max(0, od - JURUS_GAUGE.overheatTypoPenalty));
              }
            }
            const hasTempest = activeArtisansRef.current.some((a) => a.id === 'tempest_tape');
            const hasPoppy = activeArtisansRef.current.some(
              (a) => a.id === 'poppy_acoustic_board'
            );
            if (hasTempest && !hasPoppy) {
              phaseTypoCountRef.current += 1;
              if (phaseTypoCountRef.current === 3 && !tempestTriggeredPhaseRef.current) {
                tempestTriggeredPhaseRef.current = true;
                applyDamageToPlayerBlock('main', 6);
                pushFeed(
                  lang === 'id'
                    ? 'Risiko Tempest Tape! 3 typo di fase ini (-6 HP PCB).'
                    : 'Tempest Tape Risk! 3rd typo this phase (-6 PCB HP).',
                  'disruption'
                );
              }
            }
          }
        }
        return;
      }

      // Valid prefix keystroke (1 normal keystroke per visible letter — never swallowed!)
      queuedBufferKeyRef.current = null;
      if (lastTypoTimerRef.current) {
        clearTimeout(lastTypoTimerRef.current);
        lastTypoTimerRef.current = null;
      }
      setLastTypoChar(null);
      statsRef.current.correctKeystrokes += 1;
      soundEngine.playKeystroke(nextBuf.length - 1);

      const nowMs = Date.now();
      if (curBuf.length === 0) {
        const matchPktIds = new Set(
          matches
            .filter((m): m is Extract<Candidate, { kind: 'packet' }> => m.kind === 'packet')
            .map((m) => m.pkt.id)
        );
        if (matchPktIds.size > 0) {
          setEnemyPackets((prev) =>
            prev.map((p) =>
              matchPktIds.has(p.id) ? { ...p, startTimeMs: p.startTimeMs ?? nowMs } : p
            )
          );
        }
        if (matches.some((m) => m.kind === 'SERANG')) {
          setSerangSlot((s) => ({ ...s, startTimeMs: s.startTimeMs ?? nowMs }));
        }
        if (matches.some((m) => m.kind === 'TANGKIS')) {
          setDefenseSlot((s) => ({ ...s, startTimeMs: s.startTimeMs ?? nowMs }));
        }
      }

      if (isLan) {
        const matchedServerPkt = matches.find(
          (m): m is Extract<Candidate, { kind: 'packet' }> =>
            m.kind === 'packet' && Boolean(m.pkt.serverPacketId)
        );
        if (matchedServerPkt?.pkt.serverPacketId) {
          const sId = matchedServerPkt.pkt.serverPacketId;
          if (claimedServerPacketIdRef.current !== sId) {
            if (claimedServerPacketIdRef.current) {
              lanClient.send({
                type: 'RELEASE_CLAIM',
                packetId: claimedServerPacketIdRef.current,
              });
            }
            claimedServerPacketIdRef.current = sId;
            lanClient.send({
              type: 'CLAIM',
              packetId: sId,
              word: matchedServerPkt.pkt.word,
              slotIndex: lanRoom?.mySlotIndex ?? 0,
              team: myLanTeam,
            });
          }
        }
      }

      if (is2v2) {
        const matchedCenter = matches.find(
          (m): m is Extract<Candidate, { kind: 'packet' }> =>
            m.kind === 'packet' && m.pkt.lane === 'main'
        );
        if (matchedCenter) {
          const lockWord = matchedCenter.pkt.word;
          if (p1LockedCenterWordRef.current !== lockWord) {
            p1LockedCenterWordRef.current = lockWord;
            setEnemyPackets((prev) =>
              prev.map((p) =>
                p.id === matchedCenter.pkt.id
                  ? { ...p, lockedBy: 'P1' }
                  : p.lockedBy === 'P1'
                  ? { ...p, lockedBy: null }
                  : p
              )
            );
            if (mode === 'lan_2v2') {
              lanClient.send({ type: 'PACKET_LOCK', word: lockWord, lockedBy: 'P1' });
            }
          }
        }
      }

      const primary = matches[0];
      const sparkAccent = skin.vfx?.accentColor || '#57DCE0';
      if (primary.kind === 'packet') {
        const beamColor = primary.pkt.kind === 'gold_keycap' ? '#F5C84C' : sparkAccent;
        triggerCardPop(primary.pkt.id);
        emitSpark(beamColor, primary.pkt.lane);
        emitKeyLaser(beamColor, {
          kind: 'packet',
          pktId: primary.pkt.id,
          lane: primary.pkt.lane,
          progress: primary.pkt.progress,
        });
      } else {
        const beamColor = primary.kind === 'SERANG' ? sparkAccent : '#8CCF8A';
        triggerCardPop(primary.kind);
        emitSpark(beamColor, 'dock');
        emitKeyLaser(beamColor, { kind: 'dock', actionKind: primary.kind });
      }

      const exact = matches.find((m) => m.word === nextBuf);
      if (exact) {
        if (exact.kind === 'packet') {
          completeEnemyPacket(exact.pkt, exact.pkt.hadTypo);
        } else if (exact.kind === 'SERANG') {
          completeSerangAction(exact.slot, exact.slot.hadTypo);
        } else {
          completeDefenseAction(exact.slot.hadTypo);
        }
        return;
      }

      typedBufferRef.current = nextBuf;
      setTypedBuffer(nextBuf);
    },
    [
      applyDamageToPlayerBlock,
      catBlockedCard,
      completeDefenseAction,
      completeEnemyPacket,
      completeSerangAction,
      emitKeyLaser,
      emitSpark,
      is2v2,
      isLan,
      lanRoom?.mySlotIndex,
      lang,
      mode,
      myLanTeam,
      pushFeed,
      skin.vfx?.accentColor,
      triggerCardPop,
    ]
  );

  // Flush queued 80ms buffered first-letter once updated packets/cards commit
  useEffect(() => {
    const q = queuedBufferKeyRef.current;
    if (!q) return;
    if (performance.now() > q.expiresAt) {
      queuedBufferKeyRef.current = null;
      return;
    }
    queuedBufferKeyRef.current = null;
    processCombatLetter(q.ch, true);
  }, [enemyPackets, serangSlot, defenseSlot, processCombatLetter]);

  useEffect(() => {
    return () => {
      if (lastTypoTimerRef.current) {
        clearTimeout(lastTypoTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isPaused) {
      setShowSurrenderConfirm(false);
      setEarlySurrenderWarning(false);
      return;
    }
    pushModal('arena-pause-modal');
    return () => popModal('arena-pause-modal');
  }, [isPaused]);

  const openSurrenderConfirm = useCallback(() => {
    const elapsedSec = Math.floor((Date.now() - matchStartTimeRef.current) / 1000);
    const totalWords =
      stageHistoryRef.current.reduce((s, r) => s + r.wordsCompleted, 0) +
      statsRef.current.wordsCompleted;
    const totalDmg =
      stageHistoryRef.current.reduce((s, r) => s + r.damageDealt, 0) +
      statsRef.current.damageDealt;
    setEarlySurrenderWarning(elapsedSec < 20 && totalWords < 5 && totalDmg < 150);
    setShowSurrenderConfirm(true);
  }, []);

  const handleCombatBackspace = useCallback(() => {
    if (typedBufferRef.current.length > 0) {
      const shortened = typedBufferRef.current.slice(0, -1);
      typedBufferRef.current = shortened;
      setTypedBuffer(shortened);
      if (shortened.length === 0) {
        releaseActiveClaims();
      }
    } else {
      manualFocusRef.current = null;
      setManualFocus(null);
    }
  }, [releaseActiveClaims]);

  // Global Keyboard Combat Input + TAB Quickbuy + ENTER Jurus + ESC Pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        isBuyPhaseRef.current ||
        stageModeRef.current !== 'combat' ||
        inspectedSkill ||
        isTextInputElement(document.activeElement)
      ) {
        return;
      }

      if (isPaused) {
        if (!isTopModal('arena-pause-modal')) return;
        const isOneKey = e.key === '1' || e.code === 'Digit1' || e.code === 'Numpad1';
        const isTwoKey = e.key === '2' || e.code === 'Digit2' || e.code === 'Numpad2';
        const isThreeKey = e.key === '3' || e.code === 'Digit3' || e.code === 'Numpad3';
        const isFourKey = e.key === '4' || e.code === 'Digit4' || e.code === 'Numpad4';
        if (showSurrenderConfirmRef.current || showSurrenderConfirm) {
          if (isOneKey || e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            setIsPaused(false);
            surrenderMatch();
          } else if (isTwoKey || e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            soundEngine.playKeystroke(1);
            setShowSurrenderConfirm(false);
          }
          return;
        }
        if (e.key === 'Escape' || isOneKey || e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          soundEngine.playKeystroke(2);
          setIsPaused(false);
        } else if (isThreeKey) {
          e.preventDefault();
          e.stopPropagation();
          soundEngine.playKeystroke(0);
          onRestartMatch();
        } else if (isFourKey) {
          e.preventDefault();
          e.stopPropagation();
          soundEngine.playKeystroke(0);
          openSurrenderConfirm();
        }
        return;
      }

      if (anyModalOpen()) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        setIsPaused(true);
        return;
      }

      if (
        roundFinishedRef.current ||
        readyCountdownRef.current ||
        shopTransitionBannerRef.current ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }

      // TAB = Mid-battle Quickbuy Pinned Item
      if (e.key === 'Tab') {
        e.preventDefault();
        executeQuickbuy();
        return;
      }

      // Space = Acak Kata
      if (e.key === ' ') {
        e.preventDefault();
        handleFlushDeck();
        return;
      }

      // Enter triggers Jurus immediately when 100% ready & not cooling down
      if (
        e.key === 'Enter' &&
        overdriveRef.current >= 100 &&
        Date.now() >= jurusCooldownUntilRef.current
      ) {
        e.preventDefault();
        activateJurusUltimate();
        return;
      }

      // Quick Action Override [1] SERANG, [2] TANGKIS
      if (
        (e.key === '1' || e.code === 'Digit1' || e.code === 'Numpad1') &&
        activeBossBlindRef.current !== 'the_coda' &&
        Date.now() >= serangCooldownUntilRef.current &&
        !(activeBossBlindRef.current === 'cat_on_keeb' && catBlockedCard === 'SERANG')
      ) {
        e.preventDefault();
        typedBufferRef.current = '';
        manualFocusRef.current = 'SERANG';
        setTypedBuffer('');
        setManualFocus('SERANG');
        releaseActiveClaims();
        soundEngine.playKeystroke(1);
        return;
      }
      if (
        (e.key === '2' || e.code === 'Digit2' || e.code === 'Numpad2') &&
        Date.now() >= defenseCooldownUntilRef.current &&
        activeBossBlindRef.current !== 'the_coda' &&
        !(activeBossBlindRef.current === 'cat_on_keeb' && catBlockedCard === 'TANGKIS')
      ) {
        e.preventDefault();
        typedBufferRef.current = '';
        manualFocusRef.current = 'TANGKIS';
        setTypedBuffer('');
        setManualFocus('TANGKIS');
        releaseActiveClaims();
        soundEngine.playKeystroke(1);
        return;
      }

      if (isLan && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === 'F1') {
          e.preventDefault();
          sendLanEmote('gg');
          return;
        }
        if (e.key === 'F2') {
          e.preventDefault();
          sendLanEmote('fast');
          return;
        }
        if (e.key === 'F3') {
          e.preventDefault();
          sendLanEmote('ouch');
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          sendLanEmote('wink');
          return;
        }
      }

      // Backspace deletes 1 char from typedBuffer or releases manualFocus at 0
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleCombatBackspace();
        return;
      }

      if (!/^[a-zA-Z]$/.test(e.key)) return;
      e.preventDefault();
      const ch = e.key.toUpperCase();
      flashKey(ch, 'player');

      if (isLan) {
        lanClient.send({ type: 'KEY_TAP', key: ch });
      }

      processCombatLetter(ch, false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activateJurusUltimate,
    catBlockedCard,
    executeQuickbuy,
    flashKey,
    handleCombatBackspace,
    handleFlushDeck,
    inspectedSkill,
    is2v2,
    isLan,
    isPaused,
    mode,
    onQuitToMenu,
    onRestartMatch,
    openSurrenderConfirm,
    processCombatLetter,
    releaseActiveClaims,
    sendLanEmote,
    showSurrenderConfirm,
    surrenderMatch,
  ]);

  const mobileCombatTyping = useMobileTypingInput({
    enabled:
      stageMode === 'combat' &&
      !isBuyPhase &&
      !isPaused &&
      !inspectedSkill &&
      !roundFinishedRef.current &&
      !anyModalOpen() &&
      mobileInputMode === 'os',
    onChar: (ch) => {
      if (
        roundFinishedRef.current ||
        isPausedRef.current ||
        isBuyPhaseRef.current ||
        readyCountdownRef.current ||
        shopTransitionBannerRef.current
      ) {
        return;
      }
      flashKey(ch, 'player');
      if (isLan) {
        lanClient.send({ type: 'KEY_TAP', key: ch });
      }
      processCombatLetter(ch, false);
    },
    onBackspace: handleCombatBackspace,
    onEnter: () => {
      if (overdriveRef.current >= 100 && Date.now() >= jurusCooldownUntilRef.current) {
        activateJurusUltimate();
      }
    },
  });

  const playerTotalRatio =
    (playerBlocks.left + playerBlocks.main + playerBlocks.right) /
    Math.max(1, playerBlocks.leftMax + playerBlocks.mainMax + playerBlocks.rightMax);
  const rivalTotalRatio =
    (rivalBlocks.left + rivalBlocks.main + rivalBlocks.right) /
    Math.max(1, rivalBlocks.leftMax + rivalBlocks.mainMax + rivalBlocks.rightMax);

  const playerMood: 'cat_happy' | 'cat_cool' | 'cat_sad' =
    playerTotalRatio < 0.35 ? 'cat_sad' : overdrive >= 75 ? 'cat_cool' : 'cat_happy';

  const formatShortTag = formatMatchFormatShort(effectiveSettings, lang);
  const stageTitle =
    mode === 'solo_roguelike'
      ? getStageLabel(activeStage, lang)
      : mode === 'ranked_1v1'
      ? `RANKED Bo3 (${playerStageWins}–${rivalStageWins})`
      : totalRounds === 0
      ? `${lang === 'id' ? 'Tahap' : 'Stage'} ${activeStage} · Endless`
      : `${lang === 'id' ? 'Ronde' : 'Round'} ${activeStage} (${playerStageWins}–${rivalStageWins} · ${formatShortTag})`;

  // Shared Crisp Letter Highlighter (with 1200ms Blind-Spot grace + peel reveal on preceding keystroke)
  const renderHighlightedWord = (
    word: string,
    isActiveMatch: boolean,
    opts?: {
      blindIndices?: number[];
      jamMaskIdx?: number;
      showPrefixLen?: number;
      spawnedAt?: number;
      size?: 'packet' | 'card';
    }
  ) => {
    const typedLen = isActiveMatch ? opts?.showPrefixLen ?? typedBuffer.length : 0;
    const inGrace = opts?.spawnedAt ? nowTick - opts.spawnedAt < 1200 : false;
    const fontClass =
      opts?.size === 'packet'
        ? 'text-sm sm:text-lg lg:text-xl'
        : 'text-[15px] sm:text-xl lg:text-2xl';
    return (
      <div
        className={`flex items-center justify-center gap-0.5 font-mono-keeb ${fontClass} font-extrabold tracking-wide leading-none`}
      >
        {word.split('').map((c, idx) => {
          const isTyped = idx < typedLen;
          const isCurrent = isActiveMatch && idx === typedLen;
          const peeledByPrevKey = isActiveMatch && idx <= typedLen;
          const isBlindMasked =
            !isTyped &&
            !inGrace &&
            !peeledByPrevKey &&
            Boolean(opts?.blindIndices?.includes(idx));
          const isJamMasked =
            !isTyped &&
            opts?.jamMaskIdx !== undefined &&
            idx === opts.jamMaskIdx;
          const isHidden = isBlindMasked || isJamMasked;
          return (
            <span
              key={idx}
              className={
                isTyped
                  ? 'text-[#8CCF8A]'
                  : isBlindMasked && !isJamMasked
                  ? 'text-[#A98BEF] opacity-[0.35] animate-blind-ink-pulse'
                  : isCurrent
                  ? 'text-[#F5C84C] underline decoration-2 underline-offset-4'
                  : 'text-white'
              }
            >
              {isHidden ? '?' : c}
            </span>
          );
        })}
      </div>
    );
  };

  const maxSkillSlots = MAX_SKILL_SLOTS;

  const quickbuyLabel = pinnedQuickbuy
    ? pinnedQuickbuy.kind === 'repair'
      ? lang === 'en'
        ? 'Fix +25 HP'
        : 'Servis +25 HP'
      : pinnedQuickbuy.kind === 'artisan'
      ? pinnedQuickbuy.artisan.name
      : pinnedQuickbuy.kind === 'word_pack'
      ? lang === 'en'
        ? '+2 Word Cards'
        : '+2 Kartu Kata'
      : pinnedQuickbuy.kind === 'enhancement'
      ? pinnedQuickbuy.enhancement.name
      : pinnedQuickbuy.clip.name
    : null;

  const quickbuyAffordable = Boolean(
    pinnedQuickbuy && matchCash >= pinnedQuickbuy.price
  );

  const sideCardMaxW = 'max-w-[235px]';
  const partnerCardMaxW = 'max-w-[195px]';

  const renderUnifiedBattleStage = () => (
    <BattleTrackStage
      lang={lang}
      is2v2={is2v2}
      playerShape={playerChar.shape}
      rivalShape={rivalChar.shape}
      skin={skin}
      playerBlocks={playerBlocks}
      rivalBlocks={rivalBlocks}
      enemyPackets={enemyPackets}
      counterShots={counterShots}
      activeDisruptions={activeDisruptions}
      matchingPacketIds={matchingSet.packetIds}
      hasTypedPrefix={typedBuffer.length > 0 || manualFocus !== null}
      popTargetId={popTargetId}
      squashedId={squashedId}
      lampDimmed={lampDimmed}
      stageBannerText={stageBannerText}
      duoOverclockActive={duoOverclockActive}
      streakBanner={streakBanner}
      streakPulseActive={streakPulseActive}
      stageHitFlash={stageHitFlash}
      keyLasers={keyLasers}
      cleanStreak={cleanStreak}
      comboColdShatter={comboColdShatter}
      catPawLane={catPawLane}
      activeEmotes={activeEmotes}
      superFlashBanner={superFlashBanner}
      activeUltSweep={activeUltSweep}
      timeLeft={timeLeft}
      readyCountdownText={readyCountdownText}
      shopTransitionBanner={shopTransitionBanner}
      stageContainerRef={stageContainerRef}
      packetNodeRefs={packetNodeRefs}
      shotNodeRefs={shotNodeRefs}
      trackWidthsRef={trackWidthsRef}
      trackHeightsRef={trackHeightsRef}
      packetWidthsRef={packetWidthsRef}
      packetHeightsRef={packetHeightsRef}
      renderHighlightedWord={renderHighlightedWord}
    />
  );

  const lanReconnectBanner = lanReconnectNotice
    ? {
        playerName: lanReconnectNotice.playerName,
        secondsLeft: Math.max(0, Math.ceil((lanReconnectNotice.expiresAt - nowTick) / 1000)),
      }
    : null;

  const deskmatParticleMode =
    playerDeskmat.id === 'ombak_ukiyoe' ||
    playerDeskmat.id === 'terrazzo_kafe' ||
    playerDeskmat.id === 'glasspad_frost'
      ? 'rain'
      : playerDeskmat.id === 'sakura_kelopak'
      ? 'petal'
      : playerDeskmat.id === 'sirkuit_emas' ||
        playerDeskmat.id === 'topografi_kontur' ||
        playerDeskmat.id === 'synthwave_horizon' ||
        playerDeskmat.id === 'warnet_2005' ||
        playerDeskmat.id === 'komik_manga' ||
        playerDeskmat.id === 'cetak_biru_switch'
      ? 'trace'
      : 'ember';

  const isPlainDeskmat = playerDeskmat.id.startsWith('polos_');

  return (
    <div
      style={{
        top: 'var(--vv-top, 0px)',
        height: 'var(--app-height, 100dvh)',
      }}
      className={`fixed inset-x-0 overflow-hidden overscroll-none w-full ${backgroundCssClass} px-1.5 py-1 sm:px-4 sm:py-2 flex flex-col gap-1 sm:gap-2`}
    >
      <input {...mobileCombatTyping.inputProps} />
      <div className="hidden lg:block pointer-events-none fixed inset-0 z-0">
        <DeskmatArtOverlay deskmatId={playerDeskmat.id} variant="stage" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-[#0B0D14]/45" />

      {/* Combo Shatter cold-desaturated stage edge flash */}
      {comboColdShatter && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 bg-slate-900/45 backdrop-saturate-50 combo-cold-edge"
        />
      )}

      {/* 6x / 10x / 15x Combo Tier Fever Edge Pulse Overlay */}
      {cleanStreak >= 6 && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-20 ${
            cleanStreak >= 15
              ? 'fever-edge-rainbow'
              : cleanStreak >= 10
              ? 'fever-edge-10x'
              : 'fever-edge-membara'
          }`}
        />
      )}

      {/* Subtle Edge-Only Deskmat Atmospheric Particles (disabled on calm plain deskmats, never crosses center tracks) */}
      {!isPlainDeskmat && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-y-14 left-0 w-8 z-10 overflow-hidden opacity-45 hidden md:block"
          >
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={`dp_l_${idx}`}
                style={{
                  top: `${10 + idx * 22}%`,
                  left: `${8 + (idx % 2) * 12}px`,
                  animationDelay: `${idx * 0.45}s`,
                  backgroundColor:
                    deskmatParticleMode === 'rain' ? '#57DCE0' : playerDeskmat.accentColor,
                }}
                className={`absolute block ${
                  deskmatParticleMode === 'rain'
                    ? 'h-3.5 w-[2px] rounded-full deskmat-particle-rain'
                    : deskmatParticleMode === 'petal'
                    ? 'h-2 w-2.5 rounded-full deskmat-particle-petal'
                    : deskmatParticleMode === 'trace'
                    ? 'h-5 w-[2px] rounded-full deskmat-particle-trace'
                    : 'h-1.5 w-1.5 rounded-sm deskmat-particle-ember'
                }`}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-y-14 right-0 w-8 z-10 overflow-hidden opacity-45 hidden md:block"
          >
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={`dp_r_${idx}`}
                style={{
                  top: `${14 + idx * 21}%`,
                  right: `${8 + (idx % 2) * 12}px`,
                  animationDelay: `${idx * 0.52}s`,
                  backgroundColor:
                    deskmatParticleMode === 'rain' ? '#57DCE0' : playerDeskmat.accentColor,
                }}
                className={`absolute block ${
                  deskmatParticleMode === 'rain'
                    ? 'h-3.5 w-[2px] rounded-full deskmat-particle-rain'
                    : deskmatParticleMode === 'petal'
                    ? 'h-2 w-2.5 rounded-full deskmat-particle-petal'
                    : deskmatParticleMode === 'trace'
                    ? 'h-5 w-[2px] rounded-full deskmat-particle-trace'
                    : 'h-1.5 w-1.5 rounded-sm deskmat-particle-ember'
                }`}
              />
            ))}
          </div>
        </>
      )}
      <ArenaHeader
        lang={lang}
        is2v2={is2v2}
        isLan={isLan}
        isRanked={isRankedFair}
        hasHumanRival={hasHumanRival}
        playerName={resolvedPlayerName}
        playerCharacterName={playerChar.name}
        rivalName={rivalProfile.name}
        rivalCharacterName={rivalChar.name}
        rival2Name={rival2Name}
        playerMood={playerMood}
        playerAvatarId={profile?.avatarId || profile?.avatarVariant}
        playerAvatarFrameId={profile?.avatarFrameId}
        playerAvatarBgColor={profile?.avatarBgColor}
        playerCustomAvatarDataUrl={profile?.customAvatarDataUrl}
        playerRankPoints={profile?.rankPoints}
        rivalAvatarId={isLan ? lanRoom?.opponentAvatarId : undefined}
        rivalAvatarFrameId={isLan ? lanRoom?.opponentAvatarFrameId : undefined}
        rivalAvatarBgColor={isLan ? lanRoom?.opponentAvatarBgColor : undefined}
        rivalCustomAvatarDataUrl={isLan ? lanRoom?.opponentCustomAvatarDataUrl : null}
        rivalRankPoints={
          isLan
            ? lanRoom?.opponentRankPoints
            : mode === 'ranked_1v1'
            ? rankedOpponent?.rp
            : undefined
        }
        playerBlocks={playerBlocks}
        rivalBlocks={rivalBlocks}
        playerGuard={playerGuard}
        playerGuardCap={playerGuardCap}
        rivalGuard={rivalGuard}
        rivalGuardCap={rivalGuardCap}
        pinnedQuickbuy={pinnedQuickbuy}
        quickbuyLabel={quickbuyLabel}
        quickbuyAffordable={quickbuyAffordable}
        matchCash={matchCash}
        liveWpm={liveWpm}
        stageTitle={stageTitle}
        phase={phase}
        timeLeft={timeLeft}
        overtimeSpeedMult={overtimeSpeedMult}
        isMuted={isMuted}
        bossInfo={bossInfo || null}
        showViewportNotice={
          isNarrowViewport && !viewportNoticeDismissed && !mobileCombatTyping.isTouchDevice
        }
        isTouchDevice={mobileCombatTyping.isTouchDevice}
        lanReconnectNotice={lanReconnectBanner}
        onDismissViewportNotice={() => setViewportNoticeDismissed(true)}
        onExecuteQuickbuy={executeQuickbuy}
        onToggleMute={() => {
          const next = !isMuted;
          setIsMuted(next);
          soundEngine.setMuted(next);
        }}
        onPause={() => setIsPaused(true)}
      />

      {/* 3-Monitor Side Desk Setup (Left Wing 20fr · Center Track 60fr · Right Wing 20fr) */}
      <main className="flex-1 min-h-0 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[20fr_60fr_20fr] gap-2.5 items-stretch">
        {/* LEFT MONITOR: P1 (+ P2 Partner Live Card in 2v2) */}
        <aside className="relative hidden lg:flex flex-col min-h-0 min-w-0 overflow-hidden">
          {/* Tactile Mini-Spark Origin */}
          <div className="pointer-events-none absolute right-2 top-1/2 z-40">
            {sparks.map((s) => (
              <span
                key={s.id}
                style={
                  {
                    backgroundColor: s.color,
                    '--spark-x': `${s.tx}px`,
                    '--spark-y': `${s.ty}px`,
                  } as React.CSSProperties
                }
                className="animate-spark-burst absolute w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]"
              />
            ))}
          </div>

          <div className="pointer-events-none absolute top-7 right-2 z-40 flex flex-col items-end gap-1">
            {floatingHits
              .filter((f) => f.target === 'player')
              .map((f) => (
                <div
                  key={f.id}
                  className="rounded border border-[#181822] bg-[#181822]/90 px-1.5 py-0.5 font-pixel text-[10px] animate-bounce"
                  style={{ color: f.color }}
                >
                  {f.text}
                </div>
              ))}
          </div>

          {/* Left Pixel Monitor Bezel */}
          <div className="flex-1 min-h-0 rounded-2xl border-[3px] border-[#0C0D14] bg-[#141620] p-1.5 shadow-[0_6px_0_#0A0B10] flex flex-col">
            <div className="flex-1 min-h-0 rounded-xl border-2 border-[#252A3B] bg-[#12151F] p-1.5 flex flex-col gap-1.5 overflow-hidden">
              {/* P1 Deskmat Card */}
              <div
                className={`relative flex-1 min-h-0 rounded-xl border-2 border-[#181822] ${playerDeskmat.cssClass} ${
                  is2v2 ? 'p-1.5' : 'p-2'
                } flex flex-col justify-between overflow-hidden`}
                style={{ boxShadow: `inset 0 0 0 2px ${playerDeskmat.stitchColor}` }}
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                  <DeskmatArtOverlay deskmatId={playerDeskmat.id} variant="card" />
                </div>
                <div className="relative z-10 flex items-center justify-between gap-1 text-[10px] font-pixel text-[#57DCE0]">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1 truncate max-w-full">
                      {is2v2 && <Users className="w-3 h-3 shrink-0" />}
                      <span className="truncate">
                        {is2v2 ? `[P1] ${resolvedPlayerName}` : `P1 · ${resolvedPlayerName}`}
                      </span>
                    </div>
                    <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/75 truncate leading-none mt-0.5">
                      {playerChar.name}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="rounded border px-1 py-0.5 font-pixel text-[10px]"
                      title={playerDeskmat.materialEffect[lang]}
                      style={{
                        backgroundColor: getDeskmatMaterialBadgeStyle(playerDeskmat.material).bg,
                        color: getDeskmatMaterialBadgeStyle(playerDeskmat.material).text,
                        borderColor: getDeskmatMaterialBadgeStyle(playerDeskmat.material).border,
                      }}
                    >
                      {playerDeskmat.materialLabel[lang]}
                    </span>
                    <span className="opacity-85 truncate max-w-[82px]">
                      {playerDeskmat.badgeText}
                    </span>
                  </div>
                </div>

                <div className={`relative z-10 w-full ${sideCardMaxW} shrink-0 mx-auto my-auto overflow-visible`}>
                  <KeyboardVisual
                    shape={playerChar.shape}
                    skin={skin}
                    pressedKeys={pressedKeys}
                    targetLetters={targetLetters}
                    blocks={playerBlocks}
                    shieldAmount={playerGuard}
                    shieldMax={playerGuardCap}
                    wpm={liveWpm}
                    combo={cleanStreakRef.current}
                    flowIntensity={overdrive >= 100 ? 1.6 : 1 + overdrive / 150}
                    isRecoiling={playerRecoil}
                    isHit={playerHitAnim}
                    isUltSweeping={playerUltSweep}
                    ultDirection="right"
                    compact
                    showBlockBars
                    lang={lang}
                  />
                </div>

                <div className="relative z-10 flex items-center justify-between gap-1.5 border-t border-[#343B52]/70 pt-1">
                  {activeArtisans.length > 0 ? (
                    <div className="flex items-center gap-1">
                      {activeArtisans.slice(0, 4).map((art) => (
                        <div key={art.id} title={art.name}>
                          <SkillCardArt id={art.id} size={18} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono-keeb text-[#F4EBDD]/60 truncate">
                      {skin.name}
                    </span>
                  )}
                  <span className="font-mono-keeb text-[10px] font-bold text-[#57DCE0] shrink-0">
                    {liveWpm > 0 ? `${liveWpm} WPM` : ARENA_I18N[lang].readyBadge}
                  </span>
                </div>

                {!is2v2 && (
                  <div className="relative z-10 h-[38px] shrink-0 overflow-hidden border-t border-[#343B52]/60 pt-1 space-y-0.5">
                    {combatFeed.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="text-[10px] font-mono-keeb text-[#F4EBDD]/75 truncate leading-[16px]"
                      >
                        • {item.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2v2 Rich P2 Partner Card */}
              {is2v2 && (
                <div
                  className={`relative shrink-0 rounded-xl border-2 border-[#181822] ${partnerDeskmat.cssClass} p-1.5 flex flex-col gap-0.5 overflow-hidden`}
                  style={{ boxShadow: `inset 0 0 0 2px ${partnerDeskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <DeskmatArtOverlay deskmatId={partnerDeskmat.id} variant="card" />
                  </div>
                  <div className="relative z-10 flex items-center justify-between gap-1 font-pixel text-[10px] text-[#8CCF8A]">
                    <span className="truncate">[P2] {partnerName}</span>
                    <span className="shrink-0">
                      {lang === 'en' ? 'ULT' : 'JRS'} {partnerOverdrive}%
                    </span>
                  </div>
                  <div className="relative z-10 flex items-center justify-between gap-1 text-[10px] font-mono-keeb text-[#F4EBDD]/85 leading-tight">
                    <span className="truncate font-bold">
                      {partnerChar.name} · {partnerSkin.name}
                    </span>
                    <span className="shrink-0 text-[#8CCF8A]">
                      {hasHumanPartner ? 'LAN' : `${squadProfiles.partner.baseWpm} WPM`}
                    </span>
                  </div>
                  <div className="relative z-10 text-[10px] font-mono-keeb text-[#F5C84C]/90 truncate">
                    {partnerChar.traitTitle[lang]} · {partnerDeskmat.name[lang]}
                  </div>

                  <div className={`relative z-10 w-full ${partnerCardMaxW} shrink-0 mx-auto overflow-visible`}>
                    <KeyboardVisual
                      shape={partnerChar.shape}
                      skin={partnerSkin}
                      pressedKeys={partnerPressedKeys}
                      blocks={playerBlocks}
                      shieldAmount={playerGuard}
                      shieldMax={playerGuardCap}
                      wpm={hasHumanPartner ? 0 : squadProfiles.partner.baseWpm}
                      flowIntensity={1 + partnerOverdrive / 180}
                      isRecoiling={partnerRecoil}
                      isHit={playerHitAnim}
                      compact
                      lang={lang}
                    />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-1.5 border-t border-[#343B52]/70 pt-1">
                    <div className="flex items-center gap-1 shrink-0">
                      {partnerArtisans.slice(0, 3).map((a) => (
                        <div key={a.id} title={a.name}>
                          <SkillCardArt id={a.id} size={16} />
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0 flex-1 rounded bg-[#0E111A]/85 border border-[#252D42] px-1.5 py-0.5 font-mono-keeb text-[10px] truncate">
                      {partnerLiveTyping ? (
                        <span>
                          <span className="text-[#8CCF8A] font-bold">
                            &gt; {partnerLiveTyping.word.slice(0, partnerLiveTyping.typedCount)}
                          </span>
                          <span className="text-[#F4EBDD]/80">
                            {partnerLiveTyping.word.slice(partnerLiveTyping.typedCount)}
                          </span>
                          <span className="text-[#F5C84C] animate-pulse">_</span>
                        </span>
                      ) : (
                        <span className="text-[#F4EBDD]/55">
                          &gt; {ARENA_I18N[lang].liveTypingEmpty}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            {/* Monitor Chin + Power LED */}
            <div className="h-4 shrink-0 flex items-center justify-between px-2.5 text-[10px] font-pixel text-[#94A3B8]/80">
              <span>MON-L // P1</span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#57DCE0] shadow-[0_0_6px_#57DCE0]" />
                <span>ON</span>
              </span>
            </div>
          </div>
          {/* Monitor Stand Neck + Base */}
          <div className="hidden xl:flex flex-col items-center shrink-0">
            <div className="w-7 h-1.5 bg-[#1B1F2E] border-x-2 border-[#0C0D14]" />
            <div className="w-20 h-1 bg-[#0C0D14] rounded-b-md" />
          </div>
        </aside>

        {/* CENTER MONITOR: 3-Lane Keycap Siege Stage (Full-width bezel-free on < lg) */}
        <section
          className="flex-1 min-h-0 min-w-0 overflow-hidden flex flex-col"
          onClick={() => {
            if (mobileCombatTyping.isTouchDevice && mobileInputMode === 'os') {
              mobileCombatTyping.focusMobileInput();
            }
          }}
        >
          <div className="flex-1 min-h-0 lg:rounded-2xl lg:border-[3px] lg:border-[#0C0D14] lg:bg-[#141620] lg:p-1.5 lg:shadow-[0_6px_0_#0A0B10] flex flex-col">
            <div className="flex-1 min-h-0 rounded-xl lg:border-2 lg:border-[#252A3B] lg:bg-[#0E111B] p-0 lg:p-1 flex flex-col gap-1 overflow-hidden">
              {renderUnifiedBattleStage()}
            </div>
            <div className="hidden lg:flex h-4 shrink-0 items-center justify-between px-3 text-[10px] font-pixel text-[#94A3B8]/85">
              <span>MAIN ARENA MONITOR // 144HZ</span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5C84C] shadow-[0_0_6px_#F5C84C]" />
                <span>SYNC</span>
              </span>
            </div>
          </div>
          <div className="hidden xl:flex flex-col items-center shrink-0">
            <div className="w-10 h-1.5 bg-[#1B1F2E] border-x-2 border-[#0C0D14]" />
            <div className="w-28 h-1 bg-[#0C0D14] rounded-b-md" />
          </div>
        </section>

        {/* RIGHT MONITOR: R1 (+ R2 in 2v2) */}
        <aside className="relative hidden lg:flex flex-col min-h-0 min-w-0 overflow-hidden">
          <div className="pointer-events-none absolute top-7 left-2 z-40 flex flex-col items-start gap-1">
            {floatingHits
              .filter((f) => f.target === 'rival')
              .map((f) => (
                <div
                  key={f.id}
                  className="rounded border border-[#181822] bg-[#181822]/90 px-1.5 py-0.5 font-pixel text-[10px] animate-bounce"
                  style={{ color: f.color }}
                >
                  {f.text}
                </div>
              ))}
          </div>

          <div className="flex-1 min-h-0 rounded-2xl border-[3px] border-[#0C0D14] bg-[#141620] p-1.5 shadow-[0_6px_0_#0A0B10] flex flex-col">
            <div className="flex-1 min-h-0 rounded-xl border-2 border-[#252A3B] bg-[#12151F] p-1.5 flex flex-col gap-1.5 overflow-hidden">
              {/* R1 Upper Deskmat Card */}
              <div
                className={`relative flex-1 min-h-0 rounded-xl border-2 border-[#181822] ${rivalDeskmat.cssClass} ${
                  is2v2 ? 'p-1.5' : 'p-2'
                } flex flex-col justify-between overflow-hidden`}
                style={{ boxShadow: `inset 0 0 0 2px ${rivalDeskmat.stitchColor}` }}
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                  <DeskmatArtOverlay deskmatId={rivalDeskmat.id} variant="card" />
                </div>
                <div className="relative z-10 flex items-center justify-between gap-1 text-[10px] font-pixel text-[#FF5559]">
                  <span className="shrink-0 opacity-85 truncate max-w-[110px]">
                    {rivalDeskmat.badgeText}
                  </span>
                  <span className="truncate">
                    {is2v2 ? `[R1] ${rivalProfile.name}` : rivalProfile.name}
                  </span>
                </div>

                <div className={`relative z-10 w-full ${sideCardMaxW} shrink-0 mx-auto my-auto overflow-visible`}>
                  <KeyboardVisual
                    shape={rivalChar.shape}
                    skin={rivalSkin}
                    pressedKeys={rivalPressedKeys}
                    blocks={rivalBlocks}
                    shieldAmount={rivalGuard}
                    shieldMax={rivalGuardCap}
                    wpm={rivalProfile.baseWpm}
                    hpRatio={rivalTotalRatio}
                    isHit={rivalHitAnim}
                    isRecoiling={rivalRecoil}
                    isUltSweeping={rivalUltSweep}
                    ultDirection="left"
                    isRival
                    compact
                    showBlockBars
                    lang={lang}
                  />
                </div>

                <div className="relative z-10 flex items-center justify-between gap-1 border-t border-[#343B52]/70 pt-1">
                  <div className="flex items-center gap-1">
                    {rivalArtisans.slice(0, 3).map((a) => (
                      <SkillCardArt key={a.id} id={a.id} size={18} />
                    ))}
                  </div>
                  <span className="font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                    {isLan && hasHumanRival ? 'ONLINE' : `${rivalProfile.baseWpm} WPM`}
                  </span>
                </div>
              </div>

              {/* 2v2 R2 Lower Deskmat Card */}
              {is2v2 && (
                <div
                  className={`relative shrink-0 rounded-xl border-2 border-[#181822] ${rival2Deskmat.cssClass} p-1.5 flex flex-col gap-0.5 overflow-hidden`}
                  style={{ boxShadow: `inset 0 0 0 2px ${rival2Deskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <DeskmatArtOverlay deskmatId={rival2Deskmat.id} variant="card" />
                  </div>
                  <div className="relative z-10 flex items-center justify-between font-pixel text-[10px] text-[#FF91B5]">
                    <span className="opacity-80">{rival2Deskmat.badgeText}</span>
                    <span className="truncate">[R2] {rival2Name}</span>
                  </div>
                  <div className={`relative z-10 w-full ${partnerCardMaxW} shrink-0 mx-auto overflow-visible`}>
                    <KeyboardVisual
                      shape={rival2Char.shape}
                      skin={rival2Skin}
                      pressedKeys={rival2PressedKeys}
                      blocks={rivalBlocks}
                      shieldAmount={rivalGuard}
                      shieldMax={rivalGuardCap}
                      wpm={hasHumanRival ? 0 : squadProfiles.rival2.baseWpm}
                      hpRatio={rivalTotalRatio}
                      isHit={rivalHitAnim}
                      isRecoiling={rival2Recoil}
                      isRival
                      compact
                      lang={lang}
                    />
                  </div>
                  <div className="relative z-10 flex items-center justify-between text-[10px] font-mono-keeb text-[#F4EBDD]/75">
                    <span className="truncate">{rival2Deskmat.name[lang]}</span>
                    <span className="text-[#FF91B5] font-bold">
                      {isLan && hasHumanRival ? 'ONLINE' : `${squadProfiles.rival2.baseWpm} WPM`}
                    </span>
                  </div>
                </div>
              )}
            </div>
            {/* Monitor Chin + Power LED */}
            <div className="h-4 shrink-0 flex items-center justify-between px-2.5 text-[10px] font-pixel text-[#94A3B8]/80">
              <span>MON-R // R1</span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5559] shadow-[0_0_6px_#FF5559]" />
                <span>LIVE</span>
              </span>
            </div>
          </div>
          <div className="hidden xl:flex flex-col items-center shrink-0">
            <div className="w-7 h-1.5 bg-[#1B1F2E] border-x-2 border-[#0C0D14]" />
            <div className="w-20 h-1 bg-[#0C0D14] rounded-b-md" />
          </div>
        </aside>
      </main>

      {/* Bottom Tactile Dock */}
      <BottomActionDock
        lang={lang}
        overdrive={overdrive}
        defenseCooldownUntil={defenseCooldownUntil}
        defenseCooldownDurationMs={defenseCooldownDurationMs}
        jurusCooldownUntil={jurusCooldownUntil}
        serangCooldownUntil={serangCooldownUntil}
        serangCooldownDurationMs={Math.max(
          900,
          SERANG_COOLDOWN_MS +
            contractMods.serangCooldownDeltaMs +
            deskmatMods.serangCooldownDeltaMs +
            macroSerangDeltaMs
        )}
        nowTick={nowTick}
        activeBossBlind={activeBossBlind}
        catBlockedCard={catBlockedCard}
        typedBuffer={typedBuffer}
        lastTypoChar={lastTypoChar}
        typoShake={Boolean(lastTypoChar)}
        manualFocus={manualFocus}
        matchCount={matchingSet.matchCount}
        targetLockLabel={targetLockLabel}
        hasCriticalPacket={hasCriticalPacket}
        serangMatches={matchingSet.serangMatches}
        tangkisMatches={matchingSet.tangkisMatches}
        serangSlot={serangSlot}
        defenseSlot={defenseSlot}
        activeDisruptions={activeDisruptions}
        activeArtisans={activeArtisans}
        flushesLeft={flushesLeft}
        popTargetId={popTargetId}
        cleanStreak={cleanStreak}
        comboShatter={comboShatter}
        cleanSweepCallout={cleanSweepCallout}
        damageBreakdown={damageBreakdown}
        isLan={isLan}
        emotesMuted={emotesMuted}
        emoteCooldownMs={Math.max(0, emoteCooldownUntil - nowTick)}
        isTouchDevice={mobileCombatTyping.isTouchDevice}
        isMobileKeyboardActive={mobileCombatTyping.isMobileFocused}
        isVirtualKeyboardOpen={mobileCombatTyping.isVirtualKeyboardOpen}
        mobileInputMode={mobileInputMode}
        hideActionCardsOnMobileArcade={
          mobileCombatTyping.isTouchDevice &&
          mobileInputMode === 'arcade' &&
          stageMode === 'combat' &&
          !isBuyPhase
        }
        skillPulseEvent={skillPulseEvent}
        hasQuickbuy={Boolean(pinnedQuickbuy)}
        quickbuyAffordable={quickbuyAffordable}
        quickbuyPrice={pinnedQuickbuy?.price}
        preventBlurProps={mobileCombatTyping.preventBlurProps}
        onFocusMobileKeyboard={mobileCombatTyping.focusMobileInput}
        onBlurMobileKeyboard={mobileCombatTyping.blurMobileInput}
        onToggleMobileInputMode={handleToggleMobileInputMode}
        onClearBuffer={handleCombatBackspace}
        onQuickbuy={executeQuickbuy}
        onPause={() => setIsPaused(true)}
        onSendEmote={sendLanEmote}
        onToggleEmotesMute={() => setEmotesMuted((m) => !m)}
        onInspectSkill={setInspectedSkill}
        onFlushDeck={handleFlushDeck}
        onFocusAction={(kind) => {
          typedBufferRef.current = '';
          manualFocusRef.current = kind;
          setTypedBuffer('');
          setManualFocus(kind);
          releaseActiveClaims();
          soundEngine.playKeystroke(1);
          if (mobileCombatTyping.isTouchDevice && mobileInputMode === 'os') {
            mobileCombatTyping.focusMobileInput();
          }
        }}
        onActivateJurus={activateJurusUltimate}
        renderHighlightedWord={(word, active) => renderHighlightedWord(word, active)}
      />

      {mobileCombatTyping.isTouchDevice &&
        mobileInputMode === 'arcade' &&
        stageMode === 'combat' &&
        !isBuyPhase &&
        !isPaused &&
        !inspectedSkill && (
          <MobileArcadeKeyboard
            lang={lang}
            skin={skin}
            targetLetters={targetLetters}
            lastTypoChar={lastTypoChar}
            onChar={(ch) => {
              if (
                roundFinishedRef.current ||
                isPausedRef.current ||
                isBuyPhaseRef.current ||
                readyCountdownRef.current ||
                shopTransitionBannerRef.current
              ) {
                return;
              }
              flashKey(ch, 'player');
              if (isLan) {
                lanClient.send({ type: 'KEY_TAP', key: ch });
              }
              processCombatLetter(ch, false);
            }}
            onBackspace={handleCombatBackspace}
            onSpaceOrShuffle={handleFlushDeck}
            onEnterAction={() => {
              if (
                overdriveRef.current >= 100 &&
                Date.now() >= jurusCooldownUntilRef.current
              ) {
                activateJurusUltimate();
              }
            }}
            onSwitchToOsKeyboard={handleToggleMobileInputMode}
            battleControls={{
              serangWord: serangSlot.card.word,
              serangReady: nowTick >= serangCooldownUntil,
              serangRemSec: Math.max(0, (serangCooldownUntil - nowTick) / 1000),
              serangMatches: matchingSet.serangMatches,
              serangBlocked:
                activeBossBlind === 'the_coda' ||
                (activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'SERANG'),
              defenseWord: defenseSlot.card.word,
              defenseReady: nowTick >= defenseCooldownUntil,
              defenseRemSec: Math.max(0, (defenseCooldownUntil - nowTick) / 1000),
              tangkisMatches: matchingSet.tangkisMatches,
              defenseBlocked:
                activeBossBlind === 'the_coda' ||
                (activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'TANGKIS'),
              hasCriticalPacket,
              manualFocus,
              overdrive,
              comboReady: overdrive >= 100 && nowTick >= jurusCooldownUntil,
              jurusCooling: nowTick < jurusCooldownUntil,
              jurusRemSec: Math.max(0, (jurusCooldownUntil - nowTick) / 1000),
              flushesLeft,
              hasQuickbuy: Boolean(pinnedQuickbuy),
              quickbuyAffordable,
              quickbuyPrice: pinnedQuickbuy?.price,
              onFocusAction: (kind) => {
                typedBufferRef.current = '';
                manualFocusRef.current = kind;
                setTypedBuffer('');
                setManualFocus(kind);
                releaseActiveClaims();
                soundEngine.playKeystroke(1);
              },
              onActivateJurus: activateJurusUltimate,
              onFlushDeck: handleFlushDeck,
              onQuickbuy: executeQuickbuy,
            }}
          />
        )}

      {/* 20s Timed Hover Buy Phase Modal */}
      {isBuyPhase && phaseSummary && stageMode === 'combat' && (
        <WorkshopShop
          key={`buy_phase_${activeStage}_${phase}`}
          roundCompleted={phase}
          totalRounds={totalRounds}
          mode={mode}
          league={league}
          lang={lang}
          summary={phaseSummary}
          cash={matchCash}
          artisans={activeArtisans}
          deck={roundDeck}
          nextBossBlind={activeBossBlind}
          shopSeed={dailySeed ? `${dailySeed}_s${activeStage}_p${phase}` : null}
          backgroundCssClass={backgroundCssClass}
          isTimedOverlay
          buyPhaseSecondsLeft={buySecondsLeft}
          waitingReady={waitingLanPhaseReady}
          canRepairNow={playerBlocks.main < playerBlocks.mainMax || playerGuard < playerGuardCap}
          pinnedQuickbuy={pinnedQuickbuy}
          discoveredMerges={discoveredMerges}
          lanShopToasts={lanShopToasts}
          onLanShopActivity={(itemLabel) => {
            if (isLan) {
              lanClient.send({ type: 'SHOP_PICK_EVENT', itemLabel });
            }
          }}
          onPinQuickbuy={onPinQuickbuy}
          onRepairNow={handleBuyPhaseRepairNow}
          onDiscoverItem={onDiscoverItem}
          onDiscoverMerge={(mergeId, resultId) => {
            statsRef.current.mergesDone += 1;
            onDiscoverMerge?.(mergeId, resultId);
          }}
          onOpenCompendium={onOpenCompendium}
          onContinueNextRound={handleBuyPhaseComplete}
          onQuitToMenu={onQuitToMenu}
          onSurrenderRun={surrenderMatch}
        />
      )}

      {/* Solo Contract Draft Modal (after every 3rd Boss Stage cleared) */}
      {stageMode === 'contract_draft' && contractDraftOptions.length > 0 && (
        <ContractDraftModal
          lang={lang}
          stageCleared={activeStage}
          options={contractDraftOptions}
          onSelect={(chosen) => {
            const nextContracts = [...activeContractsRef.current, chosen.id];
            activeContractsRef.current = nextContracts;
            setActiveContracts(nextContracts);
            if (chosen.cashBonus) {
              const nextC = matchCashRef.current + chosen.cashBonus;
              matchCashRef.current = nextC;
              setMatchCash(nextC);
            }
            if (chosen.freeGlassWords && chosen.freeGlassWords > 0) {
              let rem = chosen.freeGlassWords;
              const nextDeck = roundDeckRef.current.map((card) => {
                if (rem > 0 && !card.enhancement) {
                  rem -= 1;
                  return { ...card, enhancement: 'glass' as const };
                }
                return card;
              });
              roundDeckRef.current = nextDeck;
              setRoundDeck(nextDeck);
            }
            if (chosen.freeRareSkill) {
              const owned = new Set(activeArtisansRef.current.map((a) => a.id));
              const rarePool = ARTISANS.filter(
                (a) => a.rarity === 'LANGKA' && !owned.has(a.id)
              );
              const pick =
                rarePool[Math.floor(dailyRunRngRef.current() * rarePool.length)] ||
                ARTISANS.find((a) => !owned.has(a.id));
              if (pick && activeArtisansRef.current.length < MAX_SKILL_SLOTS) {
                const nextArt = [...activeArtisansRef.current, pick].slice(0, MAX_SKILL_SLOTS);
                activeArtisansRef.current = nextArt;
                setActiveArtisans(nextArt);
                onDiscoverItem?.(pick.id);
              } else {
                const nextC = matchCashRef.current + 3;
                matchCashRef.current = nextC;
                setMatchCash(nextC);
              }
            }
            if (chosen.freeFullRepairPct) {
              const nextContractsHpBonus =
                nextContracts.reduce((sum, id) => {
                  const def = SOLO_CONTRACTS.find((c) => c.id === id);
                  return sum + (def?.maxHpBonusPct || 0);
                }, 0) / 100;
              const repairedCapRaw = playerBlockHps(
                activeStageRef.current,
                charBal.hpMult,
                activeArtisansRef.current.some((a) => a.id === 'kabel_konslet'),
                maxHpBonusPct + buyPhaseHpBonus + nextContractsHpBonus,
                is2v2,
                effectiveSettings.allowCharPassives ? charBal.sideHpMult : 1.0
              );
              const hpScale = effectiveSettings.hpScalePct / 100;
              const repairedCap = {
                leftMax: Math.max(25, Math.round(repairedCapRaw.leftMax * hpScale)),
                mainMax: Math.max(
                  40,
                  Math.round(repairedCapRaw.mainMax * deskmatMods.mainHpMult * hpScale)
                ),
                rightMax: Math.max(25, Math.round(repairedCapRaw.rightMax * hpScale)),
              };
              const repairedBlocks: KeyboardBlocksHp = {
                left: repairedCap.leftMax,
                leftMax: repairedCap.leftMax,
                main: repairedCap.mainMax,
                mainMax: repairedCap.mainMax,
                right: repairedCap.rightMax,
                rightMax: repairedCap.rightMax,
              };
              playerBlocksRef.current = repairedBlocks;
              setPlayerBlocks(repairedBlocks);
            }
            pushFeed(
              lang === 'id'
                ? `Kontrak Aktif: ${chosen.name.id}`
                : `Contract Active: ${chosen.name.en}`,
              'system'
            );
            stageModeRef.current = 'stage_shop';
            setStageMode('stage_shop');
          }}
        />
      )}

      {/* End-of-Stage Full Bengkel Workshop Modal (continuous run state preserved!) */}
      {stageMode === 'stage_shop' && stageSummary && (
        <WorkshopShop
          key={`stage_shop_${activeStage}`}
          roundCompleted={activeStage}
          totalRounds={totalRounds === 0 ? 0 : matchWinLimits.maxRounds}
          mode={mode}
          league={league}
          lang={lang}
          summary={stageSummary}
          cash={matchCash}
          artisans={activeArtisans}
          deck={roundDeck}
          nextBossBlind={
            mode === 'solo_roguelike' && (activeStage + 1) % 3 === 0
              ? BOSS_CYCLE[(Math.floor((activeStage + 1) / 3) - 1) % BOSS_CYCLE.length]
              : null
          }
          shopSeed={dailySeed ? `${dailySeed}_stage_${activeStage}` : null}
          backgroundCssClass={backgroundCssClass}
          waitingReady={waitingLanStageReady}
          canRepairNow={playerBlocks.main < playerBlocks.mainMax || playerGuard < playerGuardCap}
          pinnedQuickbuy={pinnedQuickbuy}
          discoveredMerges={discoveredMerges}
          onPinQuickbuy={onPinQuickbuy}
          onRepairNow={handleBuyPhaseRepairNow}
          onDiscoverItem={onDiscoverItem}
          onDiscoverMerge={(mergeId, resultId) => {
            statsRef.current.mergesDone += 1;
            onDiscoverMerge?.(mergeId, resultId);
          }}
          onOpenCompendium={onOpenCompendium}
          profile={profile}
          skinId={skinId}
          onEquipCharacter={onEquipCharacter}
          onEquipSkin={onEquipSkin}
          onEquipBackground={onEquipBackground}
          onPurchaseCharacter={onPurchaseCharacter}
          onPurchaseSkin={onPurchaseSkin}
          onPurchaseBackground={onPurchaseBackground}
          onContinueNextRound={handleStageShopContinue}
          onQuitToMenu={onQuitToMenu}
          onSurrenderRun={surrenderMatch}
        />
      )}

      {/* ESC Pause Overlay */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-sm pixel-panel p-3.5 sm:p-5 space-y-3.5">
            {showSurrenderConfirm ? (
              <>
                <div className="text-center space-y-1.5">
                  <div className="font-mono-keeb text-sm sm:text-base font-extrabold text-[#EB5358]">
                    {earlySurrenderWarning
                      ? lang === 'id'
                        ? 'KELUAR DINI — TANPA HADIAH?'
                        : 'EARLY FORFEIT — NO REWARDS?'
                      : lang === 'id'
                      ? 'AKHIRI RUN & AMBIL HADIAH?'
                      : 'END RUN & CLAIM REWARDS?'}
                  </div>
                  <p className="text-xs text-[#EFEAD8]/80 leading-relaxed">
                    {earlySurrenderWarning
                      ? lang === 'id'
                        ? 'Keluar sebelum 20 detik / 5 kata / 150 DMG memberi 0 Koin, 0 EXP, dan 0 Misi Harian.'
                        : 'Leaving before 20s / 5 words / 150 DMG gives 0 Coins, 0 EXP, and 0 Daily Missions.'
                      : lang === 'id'
                      ? 'EXP, Koin Bengkel, Misi Harian, dan progres tahap yang sudah dicapai tetap dihitung!'
                      : 'Earned EXP, Workshop Coins, Daily Missions, and cleared stages are preserved!'}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaused(false);
                      surrenderMatch();
                    }}
                    className="pixel-btn min-h-[40px] rounded-xl bg-[#EB5358] px-3 py-2 font-mono-keeb text-xs font-extrabold text-white cursor-pointer"
                  >
                    {lang === 'id' ? '[1] Akhiri & Klaim' : '[1] End & Claim'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSurrenderConfirm(false)}
                    className="pixel-btn min-h-[40px] rounded-xl bg-[#52D6DE] px-3 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer"
                  >
                    {lang === 'id' ? '[2] Lanjut Main' : '[2] Keep Playing'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-center">
                  <div className="font-mono-keeb text-base font-extrabold text-[#F0B93C]">
                    {lang === 'id' ? 'PERTEMPURAN DIJEDA' : 'BATTLE PAUSED'}
                  </div>
                  <p className="text-xs text-[#9BA3C2] mt-1">
                    {lang === 'id'
                      ? 'Timer, paket serangan, dan AI lawan dibekukan sementara.'
                      : 'Timer, moving packets, and Rival AI are frozen.'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setIsPaused(false)}
                    className="pixel-btn min-h-[42px] w-full flex items-center justify-between rounded-xl bg-[#52D6DE] px-4 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Play className="w-4 h-4" /> [1] {lang === 'id' ? 'Lanjut' : 'Resume'}
                    </span>
                    <span className="hidden sm:inline">ENTER</span>
                  </button>

                  <button
                    type="button"
                    onClick={onRestartMatch}
                    className="pixel-btn min-h-[42px] w-full flex items-center justify-between rounded-xl bg-[#242740] px-4 py-2 font-mono-keeb text-xs font-extrabold text-[#EFEAD8] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-[#F0B93C]" /> [3]{' '}
                      {lang === 'id' ? 'Ulangi' : 'Restart'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={openSurrenderConfirm}
                    className="pixel-btn min-h-[42px] w-full flex items-center justify-between rounded-xl bg-[#EB5358] px-4 py-2 font-mono-keeb text-xs font-extrabold text-white cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 text-left">
                      <Home className="w-4 h-4 shrink-0" />
                      <span>
                        {lang === 'id'
                          ? '[4] Menyerah / Akhiri Run'
                          : '[4] Surrender / End Run'}
                      </span>
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Skill Merge Popover when clicking [i] on Active Squad HUD */}
      {inspectedSkill && (
        <SkillMergePopover
          skill={inspectedSkill}
          lang={lang}
          ownedIds={activeArtisans.map((a) => a.id)}
          discoveredMerges={discoveredMerges}
          onClose={() => setInspectedSkill(null)}
        />
      )}
    </div>
  );
};
