import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getDeskmatById } from '../data/deskmats';
import { getLexicon } from '../data/lexicon';
import {
  getGlossedLexiconWords,
  getPosLabel,
  getVocabGloss,
} from '../data/vocabGloss';
import { soundEngine } from '../engine/audio';
import { useMobileTypingInput, useVisualViewportHeight } from '../hooks/useMobileTypingInput';
import {
  ArenaBackgroundId,
  KeyboardSkin,
  Language,
  PlayerProfile,
} from '../types/game';
import {
  KeyConfidenceMap,
  KeystrokeConfidenceEvent,
  computeKeystrokeConsistencyPct,
  getWeakestLettersRanked,
  updateKeyConfidenceMap,
} from '../utils/adaptiveTyping';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { getTodayDateKey } from '../utils/seededRandom';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { MobileArcadeKeyboard } from './arena/MobileArcadeKeyboard';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Flame,
  Hand,
  Heart,
  Keyboard,
  Play,
  RotateCcw,
  Smartphone,
  Target,
  Timer,
  Waves,
  Zap,
} from 'lucide-react';

export type PracticeModeId =
  | 'home_row'
  | 'reach_rows'
  | 'weakness_drill'
  | 'wave_endurance'
  | 'sprint_60'
  | 'vocab_builder';

export interface PracticeSeed {
  weakLetters?: string[];
  weakWords?: string[];
}

interface VocabQuizQuestion {
  word: string;
  pos: 'n' | 'v' | 'adj';
  translation: string;
  choices: string[];
  correctIdx: number;
}

interface TypingPracticeScreenProps {
  lang: Language;
  profile: PlayerProfile;
  skin: KeyboardSkin;
  backgroundId: ArenaBackgroundId;
  initialSeed?: PracticeSeed | null;
  mobileKeyboardMode?: 'web_pad' | 'device_keyboard';
  onChangeMobileKeyboardMode?: (mode: 'web_pad' | 'device_keyboard') => void;
  onUpdateKeyConfidence?: (nextMap: KeyConfidenceMap) => void;
  onCompleteSession: (rewardDailyCoins: boolean) => void;
  onClaimVocabQuizBonus?: (masteredWords: string[], grantCoinBonus: boolean) => void;
  onBack: () => void;
}

type FingerCode =
  | 'L_PINKY'
  | 'L_RING'
  | 'L_MID'
  | 'L_INDEX'
  | 'R_INDEX'
  | 'R_MID'
  | 'R_RING'
  | 'R_PINKY';

const FINGER_META: Record<
  FingerCode,
  { color: string; id: string; en: string; isLeft: boolean; idx: number }
> = {
  L_PINKY: { color: '#FF70A6', id: 'Kelingking Kiri', en: 'Left Pinky', isLeft: true, idx: 0 },
  L_RING: { color: '#FF9159', id: 'Jari Manis Kiri', en: 'Left Ring', isLeft: true, idx: 1 },
  L_MID: { color: '#F5C84C', id: 'Jari Tengah Kiri', en: 'Left Middle', isLeft: true, idx: 2 },
  L_INDEX: { color: '#57DCE0', id: 'Telunjuk Kiri', en: 'Left Index', isLeft: true, idx: 3 },
  R_INDEX: { color: '#8CCF8A', id: 'Telunjuk Kanan', en: 'Right Index', isLeft: false, idx: 0 },
  R_MID: { color: '#64DFDF', id: 'Jari Tengah Kanan', en: 'Right Middle', isLeft: false, idx: 1 },
  R_RING: { color: '#A98BEF', id: 'Jari Manis Kanan', en: 'Right Ring', isLeft: false, idx: 2 },
  R_PINKY: { color: '#FF70A6', id: 'Kelingking Kanan', en: 'Right Pinky', isLeft: false, idx: 3 },
};

const KEY_FINGER_MAP: Record<string, FingerCode> = {
  Q: 'L_PINKY',
  A: 'L_PINKY',
  Z: 'L_PINKY',
  W: 'L_RING',
  S: 'L_RING',
  X: 'L_RING',
  E: 'L_MID',
  D: 'L_MID',
  C: 'L_MID',
  R: 'L_INDEX',
  T: 'L_INDEX',
  F: 'L_INDEX',
  G: 'L_INDEX',
  V: 'L_INDEX',
  B: 'L_INDEX',
  Y: 'R_INDEX',
  U: 'R_INDEX',
  H: 'R_INDEX',
  J: 'R_INDEX',
  N: 'R_INDEX',
  M: 'R_INDEX',
  I: 'R_MID',
  K: 'R_MID',
  O: 'R_RING',
  L: 'R_RING',
  P: 'R_PINKY',
};

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const HOME_ROW_DRILLS: Record<Language, string[]> = {
  id: ['ASDF', 'JKL', 'FJDK', 'SALK', 'DASA', 'JASA', 'KALA', 'LADA', 'SALA', 'DAFA', 'ALAS', 'JALA', 'SAJA', 'KADA', 'ASAL'],
  en: ['ASDF', 'JKL', 'FJDK', 'ALL', 'FALL', 'ASK', 'LADS', 'FLASK', 'SAD', 'GLAD', 'SALAD', 'DAD', 'ALAS', 'JAZZ', 'HALF'],
};

const REACH_ROW_DRILLS: Record<Language, string[]> = {
  id: ['QUART', 'WARNA', 'TEPAT', 'CEPAT', 'ZAMAN', 'BAWAH', 'PUCUK', 'YATIM', 'OMBAK', 'XENON', 'KABAR', 'VOKAL', 'MUDAH', 'PIJAK', 'ROKET'],
  en: ['QUICK', 'POWER', 'ZEBRA', 'VORTEX', 'WAXEN', 'JUMPY', 'BOXER', 'CRAZY', 'BLITZ', 'OXYGEN', 'MATRIX', 'PIXELS', 'QUIVER', 'MIXED', 'WIZARD'],
};

interface WavePacket {
  id: string;
  word: string;
  lane: 0 | 1 | 2;
  progress: number;
  speedPerSec: number;
}

function buildDrillQueue(
  modeId: PracticeModeId,
  lang: Language,
  weakLetters: string[],
  weakWords: string[],
  count = 24
): string[] {
  const poolLex = [
    ...getLexicon(lang, 'beginner'),
    ...getLexicon(lang, 'standard'),
  ].map((e) => e.word.toUpperCase());

  const out: string[] = [];

  if (modeId === 'home_row') {
    const src = HOME_ROW_DRILLS[lang];
    for (let i = 0; i < count; i++) {
      out.push(src[i % src.length]);
    }
    return out;
  }

  if (modeId === 'reach_rows') {
    const src = REACH_ROW_DRILLS[lang];
    for (let i = 0; i < count; i++) {
      out.push(src[i % src.length]);
    }
    return out;
  }

  if (modeId === 'weakness_drill') {
    const cleanedWords = Array.from(
      new Set(weakWords.map((w) => w.toUpperCase()).filter((w) => w.length >= 2))
    );
    const rankedWeak = weakLetters.map((l) => l.toUpperCase()).filter((l) => /^[A-Z]$/.test(l));
    const letterWeights = new Map<string, number>();
    rankedWeak.forEach((ch, idx) => {
      // Highest weight on weakest (first) letters, inspired by Keybr targeted drilling
      letterWeights.set(ch, Math.max(1, rankedWeak.length - idx));
    });

    const scoredPool: Array<{ word: string; weight: number }> = [];
    for (const w of cleanedWords) {
      scoredPool.push({ word: w, weight: 10 });
    }
    for (const w of poolLex) {
      let score = 0;
      if (letterWeights.size > 0) {
        for (const ch of new Set(w.split(''))) {
          score += letterWeights.get(ch) ?? 0;
        }
      } else {
        score = 1;
      }
      if (score > 0) {
        scoredPool.push({ word: w, weight: score });
      }
    }

    const fallbackPool =
      scoredPool.length > 0 ? scoredPool : poolLex.map((word) => ({ word, weight: 1 }));
    const totalWeight = fallbackPool.reduce((sum, item) => sum + item.weight, 0);

    for (let i = 0; i < count; i++) {
      let r = Math.random() * totalWeight;
      let picked = fallbackPool[0].word;
      for (const item of fallbackPool) {
        r -= item.weight;
        if (r <= 0) {
          picked = item.word;
          break;
        }
      }
      out.push(picked);
    }
    return out;
  }

  if (modeId === 'vocab_builder') {
    const glossed = getGlossedLexiconWords(lang).map((g) => g.word);
    for (let i = glossed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [glossed[i], glossed[j]] = [glossed[j], glossed[i]];
    }
    return glossed.slice(0, 10);
  }

  for (let i = 0; i < count; i++) {
    out.push(poolLex[Math.floor(Math.random() * poolLex.length)]);
  }
  return out;
}

function buildVocabRecallQuiz(words: string[], lang: Language): VocabQuizQuestion[] {
  const uniqueTargetWords = Array.from(
    new Set(words.map((w) => w.toUpperCase()).filter((w) => Boolean(getVocabGloss(w))))
  );
  const allPool = getGlossedLexiconWords(lang);
  const pickedWords = uniqueTargetWords.slice(0, 3);
  if (pickedWords.length === 0) return [];

  return pickedWords.map((word) => {
    const entry = getVocabGloss(word)!;
    const correctMeaning = entry.meaning[lang];
    const distractors = allPool
      .filter((item) => item.word !== word)
      .map((item) => item.meaning[lang])
      .filter((m): m is string => Boolean(m) && m !== correctMeaning);
    const uniqueDistractors = Array.from(new Set(distractors));
    for (let i = uniqueDistractors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [uniqueDistractors[i], uniqueDistractors[j]] = [uniqueDistractors[j], uniqueDistractors[i]];
    }
    const rawChoices = [correctMeaning, ...uniqueDistractors.slice(0, 3)];
    for (let i = rawChoices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rawChoices[i], rawChoices[j]] = [rawChoices[j], rawChoices[i]];
    }
    return {
      word,
      pos: entry.pos,
      translation: entry.translation,
      choices: rawChoices,
      correctIdx: rawChoices.indexOf(correctMeaning),
    };
  });
}

const DualHandGuide: React.FC<{
  activeFinger: FingerCode | null;
  targetChar?: string | null;
  lang: Language;
}> = ({ activeFinger, targetChar, lang }) => {
  const fingerInfo = activeFinger ? FINGER_META[activeFinger] : null;
  const renderHand = (side: 'left' | 'right') => {
    const fingers: FingerCode[] =
      side === 'left'
        ? ['L_PINKY', 'L_RING', 'L_MID', 'L_INDEX']
        : ['R_INDEX', 'R_MID', 'R_RING', 'R_PINKY'];
    const heights = side === 'left' ? [22, 30, 34, 28] : [28, 34, 30, 22];

    return (
      <svg viewBox="0 0 110 74" className="w-24 sm:w-28 h-auto shrink-0">
        {/* Palm */}
        <rect
          x="18"
          y="38"
          width="74"
          height="28"
          rx="10"
          fill="#1A1C2E"
          stroke="#2F3454"
          strokeWidth="2.5"
        />
        {fingers.map((fCode, i) => {
          const isActive = activeFinger === fCode;
          const x = 22 + i * 18;
          const h = heights[i];
          const y = 40 - h;
          const col = FINGER_META[fCode].color;
          return (
            <g key={fCode}>
              <rect
                x={x}
                y={y}
                width="12"
                height={h + 4}
                rx="6"
                fill={isActive ? col : '#242740'}
                stroke={isActive ? '#EFEAD8' : col}
                strokeWidth={isActive ? '2.2' : '1.4'}
                opacity={isActive ? 1 : 0.75}
              />
              {isActive && (
                <circle cx={x + 6} cy={y + 6} r="3" fill="#0D0E17" />
              )}
            </g>
          );
        })}
        {/* Thumb */}
        <rect
          x={side === 'left' ? 88 : 6}
          y="42"
          width="16"
          height="10"
          rx="5"
          fill="#242740"
          stroke="#52D6DE"
          strokeWidth="1.2"
          opacity="0.7"
        />
      </svg>
    );
  };

  return (
    <div className="rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E]/95 px-3 sm:px-4 py-2 sm:py-2.5">
      {/* Mobile (< md) slim 1-line finger indicator pill */}
      <div className="flex md:hidden items-center justify-center gap-2 font-mono-keeb text-[11.5px] font-bold">
        <Hand className="w-3.5 h-3.5 text-[#52D6DE] shrink-0" />
        <span
          className="truncate"
          style={{ color: fingerInfo ? fingerInfo.color : '#52D6DE' }}
        >
          {fingerInfo
            ? targetChar
              ? `${fingerInfo[lang]} → ${lang === 'id' ? 'Tekan' : 'Press'} [${targetChar.toUpperCase()}]`
              : fingerInfo[lang]
            : lang === 'id'
            ? 'Siap di Home Row (ASDF · JKL;)'
            : 'Rest on Home Row (ASDF · JKL;)'}
        </span>
      </div>

      {/* Desktop / Tablet full dual-hand SVG guide */}
      <div className="hidden md:flex flex-wrap items-center justify-center gap-4">
        {renderHand('left')}
        <div className="text-center min-w-[165px]">
          <div className="font-mono-keeb text-[10.5px] font-bold uppercase tracking-wider text-[#9BA3C2] flex items-center justify-center gap-1">
            <Hand className="w-3 h-3 text-[#52D6DE]" />
            <span>{lang === 'id' ? 'Panduan 10 Jari' : '10-Finger Guide'}</span>
          </div>
          <div
            className="font-display text-sm font-extrabold mt-1"
            style={{ color: fingerInfo ? fingerInfo.color : '#52D6DE' }}
          >
            {fingerInfo
              ? targetChar
                ? `${fingerInfo[lang]} → [${targetChar.toUpperCase()}]`
                : fingerInfo[lang]
              : lang === 'id'
              ? 'Siap di Home Row (ASDF · JKL;)'
              : 'Rest on Home Row (ASDF · JKL;)'}
          </div>
        </div>
        {renderHand('right')}
      </div>
    </div>
  );
};

export const TypingPracticeScreen: React.FC<TypingPracticeScreenProps> = ({
  lang,
  profile,
  skin,
  backgroundId,
  initialSeed,
  mobileKeyboardMode,
  onChangeMobileKeyboardMode,
  onUpdateKeyConfidence,
  onCompleteSession,
  onClaimVocabQuizBonus,
  onBack,
}) => {
  useVisualViewportHeight();
  const activeDeskmat = getDeskmatById(backgroundId || profile.equippedBackgroundId);

  const profileWeakness = useMemo(() => {
    const charMap: Record<string, number> = {};
    const wordMap: Record<string, number> = {};
    for (const h of profile.matchHistory || []) {
      if (h.missedTargetChars) {
        for (const [ch, cnt] of Object.entries(h.missedTargetChars)) {
          charMap[ch.toUpperCase()] = (charMap[ch.toUpperCase()] ?? 0) + cnt;
        }
      }
      if (h.missedWords) {
        for (const w of h.missedWords) {
          wordMap[w.word.toUpperCase()] = (wordMap[w.word.toUpperCase()] ?? 0) + w.typos;
        }
      }
    }
    const adaptiveWeak = getWeakestLettersRanked(profile.keyConfidence, charMap, 6);
    const weakLetters =
      initialSeed?.weakLetters && initialSeed.weakLetters.length > 0
        ? initialSeed.weakLetters
        : adaptiveWeak;
    const weakWords =
      initialSeed?.weakWords && initialSeed.weakWords.length > 0
        ? initialSeed.weakWords
        : Object.entries(wordMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([w]) => w);
    return { weakLetters, weakWords };
  }, [initialSeed, profile.keyConfidence, profile.matchHistory]);

  const hasWeakSeed =
    Boolean(initialSeed) &&
    ((initialSeed?.weakLetters?.length ?? 0) > 0 || (initialSeed?.weakWords?.length ?? 0) > 0);
  const [modeId, setModeId] = useState<PracticeModeId>(() =>
    hasWeakSeed ? 'weakness_drill' : 'home_row'
  );
  const [sessionPhase, setSessionPhase] = useState<'ready' | 'running' | 'summary'>(() =>
    hasWeakSeed ? 'running' : 'ready'
  );
  const [drillQueue, setDrillQueue] = useState<string[]>(() =>
    buildDrillQueue(
      initialSeed &&
        ((initialSeed.weakLetters?.length ?? 0) > 0 || (initialSeed.weakWords?.length ?? 0) > 0)
        ? 'weakness_drill'
        : 'home_row',
      lang,
      profileWeakness.weakLetters,
      profileWeakness.weakWords
    )
  );
  const [wordIndex, setWordIndex] = useState(0);
  const [typedBuf, setTypedBuf] = useState('');
  const [typoKeyFlash, setTypoKeyFlash] = useState<string | null>(null);
  const typoFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Metrics
  const [correctStrokes, setCorrectStrokes] = useState(0);
  const [totalStrokes, setTotalStrokes] = useState(0);
  const [wordsCleared, setWordsCleared] = useState(0);
  const wordsClearedRef = useRef(0);
  wordsClearedRef.current = wordsCleared;
  const [sessionMistakes, setSessionMistakes] = useState<Record<string, number>>({});
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sprintSecLeft, setSprintSecLeft] = useState(60);
  const [dailyRewardGrantedNow, setDailyRewardGrantedNow] = useState(false);

  // Wave Endurance state (Shark Attack style)
  const [wavePackets, setWavePackets] = useState<WavePacket[]>([]);
  const wavePacketsRef = useRef<WavePacket[]>([]);
  wavePacketsRef.current = wavePackets;
  const waveLaneContainerRef = useRef<HTMLDivElement | null>(null);
  const wavePacketElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const [waveFuses, setWaveFuses] = useState(3);
  const [waveScore, setWaveScore] = useState(0);
  const waveStage = Math.floor(wordsCleared / 10) + 1;

  const sessionStartRef = useRef<number | null>(null);
  const lastStrokeAtRef = useRef<number | null>(null);
  const strokeDeltasRef = useRef<number[]>([]);
  const confidenceEventsRef = useRef<KeystrokeConfidenceEvent[]>([]);
  const sessionMissedWordsRef = useRef<Set<string>>(new Set());
  const [sessionMissedWords, setSessionMissedWords] = useState<string[]>([]);
  const [consistencyPct, setConsistencyPct] = useState(0);
  const [liveConsistencyPct, setLiveConsistencyPct] = useState(0);
  const rewardClaimedThisRunRef = useRef(false);
  const quizBonusClaimedRef = useRef(false);

  const [mobileInputMode, setMobileInputMode] = useState<'arcade' | 'os'>(() => {
    const propMode = mobileKeyboardMode ?? profile.mobileKeyboardMode;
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
    const propMode = mobileKeyboardMode ?? profile.mobileKeyboardMode;
    if (propMode === 'device_keyboard') {
      setMobileInputMode('os');
    } else if (propMode === 'web_pad') {
      setMobileInputMode('arcade');
    }
  }, [mobileKeyboardMode, profile.mobileKeyboardMode]);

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

  const [vocabQuiz, setVocabQuiz] = useState<VocabQuizQuestion[]>([]);
  const [vocabQuizAnswers, setVocabQuizAnswers] = useState<Record<number, number>>({});
  const [vocabQuizBonusNow, setVocabQuizBonusNow] = useState(false);

  const resetSession = useCallback(
    (
      nextMode: PracticeModeId,
      overrideSeed?: { weakLetters?: string[]; weakWords?: string[] }
    ) => {
      soundEngine.playKeystroke(2);
      setModeId(nextMode);
      setSessionPhase('running');
      setDrillQueue(
        buildDrillQueue(
          nextMode,
          lang,
          overrideSeed?.weakLetters ?? profileWeakness.weakLetters,
          overrideSeed?.weakWords ?? profileWeakness.weakWords
        )
      );
      setWordIndex(0);
      setTypedBuf('');
      setTypoKeyFlash(null);
      setCorrectStrokes(0);
      setTotalStrokes(0);
      setWordsCleared(0);
      setSessionMistakes({});
      setElapsedMs(0);
      setSprintSecLeft(60);
      setWavePackets([]);
      wavePacketsRef.current = [];
      setWaveFuses(3);
      setWaveScore(0);
      setDailyRewardGrantedNow(false);
      setVocabQuiz([]);
      setVocabQuizAnswers({});
      setVocabQuizBonusNow(false);
      setSessionMissedWords([]);
      setConsistencyPct(0);
      setLiveConsistencyPct(0);
      sessionStartRef.current = null;
      lastStrokeAtRef.current = null;
      strokeDeltasRef.current = [];
      confidenceEventsRef.current = [];
      sessionMissedWordsRef.current = new Set();
      rewardClaimedThisRunRef.current = false;
      quizBonusClaimedRef.current = false;
    },
    [lang, profileWeakness.weakLetters, profileWeakness.weakWords]
  );

  const finishSession = useCallback(() => {
    setSessionPhase('summary');
    setSessionMissedWords(Array.from(sessionMissedWordsRef.current));
    setConsistencyPct(computeKeystrokeConsistencyPct(strokeDeltasRef.current));
    if (onUpdateKeyConfidence && confidenceEventsRef.current.length > 0) {
      const updatedMap = updateKeyConfidenceMap(
        profile.keyConfidence,
        confidenceEventsRef.current
      );
      onUpdateKeyConfidence(updatedMap);
    }
    if (modeId === 'vocab_builder') {
      const completedSlice = drillQueue.slice(
        0,
        Math.max(wordsClearedRef.current, Math.min(3, drillQueue.length))
      );
      setVocabQuiz(buildVocabRecallQuiz(completedSlice, lang));
      setVocabQuizAnswers({});
      setVocabQuizBonusNow(false);
      quizBonusClaimedRef.current = false;
    }
    const today = getTodayDateKey();
    const canClaimDaily =
      !rewardClaimedThisRunRef.current &&
      profile.dailyPracticeBonusDate !== today &&
      correctStrokes >= 15;
    if (canClaimDaily) {
      rewardClaimedThisRunRef.current = true;
      setDailyRewardGrantedNow(true);
      soundEngine.playCashChime();
      onCompleteSession(true);
    } else {
      onCompleteSession(false);
    }
  }, [
    correctStrokes,
    drillQueue,
    lang,
    modeId,
    onCompleteSession,
    onUpdateKeyConfidence,
    profile.dailyPracticeBonusDate,
    profile.keyConfidence,
  ]);

  // 1s clock for Sprint 60s and elapsed WPM tracking
  useEffect(() => {
    if (sessionPhase !== 'running') return;
    const id = setInterval(() => {
      if (sessionStartRef.current) {
        setElapsedMs(Date.now() - sessionStartRef.current);
      }
      if (modeId === 'sprint_60' && sessionStartRef.current) {
        setSprintSecLeft((prev) => {
          if (prev <= 1) {
            finishSession();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [finishSession, modeId, sessionPhase]);

  // Wave Endurance spawning & smooth rAF gliding loop
  useEffect(() => {
    if (sessionPhase !== 'running' || modeId !== 'wave_endurance') return;
    const waveLex = [
      ...getLexicon(lang, 'beginner'),
      ...getLexicon(lang, 'standard'),
    ].map((e) => e.word.toUpperCase());

    const spawnPacket = () => {
      const active = wavePacketsRef.current;
      if (active.length >= 5) return;
      const usedFirst = new Set(active.map((p) => p.word[0]));
      const candidates = waveLex.filter((w) => !usedFirst.has(w[0]));
      const pool = candidates.length > 0 ? candidates : waveLex;
      const word = pool[Math.floor(Math.random() * pool.length)];
      const lane = (Math.floor(Math.random() * 3) as 0 | 1 | 2);
      const speedPerSec = 0.085 + Math.min(0.08, Math.floor(wordsClearedRef.current / 10) * 0.012);
      setWavePackets((prev) => [
        ...prev,
        {
          id: `wp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          word,
          lane,
          progress: 0.02,
          speedPerSec,
        },
      ]);
    };

    if (wavePacketsRef.current.length === 0) {
      spawnPacket();
    }
    const spawner = setInterval(() => {
      spawnPacket();
    }, Math.max(1250, 2200 - Math.floor(wordsClearedRef.current / 10) * 140));

    let lastTs = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      const laneWidth = waveLaneContainerRef.current?.clientWidth || 320;
      const travelSpanPx = Math.max(120, laneWidth - 92);
      const current = wavePacketsRef.current;
      let fuseLost = 0;
      const expiredIds = new Set<string>();

      for (let i = 0; i < current.length; i++) {
        const p = current[i];
        p.progress += p.speedPerSec * dt;
        if (p.progress >= 1) {
          fuseLost += 1;
          expiredIds.add(p.id);
        } else {
          const el = wavePacketElsRef.current.get(p.id);
          if (el) {
            const xPx = Math.max(0, Math.min(travelSpanPx, p.progress * travelSpanPx));
            el.style.transform = `translate3d(-${xPx.toFixed(1)}px, -50%, 0)`;
          }
        }
      }

      if (fuseLost > 0) {
        for (const id of expiredIds) {
          wavePacketElsRef.current.delete(id);
        }
        setWavePackets((prev) => prev.filter((p) => !expiredIds.has(p.id)));
        soundEngine.playHitImpact(false);
        setTypedBuf('');
        setWaveFuses((f) => Math.max(0, f - fuseLost));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      clearInterval(spawner);
      cancelAnimationFrame(rafId);
    };
  }, [lang, modeId, sessionPhase]);

  useEffect(() => {
    if (modeId === 'wave_endurance' && sessionPhase === 'running' && waveFuses <= 0) {
      finishSession();
    }
  }, [finishSession, modeId, sessionPhase, waveFuses]);

  const currentDrillWord =
    modeId === 'wave_endurance' ? null : drillQueue[wordIndex] || 'ASDF';

  const waveTarget = useMemo(() => {
    if (modeId !== 'wave_endurance' || wavePackets.length === 0) return null;
    if (typedBuf.length > 0) {
      const matching = wavePackets
        .filter((p) => p.word.startsWith(typedBuf))
        .sort((a, b) => b.progress - a.progress);
      if (matching[0]) return matching[0];
    }
    return [...wavePackets].sort((a, b) => b.progress - a.progress)[0] ?? null;
  }, [modeId, typedBuf, wavePackets]);

  const expectedChar = useMemo(() => {
    if (sessionPhase !== 'running') return null;
    if (modeId === 'wave_endurance') {
      if (!waveTarget) return null;
      return waveTarget.word[typedBuf.length] ?? waveTarget.word[0] ?? null;
    }
    if (!currentDrillWord) return null;
    return currentDrillWord[typedBuf.length] ?? null;
  }, [currentDrillWord, modeId, sessionPhase, typedBuf.length, waveTarget]);

  const activeFinger = expectedChar ? KEY_FINGER_MAP[expectedChar.toUpperCase()] ?? null : null;

  const handlePracticeChar = useCallback(
    (rawCh: string) => {
      if (sessionPhase !== 'running') return;
      const ch = rawCh.toUpperCase();
      if (!/^[A-Z]$/.test(ch)) return;

      const nowMs = Date.now();
      if (!sessionStartRef.current) {
        sessionStartRef.current = nowMs;
      }
      const deltaMs =
        lastStrokeAtRef.current !== null ? nowMs - lastStrokeAtRef.current : undefined;
      lastStrokeAtRef.current = nowMs;
      setTotalStrokes((t) => t + 1);

      if (modeId === 'wave_endurance') {
        const nextBuf = typedBuf + ch;
        const matches = wavePacketsRef.current
          .filter((p) => p.word.startsWith(nextBuf))
          .sort((a, b) => b.progress - a.progress);
        if (matches.length === 0) {
          soundEngine.playTypo();
          const expPkt =
            typedBuf.length > 0
              ? wavePacketsRef.current.find((p) => p.word.startsWith(typedBuf))
              : waveTarget;
          const exp = expPkt?.word[typedBuf.length];
          if (exp) {
            setSessionMistakes((m) => ({ ...m, [exp]: (m[exp] ?? 0) + 1 }));
            confidenceEventsRef.current.push({ expected: exp, correct: false, deltaMs });
          }
          if (expPkt?.word) {
            sessionMissedWordsRef.current.add(expPkt.word.toUpperCase());
          }
          setTypoKeyFlash(ch);
          if (typoFlashTimerRef.current) clearTimeout(typoFlashTimerRef.current);
          typoFlashTimerRef.current = setTimeout(() => setTypoKeyFlash(null), 260);
          return;
        }
        soundEngine.playKeystroke(nextBuf.length - 1);
        if (typeof deltaMs === 'number' && deltaMs >= 40 && deltaMs <= 1800) {
          strokeDeltasRef.current.push(deltaMs);
          if (strokeDeltasRef.current.length >= 2) {
            setLiveConsistencyPct(computeKeystrokeConsistencyPct(strokeDeltasRef.current));
          }
        }
        confidenceEventsRef.current.push({ expected: ch, correct: true, deltaMs });
        setCorrectStrokes((c) => c + 1);
        const exact = matches.find((p) => p.word === nextBuf);
        if (exact) {
          setWavePackets((prev) => prev.filter((p) => p.id !== exact.id));
          setTypedBuf('');
          setWordsCleared((w) => w + 1);
          setWaveScore((s) => s + exact.word.length * 15);
        } else {
          setTypedBuf(nextBuf);
        }
        return;
      }

      if (!currentDrillWord) return;
      const targetCh = currentDrillWord[typedBuf.length];
      if (ch !== targetCh) {
        soundEngine.playTypo();
        if (targetCh) {
          setSessionMistakes((m) => ({ ...m, [targetCh]: (m[targetCh] ?? 0) + 1 }));
          confidenceEventsRef.current.push({ expected: targetCh, correct: false, deltaMs });
        }
        sessionMissedWordsRef.current.add(currentDrillWord.toUpperCase());
        setTypoKeyFlash(ch);
        if (typoFlashTimerRef.current) clearTimeout(typoFlashTimerRef.current);
        typoFlashTimerRef.current = setTimeout(() => setTypoKeyFlash(null), 260);
        return;
      }

      soundEngine.playKeystroke(typedBuf.length);
      if (typeof deltaMs === 'number' && deltaMs >= 40 && deltaMs <= 1800) {
        strokeDeltasRef.current.push(deltaMs);
        if (strokeDeltasRef.current.length >= 2) {
          setLiveConsistencyPct(computeKeystrokeConsistencyPct(strokeDeltasRef.current));
        }
      }
      confidenceEventsRef.current.push({ expected: targetCh, correct: true, deltaMs });
      setCorrectStrokes((c) => c + 1);
      const nextBuf = typedBuf + ch;
      if (nextBuf === currentDrillWord) {
        setWordsCleared((w) => w + 1);
        setTypedBuf('');
        const nextIdx = wordIndex + 1;
        if (nextIdx >= drillQueue.length) {
          if (modeId === 'sprint_60') {
            setDrillQueue((q) => [
              ...q,
              ...buildDrillQueue(
                'sprint_60',
                lang,
                profileWeakness.weakLetters,
                profileWeakness.weakWords,
                16
              ),
            ]);
            setWordIndex(nextIdx);
          } else {
            finishSession();
          }
        } else {
          setWordIndex(nextIdx);
        }
      } else {
        setTypedBuf(nextBuf);
      }
    },
    [
      currentDrillWord,
      drillQueue.length,
      finishSession,
      lang,
      modeId,
      profileWeakness.weakLetters,
      profileWeakness.weakWords,
      sessionPhase,
      typedBuf,
      waveTarget,
      wordIndex,
    ]
  );

  const mobileTyping = useMobileTypingInput({
    enabled: sessionPhase === 'running' && !anyModalOpen() && mobileInputMode === 'os',
    onChar: (ch) => handlePracticeChar(ch),
    onBackspace: () => setTypedBuf((b) => b.slice(0, -1)),
  });

  const handleSelectQuizChoice = useCallback(
    (qIdx: number, choiceIdx: number) => {
      if (vocabQuizAnswers[qIdx] !== undefined || !vocabQuiz[qIdx]) return;
      const nextAnswers = { ...vocabQuizAnswers, [qIdx]: choiceIdx };
      setVocabQuizAnswers(nextAnswers);
      if (choiceIdx === vocabQuiz[qIdx].correctIdx) {
        soundEngine.playKeystroke(3);
      } else {
        soundEngine.playTypo();
      }

      if (
        vocabQuiz.length > 0 &&
        Object.keys(nextAnswers).length === vocabQuiz.length &&
        !quizBonusClaimedRef.current
      ) {
        const correctWords = vocabQuiz
          .filter((q, idx) => nextAnswers[idx] === q.correctIdx)
          .map((q) => q.word);
        const passed = correctWords.length >= Math.min(2, vocabQuiz.length);
        quizBonusClaimedRef.current = true;
        if (passed) {
          soundEngine.playCashChime();
          setVocabQuizBonusNow(true);
        }
        onClaimVocabQuizBonus?.(
          passed ? vocabQuiz.map((q) => q.word) : correctWords,
          passed
        );
      }
    },
    [onClaimVocabQuizBonus, vocabQuiz, vocabQuizAnswers]
  );

  const currentDrillGloss = useMemo(
    () => (modeId === 'vocab_builder' && currentDrillWord ? getVocabGloss(currentDrillWord) : null),
    [currentDrillWord, modeId]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onBack();
        return;
      }
      if (sessionPhase !== 'running') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedBuf((b) => b.slice(0, -1));
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handlePracticeChar(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePracticeChar, onBack, sessionPhase]);

  const liveWpm =
    elapsedMs >= 1500
      ? Math.round((correctStrokes / 5) / (elapsedMs / 60000))
      : 0;
  const accuracyPct =
    totalStrokes > 0 ? Math.round((correctStrokes / totalStrokes) * 100) : 100;

  const topSessionMistakes = useMemo(
    () =>
      Object.entries(sessionMistakes)
        .map(([char, count]) => ({ char, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
    [sessionMistakes]
  );

  const modes: Array<{
    id: PracticeModeId;
    title: Record<Language, string>;
    sub: Record<Language, string>;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'home_row',
      title: { id: 'Home Row (ASDF · JKL;)', en: 'Home Row (ASDF · JKL;)' },
      sub: { id: 'Latih jangkar dasar 10 jari', en: 'Build 10-finger Home Row anchor' },
      icon: Keyboard,
    },
    {
      id: 'reach_rows',
      title: { id: 'Baris Atas & Bawah', en: 'Upper & Lower Reach' },
      sub: { id: 'Q–P & Z–M tanpa melihat', en: 'Q–P & Z–M touch-reach drills' },
      icon: Target,
    },
    {
      id: 'weakness_drill',
      title: { id: 'Latih Huruf Kelemahan', en: 'Weakness Drill' },
      sub: {
        id:
          profileWeakness.weakLetters.length > 0
            ? `Fokus: ${profileWeakness.weakLetters.slice(0, 4).join(', ')}`
            : 'Dari riwayat typo duel',
        en:
          profileWeakness.weakLetters.length > 0
            ? `Focus: ${profileWeakness.weakLetters.slice(0, 4).join(', ')}`
            : 'From your match typo telemetry',
      },
      icon: Zap,
    },
    {
      id: 'wave_endurance',
      title: { id: 'Gelombang Mengalir', en: 'Wave Endurance' },
      sub: { id: 'Kata meluncur · 3 Sekring', en: 'Gliding words · 3 Fuses' },
      icon: Waves,
    },
    {
      id: 'sprint_60',
      title: { id: 'Sprint 60 Detik', en: '60s Speed Sprint' },
      sub: { id: 'Ukur WPM & akurasi tanpa RP', en: 'Zero-penalty WPM benchmark' },
      icon: Timer,
    },
    {
      id: 'vocab_builder',
      title: { id: 'Kosakata & Arti', en: 'Vocab Builder' },
      sub: { id: 'Arti kata & kuis ingatan', en: 'Word meanings & recall quiz' },
      icon: BookOpen,
    },
  ];

  const activeModeMeta = modes.find((m) => m.id === modeId) || modes[0];

  return (
    <div
      className={`relative min-h-app-screen w-full ${activeDeskmat.cssClass} px-2.5 pt-3 pb-20 sm:px-6 sm:pt-5 lg:pb-6 flex flex-col items-center`}
    >
      <input {...mobileTyping.inputProps} />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/80 lg:bg-[#11121F]/50" />
      </div>

      <div className="relative z-10 w-full max-w-[1080px] space-y-3 sm:space-y-4">
        {/* Slim Header / Active Drill Top Bar */}
        {sessionPhase === 'running' ? (
          <header className="pixel-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div className="flex items-center gap-2 min-w-0 font-mono-keeb text-[11.5px] sm:text-xs font-extrabold tabular-nums">
              <span className="text-[#52D6DE]">{liveWpm} WPM</span>
              <span className="text-[#9BA3C2]">·</span>
              <span className="text-[#78C87A]">
                {accuracyPct}% {lang === 'id' ? 'Akurasi' : 'Acc'}
              </span>
              <span className="text-[#9BA3C2]">·</span>
              <span className="text-[#9F7AEA]">
                {liveConsistencyPct}% {lang === 'id' ? 'Konsistensi' : 'Cons'}
              </span>
              {modeId === 'sprint_60' && (
                <>
                  <span className="text-[#9BA3C2]">·</span>
                  <span className="text-[#F0B93C]">{sprintSecLeft}s</span>
                </>
              )}
              {modeId === 'wave_endurance' && (
                <>
                  <span className="text-[#9BA3C2]">·</span>
                  <span className="text-[#52D6DE]">W{waveStage}</span>
                  <span className="inline-flex items-center gap-0.5 ml-1">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <Heart
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < waveFuses ? 'fill-[#EB5358] text-[#EB5358]' : 'text-[#9BA3C2]/30'
                        }`}
                      />
                    ))}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                setSessionPhase('ready');
              }}
              className="pixel-btn inline-flex items-center gap-1.5 rounded-lg bg-[#2F3454] px-2.5 py-1.5 font-mono-keeb text-[11px] font-bold text-[#EFEAD8] hover:bg-[#3A4068] cursor-pointer min-h-[34px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Keluar' : 'Exit'}</span>
            </button>
          </header>
        ) : (
          <header className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#2F3454] pb-2.5 sm:pb-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(0);
                  onBack();
                }}
                className="pixel-btn inline-flex items-center gap-1.5 rounded-xl bg-[#242740] px-3 py-2 font-mono-keeb text-[11.5px] font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer min-h-[38px] shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Menu' : 'Menu'}<span className="hidden sm:inline"> [ESC]</span></span>
              </button>
              <div className="min-w-0">
                <h1 className="font-mono-keeb text-[15px] sm:text-base font-extrabold text-[#78C87A] flex items-center gap-1.5 sm:gap-2">
                  <Keyboard className="w-4 h-4 text-[#52D6DE] shrink-0" />
                  <span className="truncate">
                    {lang === 'id'
                      ? 'Latihan 10 Jari & Kecepatan'
                      : 'Typing & 10-Finger Trainer'}
                  </span>
                </h1>
                <p className="font-mono-keeb text-[11px] text-[#9BA3C2]">
                  {lang === 'id'
                    ? 'Bebas tekanan duel · +10 Koin Harian setelah sesi latihan'
                    : 'Zero Ranked RP penalty · +10 Daily Coins per completed drill'}
                </p>
              </div>
            </div>
          </header>
        )}

        {/* Pre-Drill Program Picker (hidden while actively typing or in summary) */}
        {sessionPhase === 'ready' && (
          <section className="space-y-3">
            <div className="pixel-panel p-3 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-mono-keeb text-xs sm:text-sm font-extrabold text-[#EFEAD8]">
                  {lang === 'id' ? 'Pilih Program Latihan' : 'Choose a Practice Drill'}
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono-keeb text-[11px] text-[#F0B93C]">
                  {profile.dailyPracticeBonusDate === getTodayDateKey() ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#78C87A]" />
                      <span className="text-[#78C87A]">
                        {lang === 'id' ? 'Bonus harian diklaim' : 'Daily bonus claimed'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Flame className="w-3.5 h-3.5 text-[#F0B93C]" />
                      <span>{lang === 'id' ? '+10 Koin Harian siap' : '+10 Daily Coins ready'}</span>
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {modes.map((m) => {
                  const Icon = m.icon;
                  const active = modeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => resetSession(m.id)}
                      className={`pixel-card-raised rounded-xl p-3 text-left transition-all cursor-pointer flex items-center gap-3 min-h-[60px] ${
                        active
                          ? '!border-[#78C87A] !bg-[#1A2D26]'
                          : 'hover:!bg-[#2F3454]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg border-2 border-[#0D0E17] flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#78C87A] text-[#0D0E17]' : 'bg-[#1A1C2E] text-[#52D6DE]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-[13px] font-extrabold text-[#EFEAD8] leading-tight">
                          {m.title[lang]}
                        </div>
                        <div className="font-mono-keeb text-[11px] text-[#9BA3C2] mt-0.5 leading-snug">
                          {m.sub[lang]}
                        </div>
                      </div>
                      <Play className="w-4 h-4 text-[#52D6DE] shrink-0 opacity-80" />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2F3454]">
                <span className="font-mono-keeb text-[11px] text-[#9BA3C2]">
                  {lang === 'id'
                    ? `Terpilih: ${activeModeMeta.title.id}`
                    : `Selected: ${activeModeMeta.title.en}`}
                </span>
                <button
                  type="button"
                  onClick={() => resetSession(modeId)}
                  className="pixel-btn inline-flex items-center gap-2 rounded-xl bg-[#52D6DE] px-4 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer min-h-[38px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'id' ? 'Mulai Latihan' : 'Start Drill'}</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Main Practice Arena or Summary */}
        {sessionPhase === 'ready' ? null : sessionPhase === 'summary' ? (
          <div className="rounded-2xl border-[3px] border-[#8CCF8A] bg-[#20202C]/96 p-6 keeb-shadow-lg space-y-5 text-center">
            <Award className="w-12 h-12 text-[#F5C84C] mx-auto" />
            <div className="space-y-1">
              <div className="font-pixel text-base text-[#8CCF8A]">
                {lang === 'id' ? 'SESI LATIHAN SELESAI!' : 'PRACTICE SESSION COMPLETE!'}
              </div>
              <p className="font-mono-keeb text-xs text-[#F4EBDD]/75">
                {modeId === 'wave_endurance'
                  ? lang === 'id'
                    ? `Bertahan hingga Wave ${waveStage} dengan skor ${waveScore} poin.`
                    : `Reached Wave ${waveStage} with ${waveScore} points.`
                  : lang === 'id'
                  ? `${wordsCleared} kata diselesaikan dengan mantap.`
                  : `${wordsCleared} words completed cleanly.`}
              </p>
            </div>

            {dailyRewardGrantedNow && (
              <div className="inline-flex items-center gap-2 rounded-xl border-2 border-[#F5C84C] bg-[#312A1B] px-4 py-2 font-pixel text-xs text-[#F5C84C]">
                <Coins className="w-4 h-4" />
                <span>
                  {lang === 'id'
                    ? '+10 🪙 Bonus Latihan Harian Diklaim!'
                    : '+10 🪙 Daily Practice Bonus Claimed!'}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto font-mono-keeb tabular-nums">
              <div className="rounded-xl border border-[#2C2F45] bg-[#161722] p-3">
                <div className="text-[10px] text-[#F4EBDD]/60">WPM</div>
                <div className="text-xl font-extrabold text-[#57DCE0]">{liveWpm}</div>
              </div>
              <div className="rounded-xl border border-[#2C2F45] bg-[#161722] p-3">
                <div className="text-[10px] text-[#F4EBDD]/60">
                  {lang === 'id' ? 'AKURASI' : 'ACCURACY'}
                </div>
                <div className="text-xl font-extrabold text-[#8CCF8A]">{accuracyPct}%</div>
              </div>
              <div className="rounded-xl border border-[#2C2F45] bg-[#161722] p-3">
                <div className="text-[10px] text-[#F4EBDD]/60">
                  {lang === 'id' ? 'KONSISTENSI' : 'CONSISTENCY'}
                </div>
                <div className="text-xl font-extrabold text-[#A98BEF]">{consistencyPct}%</div>
              </div>
              <div className="rounded-xl border border-[#2C2F45] bg-[#161722] p-3">
                <div className="text-[10px] text-[#F4EBDD]/60">
                  {lang === 'id' ? 'KATA SELESAI' : 'WORDS'}
                </div>
                <div className="text-xl font-extrabold text-[#F5C84C]">{wordsCleared}</div>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#2C2F45] bg-[#161722] p-3">
                <div className="text-[10px] text-[#F4EBDD]/60">
                  {lang === 'id' ? 'HURUF LEMAH' : 'WEAKEST KEYS'}
                </div>
                <div className="text-sm font-extrabold text-[#FF8C8F] mt-1">
                  {topSessionMistakes.length > 0
                    ? topSessionMistakes.map((m) => m.char).join(' ')
                    : lang === 'id'
                    ? 'Sempurna!'
                    : 'Flawless!'}
                </div>
              </div>
            </div>

            {/* Active Recall 3-Question Vocab Quiz inside Vocab Builder Summary */}
            {modeId === 'vocab_builder' && vocabQuiz.length > 0 && (
              <div className="rounded-xl border-2 border-[#57DCE0]/75 bg-[#122631]/95 p-4 text-left space-y-3 max-w-2xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-pixel text-[11px] text-[#57DCE0]">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>
                      {lang === 'id'
                        ? 'UJI INGATAN ARTI (3 SOAL · LULUS 2/3 = +10 🪙)'
                        : 'ACTIVE RECALL QUIZ (3 Qs · SCORE 2/3 = +10 🪙)'}
                    </span>
                  </div>
                  {vocabQuizBonusNow && (
                    <span className="rounded-md border border-[#F5C84C] bg-[#312A1B] px-2.5 py-0.5 font-pixel text-[10px] text-[#F5C84C]">
                      +10 🪙 WORD VAULT!
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {vocabQuiz.map((q, qIdx) => {
                    const chosenIdx = vocabQuizAnswers[qIdx];
                    const isAnswered = chosenIdx !== undefined;
                    return (
                      <div
                        key={q.word}
                        className="rounded-lg border border-[#2C354C] bg-[#181B29] p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-keeb text-xs text-[#F4EBDD]/60">
                              #{qIdx + 1}
                            </span>
                            <span className="font-mono-keeb text-sm font-extrabold text-[#F5C84C]">
                              {q.word}
                            </span>
                            <span className="rounded border border-[#353C54] bg-[#121622] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#57DCE0]">
                              [{getPosLabel(q.pos, lang)}]
                            </span>
                          </div>
                          {isAnswered && (
                            <span
                              className={`font-mono-keeb text-[11px] font-bold ${
                                chosenIdx === q.correctIdx ? 'text-[#8CCF8A]' : 'text-[#FF8C8F]'
                              }`}
                            >
                              {chosenIdx === q.correctIdx
                                ? lang === 'id'
                                  ? 'Benar!'
                                  : 'Correct!'
                                : lang === 'id'
                                ? `Terjemahan: ${q.translation}`
                                : `Meaning: ${q.translation}`}
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {q.choices.map((choice, cIdx) => {
                            const isThisChosen = chosenIdx === cIdx;
                            const isThisCorrect = q.correctIdx === cIdx;
                            return (
                              <button
                                key={cIdx}
                                type="button"
                                disabled={isAnswered}
                                onClick={() => handleSelectQuizChoice(qIdx, cIdx)}
                                className={`rounded-lg border px-2.5 py-1.5 text-left font-display text-xs font-bold transition-colors cursor-pointer disabled:cursor-default ${
                                  !isAnswered
                                    ? 'border-[#2E344B] bg-[#202437] text-[#F4EBDD] hover:border-[#57DCE0]'
                                    : isThisCorrect
                                    ? 'border-[#8CCF8A] bg-[#173623] text-[#8CCF8A]'
                                    : isThisChosen
                                    ? 'border-[#FF5559] bg-[#3A1921] text-[#FF8C8F]'
                                    : 'border-[#262A3C] bg-[#151722] text-[#F4EBDD]/45'
                                }`}
                              >
                                {choice}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {sessionMissedWords.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    resetSession('weakness_drill', {
                      weakWords: sessionMissedWords,
                      weakLetters: topSessionMistakes.map((m) => m.char),
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border-[3px] border-[#181822] bg-[#F5C84C] px-4 py-2.5 font-pixel text-xs text-[#181822] keeb-shadow cursor-pointer hover:brightness-105"
                >
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'id' ? 'Latih Ulang Kata Salah' : 'Replay Missed Words'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => resetSession(modeId)}
                className="inline-flex items-center gap-2 rounded-xl border-[3px] border-[#181822] bg-[#57DCE0] px-5 py-2.5 font-pixel text-xs text-[#181822] keeb-shadow cursor-pointer hover:brightness-105"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'id' ? 'Latih Ulang' : 'Practice Again'}</span>
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#181822] bg-[#2D2F42] px-5 py-2.5 font-pixel text-xs text-white cursor-pointer hover:bg-[#3A3C54]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === 'id' ? 'Kembali ke Menu' : 'Return to Menu'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/96 p-4 sm:p-5 keeb-shadow-lg space-y-4">
            {/* Stage Area */}
            {modeId === 'wave_endurance' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between font-mono-keeb text-[11px] text-[#F4EBDD]/75">
                  <span>
                    {lang === 'id'
                      ? 'Ketik kata yang meluncur dari kanan sebelum menyentuh sekring kiri!'
                      : 'Type incoming words from the right before they hit your left fuses!'}
                  </span>
                  <button
                    type="button"
                    onClick={finishSession}
                    className="rounded-lg border border-[#34344A] bg-[#161722] px-2.5 py-1 text-[10px] font-bold text-[#F5C84C] hover:border-[#F5C84C] cursor-pointer"
                  >
                    {lang === 'id' ? 'Akhiri Sesi' : 'End Session'}
                  </button>
                </div>

                {/* 3 Gliding Lanes (60fps DOM translate3d motion) */}
                <div
                  ref={waveLaneContainerRef}
                  className="space-y-2 rounded-xl border-2 border-[#181822] bg-[#12141E] p-3"
                >
                  {[0, 1, 2].map((laneIdx) => {
                    const lanePackets = wavePackets.filter((p) => p.lane === laneIdx);
                    const laneWidth = waveLaneContainerRef.current?.clientWidth || 320;
                    const travelSpanPx = Math.max(120, laneWidth - 92);
                    return (
                      <div
                        key={laneIdx}
                        className="relative h-12 rounded-lg border border-[#23273A] bg-[#171A27] overflow-hidden flex items-center"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#57DCE0]/65" />
                        {lanePackets.map((pkt) => {
                          const isLocked =
                            typedBuf.length > 0 && pkt.word.startsWith(typedBuf);
                          const matchedLen = isLocked ? typedBuf.length : 0;
                          const initXPx = Math.max(
                            0,
                            Math.min(travelSpanPx, pkt.progress * travelSpanPx)
                          );
                          return (
                            <div
                              key={pkt.id}
                              ref={(el) => {
                                if (el) {
                                  wavePacketElsRef.current.set(pkt.id, el);
                                } else {
                                  wavePacketElsRef.current.delete(pkt.id);
                                }
                              }}
                              style={{
                                right: '8px',
                                transform: `translate3d(-${initXPx.toFixed(1)}px, -50%, 0)`,
                                willChange: 'transform',
                              }}
                              className={`absolute top-1/2 rounded-lg border-2 px-2.5 py-1 font-mono-keeb text-sm font-extrabold whitespace-nowrap transition-opacity ${
                                isLocked
                                  ? 'border-[#57DCE0] bg-[#142D38] shadow-[0_0_12px_rgba(87,220,224,0.4)] z-20'
                                  : typedBuf.length > 0
                                  ? 'border-[#2E3248] bg-[#1F2233] opacity-55 z-10'
                                  : 'border-[#F5C84C]/70 bg-[#252330] z-10'
                              }`}
                            >
                              <span className="text-[#8CCF8A]">
                                {pkt.word.slice(0, matchedLen)}
                              </span>
                              <span className="text-white">{pkt.word.slice(matchedLen)}</span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border-2 border-[#181822] bg-[#12141E] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-[11px] text-[#F4EBDD]/70">
                  <span>
                    {modeId === 'sprint_60'
                      ? lang === 'id'
                        ? `Kata Selesai: ${wordsCleared}`
                        : `Words Completed: ${wordsCleared}`
                      : lang === 'id'
                      ? `Progres Kata: ${Math.min(wordIndex + 1, drillQueue.length)} / ${drillQueue.length}`
                      : `Word Progress: ${Math.min(wordIndex + 1, drillQueue.length)} / ${drillQueue.length}`}
                  </span>
                  <button
                    type="button"
                    onClick={finishSession}
                    className="rounded-lg border border-[#34344A] bg-[#1C1E2D] px-2.5 py-1 text-[10px] font-bold text-[#F5C84C] hover:border-[#F5C84C] cursor-pointer"
                  >
                    {lang === 'id' ? 'Selesaikan Sesi' : 'Finish Session'}
                  </button>
                </div>

                {/* Current Active Word Spotlight */}
                <div className="py-3 flex flex-col items-center gap-2">
                  <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono-keeb text-2xl sm:text-4xl font-extrabold tracking-wider">
                    {(currentDrillWord || '').split('').map((ch, idx) => {
                      const isDone = idx < typedBuf.length;
                      const isNext = idx === typedBuf.length;
                      return (
                        <span
                          key={idx}
                          className={`inline-flex items-center justify-center min-w-[34px] sm:min-w-[42px] h-11 sm:h-13 rounded-xl border-2 px-2 transition-colors ${
                            isDone
                              ? 'border-[#8CCF8A] bg-[#173322] text-[#8CCF8A]'
                              : isNext
                              ? 'border-[#57DCE0] bg-[#162C36] text-[#57DCE0] ring-2 ring-[#57DCE0]/40'
                              : 'border-[#2B2E42] bg-[#1A1C2A] text-white/85'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>

                  {/* Bilingual Gloss Card in Vocab Builder mode */}
                  {modeId === 'vocab_builder' && currentDrillGloss && (
                    <div className="w-full max-w-md rounded-xl border border-[#57DCE0]/45 bg-[#122631]/90 px-3.5 py-2 text-center space-y-0.5">
                      <div className="flex items-center justify-center gap-2">
                        <span className="rounded border border-[#353C54] bg-[#0F1722] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#57DCE0]">
                          [{getPosLabel(currentDrillGloss.pos, lang)}]
                        </span>
                        <span className="font-mono-keeb text-xs font-bold text-[#8CCF8A]">
                          {lang === 'id'
                            ? `EN: ${currentDrillGloss.translation}`
                            : `ID: ${currentDrillGloss.translation}`}
                        </span>
                      </div>
                      <p className="font-display text-xs sm:text-sm font-bold text-[#F4EBDD]">
                        {currentDrillGloss.meaning[lang]}
                      </p>
                    </div>
                  )}

                  {/* Next upcoming 3 words preview */}
                  <div className="flex flex-wrap items-center justify-center gap-2 font-mono-keeb text-xs text-[#F4EBDD]/45 pt-1">
                    <span>{lang === 'id' ? 'Berikutnya:' : 'Next:'}</span>
                    {drillQueue.slice(wordIndex + 1, wordIndex + 5).map((nw, i) => (
                      <span
                        key={`${nw}_${i}`}
                        className="rounded border border-[#24273A] bg-[#171926] px-2 py-0.5"
                      >
                        {nw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Touch Keyboard Mode: Built-in Compact Mechanical Arcade Deck OR OS Keyboard */}
            {mobileTyping.isTouchDevice && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {mobileInputMode === 'os' && (
                  <button
                    type="button"
                    onClick={() => mobileTyping.focusMobileInput()}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-[#57DCE0] bg-[#152A33] px-3.5 py-2 font-pixel text-[10px] text-[#57DCE0] cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>
                      {lang === 'id'
                        ? 'Buka Keyboard HP'
                        : 'Open Phone Keyboard'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const switchingToOs = mobileInputMode === 'arcade';
                    handleToggleMobileInputMode();
                    if (!switchingToOs) {
                      mobileTyping.blurMobileInput();
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 font-pixel text-[10px] cursor-pointer transition-colors ${
                    mobileInputMode === 'os'
                      ? 'border-[#57DCE0] bg-[#122936] text-[#57DCE0]'
                      : 'border-[#F5C84C] bg-[#302815] text-[#F5C84C]'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>
                    {mobileInputMode === 'os'
                      ? lang === 'id'
                        ? '⌨️ Pad Web'
                        : '⌨️ Web Pad'
                      : lang === 'id'
                      ? '⌨️ Keyboard Sendiri (HP)'
                      : '⌨️ Phone Keyboard'}
                  </span>
                </button>
              </div>
            )}

            {mobileTyping.isTouchDevice && mobileInputMode === 'arcade' ? (
              <MobileArcadeKeyboard
                lang={lang}
                skin={skin}
                targetLetters={expectedChar ? [expectedChar.toUpperCase()] : []}
                lastTypoChar={typoKeyFlash}
                onChar={handlePracticeChar}
                onBackspace={() => setTypedBuf((b) => b.slice(0, -1))}
                onSpaceOrShuffle={() => resetSession(modeId)}
                spaceLabel={lang === 'id' ? 'ACAK ULANG' : 'SHUFFLE'}
                onSwitchToOsKeyboard={handleToggleMobileInputMode}
              />
            ) : (
              <div
                className="rounded-xl border-2 p-3 sm:p-4 space-y-2.5 select-none"
                style={{
                  backgroundColor: skin.plateBg || '#141622',
                  borderColor: skin.caseBorder || '#181822',
                  boxShadow: `inset 0 0 0 2px ${skin.caseBg}33`,
                }}
              >
                {KEYBOARD_ROWS.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="flex justify-center gap-1 sm:gap-1.5"
                    style={{ paddingLeft: `${rIdx * 12}px` }}
                  >
                    {row.map((ch) => {
                      const fCode = KEY_FINGER_MAP[ch] || 'L_INDEX';
                      const fMeta = FINGER_META[fCode];
                      const isExpected = expectedChar?.toUpperCase() === ch;
                      const isTypo = typoKeyFlash === ch;
                      const hasBump = ch === 'F' || ch === 'J';
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => handlePracticeChar(ch)}
                          className={`relative w-8 h-11 sm:w-11 sm:h-12 rounded-lg border-2 flex flex-col items-center justify-center font-mono-keeb transition-all cursor-pointer ${
                            isTypo
                              ? 'border-[#FF5559] bg-[#551F28] text-white scale-95'
                              : isExpected
                              ? 'scale-105 text-[#181822] font-extrabold shadow-[0_0_16px_rgba(87,220,224,0.45)]'
                              : 'bg-[#1D2030] text-[#F4EBDD]/90 hover:bg-[#272B40]'
                          }`}
                          style={{
                            borderColor: isTypo
                              ? '#FF5559'
                              : isExpected
                              ? '#FFFFFF'
                              : fMeta.color,
                            backgroundColor: isTypo
                              ? '#551F28'
                              : isExpected
                              ? fMeta.color
                              : skin.alphaKeyBg || '#1D2030',
                            color: isTypo
                              ? '#FFFFFF'
                              : isExpected
                              ? '#181822'
                              : skin.alphaKeyText || '#F4EBDD',
                          }}
                        >
                          <span className="text-xs sm:text-sm font-extrabold">{ch}</span>
                          {hasBump && (
                            <span
                              className={`w-3 h-0.5 rounded-full mt-0.5 ${
                                isExpected ? 'bg-[#181822]' : 'bg-[#F5C84C]'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
                {/* Visual Spacebar row */}
                <div className="flex justify-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => resetSession(modeId)}
                    title={lang === 'id' ? 'Spasi — Acak Ulang Latihan' : 'Space — Shuffle Drill'}
                    className="w-44 sm:w-64 h-8 sm:h-9 rounded-lg border-2 flex items-center justify-center font-mono-keeb text-[10px] sm:text-xs font-extrabold tracking-widest transition-all cursor-pointer hover:brightness-110 active:translate-y-0.5"
                    style={{
                      borderColor: expectedChar === ' ' ? '#57DCE0' : '#353B56',
                      backgroundColor:
                        expectedChar === ' '
                          ? '#57DCE0'
                          : skin.modKeyBg || skin.alphaKeyBg || '#1D2030',
                      color:
                        expectedChar === ' '
                          ? '#181822'
                          : skin.modKeyText || skin.alphaKeyText || '#F4EBDD',
                    }}
                  >
                    SPACE
                  </button>
                </div>
              </div>
            )}

            {/* Dual-Hand 10-Finger Visual Guide */}
            <DualHandGuide activeFinger={activeFinger} targetChar={expectedChar} lang={lang} />

            {/* Live Progress Hint + Daily Coin Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-[11px] text-[#9BA3C2]">
              <span className="inline-flex items-center gap-1.5">
                {profile.dailyPracticeBonusDate === getTodayDateKey() ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8CCF8A]" />
                    <span className="text-[#8CCF8A]">
                      {lang === 'id'
                        ? 'Bonus Latihan Harian (+10 Koin) hari ini sudah diklaim.'
                        : 'Today’s Daily Practice Bonus (+10 Coins) has been claimed.'}
                    </span>
                  </>
                ) : (
                  <>
                    <Flame className="w-3.5 h-3.5 text-[#F5C84C]" />
                    <span className="text-[#F5C84C]">
                      {lang === 'id'
                        ? 'Ketik min 15 huruf lalu selesaikan sesi untuk +10 🪙 Koin Harian!'
                        : 'Type at least 15 letters & finish a session for +10 🪙 Daily Coins!'}
                    </span>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => resetSession(modeId)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2C2F45] bg-[#161722] px-2.5 py-1 text-[#57DCE0] hover:border-[#57DCE0] cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>{lang === 'id' ? 'Acak Ulang Kata' : 'Shuffle Drill'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
