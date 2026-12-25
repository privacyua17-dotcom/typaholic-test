import { useCallback, useEffect, useRef, useState } from 'react';
import { BOSS_CYCLE, getCharacterBalance } from './data/balance';
import { evaluateAchievements } from './data/achievements';
import {
  evaluateAvatarAndFrameUnlocks,
  sanitizeAvatarBgColor,
  sanitizeCustomAvatarDataUrl,
} from './data/avatars';
import {
  ARENA_BACKGROUNDS,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
} from './data/catalog';
import { buildStarterDeck } from './data/lexicon';
import {
  computeMatchWinLimits,
  DEFAULT_MATCH_CUSTOM_SETTINGS,
  normalizeMatchCustomSettings,
} from './data/matchRules';
import { DEFAULT_RANK_POINTS, computeRankedRpDelta, getRankedTier } from './data/ranked';
import { getVocabGloss } from './data/vocabGloss';
import { soundEngine } from './engine/audio';
import { lanClient } from './engine/lanClient';
import {
  CloudUserSession,
  getCloudSession,
  onCloudAuthStateChange,
  syncAndMergeProfileForSession,
  upsertCloudProfile,
} from './services/cloudSave';
import { submitToLeaderboard } from './services/leaderboardService';
import {
  ensureDailyMissionsOnProfile,
  loadPlayerProfile,
  normalizePlayerProfile,
  savePlayerProfileLocal,
} from './utils/profileStorage';
import { getRoomCodeFromUrl } from './utils/roomLink';
import { ArenaBoard } from './components/ArenaBoard';
import { CollectionShop } from './components/CollectionShop';
import { CompendiumModal } from './components/CompendiumModal';
import { FaceOffLoading } from './components/FaceOffLoading';
import { InteractiveTutorial } from './components/InteractiveTutorial';
import { LanLobby } from './components/LanLobby';
import { LeaderboardPage } from './components/LeaderboardPage';
import { MainMenu } from './components/MainMenu';
import { MatchHistoryPage } from './components/MatchHistoryPage';
import { MatchResult } from './components/MatchResult';
import { MatchmakingLoading } from './components/MatchmakingLoading';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PlaySetup } from './components/PlaySetup';
import { ProfileScreen } from './components/ProfileScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { PracticeSeed, TypingPracticeScreen } from './components/TypingPracticeScreen';
import { WelcomeOnboarding } from './components/WelcomeOnboarding';
import {
  applyMatchToDailyMissions,
  pickRerollMission,
} from './data/missions';
import { createSeededRng, getTodayDateKey } from './utils/seededRandom';
import {
  ArenaBackgroundId,
  ArtisanItem,
  AvatarFrameId,
  AvatarId,
  BgmPreset,
  BossBlindId,
  GameMode,
  GameState,
  KeyboardCharacterId,
  LanRoomConfig,
  Language,
  LeagueId,
  LearnedVocabWord,
  MatchCustomSettings,
  MatchHistoryEntry,
  MatchStats,
  PlayerProfile,
  QuickbuyItem,
  RankedOpponent,
  RoundOption,
  RoundSummary,
  SkinId,
  SoloContractId,
  SwitchSoundProfile,
  WordCard,
} from './types/game';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(() => loadPlayerProfile());
  const initialChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
    KEYBOARD_CHARACTERS[0];

  const [pendingRoomCode, setPendingRoomCode] = useState<string | null>(() =>
    getRoomCodeFromUrl()
  );
  const pendingRoomCodeRef = useRef(pendingRoomCode);
  pendingRoomCodeRef.current = pendingRoomCode;
  const [initialRoomCode, setInitialRoomCode] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState>(() => {
    if (!profile.hasCompletedOnboarding) return 'STATE_WELCOME';
    return pendingRoomCode ? 'STATE_LAN_LOBBY' : 'STATE_MENU';
  });
  const [mode, setMode] = useState<GameMode>('solo_roguelike');
  const [league, setLeague] = useState<LeagueId>('beginner');
  const [roundOption, setRoundOption] = useState<RoundOption>(3);
  const [customSettings, setCustomSettings] = useState<MatchCustomSettings>(
    DEFAULT_MATCH_CUSTOM_SETTINGS
  );
  const [lang, setLang] = useState<Language>(() => profile.lang ?? 'id');
  const [skinId, setSkinId] = useState<SkinId>(profile.equippedSkinId || initialChar.skinId);
  const [backgroundId, setBackgroundId] = useState<ArenaBackgroundId>(
    profile.equippedBackgroundId || 'polos_hitam'
  );
  const [switchProfile, setSwitchProfile] = useState<SwitchSoundProfile>(
    initialChar.switchProfile
  );
  const [collectionTab, setCollectionTab] = useState<
    'characters' | 'backgrounds' | 'promo'
  >('characters');
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [discoveryToast, setDiscoveryToast] = useState<string | null>(null);
  const [breakReminderOpen, setBreakReminderOpen] = useState(false);
  const [cloudSession, setCloudSession] = useState<CloudUserSession | null>(null);
  const [cloudSyncTick, setCloudSyncTick] = useState(0);
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  // Match Run State
  const [runId, setRunId] = useState(1);
  const [currentRound, setCurrentRound] = useState(1);
  const [totalRounds, setTotalRounds] = useState<number>(3); // 0 = Endless
  const [activeMatchSettings, setActiveMatchSettings] = useState<MatchCustomSettings>(
    DEFAULT_MATCH_CUSTOM_SETTINGS
  );
  const [deck, setDeck] = useState<WordCard[]>(() => buildStarterDeck('id', 'beginner'));
  const [artisans, setArtisans] = useState<ArtisanItem[]>([]);
  const [cash, setCash] = useState(6);
  const [maxHpBonusPct, setMaxHpBonusPct] = useState(0);
  const [lanRoom, setLanRoom] = useState<LanRoomConfig | null>(null);
  const [rankedOpponent, setRankedOpponent] = useState<RankedOpponent | null>(null);
  const [pinnedQuickbuy, setPinnedQuickbuy] = useState<QuickbuyItem | null>(null);
  const [runDiscoveredItems, setRunDiscoveredItems] = useState<string[]>([]);
  const [dailyRunActive, setDailyRunActive] = useState(false);
  const [activeDailySeed, setActiveDailySeed] = useState<string | null>(null);
  const [matchStats, setMatchStats] = useState<MatchStats | null>(null);
  const [practiceSeed, setPracticeSeed] = useState<PracticeSeed | null>(null);
  const [rankedReturnState, setRankedReturnState] = useState<
    'STATE_MENU' | 'STATE_SOLO_SETUP'
  >('STATE_MENU');

  useEffect(() => {
    soundEngine.setSwitchProfile(switchProfile);
  }, [switchProfile]);

  useEffect(() => {
    soundEngine.setBgmPreset(profile.bgmPreset);
    soundEngine.setBgmVolume(profile.bgmVolume);
    soundEngine.setSfxVolume(profile.sfxVolume);
  }, [profile.bgmPreset, profile.bgmVolume, profile.sfxVolume]);

  // Gentle non-blocking 30-minute break reminder
  useEffect(() => {
    const id = setTimeout(() => {
      setBreakReminderOpen(true);
    }, 30 * 60 * 1000);
    return () => clearTimeout(id);
  }, []);

  // Adaptive BGM scene driver
  useEffect(() => {
    if (gameState === 'STATE_BATTLE') {
      soundEngine.setBgmPaused(false);
      soundEngine.startBgm('battle_kroco', 0.25);
    } else if (gameState === 'STATE_FACEOFF') {
      soundEngine.setBgmPaused(false);
      soundEngine.startBgm('faceoff');
    } else if (gameState === 'STATE_TYPING_PRACTICE') {
      soundEngine.setBgmPaused(false);
      soundEngine.startBgm('practice', 0.3);
    } else if (gameState === 'STATE_RESULT') {
      soundEngine.setBgmPaused(false);
      soundEngine.stopBgm();
    } else {
      soundEngine.setBgmPaused(false);
      soundEngine.startBgm('menu');
    }
  }, [gameState]);

  const updateProfile = useCallback((updater: (prev: PlayerProfile) => PlayerProfile) => {
    setProfile((prev) => {
      const next = savePlayerProfileLocal({
        ...ensureDailyMissionsOnProfile(updater(prev)),
        updatedAt: Date.now(),
      });
      return next;
    });
  }, []);

  const applyRestoredProfile = useCallback((restored: PlayerProfile) => {
    const normalized = savePlayerProfileLocal(
      normalizePlayerProfile({
        ...restored,
        updatedAt: Date.now(),
      })
    );
    setProfile(normalized);
    profileRef.current = normalized;
    const nextChar =
      KEYBOARD_CHARACTERS.find((c) => c.id === normalized.equippedCharacter) ||
      KEYBOARD_CHARACTERS[0];
    setLang(normalized.lang ?? 'id');
    setSkinId(normalized.equippedSkinId || nextChar.skinId);
    setBackgroundId(normalized.equippedBackgroundId || 'polos_hitam');
    setSwitchProfile(nextChar.switchProfile);
  }, []);

  // Restore any existing Guest-First Cloud session on boot and auto-merge silently
  useEffect(() => {
    let active = true;
    void getCloudSession().then(async (session) => {
      if (!active || !session) return;
      setCloudSession(session);
      const { mergedProfile } = await syncAndMergeProfileForSession(
        session,
        profileRef.current
      );
      if (active) {
        applyRestoredProfile(mergedProfile);
        if (mergedProfile.hasCompletedOnboarding) {
          setGameState((prev) => {
            if (prev !== 'STATE_WELCOME') return prev;
            const roomCode = pendingRoomCodeRef.current;
            if (roomCode) {
              setInitialRoomCode(roomCode);
              setPendingRoomCode(null);
              return 'STATE_LAN_LOBBY';
            }
            return 'STATE_MENU';
          });
        }
      }
    });
    const unsubscribe = onCloudAuthStateChange((nextSession) => {
      if (!active) return;
      setCloudSession(nextSession);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [applyRestoredProfile]);

  const finishOnboardingTo = useCallback(
    (target: 'STATE_MENU' | 'STATE_TUTORIAL' | 'STATE_LAN_LOBBY') => {
      updateProfile((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
      }));
      if (target === 'STATE_LAN_LOBBY' && pendingRoomCode) {
        setInitialRoomCode(pendingRoomCode);
        setPendingRoomCode(null);
      }
      setGameState(target);
    },
    [pendingRoomCode, updateProfile]
  );

  // Auto-sync to Cloud after finalizeMatch and CollectionShop purchases when logged in
  useEffect(() => {
    if (cloudSyncTick <= 0 || !cloudSession) return;
    void upsertCloudProfile(cloudSession.userId, profileRef.current);
  }, [cloudSyncTick, cloudSession]);

  const handleRerollDailyMission = useCallback(
    (missionId: string) => {
      const today = getTodayDateKey();
      updateProfile((prev) => {
        const base = ensureDailyMissionsOnProfile(prev);
        if ((base.dailyRerollsLeft ?? 0) <= 0) return base;
        const nextMissions = pickRerollMission(
          base.dailyMissions || [],
          missionId,
          today
        );
        return {
          ...base,
          dailyMissions: nextMissions,
          dailyRerollsLeft: Math.max(0, (base.dailyRerollsLeft ?? 1) - 1),
        };
      });
    },
    [updateProfile]
  );

  const handleChangeLang = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      updateProfile((prev) => ({ ...prev, lang: nextLang }));
    },
    [updateProfile]
  );

  const equipCharacter = useCallback(
    (
      charId: KeyboardCharacterId,
      applySignatureSkin = false,
      overrideSkinId?: SkinId
    ) => {
      const ch =
        KEYBOARD_CHARACTERS.find((c) => c.id === charId) || KEYBOARD_CHARACTERS[0];
      setSwitchProfile(ch.switchProfile);
      const isValidOverride = Boolean(
        overrideSkinId &&
          profile.unlockedSkins.includes(overrideSkinId) &&
          KEYBOARD_SKINS.some(
            (s) => s.id === overrideSkinId && s.ownerCharacterId === ch.id
          )
      );
      const savedSkin = profile.equippedSkinByCharacter?.[ch.id];
      const isValidSaved =
        savedSkin &&
        profile.unlockedSkins.includes(savedSkin) &&
        KEYBOARD_SKINS.some((s) => s.id === savedSkin && s.ownerCharacterId === ch.id);
      const nextSkinId = isValidOverride
        ? (overrideSkinId as SkinId)
        : applySignatureSkin
        ? ch.skinId
        : isValidSaved
        ? savedSkin
        : ch.skinId;
      setSkinId(nextSkinId);
      updateProfile((prev) => {
        const prevValidOverride = Boolean(
          overrideSkinId &&
            prev.unlockedSkins.includes(overrideSkinId) &&
            KEYBOARD_SKINS.some(
              (s) => s.id === overrideSkinId && s.ownerCharacterId === ch.id
            )
        );
        const prevSaved = prev.equippedSkinByCharacter?.[ch.id];
        const prevValid =
          prevSaved &&
          prev.unlockedSkins.includes(prevSaved) &&
          KEYBOARD_SKINS.some((s) => s.id === prevSaved && s.ownerCharacterId === ch.id);
        const resolvedSkin = prevValidOverride
          ? (overrideSkinId as SkinId)
          : applySignatureSkin
          ? ch.skinId
          : prevValid
          ? prevSaved
          : ch.skinId;
        return {
          ...prev,
          equippedCharacter: ch.id,
          equippedSkinId: resolvedSkin,
          equippedSkinByCharacter: {
            ...(prev.equippedSkinByCharacter || {}),
            [ch.id]: resolvedSkin,
          },
          unlockedSkins: prev.unlockedSkins.includes(ch.skinId)
            ? prev.unlockedSkins
            : [...prev.unlockedSkins, ch.skinId],
        };
      });
    },
    [profile.equippedSkinByCharacter, profile.unlockedSkins, updateProfile]
  );

  const equipSkin = useCallback(
    (id: SkinId) => {
      const sk = KEYBOARD_SKINS.find((s) => s.id === id);
      if (!sk || sk.ownerCharacterId !== profile.equippedCharacter) {
        return;
      }
      setSkinId(id);
      updateProfile((prev) => ({
        ...prev,
        equippedSkinId: id,
        equippedSkinByCharacter: {
          ...(prev.equippedSkinByCharacter || {}),
          [sk.ownerCharacterId]: id,
        },
      }));
    },
    [profile.equippedCharacter, updateProfile]
  );

  const equipBackground = useCallback(
    (id: ArenaBackgroundId) => {
      setBackgroundId(id);
      updateProfile((prev) => ({
        ...prev,
        equippedBackgroundId: id,
      }));
    },
    [updateProfile]
  );

  const purchaseCharacter = useCallback(
    (id: KeyboardCharacterId, cost: number) => {
      const ch = KEYBOARD_CHARACTERS.find((c) => c.id === id);
      if (!ch) return;
      updateProfile((prev) => {
        if (prev.keebCoins < cost || prev.unlockedCharacters.includes(id)) return prev;
        return {
          ...prev,
          keebCoins: prev.keebCoins - cost,
          unlockedCharacters: [...prev.unlockedCharacters, id],
          equippedCharacter: id,
          equippedSkinId: ch.skinId,
          equippedSkinByCharacter: {
            ...(prev.equippedSkinByCharacter || {}),
            [id]: ch.skinId,
          },
          unlockedSkins: prev.unlockedSkins.includes(ch.skinId)
            ? prev.unlockedSkins
            : [...prev.unlockedSkins, ch.skinId],
        };
      });
      setSkinId(ch.skinId);
      setSwitchProfile(ch.switchProfile);
      setCloudSyncTick((t) => t + 1);
    },
    [updateProfile]
  );

  const purchaseSkin = useCallback(
    (id: SkinId, cost: number) => {
      const sk = KEYBOARD_SKINS.find((s) => s.id === id);
      if (!sk) return;
      updateProfile((prev) => {
        if (prev.keebCoins < cost || prev.unlockedSkins.includes(id)) return prev;
        const isForEquippedChar = sk.ownerCharacterId === prev.equippedCharacter;
        return {
          ...prev,
          keebCoins: prev.keebCoins - cost,
          equippedSkinId: isForEquippedChar ? id : prev.equippedSkinId,
          equippedSkinByCharacter: {
            ...(prev.equippedSkinByCharacter || {}),
            [sk.ownerCharacterId]: id,
          },
          unlockedSkins: [...prev.unlockedSkins, id],
        };
      });
      if (sk.ownerCharacterId === profileRef.current.equippedCharacter) {
        setSkinId(id);
      }
      setCloudSyncTick((t) => t + 1);
    },
    [updateProfile]
  );

  const purchaseBackground = useCallback(
    (id: ArenaBackgroundId, cost: number) => {
      updateProfile((prev) => {
        if (prev.keebCoins < cost || prev.unlockedBackgrounds.includes(id)) return prev;
        return {
          ...prev,
          keebCoins: prev.keebCoins - cost,
          equippedBackgroundId: id,
          unlockedBackgrounds: [...prev.unlockedBackgrounds, id],
        };
      });
      setBackgroundId(id);
      setCloudSyncTick((t) => t + 1);
    },
    [updateProfile]
  );

  const handleDiscoverItem = useCallback(
    (itemId: string) => {
      if (profile.discoveredItems.includes(itemId)) return;
      updateProfile((prev) => {
        if (prev.discoveredItems.includes(itemId)) return prev;
        return {
          ...prev,
          keebCoins: prev.keebCoins + 15,
          discoveredItems: [...prev.discoveredItems, itemId],
        };
      });
      setRunDiscoveredItems((r) => (r.includes(itemId) ? r : [...r, itemId]));
      setDiscoveryToast(
        lang === 'id'
          ? '+15 🪙 Penemuan Item Baru di Buku Montir!'
          : '+15 🪙 New Item Discovered in Compendium!'
      );
      setTimeout(() => setDiscoveryToast(null), 2800);
    },
    [lang, profile.discoveredItems, updateProfile]
  );

  const handleDiscoverMerge = useCallback(
    (mergeId: string, resultId: string) => {
      const isNewMerge = !profile.discoveredMerges.includes(mergeId);
      const isNewItem = !profile.discoveredItems.includes(resultId);
      const bonusCoins = (isNewMerge ? 15 : 0) + (isNewItem ? 15 : 0);
      if (bonusCoins === 0) return;

      updateProfile((prev) => {
        const nextMerges = prev.discoveredMerges.includes(mergeId)
          ? prev.discoveredMerges
          : [...prev.discoveredMerges, mergeId];
        const nextItems = prev.discoveredItems.includes(resultId)
          ? prev.discoveredItems
          : [...prev.discoveredItems, resultId];
        const delta =
          (!prev.discoveredMerges.includes(mergeId) ? 15 : 0) +
          (!prev.discoveredItems.includes(resultId) ? 15 : 0);
        if (delta === 0) return prev;
        return {
          ...prev,
          keebCoins: prev.keebCoins + delta,
          discoveredMerges: nextMerges,
          discoveredItems: nextItems,
        };
      });
      if (isNewItem) {
        setRunDiscoveredItems((r) => (r.includes(resultId) ? r : [...r, resultId]));
      }
      setDiscoveryToast(
        lang === 'id'
          ? `+${bonusCoins} 🪙 Resep Merge Hybrid Terbuka!`
          : `+${bonusCoins} 🪙 Hybrid Merge Recipe Unlocked!`
      );
      setTimeout(() => setDiscoveryToast(null), 3000);
    },
    [lang, profile.discoveredItems, profile.discoveredMerges, updateProfile]
  );

  const activeChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
    KEYBOARD_CHARACTERS[0];
  const activeSkin = KEYBOARD_SKINS.find((s) => s.id === skinId) || KEYBOARD_SKINS[0];
  const activeBg =
    ARENA_BACKGROUNDS.find((b) => b.id === backgroundId) || ARENA_BACKGROUNDS[0];

  const getBossBlindForRound = useCallback(
    (roundNum: number): BossBlindId | null => {
      if (mode !== 'solo_roguelike' || roundNum < 3 || roundNum % 3 !== 0) return null;
      return BOSS_CYCLE[(Math.floor(roundNum / 3) - 1) % BOSS_CYCLE.length];
    },
    [mode]
  );

  const startNewMatch = useCallback(
    (
      selectedMode: GameMode,
      lanConfig: LanRoomConfig | null = null,
      useDailySeed = false
    ) => {
      soundEngine.unlock();
      soundEngine.playKeystroke(3);
      const isRanked = selectedMode === 'ranked_1v1';
      const rankedTier = isRanked
        ? getRankedTier(profile.rankPoints ?? DEFAULT_RANK_POINTS)
        : null;
      const effectiveLeague = lanConfig
        ? lanConfig.league
        : rankedTier
        ? rankedTier.league
        : league;
      const effectiveLang = lanConfig ? lanConfig.lang : lang;
      const effectiveSettings: MatchCustomSettings =
        selectedMode === 'solo_roguelike' || isRanked
          ? DEFAULT_MATCH_CUSTOM_SETTINGS
          : lanConfig?.customSettings
          ? normalizeMatchCustomSettings(lanConfig.customSettings)
          : normalizeMatchCustomSettings(customSettings);
      const effectiveWinLimits = computeMatchWinLimits(effectiveSettings);
      const effectiveTotalRounds =
        selectedMode === 'solo_roguelike'
          ? 0
          : isRanked
          ? 3
          : lanConfig
          ? lanConfig.customSettings
            ? computeMatchWinLimits(lanConfig.customSettings).maxRounds
            : lanConfig.totalRounds
          : effectiveWinLimits.maxRounds;
      const seedForRun =
        selectedMode === 'solo_roguelike' && useDailySeed
          ? `daily_${getTodayDateKey()}`
          : null;

      const charStartCash = getCharacterBalance(profile.equippedCharacter).startingCash;
      const initialCash =
        selectedMode === 'solo_roguelike' || isRanked
          ? charStartCash
          : effectiveSettings.startingCash +
            (effectiveSettings.allowCharPassives ? Math.max(0, charStartCash - 6) : 0);

      setRunId((id) => id + 1);
      setMode(selectedMode);
      if (rankedTier) {
        setLeague(rankedTier.league);
      }
      setLanRoom(lanConfig);
      setActiveMatchSettings(effectiveSettings);
      setRankedOpponent(null);
      setActiveDailySeed(seedForRun);
      setCurrentRound(1);
      setTotalRounds(effectiveTotalRounds);
      setDeck(
        buildStarterDeck(
          effectiveLang,
          effectiveLeague,
          seedForRun ? createSeededRng(`${seedForRun}_deck`) : Math.random
        )
      );
      setArtisans([]);
      setCash(initialCash);
      setMaxHpBonusPct(0);
      setPinnedQuickbuy(null);
      setRunDiscoveredItems([]);
      setMatchStats(null);
      setGameState(isRanked ? 'STATE_MATCHMAKING' : 'STATE_FACEOFF');
    },
    [customSettings, lang, league, profile.equippedCharacter, profile.rankPoints]
  );

  const handleQuitToMenu = useCallback(() => {
    if (mode === 'lan_duel' || mode === 'lan_2v2' || Boolean(lanRoom)) {
      lanClient.disconnect();
      setLanRoom(null);
    }
    setGameState('STATE_MENU');
  }, [lanRoom, mode]);

  const finalizeMatch = useCallback(
    (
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
    ) => {
      const abandonedEarly = Boolean(opts?.abandonedEarly) && !wonMatch;
      const roundsWon = history.filter((r) => r.won).length;
      const roundsLost = history.length - roundsWon;
      const totalDamageDealt = history.reduce((sum, r) => sum + r.damageDealt, 0);
      const avgWpm =
        history.length > 0
          ? Math.round(history.reduce((sum, r) => sum + r.avgWpm, 0) / history.length)
          : 0;
      const accuracy =
        history.length > 0
          ? Math.round(history.reduce((sum, r) => sum + r.accuracy, 0) / history.length)
          : 100;
      const biggestHit = Math.max(0, ...history.map((r) => r.biggestHit));
      const totalParries = history.reduce((sum, r) => sum + r.parries, 0);
      const wordsCompleted =
        opts?.wordsCompleted ?? history.reduce((sum, r) => sum + r.wordsCompleted, 0);
      const cleanWordsCompleted =
        opts?.cleanWordsCompleted ??
        history.reduce((sum, r) => sum + (r.cleanWordsCompleted || 0), 0);
      const jurusUsed =
        opts?.jurusUsed ?? history.reduce((sum, r) => sum + (r.jurusUsed || 0), 0);
      const mergesDone = history.reduce((sum, r) => sum + (r.mergesDone || 0), 0);

      // Permanent progression rewards gated on minimum effort (no rewards on <20s/<5w/<150 DMG instant quit)
      const rawStreakBonus = history.reduce((sum, r) => sum + (r.streakBonusCoins || 0), 0);
      const streakBonusCoins = abandonedEarly ? 0 : rawStreakBonus;
      const coinsEarned = abandonedEarly
        ? 0
        : 12 + roundsWon * 8 + (wonMatch ? 20 : 5) + streakBonusCoins;
      const xpEarned = abandonedEarly
        ? 0
        : 40 + roundsWon * 25 + (wonMatch ? 50 : 15);
      const today = getTodayDateKey();

      const prevRp = profile.rankPoints ?? DEFAULT_RANK_POINTS;
      const wonByKo = wonMatch && history.some((r) => r.won && r.reason === 'KO');
      const rankedOutcome =
        mode === 'ranked_1v1'
          ? computeRankedRpDelta(prevRp, wonMatch, wonByKo, accuracy)
          : null;

      const existingMastered = new Set(
        (profile.masteredWords || []).map((w) => w.toUpperCase())
      );
      const rawEncountered = Array.from(
        new Set((opts?.encounteredVocabWords || []).map((w) => w.trim().toUpperCase()))
      ).filter((w) => Boolean(getVocabGloss(w)));
      const prioritizedVocab = [
        ...rawEncountered.filter((w) => !existingMastered.has(w)),
        ...rawEncountered.filter((w) => existingMastered.has(w)),
      ].slice(0, 3);
      const learnedWords: LearnedVocabWord[] = prioritizedVocab
        .map((w) => {
          const gloss = getVocabGloss(w)!;
          return {
            word: w,
            pos: gloss.pos,
            meaning: gloss.meaning,
            translation: gloss.translation,
          };
        });

      const draftStats: MatchStats = {
        mode,
        league,
        totalRounds,
        won: wonMatch,
        roundsWon,
        roundsLost,
        totalDamageDealt,
        avgWpm,
        accuracy,
        biggestHit,
        totalParries,
        cleanWordsCompleted,
        mergesDone,
        coinsEarned,
        streakBonusCoins,
        xpEarned,
        newlyDiscoveredItems: runDiscoveredItems,
        isDailyRun: Boolean(activeDailySeed),
        dailySeed: activeDailySeed || undefined,
        contractsTaken,
        abandonedEarly,
        rankBefore: rankedOutcome ? prevRp : undefined,
        rankAfter: rankedOutcome ? rankedOutcome.nextRp : undefined,
        rankDelta: rankedOutcome ? rankedOutcome.delta : undefined,
        rankBonusReason: rankedOutcome ? rankedOutcome.bonusReason : undefined,
        rankedOpponentName: mode === 'ranked_1v1' ? rankedOpponent?.name : undefined,
        rankedOpponentRp: mode === 'ranked_1v1' ? rankedOpponent?.rp : undefined,
        opponentName: opts?.opponentName,
        opponentCharacterId: opts?.opponentCharacterId,
        opponentSkinId: opts?.opponentSkinId,
        buildSkillIds: opts?.buildSkillIds,
        durationSec: opts?.durationSec,
        missedWords: opts?.missedWords,
        missedTargetChars: opts?.missedTargetChars,
        missedKeyPairs: opts?.missedKeyPairs,
        learnedWords,
        roundHistory: history,
      };

      const missionOutcome = abandonedEarly
        ? {
            updated: ensureDailyMissionsOnProfile(profile).dailyMissions || [],
            newlyClaimedCoins: 0,
          }
        : applyMatchToDailyMissions(
            ensureDailyMissionsOnProfile(profile).dailyMissions || [],
            draftStats
          );

      const historyEntry: MatchHistoryEntry = {
        id: `mh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        playedAt: Date.now(),
        mode,
        league,
        won: wonMatch,
        avgWpm,
        accuracy,
        totalDamageDealt,
        roundsWon,
        isDailyRun: Boolean(activeDailySeed),
        dailySeed: activeDailySeed || undefined,
        opponentName: opts?.opponentName ?? (mode === 'ranked_1v1' ? rankedOpponent?.name : undefined),
        opponentCharacterId: opts?.opponentCharacterId,
        opponentSkinId: opts?.opponentSkinId,
        opponentRp: opts?.opponentRp ?? (mode === 'ranked_1v1' ? rankedOpponent?.rp : undefined),
        partnerName: opts?.partnerName,
        playerCharacterId: opts?.playerCharacterId ?? profile.equippedCharacter,
        playerSkinId: opts?.playerSkinId ?? skinId,
        buildSkillIds: opts?.buildSkillIds,
        biggestHit,
        totalParries,
        jurusUsed,
        wordsCompleted,
        cleanWordsCompleted,
        durationSec: opts?.durationSec,
        endReason: opts?.endReason,
        rankBefore: rankedOutcome ? prevRp : undefined,
        rankAfter: rankedOutcome ? rankedOutcome.nextRp : undefined,
        rankDelta: rankedOutcome ? rankedOutcome.delta : undefined,
        roundDetails: history,
        missedWords: opts?.missedWords,
        missedTargetChars: opts?.missedTargetChars,
        missedKeyPairs: opts?.missedKeyPairs,
      };

      const prevSynced = ensureDailyMissionsOnProfile(profileRef.current);
      const prevAppliedMissions = abandonedEarly
        ? { updated: prevSynced.dailyMissions || [], newlyClaimedCoins: 0 }
        : applyMatchToDailyMissions(prevSynced.dailyMissions || [], draftStats);
      let submitXp = prevSynced.xp + xpEarned;
      let submitLevel = prevSynced.level;
      while (submitXp >= submitLevel * 100) {
        submitXp -= submitLevel * 100;
        submitLevel += 1;
      }
      const submitNextBestStage =
        mode === 'solo_roguelike' && !abandonedEarly
          ? Math.max(prevSynced.bestEndlessStage, roundsWon)
          : prevSynced.bestEndlessStage;
      const submitNextRp = rankedOutcome
        ? rankedOutcome.nextRp
        : prevSynced.rankPoints ?? DEFAULT_RANK_POINTS;
      const submitNextProfile: PlayerProfile = {
        ...prevSynced,
        xp: submitXp,
        level: submitLevel,
        rankPoints: submitNextRp,
        rankedWins:
          (prevSynced.rankedWins || 0) + (mode === 'ranked_1v1' && wonMatch ? 1 : 0),
        rankedLosses:
          (prevSynced.rankedLosses || 0) + (mode === 'ranked_1v1' && !wonMatch ? 1 : 0),
        matchHistory: [historyEntry, ...(prevSynced.matchHistory || [])].slice(0, 20),
        bestDuelDamage: abandonedEarly
          ? prevSynced.bestDuelDamage
          : Math.max(prevSynced.bestDuelDamage, totalDamageDealt),
        bestEndlessStage: submitNextBestStage,
        bestWpm: abandonedEarly ? prevSynced.bestWpm : Math.max(prevSynced.bestWpm, avgWpm),
        totalWins: prevSynced.totalWins + (wonMatch ? 1 : 0),
      };
      const unlockCheck = evaluateAvatarAndFrameUnlocks(submitNextProfile);
      const achPreview = abandonedEarly
        ? {
            newlyClaimed: [],
            totalRewardCoins: 0,
            claimedAchievements: prevSynced.claimedAchievements || [],
          }
        : evaluateAchievements({
            ...submitNextProfile,
            unlockedAvatars: unlockCheck.unlockedAvatars,
            unlockedAvatarFrames: unlockCheck.unlockedAvatarFrames,
          });

      const finalStats: MatchStats = {
        ...draftStats,
        dailyMissionCoins: missionOutcome.newlyClaimedCoins,
        achievementCoins: achPreview.totalRewardCoins,
        newlyUnlockedAchievements: achPreview.newlyClaimed,
      };
      setMatchStats(finalStats);

      const newlyUnlockedTotal =
        unlockCheck.newlyUnlockedAvatars.length + unlockCheck.newlyUnlockedFrames.length;
      if (newlyUnlockedTotal > 0) {
        setDiscoveryToast(
          lang === 'id'
            ? `✦ ${newlyUnlockedTotal} Avatar/Bingkai Baru Terbuka!`
            : `✦ ${newlyUnlockedTotal} New Avatar/Frame Unlocked!`
        );
        setTimeout(() => setDiscoveryToast(null), 3600);
      }

      updateProfile((prev) => {
        const synced = ensureDailyMissionsOnProfile(prev);
        const appliedMissions = abandonedEarly
          ? { updated: synced.dailyMissions || [], newlyClaimedCoins: 0 }
          : applyMatchToDailyMissions(synced.dailyMissions || [], draftStats);
        let nextXp = synced.xp + xpEarned;
        let nextLevel = synced.level;
        while (nextXp >= nextLevel * 100) {
          nextXp -= nextLevel * 100;
          nextLevel += 1;
        }
        const nextBestStage =
          mode === 'solo_roguelike' && !abandonedEarly
            ? Math.max(synced.bestEndlessStage, roundsWon)
            : synced.bestEndlessStage;
        const nextHistory = [historyEntry, ...(synced.matchHistory || [])].slice(0, 20);

        const isTodayDaily = Boolean(activeDailySeed) && !abandonedEarly;
        const prevDailyStage = synced.dailyBestDate === today ? synced.dailyBestStage || 0 : 0;
        const prevDailyWpm = synced.dailyBestDate === today ? synced.dailyBestWpm || 0 : 0;
        const mergedMastered = abandonedEarly
          ? synced.masteredWords || []
          : Array.from(
              new Set([
                ...(synced.masteredWords || []).map((w) => w.toUpperCase()),
                ...prioritizedVocab,
              ])
            );

        const nextBase: PlayerProfile = {
          ...synced,
          xp: nextXp,
          level: nextLevel,
          keebCoins: synced.keebCoins + coinsEarned + appliedMissions.newlyClaimedCoins,
          rankPoints: rankedOutcome
            ? rankedOutcome.nextRp
            : synced.rankPoints ?? DEFAULT_RANK_POINTS,
          rankedWins:
            (synced.rankedWins || 0) + (mode === 'ranked_1v1' && wonMatch ? 1 : 0),
          rankedLosses:
            (synced.rankedLosses || 0) + (mode === 'ranked_1v1' && !wonMatch ? 1 : 0),
          matchesPlayed: (synced.matchesPlayed || 0) + 1,
          dailyMissions: appliedMissions.updated,
          matchHistory: nextHistory,
          masteredWords: mergedMastered,
          bestDuelDamage: abandonedEarly
            ? synced.bestDuelDamage
            : Math.max(synced.bestDuelDamage, totalDamageDealt),
          bestEndlessStage: nextBestStage,
          bestWpm: abandonedEarly ? synced.bestWpm : Math.max(synced.bestWpm, avgWpm),
          totalWins: synced.totalWins + (wonMatch ? 1 : 0),
          dailyBestDate: isTodayDaily ? today : synced.dailyBestDate,
          dailyBestStage: isTodayDaily
            ? Math.max(prevDailyStage, roundsWon)
            : synced.dailyBestStage,
          dailyBestWpm: isTodayDaily
            ? Math.max(prevDailyWpm, avgWpm)
            : synced.dailyBestWpm,
        };
        const unlocked = evaluateAvatarAndFrameUnlocks(nextBase);
        const achOutcome = abandonedEarly
          ? {
              totalRewardCoins: 0,
              claimedAchievements: synced.claimedAchievements || [],
            }
          : evaluateAchievements({
              ...nextBase,
              unlockedAvatars: unlocked.unlockedAvatars,
              unlockedAvatarFrames: unlocked.unlockedAvatarFrames,
            });
        return {
          ...nextBase,
          keebCoins: nextBase.keebCoins + achOutcome.totalRewardCoins,
          claimedAchievements: achOutcome.claimedAchievements,
          unlockedAvatars: unlocked.unlockedAvatars,
          unlockedAvatarFrames: unlocked.unlockedAvatarFrames,
        };
      });

      if (!abandonedEarly) {
        void submitToLeaderboard(
          {
            ...submitNextProfile,
            claimedAchievements: achPreview.claimedAchievements,
            keebCoins:
              prevSynced.keebCoins +
              coinsEarned +
              prevAppliedMissions.newlyClaimedCoins +
              achPreview.totalRewardCoins,
          },
          cloudSession
        );
      }

      if (mode === 'lan_duel' || mode === 'lan_2v2' || Boolean(lanRoom)) {
        lanClient.disconnect();
        setLanRoom(null);
      }

      setCloudSyncTick((t) => t + 1);
      setGameState('STATE_RESULT');
    },
    [
      activeDailySeed,
      cloudSession,
      lanRoom,
      lang,
      league,
      mode,
      profile,
      rankedOpponent,
      runDiscoveredItems,
      skinId,
      totalRounds,
      updateProfile,
    ]
  );

  const handleStageProgress = useCallback(
    (stagesCleared: number) => {
      if (mode !== 'solo_roguelike') return;
      updateProfile((prev) => ({
        ...prev,
        bestEndlessStage: Math.max(prev.bestEndlessStage, stagesCleared),
      }));
    },
    [mode, updateProfile]
  );

  const handleStageAdvance = useCallback(
    (
      nextRound: number,
      snapshot: {
        cash: number;
        artisans: ArtisanItem[];
        deck: WordCard[];
        addedMaxHpPct: number;
      }
    ) => {
      setCurrentRound(nextRound);
      setCash(snapshot.cash);
      setArtisans(snapshot.artisans);
      setDeck(snapshot.deck);
      if (snapshot.addedMaxHpPct > 0) {
        setMaxHpBonusPct((p) => p + snapshot.addedMaxHpPct);
      }
      if (mode === 'solo_roguelike') {
        updateProfile((prev) => ({
          ...prev,
          bestEndlessStage: Math.max(prev.bestEndlessStage, Math.max(0, nextRound - 1)),
        }));
      }
    },
    [mode, updateProfile]
  );

  const renderGlobalOverlays = () => (
    <>
      {breakReminderOpen && (
        <div className="fixed bottom-4 right-4 z-[65] max-w-sm rounded-2xl border-[3px] border-[#8CCF8A] bg-[#1F3025] px-4 py-3 text-xs text-[#F4EBDD] keeb-shadow flex items-start justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] text-[#8CCF8A]">
              {lang === 'id' ? 'WAKTUNYA REGANG JARI' : 'FINGER STRETCH REMINDER'}
            </div>
            <p className="mt-1 leading-snug text-[#F4EBDD]/85">
              {lang === 'id'
                ? 'Sudah 30 menit bermain! Istirahatkan pergelangan tangan & minum air sejenak.'
                : 'You have played for 30 minutes! Rest your wrists and grab some water.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBreakReminderOpen(false)}
            className="rounded-lg border border-[#181822] bg-[#8CCF8A] px-2 py-1 font-pixel text-[9px] text-[#181822] cursor-pointer shrink-0"
          >
            OK
          </button>
        </div>
      )}
      {discoveryToast && (
        <div className="fixed top-4 right-4 z-[60] rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-4 py-2 font-pixel text-xs text-[#181822] keeb-shadow animate-bounce">
          {discoveryToast}
        </div>
      )}
      {compendiumOpen && (
        <CompendiumModal
          lang={lang}
          profile={profile}
          onClose={() => setCompendiumOpen(false)}
        />
      )}
      <MobileBottomNav
        lang={lang}
        activeState={gameState}
        onNavigate={(target) => {
          if (target === 'STATE_COLLECTION') {
            setCollectionTab('characters');
          } else if (target === 'STATE_TYPING_PRACTICE') {
            setPracticeSeed(null);
          }
          setGameState(target);
        }}
      />
    </>
  );

  if (gameState === 'STATE_WELCOME') {
    return (
      <>
        <WelcomeOnboarding
          lang={lang}
          profile={profile}
          backgroundId={backgroundId}
          cloudSession={cloudSession}
          pendingRoomCode={pendingRoomCode}
          onChangeLang={handleChangeLang}
          onCloudAuthComplete={(nextSession, mergedProfile) => {
            setCloudSession(nextSession);
            if (mergedProfile) {
              applyRestoredProfile({
                ...mergedProfile,
                ownerUserId: nextSession?.userId ?? mergedProfile.ownerUserId ?? null,
                hasCompletedOnboarding: true,
              });
            } else {
              updateProfile((prev) => ({
                ...prev,
                ownerUserId: nextSession?.userId ?? prev.ownerUserId ?? null,
                hasCompletedOnboarding: true,
              }));
            }
            if (pendingRoomCode) {
              setInitialRoomCode(pendingRoomCode);
              setPendingRoomCode(null);
              setGameState('STATE_LAN_LOBBY');
            } else {
              setGameState('STATE_MENU');
            }
          }}
          onFinishToTutorial={() => finishOnboardingTo('STATE_TUTORIAL')}
          onFinishToMenu={() =>
            finishOnboardingTo(pendingRoomCode ? 'STATE_LAN_LOBBY' : 'STATE_MENU')
          }
          onJoinPendingRoom={() => finishOnboardingTo('STATE_LAN_LOBBY')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_SOLO_SETUP') {
    return (
      <>
        <PlaySetup
          lang={lang}
          selectedMode={mode}
          onChangeMode={setMode}
          league={league}
          onChangeLeague={setLeague}
          roundOption={roundOption}
          onChangeRoundOption={(r) => {
            setRoundOption(r);
            setCustomSettings((prev) => ({
              ...prev,
              roundLimit: Math.max(1, Math.min(9, r || 3)),
            }));
          }}
          customSettings={customSettings}
          onChangeCustomSettings={(next) => {
            setCustomSettings(next);
            setRoundOption(next.roundLimit);
          }}
          dailyRunActive={dailyRunActive}
          onChangeDailyRun={setDailyRunActive}
          characterId={profile.equippedCharacter}
          skinId={skinId}
          backgroundId={backgroundId}
          profile={profile}
          onStartMatch={(m, useDailySeed) => {
            if (m === 'ranked_1v1') {
              setRankedReturnState('STATE_SOLO_SETUP');
            }
            startNewMatch(m, null, Boolean(useDailySeed));
          }}
          onOpenCollection={() => {
            setCollectionTab('characters');
            setGameState('STATE_COLLECTION');
          }}
          onOpenCompendium={() => setCompendiumOpen(true)}
          onBack={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_PROFILE') {
    return (
      <>
        <ProfileScreen
          lang={lang}
          profile={profile}
          backgroundId={backgroundId}
          cloudSession={cloudSession}
          onUpdateIdentity={(patch) => {
            const safePhotoPatch =
              'customAvatarDataUrl' in patch
                ? {
                    customAvatarDataUrl:
                      patch.customAvatarDataUrl === null
                        ? null
                        : sanitizeCustomAvatarDataUrl(patch.customAvatarDataUrl),
                  }
                : {};
            const safeBgPatch =
              'avatarBgColor' in patch
                ? { avatarBgColor: sanitizeAvatarBgColor(patch.avatarBgColor) }
                : {};
            updateProfile((prev) => {
              const nextAvatar =
                patch.avatarId || patch.avatarVariant || prev.avatarId || prev.avatarVariant;
              const nextTitle = patch.title || patch.titleId || prev.title || prev.titleId;
              return {
                ...prev,
                ...patch,
                ...safePhotoPatch,
                ...safeBgPatch,
                avatarId: nextAvatar,
                avatarVariant: nextAvatar,
                title: nextTitle,
                titleId: nextTitle,
              };
            });
            const mergedIdentity: PlayerProfile = {
              ...profileRef.current,
              ...patch,
              ...safePhotoPatch,
              ...safeBgPatch,
            };
            void submitToLeaderboard(mergedIdentity, cloudSession);
          }}
          onPurchaseAvatar={(id: AvatarId, cost: number) => {
            if (cost <= 0) return;
            updateProfile((prev) => {
              const owned = prev.unlockedAvatars || ['cat_cool', 'cat_happy', 'penguin_king'];
              if (owned.includes(id) || prev.keebCoins < cost) return prev;
              return {
                ...prev,
                keebCoins: prev.keebCoins - cost,
                unlockedAvatars: [...owned, id],
                avatarId: id,
                avatarVariant: id,
                customAvatarDataUrl: null,
              };
            });
            setCloudSyncTick((t) => t + 1);
          }}
          onPurchaseAvatarFrame={(id: AvatarFrameId, cost: number) => {
            if (cost <= 0) return;
            updateProfile((prev) => {
              const owned = prev.unlockedAvatarFrames || ['frame_basic'];
              if (owned.includes(id) || prev.keebCoins < cost) return prev;
              return {
                ...prev,
                keebCoins: prev.keebCoins - cost,
                unlockedAvatarFrames: [...owned, id],
                avatarFrameId: id,
              };
            });
            setCloudSyncTick((t) => t + 1);
          }}
          onRestoreProfile={(restored) => {
            applyRestoredProfile(restored);
            setCloudSyncTick((t) => t + 1);
          }}
          onCloudSessionChange={(nextSession, mergedProfile) => {
            setCloudSession(nextSession);
            if (mergedProfile) {
              applyRestoredProfile(mergedProfile);
            }
          }}
          onManualCloudSync={async () => {
            if (!cloudSession) return false;
            return upsertCloudProfile(cloudSession.userId, profileRef.current);
          }}
          onOpenHistory={() => setGameState('STATE_MATCH_HISTORY')}
          onOpenLeaderboard={() => setGameState('STATE_LEADERBOARD')}
          onBack={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_LEADERBOARD') {
    return (
      <>
        <LeaderboardPage
          lang={lang}
          profile={profile}
          backgroundId={backgroundId}
          cloudSession={cloudSession}
          onBack={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_MATCH_HISTORY') {
    return (
      <>
        <MatchHistoryPage
          lang={lang}
          profile={profile}
          backgroundId={backgroundId}
          onPracticeWeakness={(seed) => {
            setPracticeSeed(seed);
            setGameState('STATE_TYPING_PRACTICE');
          }}
          onBack={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_TYPING_PRACTICE') {
    return (
      <>
        <TypingPracticeScreen
          lang={lang}
          profile={profile}
          skin={activeSkin}
          backgroundId={backgroundId}
          initialSeed={practiceSeed}
          mobileKeyboardMode={profile.mobileKeyboardMode || 'web_pad'}
          onChangeMobileKeyboardMode={(nextMode) =>
            updateProfile((prev) => ({ ...prev, mobileKeyboardMode: nextMode }))
          }
          onUpdateKeyConfidence={(nextMap) =>
            updateProfile((prev) => ({ ...prev, keyConfidence: nextMap }))
          }
          onCompleteSession={(rewardDailyCoins) => {
            if (rewardDailyCoins) {
              const today = getTodayDateKey();
              updateProfile((prev) => {
                if (prev.dailyPracticeBonusDate === today) return prev;
                return {
                  ...prev,
                  keebCoins: prev.keebCoins + 10,
                  dailyPracticeBonusDate: today,
                };
              });
              setCloudSyncTick((t) => t + 1);
            }
          }}
          onClaimVocabQuizBonus={(masteredWords, grantCoinBonus) => {
            if (masteredWords.length === 0 && !grantCoinBonus) return;
            updateProfile((prev) => {
              const merged = Array.from(
                new Set([
                  ...(prev.masteredWords || []).map((w) => w.toUpperCase()),
                  ...masteredWords.map((w) => w.toUpperCase()),
                ])
              );
              return {
                ...prev,
                keebCoins: prev.keebCoins + (grantCoinBonus ? 10 : 0),
                masteredWords: merged,
              };
            });
            setCloudSyncTick((t) => t + 1);
          }}
          onBack={() => {
            setPracticeSeed(null);
            setGameState('STATE_MENU');
          }}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_SETTINGS') {
    return (
      <>
        <SettingsScreen
          lang={lang}
          backgroundId={backgroundId}
          onChangeLang={handleChangeLang}
          bgmPreset={profile.bgmPreset}
          onChangeBgmPreset={(p: BgmPreset) =>
            updateProfile((prev) => ({ ...prev, bgmPreset: p }))
          }
          bgmVolume={profile.bgmVolume}
          onChangeBgmVolume={(v: number) =>
            updateProfile((prev) => ({ ...prev, bgmVolume: v }))
          }
          sfxVolume={profile.sfxVolume}
          onChangeSfxVolume={(v: number) =>
            updateProfile((prev) => ({ ...prev, sfxVolume: v }))
          }
          mobileKeyboardMode={profile.mobileKeyboardMode || 'web_pad'}
          onChangeMobileKeyboardMode={(nextMode) =>
            updateProfile((prev) => ({ ...prev, mobileKeyboardMode: nextMode }))
          }
          onOpenWelcome={() => {
            soundEngine.unlock();
            setGameState('STATE_WELCOME');
          }}
          onBack={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_TUTORIAL') {
    return (
      <>
        <InteractiveTutorial
          lang={lang}
          shape={activeChar.shape}
          skin={activeSkin}
          onComplete={() => startNewMatch('pvp_duel')}
          onExit={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_COLLECTION') {
    return (
      <>
        <CollectionShop
          lang={lang}
          profile={profile}
          equippedCharacterId={profile.equippedCharacter}
          equippedSkinId={skinId}
          equippedBgId={backgroundId}
          initialTab={collectionTab}
          onEquipCharacter={(id, previewSkinId) =>
            equipCharacter(id, false, previewSkinId)
          }
          onPurchaseCharacter={purchaseCharacter}
          onEquipSkin={equipSkin}
          onEquipBackground={equipBackground}
          onPurchaseSkin={purchaseSkin}
          onPurchaseBackground={purchaseBackground}
          onClaimCode={(code, unlockedSkin, bonusCoins, unlockedCharId) => {
            const sk = KEYBOARD_SKINS.find((s) => s.id === unlockedSkin);
            const ownerCharId = unlockedCharId || sk?.ownerCharacterId;
            const charObj = ownerCharId
              ? KEYBOARD_CHARACTERS.find((c) => c.id === ownerCharId)
              : undefined;
            const alreadyOwnsOwner = Boolean(
              ownerCharId && profile.unlockedCharacters.includes(ownerCharId)
            );
            const canEquipUnlockedSkin = Boolean(unlockedCharId || alreadyOwnsOwner);
            updateProfile((prev) => {
              const ownsOwner = Boolean(
                ownerCharId &&
                  (unlockedCharId || prev.unlockedCharacters.includes(ownerCharId))
              );
              return {
                ...prev,
                keebCoins: prev.keebCoins + bonusCoins,
                claimedCodes: [...prev.claimedCodes, code],
                unlockedCharacters:
                  unlockedCharId && !prev.unlockedCharacters.includes(unlockedCharId)
                    ? [...prev.unlockedCharacters, unlockedCharId]
                    : prev.unlockedCharacters,
                equippedCharacter:
                  unlockedCharId || (ownsOwner && ownerCharId ? ownerCharId : prev.equippedCharacter),
                equippedSkinId: ownsOwner ? unlockedSkin : prev.equippedSkinId,
                equippedSkinByCharacter: ownerCharId
                  ? {
                      ...(prev.equippedSkinByCharacter || {}),
                      [ownerCharId]: unlockedSkin,
                    }
                  : prev.equippedSkinByCharacter,
                unlockedSkins: prev.unlockedSkins.includes(unlockedSkin)
                  ? prev.unlockedSkins
                  : [...prev.unlockedSkins, unlockedSkin],
              };
            });
            if (canEquipUnlockedSkin) {
              setSkinId(unlockedSkin);
              if (charObj) {
                setSwitchProfile(charObj.switchProfile);
              }
            }
            setCloudSyncTick((t) => t + 1);
          }}
          onBack={() => setGameState('STATE_MENU')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_LAN_LOBBY') {
    return (
      <>
        <LanLobby
          lang={lang}
          league={league}
          roundOption={roundOption}
          initialRoomCode={initialRoomCode}
          profile={profile}
          characterId={profile.equippedCharacter}
          skinId={skinId}
          backgroundId={backgroundId}
          unlockedCharacters={profile.unlockedCharacters}
          unlockedSkins={profile.unlockedSkins}
          unlockedBackgrounds={profile.unlockedBackgrounds}
          onSelectCharacter={(id) => equipCharacter(id, true)}
          onSelectSkin={equipSkin}
          onSelectBackground={equipBackground}
          onUpdateUsername={(name) =>
            updateProfile((prev) => ({
              ...prev,
              username: name,
            }))
          }
          onChangeLeague={setLeague}
          onChangeLang={handleChangeLang}
          onChangeRoundOption={(r) => {
            setRoundOption(r);
            setCustomSettings((prev) => ({
              ...prev,
              roundLimit: Math.max(1, Math.min(9, r || 3)),
            }));
          }}
          customSettings={customSettings}
          onChangeCustomSettings={(next) => {
            setCustomSettings(next);
            setRoundOption(next.roundLimit);
          }}
          onMatchStart={(config) => {
            setInitialRoomCode(null);
            setLeague(config.league);
            setLang(config.lang);
            if (config.customSettings) {
              setCustomSettings(config.customSettings);
            }
            setRoundOption(config.customSettings?.roundLimit ?? config.totalRounds);
            startNewMatch(config.teamMode === '2v2' ? 'lan_2v2' : 'lan_duel', config);
          }}
          onBack={() => {
            setInitialRoomCode(null);
            setGameState('STATE_MENU');
          }}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_MATCHMAKING') {
    return (
      <>
        <MatchmakingLoading
          lang={lang}
          backgroundId={backgroundId}
          playerRankPoints={profile.rankPoints ?? DEFAULT_RANK_POINTS}
          profile={profile}
          skinId={skinId}
          onFound={(opp, matchedRoom) => {
            setRankedOpponent(opp);
            setLanRoom(matchedRoom ?? null);
            const nextLeague = matchedRoom?.league || opp.league;
            setLeague(nextLeague);
            setDeck(buildStarterDeck(lang, nextLeague));
            if (matchedRoom?.customSettings) {
              setActiveMatchSettings(matchedRoom.customSettings);
            }
            setGameState('STATE_FACEOFF');
          }}
          onCancel={() => {
            setRankedOpponent(null);
            setLanRoom(null);
            setGameState(rankedReturnState);
          }}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_FACEOFF') {
    const activeBossBlind = getBossBlindForRound(currentRound);
    return (
      <>
        <FaceOffLoading
          round={currentRound}
          totalRounds={totalRounds}
          mode={mode}
          league={league}
          lang={lang}
          skin={activeSkin}
          backgroundCssClass={activeBg.cssClass}
          playerBackgroundId={backgroundId}
          rivalBackgroundId={
            mode === 'lan_duel' || mode === 'lan_2v2' || Boolean(lanRoom)
              ? lanRoom?.opponentBackgroundId
              : mode === 'ranked_1v1'
              ? rankedOpponent?.backgroundId
              : undefined
          }
          artisans={artisans}
          bossBlind={activeBossBlind}
          maxHpBonusPct={maxHpBonusPct}
          profile={profile}
          lanRoom={lanRoom}
          rankedOpponent={mode === 'ranked_1v1' ? rankedOpponent : null}
          customSettings={activeMatchSettings}
          onReady={() => setGameState('STATE_BATTLE')}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_BATTLE') {
    const activeBossBlind = getBossBlindForRound(currentRound);

    return (
      <>
        <ArenaBoard
          key={`run_${runId}`}
          round={currentRound}
          totalRounds={totalRounds}
          mode={mode}
          league={league}
          lang={lang}
          skin={activeSkin}
          backgroundCssClass={activeBg.cssClass}
          backgroundId={backgroundId}
          characterId={profile.equippedCharacter}
          playerUsername={profile.username}
          deck={deck}
          artisans={artisans}
          cash={cash}
          bossBlind={activeBossBlind}
          maxHpBonusPct={maxHpBonusPct}
          dailySeed={activeDailySeed}
          lanRoom={lanRoom}
          rankedOpponent={mode === 'ranked_1v1' ? rankedOpponent : null}
          customSettings={activeMatchSettings}
          pinnedQuickbuy={pinnedQuickbuy}
          discoveredMerges={profile.discoveredMerges}
          profile={profile}
          skinId={skinId}
          mobileKeyboardMode={profile.mobileKeyboardMode || 'web_pad'}
          onChangeMobileKeyboardMode={(nextMode) =>
            updateProfile((prev) => ({ ...prev, mobileKeyboardMode: nextMode }))
          }
          onEquipCharacter={(id) => equipCharacter(id, false)}
          onEquipSkin={equipSkin}
          onEquipBackground={equipBackground}
          onPurchaseCharacter={purchaseCharacter}
          onPurchaseSkin={purchaseSkin}
          onPurchaseBackground={purchaseBackground}
          onPinQuickbuy={setPinnedQuickbuy}
          onDiscoverItem={handleDiscoverItem}
          onDiscoverMerge={handleDiscoverMerge}
          onOpenCompendium={() => setCompendiumOpen(true)}
          onRestartMatch={() => {
            if (mode === 'lan_duel' || mode === 'lan_2v2' || Boolean(lanRoom)) {
              handleQuitToMenu();
            } else {
              startNewMatch(mode, null, Boolean(activeDailySeed));
            }
          }}
          onQuitToMenu={handleQuitToMenu}
          onStageProgress={handleStageProgress}
          onStageAdvance={handleStageAdvance}
          onMatchFinish={finalizeMatch}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  if (gameState === 'STATE_RESULT' && matchStats) {
    return (
      <>
        <MatchResult
          lang={lang}
          backgroundId={backgroundId}
          stats={matchStats}
          profile={profile}
          onOpenCollection={() => {
            setCollectionTab('characters');
            setGameState('STATE_COLLECTION');
          }}
          onOpenHistory={() => setGameState('STATE_MATCH_HISTORY')}
          onOpenLeaderboard={() => setGameState('STATE_LEADERBOARD')}
          onPracticeWeakness={(seed) => {
            setPracticeSeed(seed);
            setLanRoom(null);
            setGameState('STATE_TYPING_PRACTICE');
          }}
          onPlayAgain={() => {
            setLanRoom(null);
            if (mode === 'lan_duel' || mode === 'lan_2v2') {
              setGameState('STATE_LAN_LOBBY');
            } else {
              startNewMatch(mode, null, Boolean(activeDailySeed));
            }
          }}
          onReturnMenu={() => {
            setLanRoom(null);
            setGameState('STATE_MENU');
          }}
        />
        {renderGlobalOverlays()}
      </>
    );
  }

  return (
    <>
      <MainMenu
        lang={lang}
        characterId={profile.equippedCharacter}
        skinId={skinId}
        backgroundId={backgroundId}
        profile={profile}
        onSelectCharacter={(id) => equipCharacter(id, false)}
        onSelectBackground={equipBackground}
        onRerollDailyMission={handleRerollDailyMission}
        onOpenRanked={() => {
          soundEngine.unlock();
          setRankedReturnState('STATE_MENU');
          startNewMatch('ranked_1v1');
        }}
        onOpenProfile={() => {
          soundEngine.unlock();
          soundEngine.playKeystroke(2);
          setGameState('STATE_PROFILE');
        }}
        onOpenSoloSetup={() => {
          soundEngine.unlock();
          if (mode === 'ranked_1v1') {
            setMode('solo_roguelike');
          }
          setGameState('STATE_SOLO_SETUP');
        }}
        onOpenLanLobby={() => {
          soundEngine.unlock();
          setGameState('STATE_LAN_LOBBY');
        }}
        onOpenCollection={(tab) => {
          soundEngine.unlock();
          setCollectionTab(tab);
          setGameState('STATE_COLLECTION');
        }}
        onOpenTutorial={() => {
          soundEngine.unlock();
          setGameState('STATE_TUTORIAL');
        }}
        onOpenHistory={() => {
          soundEngine.unlock();
          setGameState('STATE_MATCH_HISTORY');
        }}
        onOpenLeaderboard={() => {
          soundEngine.unlock();
          setGameState('STATE_LEADERBOARD');
        }}
        onOpenTypingPractice={() => {
          soundEngine.unlock();
          setPracticeSeed(null);
          setGameState('STATE_TYPING_PRACTICE');
        }}
        onOpenCompendium={() => {
          soundEngine.unlock();
          setCompendiumOpen(true);
        }}
        onOpenSettings={() => {
          soundEngine.unlock();
          setGameState('STATE_SETTINGS');
        }}
        onOpenWelcome={() => {
          soundEngine.unlock();
          setGameState('STATE_WELCOME');
        }}
      />
      {renderGlobalOverlays()}
    </>
  );
}
