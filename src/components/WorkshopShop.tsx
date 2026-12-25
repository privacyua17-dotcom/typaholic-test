import React, { useEffect, useMemo, useState } from 'react';
import {
  ARTISANS,
  BOSS_BLINDS,
  CATEGORY_LABELS,
  KEYCAP_ENHANCEMENTS,
  MAX_SKILL_SLOTS,
  MERGE_RECIPES,
  ORING_CLIPS,
  RARITY_STYLES,
  WORD_TIER_LABELS,
  getActiveBuildSynergies,
  getStageLabel,
} from '../data/catalog';
import { drawRandomCuratedWords } from '../data/lexicon';
import { soundEngine } from '../engine/audio';
import { anyModalOpen, isTextInputElement, isTopModal, popModal, pushModal } from '../utils/inputGuard';
import { createSeededRng, seededShuffle } from '../utils/seededRandom';
import {
  ArenaBackgroundId,
  ArtisanItem,
  BossBlindId,
  GameMode,
  KeycapEnhancement,
  KeyboardCharacterId,
  Language,
  LeagueId,
  MergeRecipe,
  ORingClip,
  PlayerProfile,
  QuickbuyItem,
  RoundSummary,
  ShopSlot,
  SkillCategory,
  SkillRarity,
  SkinId,
  WordCard,
} from '../types/game';
import { CatStretchPixel } from './BrandAndVfxAssets';
import { MidRunGearModal } from './MidRunGearModal';
import { SkillCardArt } from './SkillCardArt';
import { InspectableSkill, SkillMergePopover } from './SkillMergePopover';
import { PixelCashNoteIcon } from './PixelHudIcons';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightCircle,
  BookOpen,
  Coffee,
  Info,
  Palette,
  Pin,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';

interface WorkshopShopProps {
  roundCompleted: number;
  totalRounds: number;
  mode: GameMode;
  league: LeagueId;
  lang: Language;
  summary: RoundSummary;
  cash: number;
  artisans: ArtisanItem[];
  deck: WordCard[];
  nextBossBlind: BossBlindId | null;
  shopSeed?: string | null;
  backgroundCssClass?: string;
  isTimedOverlay?: boolean;
  buyPhaseSecondsLeft?: number;
  waitingReady?: boolean;
  pinnedQuickbuy?: QuickbuyItem | null;
  discoveredMerges?: string[];
  lanShopToasts?: Array<{ id: string; playerName: string; itemLabel: string; isReady?: boolean }>;
  onLanShopActivity?: (itemLabel: string) => void;
  onPinQuickbuy?: (item: QuickbuyItem | null) => void;
  canRepairNow?: boolean;
  onRepairNow?: () => void;
  onDiscoverItem?: (itemId: string) => void;
  onDiscoverMerge?: (mergeId: string, resultId: string) => void;
  onOpenCompendium?: () => void;
  profile?: PlayerProfile;
  skinId?: SkinId;
  onEquipCharacter?: (id: KeyboardCharacterId) => void;
  onEquipSkin?: (id: SkinId) => void;
  onEquipBackground?: (id: ArenaBackgroundId) => void;
  onPurchaseCharacter?: (id: KeyboardCharacterId, cost: number) => void;
  onPurchaseSkin?: (id: SkinId, cost: number) => void;
  onPurchaseBackground?: (id: ArenaBackgroundId, cost: number) => void;
  onContinueNextRound: (
    nextCash: number,
    nextArtisans: ArtisanItem[],
    nextDeck: WordCard[],
    rivalBonusGuard: number,
    nextMaxHpBonusPct: number,
    nextStartingShieldBonus?: number,
    restHealPct?: number
  ) => void;
  onQuitToMenu: () => void;
  onSurrenderRun?: () => void;
}

function generateShopInventory(
  lang: Language,
  league: LeagueId,
  ownedArtisanIds: string[],
  currentDeckWords: string[],
  rng: () => number = Math.random
): ShopSlot[] {
  const availableArtisans = seededShuffle(
    ARTISANS.filter((a) => !ownedArtisanIds.includes(a.id)),
    rng
  );
  const artisanSlots: ShopSlot[] = availableArtisans.slice(0, 2).map((a, idx) => ({
    id: `art_${idx}_${a.id}`,
    kind: 'artisan',
    price: a.cost,
    sold: false,
    artisan: { ...a, isFoil: rng() < 0.2 },
  }));

  const wordPackCards = drawRandomCuratedWords(lang, 2, currentDeckWords, league, rng);
  const wordPackSlot: ShopSlot = {
    id: `pack_${Date.now()}`,
    kind: 'word_pack',
    price: 3,
    sold: false,
    wordCards: wordPackCards,
  };

  const roll = rng();
  let slot4: ShopSlot;
  if (roll < 0.52) {
    const enh =
      KEYCAP_ENHANCEMENTS[Math.floor(rng() * KEYCAP_ENHANCEMENTS.length)];
    slot4 = {
      id: `enh_${enh.id}`,
      kind: 'enhancement',
      price: enh.cost,
      sold: false,
      enhancement: enh,
    };
  } else if (roll < 0.85) {
    const clip = ORING_CLIPS[Math.floor(rng() * ORING_CLIPS.length)];
    slot4 = {
      id: `clip_${clip.id}`,
      kind: 'clip',
      price: clip.cost,
      sold: false,
      clip,
    };
  } else {
    slot4 = {
      id: 'trim_card',
      kind: 'trim',
      price: 3,
      sold: false,
    };
  }

  return [...artisanSlots, wordPackSlot, slot4];
}

export const WorkshopShop: React.FC<WorkshopShopProps> = ({
  roundCompleted,
  totalRounds,
  mode,
  league,
  lang,
  summary,
  cash: initialCash,
  artisans: initialArtisans,
  deck: initialDeck,
  nextBossBlind,
  shopSeed = null,
  backgroundCssClass = 'deskmat-polos-hitam',
  isTimedOverlay = false,
  buyPhaseSecondsLeft,
  waitingReady = false,
  pinnedQuickbuy = null,
  discoveredMerges = [],
  lanShopToasts = [],
  onLanShopActivity,
  onPinQuickbuy,
  canRepairNow = true,
  onRepairNow,
  onDiscoverItem,
  onDiscoverMerge,
  onOpenCompendium,
  profile,
  skinId,
  onEquipCharacter,
  onEquipSkin,
  onEquipBackground,
  onPurchaseCharacter,
  onPurchaseSkin,
  onPurchaseBackground,
  onContinueNextRound,
  onQuitToMenu,
  onSurrenderRun,
}) => {
  const maxSkillSlots = MAX_SKILL_SLOTS;
  const [outemuBrokenName, setOutemuBrokenName] = useState<string | null>(() => {
    const hasOutemu = !isTimedOverlay && initialArtisans.some((a) => a.id === 'outemu_blue');
    const rngRoll = shopSeed ? createSeededRng(`${shopSeed}_outemu`)() : Math.random();
    if (hasOutemu && rngRoll < 1 / 6) {
      return 'Switch Klik Biru';
    }
    return null;
  });

  const [cash, setCash] = useState(initialCash);
  const [rivalBonusGuard, setRivalBonusGuard] = useState(0);
  const [maxHpBonusPct, setMaxHpBonusPct] = useState(0);
  const [restHealPct, setRestHealPct] = useState(0);
  const [startingShieldBonus, setStartingShieldBonus] = useState(0);
  const [artisans, setArtisans] = useState<ArtisanItem[]>(() =>
    (outemuBrokenName
      ? initialArtisans.filter((a) => a.id !== 'outemu_blue')
      : initialArtisans
    ).slice(0, maxSkillSlots)
  );
  const [deck, setDeck] = useState<WordCard[]>(initialDeck);
  const [rerollCost, setRerollCost] = useState(5);
  const [rerollIndex, setRerollIndex] = useState(0);
  const [slots, setSlots] = useState<ShopSlot[]>(() =>
    generateShopInventory(
      lang,
      league,
      initialArtisans.map((a) => a.id),
      initialDeck.map((c) => c.word),
      shopSeed ? createSeededRng(`${shopSeed}_r0`) : Math.random
    )
  );

  useEffect(() => {
    soundEngine.setBgmPaused(false);
    soundEngine.startBgm('shop', 0.2);
  }, []);

  // Explicit [B] Rehat Ngopi / Regang Jari (15s) between boss stages in Solo Endless
  const showMicrobreak =
    !isTimedOverlay &&
    mode === 'solo_roguelike' &&
    roundCompleted % 3 === 0 &&
    (totalRounds === 0 || roundCompleted < totalRounds);
  const [restActive, setRestActive] = useState(false);
  const [restCountdown, setRestCountdown] = useState(15);
  const [breakClaimed, setBreakClaimed] = useState(false);

  useEffect(() => {
    if (!showMicrobreak || !restActive || breakClaimed) return;
    const id = setInterval(() => {
      setRestCountdown((sec) => {
        if (sec <= 1) {
          setRestActive(false);
          setBreakClaimed(true);
          setCash((c) => c + 3);
          setMaxHpBonusPct((pct) => pct + 0.1);
          setRestHealPct((pct) => pct + 0.1);
          soundEngine.playCashChime();
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [showMicrobreak, restActive, breakClaimed]);

  const [pendingAction, setPendingAction] = useState<{
    slotId: string;
    kind: 'enhancement' | 'clip' | 'trim';
    price: number;
    enhancement?: KeycapEnhancement;
    clip?: ORingClip;
  } | null>(null);
  const [pickerIndex, setPickerIndex] = useState(0);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [showGearModal, setShowGearModal] = useState(false);
  const [inspectedSkill, setInspectedSkill] = useState<InspectableSkill | null>(null);
  const [selectedInspect, setSelectedInspect] = useState<
    { kind: 'shop'; slotId: string } | { kind: 'equipped'; index: number } | null
  >(null);
  const canMidRunGearSwitch = Boolean(
    mode === 'solo_roguelike' &&
      !isTimedOverlay &&
      profile &&
      skinId &&
      onEquipCharacter &&
      onEquipSkin &&
      onEquipBackground
  );

  const [notice, setNotice] = useState<string | null>(
    outemuBrokenName
      ? lang === 'id'
        ? 'Switch Klik Biru patah setelah stage selesai!'
        : 'Clicky Blue Switch cracked at the end of the stage!'
      : null
  );

  const nextBoss = useMemo(
    () => (nextBossBlind ? BOSS_BLINDS.find((b) => b.id === nextBossBlind) : null),
    [nextBossBlind]
  );

  const ownedIds = useMemo(() => new Set(artisans.map((a) => a.id)), [artisans]);
  const availableMerges = useMemo(
    () =>
      MERGE_RECIPES.filter(
        (r) => ownedIds.has(r.ingredientA) && ownedIds.has(r.ingredientB)
      ),
    [ownedIds]
  );

  const repairDisabled =
    cash < 3 ||
    (!isTimedOverlay && startingShieldBonus >= 60) ||
    (isTimedOverlay && !canRepairNow);

  const handleFixKeyboard = () => {
    if (repairDisabled) {
      if (isTimedOverlay && !canRepairNow && cash >= 3) {
        setNotice(
          lang === 'id'
            ? 'HP PCB & Tameng sudah penuh!'
            : 'Center PCB HP & Shield are already full!'
        );
      }
      soundEngine.playTypo();
      return;
    }
    soundEngine.playGuardClank();
    setCash((c) => c - 3);
    setStartingShieldBonus((s) => s + 25);
    if (isTimedOverlay) {
      onRepairNow?.();
    }
    setNotice(
      lang === 'id'
        ? isTimedOverlay
          ? 'Keyboard diservis! +25 HP PCB Utama & +25 Tameng langsung aktif!'
          : 'Keyboard diservis! Tahap berikutnya dimulai dengan +25 Tameng Awal.'
        : isTimedOverlay
        ? 'Keyboard serviced! +25 Center PCB HP & +25 Shield restored!'
        : 'Keyboard serviced! Next stage starts with +25 Starting Shield.'
    );
  };

  const handleMergeRecipe = (recipe: MergeRecipe) => {
    if (!ownedIds.has(recipe.ingredientA) || !ownedIds.has(recipe.ingredientB)) return;
    soundEngine.playParryRing();
    const hadFoil = artisans.some(
      (a) =>
        (a.id === recipe.ingredientA || a.id === recipe.ingredientB) && Boolean(a.isFoil)
    );
    setArtisans((prev) => [
      ...prev.filter((a) => a.id !== recipe.ingredientA && a.id !== recipe.ingredientB),
      { ...recipe.result, isFoil: hadFoil || recipe.result.isFoil },
    ]);
    onDiscoverMerge?.(recipe.id, recipe.resultId);
    onLanShopActivity?.(`Merge: ${recipe.result.name}`);
    setNotice(
      lang === 'id'
        ? `MERGE SUKSES! 2 kartu bergabung menjadi [${recipe.result.name}] & membebaskan 1 slot!`
        : `MERGE SUCCESS! Fused 2 cards into [${recipe.result.name}] & freed 1 squad slot!`
    );
  };

  const handleReroll = () => {
    if (cash < rerollCost) {
      soundEngine.playTypo();
      return;
    }
    const nextIdx = rerollIndex + 1;
    setRerollIndex(nextIdx);
    soundEngine.playCashChime();
    setCash((c) => c - rerollCost);
    setRerollCost((r) => r + 1);
    setSlots(
      generateShopInventory(
        lang,
        league,
        artisans.map((a) => a.id),
        deck.map((c) => c.word),
        shopSeed ? createSeededRng(`${shopSeed}_r${nextIdx}`) : Math.random
      )
    );
    setOutemuBrokenName(null);
  };

  const handleBuySlot = (slot: ShopSlot) => {
    if (slot.sold || cash < slot.price) {
      soundEngine.playTypo();
      return;
    }

    if (slot.kind === 'artisan' && slot.artisan) {
      if (artisans.length >= maxSkillSlots) {
        setNotice(
          lang === 'id'
            ? `Slot Skill penuh (${maxSkillSlots}/${maxSkillSlots})! Jual salah satu dulu.`
            : `Skill slots full (${maxSkillSlots}/${maxSkillSlots})! Sell one first.`
        );
        soundEngine.playTypo();
        return;
      }
      soundEngine.playCashChime();
      setCash((c) => c - slot.price);
      setArtisans((prev) => [...prev, slot.artisan!]);
      onDiscoverItem?.(slot.artisan.id);
      onLanShopActivity?.(slot.artisan.name);
      setSlots((prev) =>
        prev.map((s) => (s.id === slot.id ? { ...s, sold: true } : s))
      );
      return;
    }

    if (slot.kind === 'word_pack' && slot.wordCards) {
      soundEngine.playCashChime();
      setCash((c) => c - slot.price);
      setDeck((prev) => [...prev, ...slot.wordCards!]);
      onLanShopActivity?.(
        lang === 'id' ? 'Paket Kata (+2)' : 'Word Pack (+2)'
      );
      setSlots((prev) =>
        prev.map((s) => (s.id === slot.id ? { ...s, sold: true } : s))
      );
      setNotice(
        lang === 'id'
          ? `Menambahkan ${slot.wordCards.map((w) => w.word).join(', ')} ke Deck!`
          : `Added ${slot.wordCards.map((w) => w.word).join(', ')} to Deck!`
      );
      return;
    }

    if (slot.kind === 'trim' && deck.length <= 10) {
      setNotice(
        lang === 'id'
          ? 'Deck minimal 10 kartu!'
          : 'Minimum deck size is 10 cards!'
      );
      soundEngine.playTypo();
      return;
    }

    if (slot.kind === 'enhancement' || slot.kind === 'clip' || slot.kind === 'trim') {
      setPickerIndex(0);
      setPendingAction({
        slotId: slot.id,
        kind: slot.kind,
        price: slot.price,
        enhancement: slot.enhancement,
        clip: slot.clip,
      });
    }
  };

  const applyCardSelection = (cardUid: string) => {
    if (!pendingAction) return;
    soundEngine.playCashChime();
    setCash((c) => c - pendingAction.price);

    if (pendingAction.kind === 'trim') {
      setDeck((prev) => prev.filter((c) => c.uid !== cardUid));
    } else if (pendingAction.kind === 'enhancement' && pendingAction.enhancement) {
      onDiscoverItem?.(pendingAction.enhancement.id);
      setDeck((prev) =>
        prev.map((c) =>
          c.uid === cardUid ? { ...c, enhancement: pendingAction.enhancement!.id } : c
        )
      );
    } else if (pendingAction.kind === 'clip' && pendingAction.clip) {
      onDiscoverItem?.(`clip_${pendingAction.clip.id}`);
      setDeck((prev) =>
        prev.map((c) => (c.uid === cardUid ? { ...c, clip: pendingAction.clip!.id } : c))
      );
    }

    setSlots((prev) =>
      prev.map((s) => (s.id === pendingAction.slotId ? { ...s, sold: true } : s))
    );
    setPendingAction(null);
  };

  const moveArtisan = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= artisans.length) return;
    const copy = [...artisans];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setArtisans(copy);
    soundEngine.playKeystroke(1);
  };

  const sellArtisan = (idx: number) => {
    const art = artisans[idx];
    const refund = Math.floor(art.cost * 0.5);
    soundEngine.playCashChime();
    setCash((c) => c + refund);
    setArtisans((prev) => prev.filter((_, i) => i !== idx));
    if (art.id === 'kabel_konslet') {
      setRivalBonusGuard((g) => g + 30);
      setNotice(
        lang === 'id'
          ? 'Kabel Konslet dijual! Lawan mendapat +30 Tameng di tahap berikutnya.'
          : 'Sold Short-Circuit Cable! Rival starts next stage with +30 Shield.'
      );
    }
  };

  useEffect(() => {
    if (!pendingAction) return;
    pushModal('workshop-picker');
    return () => popModal('workshop-picker');
  }, [pendingAction]);

  useEffect(() => {
    if (!showQuitConfirm) return;
    pushModal('workshop-quit');
    return () => popModal('workshop-quit');
  }, [showQuitConfirm]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (showQuitConfirm) {
        if (!isTopModal('workshop-quit')) return;
        if (e.key === '1' || e.key === 'Enter') {
          e.preventDefault();
          soundEngine.playKeystroke(0);
          (onSurrenderRun || onQuitToMenu)();
        } else if (e.key === '2' || e.key === 'Escape') {
          e.preventDefault();
          soundEngine.playKeystroke(1);
          setShowQuitConfirm(false);
        }
        return;
      }

      if (pendingAction) {
        if (!isTopModal('workshop-picker')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          soundEngine.playKeystroke(0);
          setPendingAction(null);
          return;
        }
        if (/^[1-9]$/.test(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx < deck.length) {
            e.preventDefault();
            applyCardSelection(deck[idx].uid);
          }
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setPickerIndex((i) => Math.min(deck.length - 1, i + 1));
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPickerIndex((i) => Math.max(0, i - 1));
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setPickerIndex((i) => Math.min(deck.length - 1, i + 4));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setPickerIndex((i) => Math.max(0, i - 4));
          return;
        }
        if (e.key === 'Enter' && deck[pickerIndex]) {
          e.preventDefault();
          applyCardSelection(deck[pickerIndex].uid);
        }
        return;
      }

      if (showGearModal || anyModalOpen()) return;

      if (restActive) {
        if (e.key === 'Escape') {
          e.preventDefault();
          soundEngine.playKeystroke(0);
          setRestActive(false);
          setRestCountdown(15);
        }
        return;
      }

      if (['1', '2', '3', '4'].includes(e.key)) {
        const slot = slots[Number(e.key) - 1];
        if (slot) {
          e.preventDefault();
          handleBuySlot(slot);
        }
      } else if (e.key.toLowerCase() === 'g' && canMidRunGearSwitch) {
        e.preventDefault();
        soundEngine.playKeystroke(2);
        setShowGearModal(true);
      } else if (e.key.toLowerCase() === 'b' && showMicrobreak && !breakClaimed && !restActive) {
        e.preventDefault();
        soundEngine.playKeystroke(2);
        setRestCountdown(15);
        setRestActive(true);
      } else if (e.key.toLowerCase() === 'q') {
        e.preventDefault();
        handleFixKeyboard();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReroll();
      } else if (e.key.toLowerCase() === 'm' && availableMerges.length > 0) {
        e.preventDefault();
        handleMergeRecipe(availableMerges[0]);
      } else if (e.key.toLowerCase() === 'p' && onOpenCompendium) {
        e.preventDefault();
        soundEngine.playKeystroke(2);
        onOpenCompendium();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        commitContinue();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        setShowQuitConfirm(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Auto-commit when Buy Phase timer hits 0 (guarding against duplicate Enter/Click and respecting open quit confirmation)
  const autoCommittedRef = React.useRef(false);
  const commitContinue = React.useCallback(() => {
    if (autoCommittedRef.current || waitingReady || restActive) return;
    autoCommittedRef.current = true;
    setPendingAction(null);
    setInspectedSkill(null);
    onContinueNextRound(
      cash,
      artisans,
      deck,
      rivalBonusGuard,
      maxHpBonusPct,
      startingShieldBonus,
      restHealPct
    );
  }, [
    artisans,
    cash,
    deck,
    maxHpBonusPct,
    onContinueNextRound,
    restActive,
    restHealPct,
    rivalBonusGuard,
    startingShieldBonus,
    waitingReady,
  ]);

  useEffect(() => {
    if (!isTimedOverlay || typeof buyPhaseSecondsLeft !== 'number') return;
    if (buyPhaseSecondsLeft <= 0 && !showQuitConfirm) {
      commitContinue();
    }
  }, [buyPhaseSecondsLeft, commitContinue, isTimedOverlay, showQuitConfirm]);

  const toQuickbuyItem = (slot: ShopSlot): QuickbuyItem | null => {
    if (slot.kind === 'artisan' && slot.artisan) {
      return { id: slot.id, kind: 'artisan', price: slot.price, artisan: slot.artisan };
    }
    if (slot.kind === 'word_pack' && slot.wordCards) {
      return { id: slot.id, kind: 'word_pack', price: slot.price, wordCards: slot.wordCards };
    }
    if (slot.kind === 'enhancement' && slot.enhancement) {
      return { id: slot.id, kind: 'enhancement', price: slot.price, enhancement: slot.enhancement };
    }
    if (slot.kind === 'clip' && slot.clip) {
      return { id: slot.id, kind: 'clip', price: slot.price, clip: slot.clip };
    }
    return null;
  };

  const nextLabel = isTimedOverlay
    ? waitingReady
      ? lang === 'id'
        ? 'MENUNGGU PEMAIN...'
        : 'WAITING...'
      : lang === 'id'
      ? `Lanjut Fase ${roundCompleted + 1} [ENTER]`
      : `Start Phase ${roundCompleted + 1} [ENTER]`
    : mode === 'solo_roguelike'
    ? `${getStageLabel(roundCompleted + 1, lang)} [ENTER]`
    : totalRounds === 0
    ? `${lang === 'id' ? 'Ronde' : 'Round'} ${roundCompleted + 1} [ENTER]`
    : `${lang === 'id' ? 'Ronde' : 'Round'} ${roundCompleted + 1}/${totalRounds} [ENTER]`;

  const renderResponsiveSkillArt = (artId: string) => (
    <div className="flex justify-center py-0.5 sm:py-1">
      <span className="sm:hidden inline-flex">
        <SkillCardArt id={artId} size={38} />
      </span>
      <span className="hidden sm:inline-flex">
        <SkillCardArt id={artId} size={76} />
      </span>
    </div>
  );

  // Ensure mobile Tap-to-Inspect always points to a valid shop or equipped card
  const effectiveInspect = useMemo<
    { kind: 'shop'; slotId: string } | { kind: 'equipped'; index: number } | null
  >(() => {
    if (selectedInspect?.kind === 'shop') {
      const found = slots.find((s) => s.id === selectedInspect.slotId);
      if (found) return selectedInspect;
    }
    if (selectedInspect?.kind === 'equipped') {
      if (selectedInspect.index >= 0 && selectedInspect.index < artisans.length) {
        return selectedInspect;
      }
    }
    const firstUnsold = slots.find((s) => !s.sold);
    if (firstUnsold) return { kind: 'shop', slotId: firstUnsold.id };
    if (slots[0]) return { kind: 'shop', slotId: slots[0].id };
    if (artisans.length > 0) return { kind: 'equipped', index: 0 };
    return null;
  }, [artisans.length, selectedInspect, slots]);

  const getShortSlotTitle = (slot: ShopSlot): string => {
    if (slot.kind === 'artisan' && slot.artisan) return slot.artisan.name;
    if (slot.kind === 'word_pack') return lang === 'id' ? '2 Kata' : '2 Words';
    if (slot.kind === 'enhancement' && slot.enhancement) return slot.enhancement.name;
    if (slot.kind === 'clip' && slot.clip) return slot.clip.name;
    return lang === 'id' ? 'Buang' : 'Purge';
  };

  const getSlotArtId = (slot: ShopSlot): string => {
    if (slot.kind === 'artisan' && slot.artisan) return slot.artisan.id;
    if (slot.kind === 'enhancement' && slot.enhancement) return slot.enhancement.id;
    if (slot.kind === 'clip' && slot.clip) {
      return slot.clip.id === 'gold' ? 'gold_clip' : slot.clip.id;
    }
    if (slot.kind === 'trim') return 'trim';
    return 'word_pack';
  };

  const getSlotRarity = (slot: ShopSlot): SkillRarity => {
    if (slot.kind === 'artisan' && slot.artisan) return slot.artisan.rarity;
    if (slot.kind === 'enhancement') return 'JARANG';
    if (slot.kind === 'clip') return 'LANGKA';
    return 'BIASA';
  };

  const getSlotDesc = (slot: ShopSlot): string => {
    if (slot.kind === 'artisan' && slot.artisan) return slot.artisan.description[lang];
    if (slot.kind === 'word_pack' && slot.wordCards) {
      return slot.wordCards
        .map((w) => `${w.word} (${WORD_TIER_LABELS[w.tier][lang]})`)
        .join(' · ');
    }
    if (slot.kind === 'enhancement' && slot.enhancement) return slot.enhancement.description[lang];
    if (slot.kind === 'clip' && slot.clip) return slot.clip.description[lang];
    return lang === 'id'
      ? 'Hapus 1 kata lemah dari deck.'
      : 'Purge 1 weak word from deck.';
  };

  const inspectedShopSlot =
    effectiveInspect?.kind === 'shop'
      ? slots.find((s) => s.id === effectiveInspect.slotId) || null
      : null;
  const inspectedEquippedIdx =
    effectiveInspect?.kind === 'equipped' && effectiveInspect.index < artisans.length
      ? effectiveInspect.index
      : null;
  const inspectedEquipped =
    inspectedEquippedIdx !== null ? artisans[inspectedEquippedIdx] : null;

  return (
    <div className={`${isTimedOverlay ? '' : `min-h-screen w-full ${backgroundCssClass}`} relative`}>
      {/* Floating Hover Modal Overlay over Arena Deskmat */}
      <div className="fixed inset-0 z-40 bg-[#11121F]/84 backdrop-blur-sm overflow-y-auto px-2 py-2 sm:px-6 sm:py-6 flex items-start sm:items-start justify-center">
        <div className="animate-shop-enter w-full max-w-[1060px] rounded-2xl border-2 sm:border-[3px] border-[#0D0E17] bg-[#1A1C2E] p-2 sm:p-5 keeb-shadow-lg space-y-2 sm:space-y-4 my-auto">
          {/* Mobile 1-Screen No-Scroll Icon-First Workshop (< sm) */}
          <div className="sm:hidden flex flex-col gap-2">
            {/* 1. Top Bar (46px): BENGKEL · R1/3 | $12 | [→ Lanjut] */}
            <header className="h-[46px] rounded-xl border-2 border-[#0D0E17] bg-[#242740] px-2 flex items-center justify-between gap-1.5 keeb-shadow-sm">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-pixel text-[10px] text-[#F0B93C] truncate">
                  {isTimedOverlay
                    ? `BELANJA · F${roundCompleted}`
                    : mode === 'solo_roguelike'
                    ? `BENGKEL · S${roundCompleted}`
                    : `BENGKEL · R${roundCompleted}${totalRounds === 0 ? '' : `/${totalRounds}`}`}
                </span>
                {isTimedOverlay && typeof buyPhaseSecondsLeft === 'number' && (
                  <span
                    className={`rounded border border-[#0D0E17] px-1 py-0.5 font-pixel text-[10px] tabular-nums shrink-0 ${
                      buyPhaseSecondsLeft <= 5
                        ? 'bg-[#EB5358] text-[#EFEAD8] animate-pulse'
                        : 'bg-[#52D6DE] text-[#0D0E17]'
                    }`}
                  >
                    {String(Math.max(0, buyPhaseSecondsLeft)).padStart(2, '0')}s
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#0D0E17] bg-[#11121F] px-2 py-1 font-mono-keeb text-sm font-extrabold text-[#F0B93C] leading-none tabular-nums">
                  <PixelCashNoteIcon size={14} />
                  ${cash}
                </span>
                <button
                  type="button"
                  disabled={waitingReady || restActive}
                  onClick={commitContinue}
                  className="pixel-btn inline-flex items-center gap-1 rounded-xl bg-[#52D6DE] px-2.5 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] cursor-pointer whitespace-nowrap disabled:opacity-60 min-h-[34px]"
                >
                  <span>
                    {waitingReady
                      ? lang === 'id'
                        ? 'Tunggu'
                        : 'Wait'
                      : lang === 'id'
                      ? '→ Lanjut'
                      : '→ Next'}
                  </span>
                </button>
              </div>
            </header>

            {/* Compact 1-Line Round Result + Notice */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#0D0E17] bg-[#11121F]/80 px-2.5 py-1 font-mono-keeb text-[10px] tabular-nums">
              <span className={`font-bold truncate ${summary.won ? 'text-[#78C87A]' : 'text-[#EB5358]'}`}>
                {summary.won ? (lang === 'id' ? 'MENANG' : 'CLEAR') : (lang === 'id' ? 'KALAH' : 'LOST')} · {summary.avgWpm} WPM · {summary.accuracy}%
              </span>
              <span className="text-[#F0B93C] font-bold shrink-0">
                +${summary.cashEarned}
                {startingShieldBonus > 0 ? ` · +${startingShieldBonus}SHD` : ''}
              </span>
            </div>

            {notice && (
              <div className="rounded-lg border border-[#F0B93C]/70 bg-[#2C2514] px-2.5 py-1 font-sans text-[11px] font-bold text-[#F0B93C] leading-snug">
                {notice}
              </div>
            )}

            {/* 2. Equipped Squad Strip (Single 4-Column Row!) */}
            <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-2 space-y-1.5">
              <div className="flex items-center justify-between font-mono-keeb text-[10px] font-bold text-[#9BA3C2]">
                <span className="font-pixel text-[10px] text-[#EFEAD8]">
                  {lang === 'id'
                    ? `TERPASANG (${artisans.length}/${maxSkillSlots})`
                    : `EQUIPPED (${artisans.length}/${maxSkillSlots})`}
                </span>
                <span className="text-[#52D6DE]">
                  Deck: {deck.length}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: maxSkillSlots }).map((_, slotIdx) => {
                  const art = artisans[slotIdx];
                  if (!art) {
                    return (
                      <div
                        key={`empty_${slotIdx}`}
                        className="h-[66px] rounded-lg border-2 border-dashed border-[#2F3454] bg-[#11121F]/65 flex flex-col items-center justify-center text-[#9BA3C2]/55"
                      >
                        <span className="font-pixel text-[10px]">#{slotIdx + 1}</span>
                      </div>
                    );
                  }
                  const rStyle = RARITY_STYLES[art.rarity] || RARITY_STYLES.BIASA;
                  const isSelected =
                    effectiveInspect?.kind === 'equipped' &&
                    effectiveInspect.index === slotIdx;
                  return (
                    <button
                      key={`${art.id}_${slotIdx}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setSelectedInspect({ kind: 'equipped', index: slotIdx });
                      }}
                      style={{
                        ...rStyle.cardStyle,
                        borderColor: isSelected
                          ? '#52D6DE'
                          : art.isFoil
                          ? '#F0B93C'
                          : rStyle.cardStyle.borderColor,
                      }}
                      className={`relative min-h-[66px] py-1 rounded-lg border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform ${
                        isSelected ? 'ring-2 ring-[#52D6DE] -translate-y-0.5' : ''
                      }`}
                    >
                      <span className="absolute top-0.5 left-1 font-pixel text-[10px] text-[#EFEAD8]/85">
                        #{slotIdx + 1}
                      </span>
                      {art.isFoil && (
                        <span className="absolute top-0.5 right-1 font-pixel text-[10px] text-[#F0B93C]">
                          ✦
                        </span>
                      )}
                      <SkillCardArt id={art.id} size={34} />
                      <span className="font-sans text-[10px] font-bold text-[#EFEAD8] line-clamp-2 text-center max-w-full px-1 leading-tight">
                        {art.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Franken-Merge pill ONLY when a recipe pair is ready */}
              {availableMerges.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {availableMerges.map((recipe, rIdx) => (
                    <button
                      key={recipe.id}
                      type="button"
                      onClick={() => handleMergeRecipe(recipe)}
                      className="pixel-btn flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#F0B93C] px-2 py-1 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {rIdx === 0 ? '[M] ' : ''}
                        {lang === 'id' ? 'GABUNGKAN' : 'MERGE'}: {recipe.result.name}!
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Tap-to-Inspect Detail Strip (Compact 2-line Horizontal Inspector Bar) */}
            <div className="rounded-xl border-2 border-[#52D6DE]/75 bg-[#11121F]/88 p-2.5 flex flex-col gap-1.5 min-h-[78px]">
              {inspectedShopSlot ? (
                <>
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="shrink-0">
                        <SkillCardArt id={getSlotArtId(inspectedShopSlot)} size={38} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="font-display text-xs font-extrabold text-[#EFEAD8] leading-tight">
                            {getShortSlotTitle(inspectedShopSlot)}
                          </span>
                          <span
                            className="rounded border border-[#0D0E17] px-1 py-0.5 font-mono-keeb text-[10px] font-extrabold leading-none shrink-0"
                            style={{
                              backgroundColor: RARITY_STYLES[getSlotRarity(inspectedShopSlot)].pillBg,
                              color: RARITY_STYLES[getSlotRarity(inspectedShopSlot)].pillText,
                            }}
                          >
                            {lang === 'id'
                              ? RARITY_STYLES[getSlotRarity(inspectedShopSlot)].label
                              : RARITY_STYLES[getSlotRarity(inspectedShopSlot)].labelEn}
                          </span>
                        </div>
                        <p className="font-sans text-[11px] text-[#EFEAD8]/85 leading-snug line-clamp-2 mt-0.5">
                          {getSlotDesc(inspectedShopSlot)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    {onPinQuickbuy && !inspectedShopSlot.sold && toQuickbuyItem(inspectedShopSlot) && (
                      <button
                        type="button"
                        onClick={() => {
                          const qb = toQuickbuyItem(inspectedShopSlot);
                          if (!qb) return;
                          soundEngine.playKeystroke(2);
                          onPinQuickbuy(pinnedQuickbuy?.id === qb.id ? null : qb);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#0D0E17] px-2 py-1 font-mono-keeb text-[10px] font-extrabold cursor-pointer ${
                          pinnedQuickbuy?.id === inspectedShopSlot.id
                            ? 'bg-[#F0B93C] text-[#0D0E17]'
                            : 'bg-[#242740] text-[#F0B93C]'
                        }`}
                      >
                        <Pin className="w-3 h-3" />
                        <span>{pinnedQuickbuy?.id === inspectedShopSlot.id ? 'Pinned' : 'Pin'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={inspectedShopSlot.sold || cash < inspectedShopSlot.price}
                      onClick={() => handleBuySlot(inspectedShopSlot)}
                      className="pixel-btn inline-flex items-center gap-1 rounded-lg bg-[#78C87A] px-3 py-1 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] disabled:bg-[#2F3454] disabled:text-[#9BA3C2] cursor-pointer whitespace-nowrap"
                    >
                      {inspectedShopSlot.sold
                        ? lang === 'id'
                          ? 'TERJUAL'
                          : 'SOLD'
                        : lang === 'id'
                        ? `Beli $${inspectedShopSlot.price}`
                        : `Buy $${inspectedShopSlot.price}`}
                    </button>
                  </div>
                </>
              ) : inspectedEquipped && inspectedEquippedIdx !== null ? (
                <>
                  <div className="flex items-start gap-2 min-w-0">
                    <div className="shrink-0">
                      <SkillCardArt id={inspectedEquipped.id} size={38} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-display text-xs font-extrabold text-[#EFEAD8] leading-tight">
                          {inspectedEquipped.name}
                        </span>
                        <span
                          className="rounded border border-[#0D0E17] px-1 py-0.5 font-mono-keeb text-[10px] font-extrabold leading-none shrink-0"
                          style={{
                            backgroundColor: (RARITY_STYLES[inspectedEquipped.rarity] || RARITY_STYLES.BIASA).pillBg,
                            color: (RARITY_STYLES[inspectedEquipped.rarity] || RARITY_STYLES.BIASA).pillText,
                          }}
                        >
                          {lang === 'id'
                            ? (RARITY_STYLES[inspectedEquipped.rarity] || RARITY_STYLES.BIASA).label
                            : (RARITY_STYLES[inspectedEquipped.rarity] || RARITY_STYLES.BIASA).labelEn}
                        </span>
                      </div>
                      <p className="font-sans text-[11px] text-[#EFEAD8]/85 leading-snug line-clamp-2 mt-0.5">
                        {inspectedEquipped.description[lang]}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={inspectedEquippedIdx === 0}
                        onClick={() => {
                          moveArtisan(inspectedEquippedIdx, -1);
                          setSelectedInspect({
                            kind: 'equipped',
                            index: Math.max(0, inspectedEquippedIdx - 1),
                          });
                        }}
                        className="rounded-lg border-2 border-[#0D0E17] bg-[#242740] px-2 py-1 text-[#EFEAD8] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={inspectedEquippedIdx === artisans.length - 1}
                        onClick={() => {
                          moveArtisan(inspectedEquippedIdx, 1);
                          setSelectedInspect({
                            kind: 'equipped',
                            index: Math.min(artisans.length - 1, inspectedEquippedIdx + 1),
                          });
                        }}
                        className="rounded-lg border-2 border-[#0D0E17] bg-[#242740] px-2 py-1 text-[#EFEAD8] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(2);
                          setInspectedSkill({
                            id: inspectedEquipped.id,
                            artId: inspectedEquipped.id,
                            name: inspectedEquipped.name,
                            category: inspectedEquipped.category,
                            rarity: inspectedEquipped.rarity,
                            cost: inspectedEquipped.cost,
                            description: inspectedEquipped.description,
                          });
                        }}
                        className="rounded-lg border-2 border-[#0D0E17] bg-[#242740] p-1 text-[#52D6DE] cursor-pointer"
                        aria-label="Info"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sellArtisan(inspectedEquippedIdx);
                        setSelectedInspect(null);
                      }}
                      className="pixel-btn rounded-lg bg-[#EB5358] px-2.5 py-1 font-mono-keeb text-[10px] font-extrabold text-[#EFEAD8] cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'id' ? 'Jual' : 'Sell'} +${Math.floor(inspectedEquipped.cost * 0.5)}
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center font-sans text-[11px] text-[#9BA3C2] py-3">
                  {lang === 'id'
                    ? 'Ketuk kartu untuk melihat detail & membeli.'
                    : 'Tap a card to inspect & buy.'}
                </div>
              )}
            </div>

            {/* 4. Shop Shelf (Single 4-Column Row! Tap to inspect, tap again to buy!) */}
            <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-2 space-y-1.5">
              <div className="flex items-center justify-between font-mono-keeb text-[10px] text-[#9BA3C2]">
                <span className="font-pixel text-[10px] text-[#F0B93C]">
                  {lang === 'id' ? 'RAK BENGKEL' : 'SHOP SHELF'}
                </span>
                <span>
                  {lang === 'id' ? 'Ketuk 2× beli cepat' : 'Tap 2× quick buy'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {slots.map((slot) => {
                  const rStyle = RARITY_STYLES[getSlotRarity(slot)];
                  const isSelected =
                    effectiveInspect?.kind === 'shop' &&
                    effectiveInspect.slotId === slot.id;
                  const isPinned = pinnedQuickbuy?.id === slot.id;
                  const affordable = cash >= slot.price;
                  return (
                    <button
                      key={`mob_${slot.id}`}
                      type="button"
                      onClick={() => {
                        if (isSelected && !slot.sold) {
                          handleBuySlot(slot);
                        } else {
                          soundEngine.playKeystroke(1);
                          setSelectedInspect({ kind: 'shop', slotId: slot.id });
                        }
                      }}
                      style={
                        slot.sold
                          ? undefined
                          : {
                              ...rStyle.cardStyle,
                              borderColor: isSelected
                                ? '#52D6DE'
                                : slot.artisan?.isFoil
                                ? '#F0B93C'
                                : rStyle.cardStyle.borderColor,
                            }
                      }
                      className={`relative rounded-lg border-2 p-1.5 flex flex-col items-center justify-between gap-1 min-h-[82px] cursor-pointer transition-transform ${
                        slot.sold
                          ? 'bg-[#11121F]/65 border-[#0D0E17] opacity-40'
                          : isSelected
                          ? 'ring-2 ring-[#52D6DE] -translate-y-0.5'
                          : ''
                      }`}
                    >
                      {isPinned && !slot.sold && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#F0B93C] border border-[#0D0E17]"
                        />
                      )}
                      {slot.artisan?.isFoil && !slot.sold && (
                        <span className="absolute top-0.5 left-1 font-pixel text-[10px] text-[#F0B93C]">
                          ✦
                        </span>
                      )}
                      <SkillCardArt id={getSlotArtId(slot)} size={36} />
                      <span className="font-sans text-[10px] font-bold text-[#EFEAD8] leading-tight line-clamp-2 text-center max-w-full">
                        {getShortSlotTitle(slot)}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold leading-none tabular-nums ${
                          slot.sold
                            ? 'bg-[#242740] text-[#9BA3C2]'
                            : affordable
                            ? 'bg-[#11121F] text-[#F0B93C]'
                            : 'bg-[#361F24] text-[#EB5358]'
                        }`}
                      >
                        {slot.sold ? (lang === 'id' ? 'HABIS' : 'SOLD') : `$${slot.price}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Bottom Utility Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={handleFixKeyboard}
                disabled={repairDisabled}
                className="pixel-btn flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#78C87A] px-2 py-2 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Wrench className="w-3 h-3 shrink-0" />
                <span>{lang === 'id' ? 'Servis $3' : 'Repair $3'}</span>
              </button>
              <button
                type="button"
                onClick={handleReroll}
                disabled={cash < rerollCost}
                className="pixel-btn flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#F0B93C] px-2 py-2 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3 shrink-0" />
                <span>{lang === 'id' ? `Acak $${rerollCost}` : `Reroll $${rerollCost}`}</span>
              </button>
              {canMidRunGearSwitch && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    setShowGearModal(true);
                  }}
                  className="pixel-btn inline-flex items-center justify-center gap-1 rounded-lg bg-[#19303B] px-2.5 py-2 font-mono-keeb text-[10px] font-bold text-[#52D6DE] cursor-pointer whitespace-nowrap"
                >
                  <Palette className="w-3 h-3 shrink-0" />
                  <span>Gear</span>
                </button>
              )}
              {onOpenCompendium && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    onOpenCompendium();
                  }}
                  className="pixel-btn inline-flex items-center justify-center gap-1 rounded-lg bg-[#2D2144] px-2.5 py-2 font-mono-keeb text-[10px] font-bold text-[#F0B93C] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3 h-3 shrink-0" />
                  <span>{lang === 'id' ? 'Buku' : 'Guide'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowQuitConfirm(true)}
                className="pixel-btn rounded-lg bg-[#242740] px-2.5 py-2 font-mono-keeb text-[10px] font-bold text-[#EB5358] cursor-pointer whitespace-nowrap"
              >
                {lang === 'id' ? 'Akhiri' : 'End'}
              </button>
            </div>
          </div>

          {/* Desktop Workshop Layout (sm+) */}
          <div className="hidden sm:block space-y-4">
          {/* Header Summary Banner (Slim 2-row sticky bar on < md mobile, full desktop layout on md+) */}
          <div className="sticky top-0 z-30 md:static rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#181822] bg-[#20202C] p-2 sm:p-5 keeb-shadow flex flex-col gap-1.5 md:gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Mobile < md Tight Row 1: Title + Timer + Cash + Next */}
            <div className="flex md:hidden items-center justify-between gap-1.5 w-full min-w-0">
              <div className="min-w-0 flex-1 flex items-center gap-1.5">
                <span className="font-pixel text-[10px] text-[#F5C84C] truncate leading-tight">
                  {isTimedOverlay
                    ? lang === 'id'
                      ? `BELANJA · F${roundCompleted}`
                      : `BUY · P${roundCompleted}`
                    : mode === 'solo_roguelike'
                    ? `${lang === 'id' ? 'BENGKEL' : 'SHOP'} · ${getStageLabel(roundCompleted, lang)}`
                    : `${lang === 'id' ? 'BENGKEL · RONDE' : 'SHOP · ROUND'} ${roundCompleted}${
                        totalRounds === 0 ? '' : `/${totalRounds}`
                      }`}
                </span>
                {isTimedOverlay && typeof buyPhaseSecondsLeft === 'number' && (
                  <span
                    className={`rounded border border-[#181822] px-1.5 py-0.5 font-pixel text-[10px] tabular-nums shrink-0 ${
                      buyPhaseSecondsLeft <= 5
                        ? 'bg-[#FF5559] text-white animate-pulse'
                        : 'bg-[#57DCE0] text-[#181822]'
                    }`}
                  >
                    00:{String(Math.max(0, buyPhaseSecondsLeft)).padStart(2, '0')}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded-lg border-2 border-[#181822] bg-[#292936] px-2 py-1 font-mono-keeb text-sm font-extrabold text-[#F5C84C] leading-none tabular-nums">
                  ${cash}
                </span>
                <button
                  type="button"
                  disabled={waitingReady || restActive}
                  onClick={commitContinue}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-2.5 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#181822] keeb-shadow cursor-pointer whitespace-nowrap disabled:opacity-60 min-h-[34px]"
                >
                  <span>→ {nextLabel}</span>
                </button>
              </div>
            </div>

            {/* Mobile < md Tight Row 2: Compact Secondary Actions */}
            <div className="flex md:hidden items-center justify-end gap-1.5 w-full">
              {onOpenCompendium && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    onOpenCompendium();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#181822] bg-[#362657] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#F5C84C] cursor-pointer whitespace-nowrap min-h-[30px]"
                >
                  <BookOpen className="w-3 h-3 shrink-0" />
                  <span>{lang === 'id' ? 'Pedoman' : 'Guide'}</span>
                </button>
              )}
              {canMidRunGearSwitch && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    setShowGearModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#181822] bg-[#19303B] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#57DCE0] cursor-pointer whitespace-nowrap min-h-[30px]"
                >
                  <Palette className="w-3 h-3 shrink-0" />
                  <span>{lang === 'id' ? 'Ganti Gear' : 'Gear'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowQuitConfirm(true)}
                className="rounded-lg border border-[#181822] bg-[#292936] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/85 cursor-pointer whitespace-nowrap min-h-[30px]"
              >
                {lang === 'id' ? 'Akhiri' : 'End'}
              </button>
            </div>

            {/* Desktop md+ Full Header */}
            <div className="hidden md:block flex-1 min-w-[260px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-xs text-[#F5C84C]">
                  {isTimedOverlay
                    ? lang === 'id'
                      ? `FASE BELANJA · FASE ${roundCompleted}`
                      : `BUY PHASE · PHASE ${roundCompleted} CLEAR`
                    : mode === 'solo_roguelike'
                    ? `${lang === 'id' ? 'BENGKEL' : 'WORKSHOP'} · ${getStageLabel(
                        roundCompleted,
                        lang
                      )} ${lang === 'id' ? 'SELESAI' : 'CLEAR'}`
                    : `${lang === 'id' ? 'BENGKEL · RONDE' : 'WORKSHOP · ROUND'} ${roundCompleted}${
                        totalRounds === 0 ? '' : `/${totalRounds}`
                      }`}
                </span>
                {isTimedOverlay && typeof buyPhaseSecondsLeft === 'number' && (
                  <span
                    className={`rounded-lg border-2 border-[#181822] px-2 py-0.5 font-pixel text-xs tabular-nums ${
                      buyPhaseSecondsLeft <= 5
                        ? 'bg-[#FF5559] text-white animate-pulse'
                        : 'bg-[#57DCE0] text-[#181822]'
                    }`}
                  >
                    00:{String(Math.max(0, buyPhaseSecondsLeft)).padStart(2, '0')}
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1 leading-tight">
                {isTimedOverlay
                  ? lang === 'id'
                    ? 'Beli Upgrade & Pin Quickbuy [TAB]!'
                    : 'Buy Upgrades & Pin Quickbuy [TAB]!'
                  : summary.won
                  ? lang === 'id'
                    ? 'Tahap Dimenangkan!'
                    : 'Stage Cleared!'
                  : lang === 'id'
                  ? 'Tahap Kalah — Saatnya Counter-Build'
                  : 'Stage Lost — Time to Upgrade'}
              </h2>
              <p className="text-sm text-[#F4EBDD]/75 mt-1 font-mono-keeb">
                {summary.avgWpm} WPM · {summary.accuracy}% {lang === 'id' ? 'Akurasi' : 'Accuracy'} ·{' '}
                {summary.damageDealt} DMG · {summary.parries}{' '}
                {lang === 'id' ? 'Tangkis' : 'Parries'} · +${summary.cashEarned}{' '}
                {lang === 'id' ? 'Dana' : 'Cash'} ({lang === 'id' ? 'Bunga' : 'Interest'} +$
                {summary.interestEarned})
              </p>
            </div>

            <div className="hidden md:flex flex-wrap items-center justify-end gap-2 shrink-0">
              {canMidRunGearSwitch && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    setShowGearModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#19303B] px-3 py-2 font-mono-keeb text-xs font-bold text-[#57DCE0] hover:bg-[#21404F] cursor-pointer whitespace-nowrap"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>
                    <span>[G] </span>
                    {lang === 'id' ? 'Ganti Gear / Skin' : 'Gear / Skin'}
                  </span>
                </button>
              )}
              {onOpenCompendium && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    onOpenCompendium();
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#362657] px-3 py-2 font-mono-keeb text-xs font-bold text-[#F5C84C] hover:bg-[#44306D] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    <span>[P] </span>
                    {lang === 'id' ? 'Pedoman' : 'Guide'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowQuitConfirm(true)}
                className="rounded-xl border-2 border-[#181822] bg-[#292936] px-3 py-2 font-mono-keeb text-xs font-bold text-[#F4EBDD]/80 hover:text-white cursor-pointer"
              >
                <span>[ESC] </span>
                {lang === 'id' ? 'Akhiri Run' : 'End Run'}
              </button>

              <div className="rounded-xl border-2 border-[#181822] bg-[#292936] px-4 py-2 text-right">
                <div className="text-[11px] font-semibold text-[#F4EBDD]/65 leading-none">
                  {lang === 'id' ? 'DANA' : 'CASH'}
                </div>
                <div className="font-mono-keeb text-2xl font-extrabold text-[#F5C84C] leading-tight">
                  ${cash}
                </div>
              </div>

              <button
                type="button"
                disabled={waitingReady || restActive}
                onClick={commitContinue}
                className="inline-flex items-center gap-2 rounded-xl border-[3px] border-[#181822] bg-[#57DCE0] px-5 py-3 font-pixel text-sm text-[#181822] keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <span>{nextLabel}</span>
                <ArrowRightCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mobile < md Scrollable Round Summary Banner */}
          <div className="md:hidden rounded-xl border-2 border-[#181822] bg-[#1B1C28] px-3 py-2 flex flex-col gap-0.5">
            <h2 className="font-display text-sm font-extrabold text-white leading-tight">
              {isTimedOverlay
                ? lang === 'id'
                  ? 'Beli Upgrade & Pin Quickbuy!'
                  : 'Buy Upgrades & Pin Quickbuy!'
                : summary.won
                ? lang === 'id'
                  ? 'Tahap Dimenangkan!'
                  : 'Stage Cleared!'
                : lang === 'id'
                ? 'Tahap Kalah — Saatnya Counter-Build'
                : 'Stage Lost — Time to Upgrade'}
            </h2>
            <p className="font-mono-keeb text-[11px] text-[#F4EBDD]/80 leading-snug">
              {summary.avgWpm} WPM · {summary.accuracy}% · {summary.damageDealt} DMG · +$
              {summary.cashEarned}
              {summary.interestEarned > 0 ? ` (+$${summary.interestEarned})` : ''}
            </p>
          </div>

        {lanShopToasts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-[#181822] bg-[#181A24] px-3 py-2">
            <span className="font-pixel text-[10px] text-[#57DCE0]">LIVE SHOP:</span>
            {lanShopToasts.map((t) => (
              <span
                key={t.id}
                className={`inline-flex items-center gap-1 rounded-md border border-[#181822] px-2 py-0.5 font-mono-keeb text-[11px] font-bold ${
                  t.isReady
                    ? 'bg-[#1D3525] text-[#8CCF8A]'
                    : 'bg-[#292D3E] text-[#F5C84C]'
                }`}
              >
                <span className="text-white">{t.playerName}:</span>
                <span>{t.itemLabel}</span>
              </span>
            ))}
          </div>
        )}

        {/* Optional [B] Rehat Ngopi / Regang Jari 15s (every 3 stages) */}
        {showMicrobreak && (
          <div className="rounded-2xl border-[3px] border-[#8CCF8A] bg-[#1F3025] p-4 keeb-shadow flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {restActive ? (
                <CatStretchPixel size={52} />
              ) : (
                <Coffee className="w-8 h-8 text-[#8CCF8A] shrink-0" />
              )}
              <div>
                <div className="font-pixel text-xs sm:text-sm text-[#8CCF8A]">
                  {lang === 'id'
                    ? 'REHAT NGOPI / REGANG JARI (BABAK SELESAI!)'
                    : 'COFFEE BREAK / FINGER STRETCH (CHAPTER CLEAR!)'}
                </div>
                <p className="text-xs text-[#F4EBDD]/85 mt-0.5">
                  {breakClaimed
                    ? lang === 'id'
                      ? 'Bonus Jari Segar aktif: +10% Max HP, +10% Pulih HP & +$3 Dana!'
                      : 'Fresh Fingers active: +10% Max HP, +10% Heal & +$3 Cash!'
                    : restActive
                    ? lang === 'id'
                      ? 'Regangkan jari sejenak... Tekan [ESC] untuk batal tanpa hadiah.'
                      : 'Stretch your fingers... Press [ESC] to cancel without reward.'
                    : lang === 'id'
                    ? 'Opsional: Istirahat 15 detik untuk mendapat +10% Max HP, +10% Pulih HP & +$3 Dana.'
                    : 'Optional: Take a 15s stretch break for +10% Max HP, +10% Heal & +$3 Cash.'}
                </p>
              </div>
            </div>

            {breakClaimed ? (
              <div className="rounded-xl border-2 border-[#181822] bg-[#181822] px-4 py-2 font-pixel text-sm text-[#8CCF8A] shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> {lang === 'id' ? 'JARI SEGAR!' : 'REFRESHED!'}
                </span>
              </div>
            ) : restActive ? (
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-xl border-2 border-[#181822] bg-[#181822] px-4 py-2 font-pixel text-sm text-[#F5C84C] tabular-nums">
                  {restCountdown}s
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(0);
                    setRestActive(false);
                    setRestCountdown(15);
                  }}
                  className="rounded-xl border-2 border-[#181822] bg-[#36232B] px-3 py-2 font-mono-keeb text-xs font-bold text-[#FF91B5] cursor-pointer"
                >
                  {lang === 'id' ? '[ESC] Batal' : '[ESC] Cancel'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  setRestCountdown(15);
                  setRestActive(true);
                }}
                className="rounded-xl border-2 border-[#181822] bg-[#8CCF8A] px-4 py-2.5 font-pixel text-xs text-[#181822] keeb-shadow-sm hover:brightness-105 cursor-pointer shrink-0"
              >
                {lang === 'id' ? '[B] Rehat Ngopi (15 detik)' : '[B] Coffee Break (15s)'}
              </button>
            )}
          </div>
        )}

        {notice && (
          <div className="rounded-xl border-2 border-[#F5C84C] bg-[#332B1D] px-4 py-2 text-sm font-semibold text-[#F5C84C]">
            {notice}
          </div>
        )}

        {nextBoss && (
          <div className="rounded-xl border-2 border-[#FF5559] bg-[#36232B] px-4 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-[#FF5559]">
              {lang === 'id' ? 'Aturan Boss Berikutnya:' : 'Upcoming Boss Rule:'} {nextBoss.name[lang]}
            </span>
            <span className="text-[#F4EBDD]">{nextBoss.description[lang]}</span>
          </div>
        )}

        {/* Equipped Skill Cards + Lab Frankenswitch */}
        <div className="rounded-2xl border-2 sm:border-[3px] border-[#181822] bg-[#2F2F40] p-2.5 sm:p-4 keeb-shadow space-y-2 sm:space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h3 className="font-mono-keeb text-xs font-extrabold sm:font-pixel sm:text-sm text-white">
                {lang === 'id'
                  ? `KARTU SKILL TERPASANG (${artisans.length}/${maxSkillSlots})`
                  : `EQUIPPED SKILL CARDS (${artisans.length}/${maxSkillSlots})`}
              </h3>
              {getActiveBuildSynergies(artisans).map((syn) => (
                <span
                  key={syn.id}
                  title={syn.summary[lang]}
                  className="inline-flex items-center gap-1 rounded-md border border-[#181822] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                  style={{ backgroundColor: syn.color }}
                >
                  <span>⚡ {syn.name[lang]}</span>
                  <span>({syn.count})</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-keeb text-[#F4EBDD]/70">
              {startingShieldBonus > 0 && (
                <span className="text-[#8CCF8A] font-bold">
                  +{startingShieldBonus} Tameng Awal
                </span>
              )}
              <span>
                Deck: {deck.length} {lang === 'id' ? 'Kata' : 'Words'}
              </span>
            </div>
          </div>

          {artisans.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-[#4A4A60] py-5 text-center text-sm text-[#F4EBDD]/60">
              {lang === 'id'
                ? 'Belum ada Kartu Skill. Beli di rak Bengkel di bawah!'
                : 'No Skill Cards equipped yet. Buy one from the Workshop shelf below!'}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5">
              {artisans.map((art, idx) => {
                const rarityStyle = RARITY_STYLES[art.rarity] || RARITY_STYLES.BIASA;
                const catStyle = CATEGORY_LABELS[art.category] || CATEGORY_LABELS.AKSESORI;
                return (
                  <div
                    key={art.id}
                    style={{
                      ...rarityStyle.cardStyle,
                      ...(art.isFoil
                        ? {
                            borderColor: '#F5C84C',
                            boxShadow:
                              '0 0 18px rgba(245, 200, 76, 0.35), inset 0 0 18px rgba(245, 200, 76, 0.16)',
                          }
                        : {}),
                    }}
                    className="relative overflow-hidden rounded-xl border-2 sm:border-[3px] p-2 sm:p-3.5 flex flex-col justify-between gap-1 sm:gap-2.5 keeb-shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playKeystroke(2);
                        setInspectedSkill({
                          id: art.id,
                          artId: art.id,
                          name: art.name,
                          category: art.category,
                          rarity: art.rarity,
                          cost: art.cost,
                          description: art.description,
                        });
                      }}
                      title={lang === 'id' ? 'Info & Resep Merge [i]' : 'Info & Merge Synergy [i]'}
                      className="absolute top-1.5 right-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#181822] bg-[#181822]/85 text-[#57DCE0] hover:bg-[#57DCE0] hover:text-[#181822] cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                    {rarityStyle.hasSparkle && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-9 font-pixel text-[10px] text-[#F5C84C] animate-pulse"
                      >
                        ✦
                      </span>
                    )}
                    {rarityStyle.hasSheen && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rotate-45 bg-white/10"
                      />
                    )}
                    <div className="relative z-10 flex flex-col gap-1 sm:gap-2 pt-0.5">
                      {/* Category & Rarity pills (clear of top-right [i] button) */}
                      <div className="flex flex-wrap items-center gap-1 pr-7 sm:pr-8">
                        <span
                          className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822] leading-none"
                          style={{ backgroundColor: catStyle.color }}
                        >
                          [{lang === 'id' ? catStyle.tag : catStyle.tagEn}]
                        </span>
                        <span
                          className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold leading-none"
                          style={{
                            backgroundColor: rarityStyle.pillBg,
                            color: rarityStyle.pillText,
                          }}
                        >
                          {lang === 'id' ? rarityStyle.label : rarityStyle.labelEn}
                        </span>
                      </div>

                      {/* Responsive 38px mobile / 76px desktop Pixel Illustration */}
                      {renderResponsiveSkillArt(art.id)}

                      <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight text-center flex items-center justify-center gap-1 flex-wrap">
                        <span>{art.name}</span>
                        {art.isFoil && (
                          <span className="inline-flex items-center gap-0.5 rounded border border-[#181822] bg-gradient-to-r from-[#F5C84C] via-[#FFF3B0] to-[#F5C84C] px-1 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]">
                            ✦ FOIL ×1.25
                          </span>
                        )}
                      </div>
                      <p className="font-sans text-[11px] sm:text-xs text-[#F4EBDD]/90 leading-snug text-center">
                        {art.description[lang]}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-1 pt-2 border-t border-white/15">
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveArtisan(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move Left"
                          className="rounded border border-[#181822] bg-[#181822]/80 p-1.5 text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveArtisan(idx, 1)}
                          disabled={idx === artisans.length - 1}
                          aria-label="Move Right"
                          className="rounded border border-[#181822] bg-[#181822]/80 p-1.5 text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => sellArtisan(idx)}
                        className="rounded border border-[#181822] bg-[#FF5559] px-2 py-1 font-mono-keeb text-[10px] font-extrabold text-white cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {lang === 'id' ? 'Jual' : 'Sell'} +${Math.floor(art.cost * 0.5)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Frankenswitch Merge Bar */}
          <div
            className={`rounded-xl border-2 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 ${
              availableMerges.length > 0
                ? 'border-[#F5C84C] bg-gradient-to-r from-[#143A42] to-[#3D2F10]'
                : 'border-[#181822] bg-[#20202C]'
            }`}
          >
            <div className="text-xs font-mono-keeb">
              <span className="font-pixel text-[10px] text-[#F5C84C] mr-2">
                FRANKEN-MERGE
              </span>
              <span className="text-[#F4EBDD]/85">
                {availableMerges.length > 0
                  ? lang === 'id'
                    ? 'Resep cocok ditemukan! Gabungkan 2 kartu jadi 1 kartu HYBRID (membebaskan 1 slot):'
                    : 'Matching recipe ready! Fuse 2 cards into 1 HYBRID card (frees 1 slot):'
                  : lang === 'id'
                  ? 'Koleksi pasangan Switch + Mod tertentu di Squad untuk menggabungkan kartu HYBRID! Cek [P] Pedoman Merge.'
                  : 'Collect matching pairs in your Squad to fuse HYBRID cards! See [P] Merge Guide.'}
              </span>
            </div>
            {availableMerges.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {availableMerges.map((recipe, rIdx) => (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => handleMergeRecipe(recipe)}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-3.5 py-1.5 font-mono-keeb text-xs font-extrabold text-[#181822] shadow-[0_0_14px_rgba(245,200,76,0.55)] hover:-translate-y-0.5 transition-transform cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      {rIdx === 0 ? '[M] ' : ''}GABUNGKAN: {recipe.result.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Shop Shelf ([1]-[4] Cards + [Q] Fix Keyboard + [R] Reroll) */}
        <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40] p-4 keeb-shadow">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#F5C84C]" />
              <h3 className="font-pixel text-sm text-white">
                {lang === 'id' ? 'RAK BENGKEL & MODIFIKASI' : 'WORKSHOP SHELF'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFixKeyboard}
                disabled={repairDisabled}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#8CCF8A] px-3.5 py-1.5 font-mono-keeb text-xs font-extrabold text-[#181822] keeb-shadow-sm disabled:opacity-45 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>
                  {isTimedOverlay && !canRepairNow
                    ? lang === 'id'
                      ? '[Q] HP & Tameng Penuh'
                      : '[Q] HP & Shield Full'
                    : lang === 'id'
                    ? '[Q] Servis Keyboard ($3)'
                    : '[Q] Fix Keyboard ($3)'}
                </span>
              </button>
              {onPinQuickbuy && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    onPinQuickbuy(
                      pinnedQuickbuy?.kind === 'repair'
                        ? null
                        : { id: 'quick_repair', kind: 'repair', price: 3 }
                    );
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] px-2.5 py-1.5 font-mono-keeb text-xs font-extrabold cursor-pointer ${
                    pinnedQuickbuy?.kind === 'repair'
                      ? 'bg-[#F5C84C] text-[#181822]'
                      : 'bg-[#20202C] text-[#F5C84C] hover:bg-[#29293A]'
                  }`}
                  title={
                    lang === 'id'
                      ? 'Pin Servis Keyboard ke Quickbuy [TAB]'
                      : 'Pin Repair to Quickbuy [TAB]'
                  }
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>
                    {pinnedQuickbuy?.kind === 'repair' ? 'PINNED [TAB]' : 'Pin Servis'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={handleReroll}
                disabled={cash < rerollCost}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-4 py-1.5 font-mono-keeb text-xs font-extrabold text-[#181822] keeb-shadow-sm disabled:opacity-45 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id'
                    ? `Acak Rak ($${rerollCost}) [R]`
                    : `Reroll Shop ($${rerollCost}) [R]`}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5">
            {slots.map((slot, slotIdx) => {
              const affordable = cash >= slot.price;
              const slotRarity: SkillRarity =
                slot.kind === 'artisan' && slot.artisan
                  ? slot.artisan.rarity
                  : slot.kind === 'enhancement'
                  ? 'JARANG'
                  : slot.kind === 'clip'
                  ? 'LANGKA'
                  : 'BIASA';
              const slotCategory: SkillCategory | null =
                slot.kind === 'artisan' && slot.artisan
                  ? slot.artisan.category
                  : slot.kind === 'enhancement' || slot.kind === 'clip'
                  ? 'MOD_KEYCAP'
                  : null;
              const rarityStyle = RARITY_STYLES[slotRarity];
              const catInfo = slotCategory ? CATEGORY_LABELS[slotCategory] : null;

              return (
                <div
                  key={slot.id}
                  style={
                    slot.sold
                      ? undefined
                      : {
                          ...rarityStyle.cardStyle,
                          ...(slot.artisan?.isFoil
                            ? {
                                borderColor: '#F5C84C',
                                boxShadow:
                                  '0 0 18px rgba(245, 200, 76, 0.38), inset 0 0 18px rgba(245, 200, 76, 0.16)',
                              }
                            : {}),
                        }
                  }
                  className={`relative overflow-hidden rounded-xl border-2 sm:border-[3px] p-2 sm:p-3.5 flex flex-col justify-between gap-1 sm:gap-3 transition-transform duration-150 ${
                    slot.sold
                      ? 'bg-[#20202C] border-[#181822] opacity-45'
                      : 'hover:-translate-y-1 keeb-shadow-sm'
                  }`}
                >
                  {!slot.sold && (slot.artisan || slot.enhancement || slot.clip) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playKeystroke(2);
                        if (slot.artisan) {
                          setInspectedSkill({
                            id: slot.artisan.id,
                            artId: slot.artisan.id,
                            name: slot.artisan.name,
                            category: slot.artisan.category,
                            rarity: slot.artisan.rarity,
                            cost: slot.artisan.cost,
                            description: slot.artisan.description,
                          });
                        } else if (slot.enhancement) {
                          setInspectedSkill({
                            id: slot.enhancement.id,
                            artId: slot.enhancement.id,
                            name: slot.enhancement.name,
                            category: 'MOD_KEYCAP',
                            rarity: slotRarity,
                            cost: slot.enhancement.cost,
                            description: slot.enhancement.description,
                          });
                        } else if (slot.clip) {
                          setInspectedSkill({
                            id: `clip_${slot.clip.id}`,
                            artId: slot.clip.id === 'gold' ? 'gold_clip' : slot.clip.id,
                            name: slot.clip.name,
                            category: 'MOD_KEYCAP',
                            rarity: slotRarity,
                            cost: slot.clip.cost,
                            description: slot.clip.description,
                          });
                        }
                      }}
                      title={lang === 'id' ? 'Info & Resep Merge [i]' : 'Info & Merge Synergy [i]'}
                      className="absolute top-1.5 right-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#181822] bg-[#181822]/85 text-[#57DCE0] hover:bg-[#57DCE0] hover:text-[#181822] cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!slot.sold && rarityStyle.hasSparkle && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-9 font-pixel text-[10px] text-[#F5C84C] animate-pulse"
                    >
                      ✦
                    </span>
                  )}
                  {!slot.sold && rarityStyle.hasSheen && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rotate-45 bg-white/10"
                    />
                  )}
                  <div className="relative z-10 flex flex-col gap-1 sm:gap-2">
                    <div className="flex items-center justify-between gap-1 text-[11px] font-mono-keeb pr-7">
                      <span className="font-extrabold text-[#57DCE0]">
                        [{slotIdx + 1}]
                      </span>
                      <span className="font-extrabold text-[#F5C84C] text-sm">
                        ${slot.price}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 pr-7 sm:pr-8">
                      <span
                        className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822] leading-none"
                        style={{ backgroundColor: catInfo ? catInfo.color : '#94A3B8' }}
                      >
                        [
                        {catInfo
                          ? lang === 'id'
                            ? catInfo.tag
                            : catInfo.tagEn
                          : slot.kind === 'word_pack'
                          ? lang === 'id'
                            ? 'KATA'
                            : 'WORD'
                          : lang === 'id'
                          ? 'HAPUS'
                          : 'TRIM'}
                        ]
                      </span>
                      <span
                        className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold leading-none"
                        style={{
                          backgroundColor: rarityStyle.pillBg,
                          color: rarityStyle.pillText,
                        }}
                      >
                        {lang === 'id' ? rarityStyle.label : rarityStyle.labelEn}
                      </span>
                    </div>

                    {slot.kind === 'artisan' && slot.artisan && (
                      <>
                        {renderResponsiveSkillArt(slot.artisan.id)}
                        <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight text-center flex items-center justify-center gap-1 flex-wrap">
                          <span>{slot.artisan.name}</span>
                          {slot.artisan.isFoil && (
                            <span className="inline-flex items-center gap-0.5 rounded border border-[#181822] bg-gradient-to-r from-[#F5C84C] via-[#FFF3B0] to-[#F5C84C] px-1 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]">
                              ✦ FOIL ×1.25
                            </span>
                          )}
                        </div>
                        <p className="font-sans text-[11px] sm:text-xs text-[#F4EBDD]/90 leading-snug text-center">
                          {slot.artisan.description[lang]}
                        </p>
                      </>
                    )}

                    {slot.kind === 'word_pack' && slot.wordCards && (
                      <>
                        <div className="font-display text-xs sm:text-sm font-extrabold text-white mt-1 sm:mt-2 text-center">
                          {lang === 'id' ? 'Paket 2 Kata Baru' : '2 Curated Words'}
                        </div>
                        <div className="mt-1 sm:mt-1.5 space-y-1 sm:space-y-1.5 font-mono-keeb text-[11px] sm:text-xs text-[#F5C84C] text-center">
                          {slot.wordCards.map((w) => (
                            <div
                              key={w.uid}
                              className="rounded-lg border border-[#181822] bg-[#181822]/55 px-1.5 sm:px-2 py-1"
                            >
                              {w.word} ({WORD_TIER_LABELS[w.tier][lang]})
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {slot.kind === 'enhancement' && slot.enhancement && (
                      <>
                        {renderResponsiveSkillArt(slot.enhancement.id)}
                        <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight text-center">
                          {slot.enhancement.name}
                        </div>
                        <p className="font-sans text-[11px] sm:text-xs text-[#F4EBDD]/90 leading-snug text-center">
                          {slot.enhancement.description[lang]}
                        </p>
                      </>
                    )}

                    {slot.kind === 'clip' && slot.clip && (
                      <>
                        {renderResponsiveSkillArt(
                          slot.clip.id === 'gold' ? 'gold_clip' : slot.clip.id
                        )}
                        <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight text-center">
                          {slot.clip.name}
                        </div>
                        <p className="font-sans text-[11px] sm:text-xs text-[#F4EBDD]/90 leading-snug text-center">
                          {slot.clip.description[lang]}
                        </p>
                      </>
                    )}

                    {slot.kind === 'trim' && (
                      <>
                        {renderResponsiveSkillArt('trim')}
                        <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight flex items-center justify-center gap-1">
                          <Trash2 className="w-3.5 h-3.5 text-[#FF5559] shrink-0" />
                          <span>{lang === 'id' ? 'Buang 1 Kartu' : 'Purge 1 Word'}</span>
                        </div>
                        <p className="font-sans text-[11px] sm:text-xs text-[#F4EBDD]/90 leading-snug text-center">
                          {lang === 'id'
                            ? 'Hapus kata lemah agar kata kuat lebih sering muncul.'
                            : 'Remove a weak word from your deck for cleaner draws.'}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="relative z-10 flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={slot.sold || !affordable}
                      onClick={() => handleBuySlot(slot)}
                      className="flex-1 rounded-lg border-2 border-[#181822] bg-[#8CCF8A] py-1.5 font-mono-keeb text-xs font-extrabold text-[#181822] disabled:bg-[#3A3A4E] disabled:text-[#F4EBDD]/40 cursor-pointer"
                    >
                      {slot.sold ? 'SOLD' : `${lang === 'id' ? 'Beli' : 'Buy'} · $${slot.price}`}
                    </button>
                    {onPinQuickbuy && !slot.sold && toQuickbuyItem(slot) && (
                      <button
                        type="button"
                        onClick={() => {
                          const qb = toQuickbuyItem(slot);
                          if (!qb) return;
                          soundEngine.playKeystroke(2);
                          onPinQuickbuy(pinnedQuickbuy?.id === qb.id ? null : qb);
                        }}
                        title={lang === 'id' ? 'Pin ke Quickbuy [TAB]' : 'Pin to Quickbuy [TAB]'}
                        className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#181822] px-2 py-1.5 font-mono-keeb text-[11px] font-extrabold cursor-pointer shrink-0 ${
                          pinnedQuickbuy?.id === slot.id
                            ? 'bg-[#F5C84C] text-[#181822]'
                            : 'bg-[#20202C] text-[#F5C84C] hover:bg-[#2F2F42]'
                        }`}
                      >
                        <Pin className="w-3 h-3" />
                        <span>{pinnedQuickbuy?.id === slot.id ? 'TAB' : 'Pin'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          </div>
          </div>

          {/* Deck Card Picker Modal */}
        {pendingAction && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className="w-full max-w-[780px] max-h-[85vh] overflow-y-auto rounded-2xl border-[3px] border-[#181822] bg-[#292936] p-5 keeb-shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-pixel text-base text-white">
                    {pendingAction.kind === 'trim'
                      ? lang === 'id'
                        ? 'PILIH KARTU UNTUK DIHAPUS'
                        : 'SELECT WORD TO PURGE'
                      : pendingAction.kind === 'enhancement'
                      ? `${lang === 'id' ? 'PASANG' : 'APPLY'} ${pendingAction.enhancement?.name}`
                      : `${lang === 'id' ? 'PASANG' : 'ATTACH'} ${pendingAction.clip?.name}`}
                  </h3>
                  <p className="text-xs text-[#F4EBDD]/70 mt-0.5">
                    {lang === 'id'
                      ? `Klik atau tekan [1–9] / Panah + [ENTER] (${deck.length} kartu) · [ESC] Batal`
                      : `Click or press [1–9] / Arrows + [ENTER] (${deck.length} cards) · [ESC] Cancel`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className="rounded-lg border-2 border-[#181822] bg-[#FF5559] px-3 py-1.5 font-mono-keeb text-xs font-bold text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Batal [ESC]' : 'Cancel [ESC]'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {deck.map((card, idx) => (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => applyCardSelection(card.uid)}
                    className={`rounded-xl border-2 border-[#181822] bg-[#20202C] p-3 text-left transition-colors cursor-pointer ${
                      idx === pickerIndex ? 'ring-2 ring-[#57DCE0]' : 'hover:border-[#57DCE0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono-keeb text-sm font-extrabold text-white">
                        {card.word}
                      </span>
                      {idx < 9 && (
                        <span className="font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                          [{idx + 1}]
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono-keeb text-[#F4EBDD]/65 mt-1">
                      {WORD_TIER_LABELS[card.tier][lang]}
                      {card.enhancement ? ` · ${card.enhancement.toUpperCase()}` : ''}
                      {card.clip ? ` · ${card.clip.toUpperCase()}` : ''}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Surrender / End Run With Progress Rewards Modal */}
        {showQuitConfirm && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className="w-full max-w-[440px] rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40] p-6 keeb-shadow-lg space-y-4 text-center">
              <h3 className="font-pixel text-base text-[#FF5559]">
                {lang === 'id' ? 'AKHIRI RUN & AMBIL HADIAH?' : 'END RUN & CLAIM REWARDS?'}
              </h3>
              <p className="text-xs text-[#F4EBDD]/80">
                {lang === 'id'
                  ? 'Semua EXP, Koin Bengkel, Misi Harian, dan rekor tahap yang sudah diraih tetap tersimpan ke layar Hasil.'
                  : 'All earned EXP, Workshop Coins, Daily Missions, and cleared stages will be saved to Results.'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => (onSurrenderRun || onQuitToMenu)()}
                  className="rounded-xl border-2 border-[#181822] bg-[#FF5559] py-2.5 px-3 font-pixel text-[11px] text-white cursor-pointer"
                >
                  {lang === 'id' ? '[1] Akhiri & Ambil Hadiah' : '[1] End & Claim Rewards'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuitConfirm(false)}
                  className="rounded-xl border-2 border-[#181822] bg-[#57DCE0] py-2.5 px-3 font-pixel text-[11px] text-[#181822] cursor-pointer"
                >
                  {lang === 'id' ? '[2] Lanjut Main' : '[2] Keep Playing'}
                </button>
              </div>
            </div>
          </div>
        )}
        {inspectedSkill && (
          <SkillMergePopover
            skill={inspectedSkill}
            lang={lang}
            ownedIds={artisans.map((a) => a.id)}
            discoveredMerges={discoveredMerges}
            onClose={() => setInspectedSkill(null)}
          />
        )}
        {showGearModal && canMidRunGearSwitch && profile && skinId && (
          <MidRunGearModal
            lang={lang}
            profile={profile}
            skinId={skinId}
            onEquipCharacter={onEquipCharacter!}
            onEquipSkin={onEquipSkin!}
            onEquipBackground={onEquipBackground!}
            onPurchaseCharacter={onPurchaseCharacter}
            onPurchaseSkin={onPurchaseSkin}
            onPurchaseBackground={onPurchaseBackground}
            onClose={() => setShowGearModal(false)}
          />
        )}
        </div>
      </div>
    </div>
  );
};
