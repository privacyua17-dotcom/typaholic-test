import React, { useCallback, useEffect, useState } from 'react';
import {
  ALL_CATALOG_SKILLS,
  CATEGORY_LABELS,
  KEYBOARD_SKINS,
  MERGE_RECIPES,
  RARITY_STYLES,
} from '../data/catalog';
import { soundEngine } from '../engine/audio';
import { MOBILE_INPUT_I18N } from '../data/i18n';
import {
  useMobileTypingInput,
  useVisualViewportHeight,
} from '../hooks/useMobileTypingInput';
import {
  ArtisanItem,
  KeyboardShapeId,
  KeyboardSkin,
  Language,
} from '../types/game';
import { KeyboardVisual } from './KeyboardVisual';
import { SkillCardArt } from './SkillCardArt';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Coffee,
  Coins,
  GitMerge,
  Pin,
  Play,
  Shield,
  Smartphone,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';

interface InteractiveTutorialProps {
  lang: Language;
  shape?: KeyboardShapeId;
  skin: KeyboardSkin;
  onComplete: () => void;
  onExit: () => void;
}

type TutorialStep = 1 | 2 | 3 | 4 | 5 | 6;

const SPOTLIGHT_CLS =
  'relative z-50 ring-4 ring-[#F5C84C] shadow-[0_0_28px_rgba(245,200,76,0.45)] rounded-xl';

export const InteractiveTutorial: React.FC<InteractiveTutorialProps> = ({
  lang,
  shape = 'oled_65',
  skin,
  onComplete,
  onExit,
}) => {
  useVisualViewportHeight();
  const [step, setStep] = useState<TutorialStep>(1);
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [stepCompleted, setStepCompleted] = useState(false);

  // Interactive combat simulation state
  const [typedWord, setTypedWord] = useState('');
  const [apiDestroyed, setApiDestroyed] = useState(false);
  const [emasCollected, setEmasCollected] = useState(false);
  const [packetX, setPacketX] = useState(66);
  const [emasX, setEmasX] = useState(44);
  const [playerShield, setPlayerShield] = useState(0);
  const [rivalMainHp, setRivalMainHp] = useState(220);
  const [recoil, setRecoil] = useState(false);
  const [ultSweepActive, setUltSweepActive] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Step 5 Mock Hover Shop state
  const [shopMerged, setShopMerged] = useState(false);
  const [quickbuyPinned, setQuickbuyPinned] = useState(false);

  const rivalSkin =
    KEYBOARD_SKINS.find((s) => s.id === 'ibm_model_m') ||
    KEYBOARD_SKINS[1] ||
    skin;

  const findSkill = (id: string): ArtisanItem =>
    ALL_CATALOG_SKILLS.find((s) => s.id === id) || ALL_CATALOG_SKILLS[0];

  const baseSquad: ArtisanItem[] = [
    findSkill('outemu_blue'),
    findSkill('poron_foam'),
    findSkill('lucky_cat'),
    findSkill('double_shot_pbt'),
  ];
  const silentMergeRecipe = MERGE_RECIPES[0]; // outemu_blue + poron_foam -> silent_clicky_hybrid
  const displayedSquad: ArtisanItem[] = shopMerged
    ? [
        silentMergeRecipe.result,
        findSkill('lucky_cat'),
        findSkill('double_shot_pbt'),
      ]
    : baseSquad;

  const goToStep = useCallback((next: TutorialStep) => {
    setStep(next);
    setStepCompleted(false);
    setTypedWord('');
    setFeedbackBanner(null);
    setUltSweepActive(false);
    if (next === 2) {
      setApiDestroyed(false);
      setEmasCollected(false);
      setPacketX(68);
      setEmasX(46);
    } else if (next === 3) {
      setPlayerShield(0);
    } else if (next === 5) {
      setShopMerged(false);
      setQuickbuyPinned(false);
    }
  }, []);

  // Gentle packet drift on Step 2 so the lane feels alive without timing out
  useEffect(() => {
    if (step !== 2 || apiDestroyed) return;
    const id = setInterval(() => {
      setPacketX((x) => (x <= 34 ? 72 : x - 0.55));
      setEmasX((x) => (x <= 26 ? 60 : x - 0.35));
    }, 90);
    return () => clearInterval(id);
  }, [apiDestroyed, step]);

  const triggerKeyPressVisual = useCallback((key: string) => {
    const upper = key.toUpperCase();
    setPressedKeys(new Set([upper]));
    setTimeout(() => setPressedKeys(new Set()), 120);
  }, []);

  const triggerStep2Complete = useCallback(
    (word: 'API' | 'EMAS') => {
      if (word === 'API') {
        soundEngine.playAttackLaunch(false);
        setApiDestroyed(true);
        setRecoil(true);
        setTimeout(() => setRecoil(false), 160);
        setRivalMainHp((hp) => Math.max(80, hp - 24));
        setStepCompleted(true);
        setFeedbackBanner(
          lang === 'id'
            ? 'Tepat sasaran! Paket "API" hancur & tembakan balik meluncur!'
            : 'Direct hit! "API" shattered & counter-shot launched!'
        );
        setTimeout(() => goToStep(3), 1150);
      } else {
        soundEngine.playCashChime();
        setEmasCollected(true);
        setFeedbackBanner(
          lang === 'id'
            ? '+$3 Dana bonus! Sekarang ketik "API" untuk serang balik.'
            : '+$3 bonus Cash! Now type "API" to counter-attack.'
        );
      }
    },
    [goToStep, lang]
  );

  const triggerStep3Parry = useCallback(() => {
    soundEngine.playParryRing();
    setPlayerShield(55);
    setRecoil(true);
    setTimeout(() => setRecoil(false), 160);
    setRivalMainHp((hp) => Math.max(60, hp - 18));
    setStepCompleted(true);
    setFeedbackBanner(
      lang === 'id'
        ? 'TANGKIS KRITIS! Tameng Akrilik aktif & 50% damage dipantulkan!'
        : 'CRITICAL PARRY! Acrylic Shield active & 50% damage reflected!'
    );
    setTimeout(() => goToStep(4), 1250);
  }, [goToStep, lang]);

  const triggerStep4Ultimate = useCallback(() => {
    if (stepCompleted) return;
    soundEngine.playKO();
    setUltSweepActive(true);
    setRecoil(true);
    setTimeout(() => setRecoil(false), 220);
    setRivalMainHp((hp) => Math.max(15, hp - 48));
    setStepCompleted(true);
    setFeedbackBanner(
      lang === 'id'
        ? 'JURUS PAMUNGKAS! Sapuan [ENTER] membersihkan semua lintasan!'
        : 'ULTIMATE SWEEP! [ENTER] cleared all 3 lanes & fired Mega Packet!'
    );
    setTimeout(() => goToStep(5), 1350);
  }, [goToStep, lang, stepCompleted]);

  const triggerStep5Merge = useCallback(() => {
    if (shopMerged) return;
    soundEngine.playCashChime();
    soundEngine.playParryRing();
    setShopMerged(true);
    setStepCompleted(true);
    setFeedbackBanner(
      lang === 'id'
        ? 'MERGE SUKSES! Switch Klik Biru + Busa Poron -> Silent Clicky Hybrid (1 slot kosong!)'
        : 'MERGE COMPLETE! 2 cards fused into Silent Clicky Hybrid (1 slot freed!)'
    );
    setTimeout(() => goToStep(6), 1450);
  }, [goToStep, lang, shopMerged]);

  const handleTutorialChar = useCallback(
    (rawCh: string) => {
      const ch = rawCh.toUpperCase();
      if (!/^[A-Z]$/.test(ch)) return;
      soundEngine.unlock();

      if (step === 1) {
        soundEngine.playKeystroke(Math.floor(Math.random() * 6));
        triggerKeyPressVisual(ch);
        return;
      }

      if (step === 2 && !stepCompleted) {
        triggerKeyPressVisual(ch);
        const nextTyped = typedWord + ch;
        const apiPrefix = 'API'.startsWith(nextTyped);
        const emasPrefix = !emasCollected && 'EMAS'.startsWith(nextTyped);

        if (apiPrefix) {
          soundEngine.playKeystroke(nextTyped.length);
          if (nextTyped === 'API') {
            setTypedWord('');
            triggerStep2Complete('API');
          } else {
            setTypedWord(nextTyped);
          }
        } else if (emasPrefix) {
          soundEngine.playKeystroke(nextTyped.length);
          if (nextTyped === 'EMAS') {
            setTypedWord('');
            triggerStep2Complete('EMAS');
          } else {
            setTypedWord(nextTyped);
          }
        } else if (ch === 'A') {
          soundEngine.playKeystroke(1);
          setTypedWord('A');
        } else if (!emasCollected && ch === 'E') {
          soundEngine.playKeystroke(1);
          setTypedWord('E');
        } else {
          soundEngine.playTypo();
          setTypedWord('');
        }
        return;
      }

      if (step === 3 && !stepCompleted) {
        triggerKeyPressVisual(ch);
        const target = 'JAGA';
        const expected = target[typedWord.length];
        if (ch === expected) {
          soundEngine.playKeystroke(typedWord.length + 1);
          const next = typedWord + ch;
          if (next === target) {
            setTypedWord('');
            triggerStep3Parry();
          } else {
            setTypedWord(next);
          }
        } else {
          soundEngine.playTypo();
        }
        return;
      }

      if (step === 5 && !stepCompleted && ch === 'M') {
        triggerStep5Merge();
      }
    },
    [
      emasCollected,
      step,
      stepCompleted,
      triggerKeyPressVisual,
      triggerStep2Complete,
      triggerStep3Parry,
      triggerStep5Merge,
      typedWord,
    ]
  );

  const handleTutorialBackspace = useCallback(() => {
    if (typedWord.length > 0) {
      setTypedWord((prev) => prev.slice(0, -1));
    }
  }, [typedWord.length]);

  const handleTutorialEnter = useCallback(() => {
    soundEngine.unlock();
    if (step === 1) {
      soundEngine.playKeystroke(4);
      goToStep(2);
    } else if (step === 4 && !stepCompleted) {
      triggerStep4Ultimate();
    } else if (step === 6) {
      soundEngine.playKeystroke(3);
      onComplete();
    }
  }, [goToStep, onComplete, step, stepCompleted, triggerStep4Ultimate]);

  const mobileTyping = useMobileTypingInput({
    enabled: step <= 4 && !stepCompleted && !anyModalOpen(),
    onChar: handleTutorialChar,
    onBackspace: handleTutorialBackspace,
    onEnter: handleTutorialEnter,
  });

  // Unified Keyboard Driver for all 6 Steps
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onExit();
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
      }

      soundEngine.unlock();

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleTutorialBackspace();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleTutorialEnter();
        return;
      }

      if (step === 1 && e.key === ' ') {
        soundEngine.playKeystroke(2);
        triggerKeyPressVisual(' ');
        return;
      }

      if (step === 3 && !stepCompleted && e.key === ' ') {
        soundEngine.playKeystroke(2);
        setFeedbackBanner(
          lang === 'id'
            ? 'SPASI menukar kata! Sekarang ketik JAGA untuk TANGKIS BALIK!'
            : 'SPACE swaps words! Now type JAGA to PARRY!'
        );
        return;
      }

      if (step === 5 && !stepCompleted) {
        if (e.key.toLowerCase() === 'm') {
          e.preventDefault();
          triggerStep5Merge();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          soundEngine.playCashChime();
          setQuickbuyPinned(true);
        }
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        handleTutorialChar(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleTutorialBackspace,
    handleTutorialChar,
    handleTutorialEnter,
    lang,
    onExit,
    step,
    stepCompleted,
    triggerKeyPressVisual,
    triggerStep5Merge,
  ]);

  const renderCalloutContent = () => {
    const stepMeta: Record<
      TutorialStep,
      { title: Record<Language, string>; desc: Record<Language, string>; hint: Record<Language, string> }
    > = {
      1: {
        title: {
          id: 'Tata Letak & 3 Blok Keyboard',
          en: 'Layout & 3 Keyboard Blocks',
        },
        desc: {
          id: '3 baris lintasan jaga Blok Kiri (110), PCB Utama (240), dan Blok Kanan (110). Tiap huruf cukup 1 ketikan, termasuk huruf kembar. PCB Utama 0 HP = kalah!',
          en: '3 track rows guard Left Block (110), Main PCB (240), and Right Block (110). Every letter takes 1 keystroke. Main PCB at 0 HP means defeat!',
        },
        hint: {
          id: 'Ketik A–Z untuk tes suara switch · Tekan [ENTER] lanjut',
          en: 'Type A–Z to test switch sound · Press [ENTER] next',
        },
      },
      2: {
        title: {
          id: 'Serang 3 Jalur & Bidik Otomatis',
          en: '3-Row Attack & Auto-Target',
        },
        desc: {
          id: 'Tiap kata aktif punya huruf awal berbeda (bebas bentrok). Ketik langsung tanpa Enter: "API" pecahkan paket merah, "EMAS" beri +$3 Dana!',
          en: 'Active words always start with unique letters. Type directly without Enter: "API" shatters the Crimson packet, "EMAS" grants +$3 Cash!',
        },
        hint: {
          id: 'AKSI WAJIB: Ketik kata  A P I',
          en: 'REQUIRED ACTION: Type the word  A P I',
        },
      },
      3: {
        title: {
          id: 'SERANG (2.5s CD), TANGKIS BALIK, & SPASI',
          en: 'ATTACK (2.5s CD), COUNTER-PARRY, & SPACE',
        },
        desc: {
          id: 'Gunakan SERANG (jeda 2.5s) untuk serangan ekstra, SPASI untuk Acak Kata, dan TANGKIS untuk Tameng. Menangkis saat paket musuh berkedip di Zona Kritis (25% akhir) memantulkan damage balik!',
          en: 'Use ATTACK (2.5s cooldown) for extra strikes, SPACE to Flush words, and PARRY for Shield. Timing PARRY while a packet flashes in the Critical Zone (last 25%) reflects damage back!',
        },
        hint: {
          id: 'AKSI WAJIB: Ketik  J A G A  sekarang!',
          en: 'REQUIRED ACTION: Type  J A G A  now!',
        },
      },
      4: {
        title: {
          id: 'Jurus Pamungkas Instan [ENTER]',
          en: 'Instant [ENTER] Ultimate Sweep',
        },
        desc: {
          id: 'Saat Bar Jurus mencapai 100%, tidak perlu mengetik kata lagi! Cukup tekan tombol [ENTER] satu kali untuk menyapu bersih semua 3 jalur & menembakkan Mega Packet!',
          en: 'Once Ultimate Bar hits 100%, no word typing needed! Press [ENTER] once to sweep all 3 lanes & fire a Mega Packet!',
        },
        hint: {
          id: 'AKSI WAJIB: Tekan tombol [ENTER]',
          en: 'REQUIRED ACTION: Press [ENTER] key',
        },
      },
      5: {
        title: {
          id: 'Bengkel Melayang, Quickbuy [TAB], & Merge [M]',
          en: 'Hover Shop, Quickbuy [TAB], & Merge [M]',
        },
        desc: {
          id: 'Tiap 45s Tempur -> 20s Fase Belanja (maks 4 Slot Skill: [SWITCH], [MOD PCB], [AKSESORI], [MOD KEYCAP]). Pin item ke Quickbuy [TAB], intip Buku Montir [P], atau gabungkan 2 bahan cocok!',
          en: '45s Combat -> 20s Shop Phase (max 4 Skill Slots). Pin any card to Quickbuy [TAB], open Compendium [P], or fuse 2 matching ingredients!',
        },
        hint: {
          id: 'AKSI WAJIB: Tekan [M] atau klik tombol GABUNGKAN',
          en: 'REQUIRED ACTION: Press [M] or click MERGE',
        },
      },
      6: {
        title: {
          id: 'Karakter, Skin, 2 Mata Uang, & Rehat 15s',
          en: 'Characters, Skins, 2 Currencies, & Rest',
        },
        desc: {
          id: 'Pilih 10 Karakter Keyboard (suara & pasif seimbang) + Skin kosmetik bebas pay-to-win. Kumpulkan $ Dana (dalam duel), 🪙 Koin Bengkel (permanen), & manfaatkan Rehat Ngopi 15s di Solo.',
          en: 'Pick from 10 balanced Keyboard Characters + cosmetic Skins. Earn $ Cash (in-match), 🪙 Workshop Coins (permanent), & 15s Coffee Stretch Breaks in Solo.',
        },
        hint: {
          id: 'Siap bertanding! Tekan [ENTER] untuk mulai duel.',
          en: 'Ready to duel! Press [ENTER] to jump in.',
        },
      },
    };

    const meta = stepMeta[step];

    if (step === 6) {
      return (
        <div className="fixed z-[60] inset-0 flex items-center justify-center p-3 sm:p-4 pointer-events-none">
          <div className="pointer-events-auto w-full max-w-[640px] max-h-[90vh] overflow-y-auto rounded-2xl border-2 sm:border-[3px] border-[#F0B93C] bg-[#1A1C2E] p-4 sm:p-6 keeb-shadow-lg space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-lg border-2 border-[#0D0E17] bg-[#F0B93C] px-2.5 py-1 font-pixel text-[10px] sm:text-[11px] text-[#0D0E17]">
                {step}/6 · {lang === 'id' ? 'RINGKASAN' : 'SUMMARY'}
              </span>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-[#2F3454] bg-[#242740] px-2.5 py-1 font-pixel text-[10px] text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>[ESC]</span>
              </button>
            </div>

            <h2 className="font-mono-keeb font-extrabold text-base sm:font-pixel sm:text-lg text-[#52D6DE]">
              {meta.title[lang]}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11.5px] sm:text-xs">
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-3 space-y-1">
                <div className="font-bold text-[#F0B93C]">
                  10 {lang === 'id' ? 'Karakter + Skin Kosmetik' : 'Characters + Cosmetic Skins'}
                </div>
                <p className="text-[#EFEAD8]/80 leading-snug">
                  {lang === 'id'
                    ? 'Tiap bentuk keyboard punya suara switch & 1 pasif seimbang. Ganti Tema Warna & Deskmat bebas pay-to-win!'
                    : 'Each shape brings unique switch sound & 1 balanced trait. Swap Skins & Deskmats freely with zero pay-to-win!'}
                </p>
              </div>
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-3 space-y-1">
                <div className="font-bold text-[#78C87A]">
                  $ Dana vs Koin Bengkel
                </div>
                <p className="text-[#EFEAD8]/80 leading-snug">
                  {lang === 'id'
                    ? '$ Dana dipakai merakit Skill Card tiap 20s Fase Belanja. Koin Bengkel tersimpan permanen untuk buka Karakter & Deskmat!'
                    : '$ Cash buys Skill Cards in 20s Shop Phases. Workshop Coins persist permanently for Characters & Deskmats!'}
                </p>
              </div>
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-3 space-y-1">
                <div className="font-bold text-[#52D6DE] flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Rehat Ngopi 15s & Latihan' : '15s Break & Practice'}</span>
                </div>
                <p className="text-[#EFEAD8]/80 leading-snug">
                  {lang === 'id'
                    ? 'Nikmati Rehat Ngopi 15s di Bengkel Solo, plus Mode Latihan 10 Jari & Evaluasi Typo di Menu Utama.'
                    : 'Take 15s Coffee Breaks in Solo Shop, plus 10-Finger Practice & Error Reflection from the Main Menu.'}
                </p>
              </div>
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-3 space-y-1">
                <div className="font-bold text-[#9F7AEA] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Buku Montir [P] (+15 Koin)' : 'Compendium [P] (+15 Coins)'}</span>
                </div>
                <p className="text-[#EFEAD8]/80 leading-snug">
                  {lang === 'id'
                    ? 'Setiap item atau resep Merge baru yang ditemukan memberi +15 Koin Bengkel permanen!'
                    : 'Every newly discovered item or Merge recipe grants +15 permanent Workshop Coins!'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onExit}
                className="pixel-btn rounded-xl bg-[#242740] px-4 py-2 font-pixel text-[11px] text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer"
              >
                {lang === 'id' ? 'Menu' : 'Menu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(3);
                  onComplete();
                }}
                className="pixel-btn inline-flex items-center gap-2 rounded-xl bg-[#78C87A] px-5 py-2 font-pixel text-[11px] text-[#0D0E17] cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>{lang === 'id' ? 'Mulai Main!' : 'Start Playing!'}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative z-[55] shrink-0 max-w-[1360px] w-full mx-auto rounded-xl border-2 border-[#F0B93C] bg-[#1A1C2E] p-2.5 keeb-shadow-sm space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="rounded border border-[#0D0E17] bg-[#F0B93C] px-1.5 py-0.5 font-pixel text-[10px] text-[#0D0E17] shrink-0 tabular-nums">
              {step}/6
            </span>
            <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
              {([1, 2, 3, 4, 5, 6] as TutorialStep[]).map((n) => (
                <span
                  key={n}
                  className={`h-1.5 rounded-full transition-all ${
                    n === step
                      ? 'w-4 bg-[#F0B93C]'
                      : n < step
                      ? 'w-1.5 bg-[#78C87A]'
                      : 'w-1.5 bg-[#2F3454]'
                  }`}
                />
              ))}
            </div>
            <h2 className="font-mono-keeb font-extrabold text-xs sm:text-sm text-[#52D6DE] leading-tight truncate">
              {meta.title[lang]}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {step === 1 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(3);
                  goToStep(2);
                }}
                className="pixel-btn inline-flex items-center gap-1 rounded-lg bg-[#78C87A] px-2.5 py-1 font-pixel text-[10px] text-[#0D0E17] cursor-pointer whitespace-nowrap"
              >
                <span>{lang === 'id' ? 'Lanjut' : 'Next'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg border border-[#2F3454] bg-[#242740] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#9BA3C2] hover:text-[#EFEAD8] cursor-pointer whitespace-nowrap"
            >
              {lang === 'id' ? 'Lewati' : 'Skip'}
            </button>
          </div>
        </div>

        <p className="font-sans text-[11px] sm:text-xs text-[#EFEAD8]/85 leading-snug line-clamp-2">
          {meta.desc[lang]}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="rounded border border-[#52D6DE]/40 bg-[#11121F] px-2 py-0.5 font-mono-keeb text-[10px] sm:text-[11px] font-extrabold text-[#F0B93C]">
            {meta.hint[lang]}
          </span>
          {feedbackBanner && (
            <span className="inline-flex items-center gap-1 rounded border border-[#78C87A] bg-[#163424] px-2 py-0.5 text-[10px] font-bold text-[#78C87A]">
              <CheckCircle2 className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[260px]">{feedbackBanner}</span>
            </span>
          )}
        </div>
      </div>
    );
  };

  const highlightKeyboard = step === 1;
  const highlightStage = step === 2;
  const highlightActionDock = step === 3;
  const highlightUltimate = step === 4;

  const targetLettersForKeyboard =
    step === 2 && !apiDestroyed
      ? ['API'[typedWord.length] || 'A']
      : step === 3 && !stepCompleted
      ? ['JAGA'[typedWord.length] || 'J']
      : step === 4 && !stepCompleted
      ? ['ENTER']
      : [];

  return (
    <div
      className="relative h-app-screen w-full overflow-hidden keeb-deskmat-pattern flex flex-col justify-between p-2.5 sm:p-3 gap-2 select-none"
      onClick={() => {
        if (mobileTyping.isTouchDevice && step <= 4 && !stepCompleted) {
          mobileTyping.focusMobileInput();
        }
      }}
    >
      <input {...mobileTyping.inputProps} />
      {/* Spotlight Dimmed Backdrop */}
      <div className="fixed inset-0 z-40 bg-[#11121F]/76 pointer-events-none" />

      {/* Top Arena HUD Strip */}
      <header className="relative z-10 shrink-0 max-w-[1360px] w-full mx-auto rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] px-2.5 sm:px-4 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-keeb text-[10px] sm:text-xs min-w-0">
          <span className="hidden sm:inline rounded border border-[#0D0E17] bg-[#52D6DE] px-2 py-0.5 font-pixel text-[10px] text-[#0D0E17]">
            KEYCAP SIEGE
          </span>
          <span className="text-[#EFEAD8] font-bold truncate">
            {lang === 'id' ? 'Tutorial Arena' : 'Live Tutorial'}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 font-mono-keeb text-[10px] sm:text-xs font-extrabold tabular-nums shrink-0">
          <span className="text-[#F0B93C] flex items-center gap-0.5">
            <Coins className="w-3 h-3" /> ${emasCollected ? 15 : 12}
          </span>
          <span className="text-[#52D6DE]">110|240|110</span>
          <span className="text-[#EB5358] hidden sm:inline">
            vs 100|{rivalMainHp}|100
          </span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="relative z-[55] rounded-lg border border-[#2F3454] bg-[#242740] px-2 py-1 font-pixel text-[10px] text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer shrink-0"
        >
          {lang === 'id' ? 'Tutup' : 'Exit'}
        </button>
      </header>

      {/* Docked Coach Callout Card — strictly ABOVE the 3-Row Stage so words are NEVER obscured */}
      {step < 6 && renderCalloutContent()}

      {/* Main 3-Column Side-vs-Side Simulated Arena */}
      <main className="flex-1 min-h-0 max-w-[1360px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[255px_minmax(0,1fr)_255px] gap-2 sm:gap-3 items-stretch">
        {/* Left Deskmat: Player KeyboardVisual (ONLY Step 1 on < lg mobile; always visible on lg+) */}
        <aside
          className={`${
            step === 1 ? 'flex' : 'hidden lg:flex'
          } flex-col justify-between rounded-2xl border-2 sm:border-[3px] border-[#0D0E17] bg-[#242740] p-2.5 sm:p-3 keeb-shadow ${
            highlightKeyboard ? SPOTLIGHT_CLS : 'z-10'
          }`}
        >
          <div className="flex items-center justify-between font-pixel text-[10px] text-[#57DCE0]">
            <span>{lang === 'id' ? 'PLAYER 1 (KAMU)' : 'PLAYER 1 (YOU)'}</span>
            <span>65% OLED</span>
          </div>

          <div className="w-full max-w-[230px] mx-auto my-auto">
            <KeyboardVisual
              shape={shape}
              skin={skin}
              pressedKeys={pressedKeys}
              targetLetters={targetLettersForKeyboard}
              blocks={{
                left: 110,
                leftMax: 110,
                main: 240,
                mainMax: 240,
                right: 110,
                rightMax: 110,
              }}
              shieldAmount={playerShield}
              shieldMax={110}
              wpm={step === 1 ? 68 : 76}
              combo={step >= 2 ? 3 : 1}
              isRecoiling={recoil}
              isUltSweeping={ultSweepActive}
              onVirtualKeyClick={(k) => {
                soundEngine.unlock();
                soundEngine.playKeystroke(2);
                triggerKeyPressVisual(k);
              }}
            />
          </div>

          <div className="rounded-lg border-2 border-[#181822] bg-[#181822] px-2.5 py-1.5 flex items-center justify-between font-mono-keeb text-[11px] font-extrabold tabular-nums">
            <span className="text-[#8CCF8A]">{lang === 'id' ? 'Kiri' : 'Left'} 110</span>
            <span className="text-[#57DCE0]">PCB 240</span>
            <span className="text-[#8CCF8A]">{lang === 'id' ? 'Kanan' : 'Right'} 110</span>
          </div>
        </aside>

        {/* Center Unified 3-Row Battle Stage (Spotlighted on Step 2, plus Critical Packet on Step 3 & Sweep on Step 4) */}
        <section
          className={`relative rounded-2xl border-[3px] border-[#181822] bg-[#1A1B26] p-3 flex flex-col justify-between gap-2 overflow-hidden ${
            highlightStage ? SPOTLIGHT_CLS : 'z-10'
          }`}
        >
          {/* Ultimate Sweep VFX Beam (Step 4) */}
          {ultSweepActive && (
            <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F5C84C]/65 to-transparent animate-ult-sweep z-30" />
          )}

          {/* Stage Header + Centered Live Typing Spotlight + Mobile Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[10px] text-[#F4EBDD]/75">
              {lang === 'id' ? 'LINTASAN 3 BARIS TERPADU' : 'UNIFIED 3-ROW STAGE'}
            </span>

            <div className="flex items-center gap-2 rounded-xl border-2 border-[#57DCE0] bg-[#121521] px-3.5 py-1 shadow-[0_0_12px_rgba(87,220,224,0.2)]">
              <span className="font-mono-keeb text-xs sm:text-sm font-extrabold text-[#57DCE0]">
                &gt;
              </span>
              <span className="font-mono-keeb text-sm sm:text-base font-extrabold tracking-widest text-[#F5C84C]">
                {typedWord || '_'}
              </span>
              {step === 3 && !stepCompleted && (
                <span className="rounded border border-[#8CCF8A] bg-[#163B28] px-1.5 py-0.5 font-pixel text-[10px] text-[#8CCF8A] animate-pulse">
                  {lang === 'id' ? '⚡ TANGKIS BALIK SIAP!' : '⚡ PARRY READY!'}
                </span>
              )}
              <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/45">[⌫]</span>
            </div>

            <div className="flex items-center gap-2">
              {mobileTyping.isTouchDevice && step <= 4 && !stepCompleted && (
                <button
                  type="button"
                  {...mobileTyping.preventBlurProps}
                  onClick={(e) => {
                    e.stopPropagation();
                    mobileTyping.focusMobileInput();
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#181822] px-2.5 py-1 font-pixel text-[10px] cursor-pointer ${
                    mobileTyping.isMobileFocused
                      ? 'bg-[#8CCF8A] text-[#181822]'
                      : 'bg-[#57DCE0] text-[#181822] animate-pulse'
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  <span>
                    {mobileTyping.isMobileFocused
                      ? MOBILE_INPUT_I18N[lang].keyboardActive
                      : MOBILE_INPUT_I18N[lang].tapToOpenKeyboard}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 3 Horizontal Rows */}
          <div className="flex-1 flex flex-col justify-around gap-2">
            {/* Row 1 -> Blok Kiri */}
            <div className="relative h-20 rounded-xl border-2 border-[#2D3145] bg-[#141620] px-3 flex items-center overflow-hidden">
              <span className="font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/45 z-10">
                {lang === 'id' ? 'BARIS 1 → BLOK KIRI' : 'ROW 1 → LEFT BLOCK'}
              </span>
              {step === 2 && !apiDestroyed && (
                <div
                  className="absolute top-1/2 -translate-y-1/2 rounded-xl border-[3px] border-[#FF5559] bg-[#4A1821] px-3.5 py-2 flex items-center gap-2.5 keeb-shadow-sm transition-all duration-75"
                  style={{ left: `${packetX}%` }}
                >
                  <Swords className="w-5 h-5 text-[#FF5559]" />
                  <div className="font-mono-keeb text-xl font-extrabold tracking-wide">
                    <span className="text-[#8CCF8A]">
                      {'API'.slice(0, 'API'.startsWith(typedWord) ? typedWord.length : 0)}
                    </span>
                    <span className="text-white">
                      {'API'.slice('API'.startsWith(typedWord) ? typedWord.length : 0)}
                    </span>
                  </div>
                  <span className="font-mono-keeb text-xs font-bold text-[#FF91B5]">18</span>
                </div>
              )}
            </div>

            {/* Row 2 -> PCB Utama */}
            <div className="relative h-20 rounded-xl border-2 border-[#3C4159] bg-[#171926] px-3 flex items-center justify-between overflow-hidden">
              {/* Critical Zone highlight (last 25% left side) */}
              <div
                className={`absolute inset-y-0 left-0 w-1/4 border-r-2 border-dashed ${
                  step === 3
                    ? 'bg-[#FF5559]/20 border-[#FF5559] animate-pulse'
                    : 'bg-[#FF5559]/5 border-[#FF5559]/30'
                }`}
              />
              <span className="relative z-10 font-mono-keeb text-[10px] font-bold text-[#57DCE0]">
                {lang === 'id'
                  ? `BARIS 2 → PCB UTAMA ${step === 3 ? '(ZONA KRITIS!)' : ''}`
                  : `ROW 2 → MAIN PCB ${step === 3 ? '(CRITICAL ZONE!)' : ''}`}
              </span>

              {step === 2 && !emasCollected && (
                <div
                  className="absolute top-1/2 -translate-y-1/2 rounded-xl border-[3px] border-[#F5C84C] bg-[#3E3211] px-3.5 py-2 flex items-center gap-2.5 keeb-shadow-sm"
                  style={{ left: `${emasX}%` }}
                >
                  <Coins className="w-5 h-5 text-[#F5C84C]" />
                  <div className="font-mono-keeb text-xl font-extrabold">
                    <span className="text-[#8CCF8A]">
                      {'EMAS'.slice(0, 'EMAS'.startsWith(typedWord) ? typedWord.length : 0)}
                    </span>
                    <span className="text-white">
                      {'EMAS'.slice('EMAS'.startsWith(typedWord) ? typedWord.length : 0)}
                    </span>
                  </div>
                  <span className="font-mono-keeb text-xs font-bold text-[#F5C84C]">+$3</span>
                </div>
              )}

              {step === 3 && !stepCompleted && (
                <div
                  className="absolute left-[10%] top-1/2 -translate-y-1/2 rounded-xl border-[3px] border-[#FF5559] bg-[#4A1821] px-3.5 py-2 flex items-center gap-2 keeb-shadow-sm animate-pulse z-20"
                >
                  <Swords className="w-5 h-5 text-[#F5C84C]" />
                  <span className="font-mono-keeb text-lg font-extrabold text-white">
                    {lang === 'id' ? 'KRITIS' : 'CRITICAL'}
                  </span>
                  <span className="font-mono-keeb text-xs font-bold text-[#FF91B5]">28</span>
                </div>
              )}
            </div>

            {/* Row 3 -> Blok Kanan */}
            <div className="relative h-20 rounded-xl border-2 border-[#2D3145] bg-[#141620] px-3 flex items-center overflow-hidden">
              <span className="font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/45 z-10">
                {lang === 'id' ? 'BARIS 3 → BLOK KANAN' : 'ROW 3 → RIGHT BLOCK'}
              </span>
              {step === 4 && !stepCompleted && (
                <div className="absolute left-[46%] top-1/2 -translate-y-1/2 rounded-xl border-[3px] border-[#A98BEF] bg-[#341E49] px-3.5 py-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#A98BEF]" />
                  <span className="font-mono-keeb text-lg font-extrabold text-white">
                    {lang === 'id' ? 'SIAP DISAPU!' : 'READY TO SWEEP!'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Deskmat: Rival Bot */}
        <aside className="relative z-10 hidden lg:flex flex-col justify-between rounded-2xl border-[3px] border-[#181822] bg-[#2A1D24] p-3 keeb-shadow">
          <div className="flex items-center justify-between font-pixel text-[10px] text-[#FF5559]">
            <span>RIVAL BOT</span>
            <span>RETRO 1985</span>
          </div>
          <div className="w-full max-w-[230px] mx-auto my-auto">
            <KeyboardVisual
              shape="typewriter_vintage"
              skin={rivalSkin}
              isRival
              blocks={{
                left: 100,
                leftMax: 100,
                main: rivalMainHp,
                mainMax: 220,
                right: 100,
                rightMax: 100,
              }}
              wpm={45}
            />
          </div>
          <div className="rounded-lg border-2 border-[#181822] bg-[#181822] px-2.5 py-1.5 flex items-center justify-between font-mono-keeb text-[11px] font-extrabold text-[#FF5559] tabular-nums">
            <span>{lang === 'id' ? 'Kiri' : 'Left'} 100</span>
            <span>PCB {rivalMainHp}</span>
            <span>{lang === 'id' ? 'Kanan' : 'Right'} 100</span>
          </div>
        </aside>
      </main>

      {/* Bottom Action Cards + Ultimate Bar */}
      <footer className="shrink-0 max-w-[1360px] w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-2.5 items-stretch">
        {/* SERANG / TANGKIS / SPACE Action Cards (Spotlighted on Step 3!) */}
        <div
          className={`md:col-span-7 grid grid-cols-3 gap-2 rounded-xl bg-[#20202C] p-2 border-[3px] border-[#181822] ${
            highlightActionDock ? SPOTLIGHT_CLS : 'z-10'
          }`}
        >
          {/* SERANG */}
          <div className="rounded-lg border-2 border-[#57DCE0] bg-[#123444] px-3 py-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-pixel text-[#57DCE0]">
              <span>{lang === 'id' ? 'SERANG' : 'ATTACK'}</span>
              <Swords className="w-3.5 h-3.5" />
            </div>
            <div className="font-mono-keeb text-lg font-extrabold text-white">SERU</div>
          </div>

          {/* TANGKIS */}
          <button
            type="button"
            {...mobileTyping.preventBlurProps}
            onClick={(e) => {
              e.stopPropagation();
              if (mobileTyping.isTouchDevice) {
                mobileTyping.focusMobileInput();
              }
            }}
            className={`text-left rounded-lg border-2 px-3 py-2 flex flex-col justify-between cursor-pointer ${
              step === 3
                ? 'border-[#8CCF8A] bg-[#163B28] ring-2 ring-[#8CCF8A]'
                : 'border-[#181822] bg-[#173324]'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[10px] font-pixel text-[#8CCF8A]">
              <span>{lang === 'id' ? 'TANGKIS' : 'PARRY'}</span>
              {step === 3 && !stepCompleted ? (
                <span className="rounded bg-[#8CCF8A] px-1 py-0.5 text-[10px] text-[#181822] animate-pulse">
                  {lang === 'id' ? 'BALIK SIAP' : 'PARRY'}
                </span>
              ) : (
                <Shield className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="font-mono-keeb text-lg font-extrabold">
              <span className="text-[#F5C84C]">
                {'JAGA'.slice(0, step === 3 ? typedWord.length : 0)}
              </span>
              <span className="text-white">
                {'JAGA'.slice(step === 3 ? typedWord.length : 0)}
              </span>
            </div>
          </button>

          {/* SPACE Flush */}
          <button
            type="button"
            {...mobileTyping.preventBlurProps}
            onClick={(e) => {
              e.stopPropagation();
              if (step === 3 && !stepCompleted) {
                soundEngine.playKeystroke(2);
                setFeedbackBanner(
                  lang === 'id'
                    ? 'Acak kata menukar kartu! Sekarang ketik JAGA untuk TANGKIS BALIK!'
                    : 'Flush swaps cards! Now type JAGA to PARRY!'
                );
              }
            }}
            className="text-left rounded-lg border-2 border-[#181822] bg-[#292B3D] px-3 py-2 flex flex-col justify-between cursor-pointer"
          >
            <div className="font-pixel text-[10px] text-[#57DCE0]">
              {lang === 'id' ? '[SPASI]' : '[SPACE]'}
            </div>
            <div className="font-mono-keeb text-xs font-bold text-[#F4EBDD]">
              {lang === 'id' ? 'Acak Kata' : 'Flush Words'}
            </div>
          </button>
        </div>

        {/* Bar Jurus 100% + [ENTER] Prompt (Spotlighted on Step 4!) */}
        <div
          className={`md:col-span-5 rounded-xl border-[3px] border-[#181822] bg-[#20202C] p-2.5 flex flex-col justify-between gap-1.5 ${
            highlightUltimate ? SPOTLIGHT_CLS : 'z-10'
          }`}
        >
          <div className="flex items-center justify-between font-pixel text-[10px]">
            <span className="text-[#F5C84C] flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> {lang === 'id' ? 'BAR JURUS' : 'ULTIMATE BAR'}
            </span>
            <span className={step === 4 ? 'text-[#8CCF8A] animate-pulse' : 'text-[#57DCE0]'}>
              {step === 4 ? (lang === 'id' ? '100% SIAP!' : '100% READY!') : '65%'}
            </span>
          </div>

          <div className="h-4 rounded-md border-2 border-[#181822] bg-[#14151E] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#57DCE0] via-[#F5C84C] to-[#FF5559] transition-all duration-300"
              style={{ width: step === 4 ? '100%' : '65%' }}
            />
          </div>

          <button
            type="button"
            {...mobileTyping.preventBlurProps}
            onClick={() => step === 4 && triggerStep4Ultimate()}
            className={`w-full rounded-lg border-2 border-[#181822] py-1 font-pixel text-[10px] ${
              step === 4
                ? 'bg-[#F5C84C] text-[#181822] animate-pulse cursor-pointer'
                : 'bg-[#2B2D3E] text-[#F4EBDD]/60 cursor-default'
            }`}
          >
            {step === 4
              ? lang === 'id'
                ? '[ENTER] LEPASKAN JURUS!'
                : '[ENTER] UNLEASH ULTIMATE!'
              : lang === 'id'
              ? 'Penuhi 100% lalu tekan [ENTER]'
              : 'Fill to 100% then press [ENTER]'}
          </button>
        </div>
      </footer>

      {/* Step 5 Mock Hover Workbench Shop Overlay (Spotlighted at z-50!) */}
      {step === 5 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pointer-events-none">
          <div className="pointer-events-auto w-full max-w-[920px] max-h-[85vh] overflow-y-auto rounded-2xl border-[3px] border-[#F5C84C] bg-[#20202C] p-3.5 sm:p-5 shadow-[0_0_32px_rgba(245,200,76,0.45)] space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#343448] pb-3">
              <div>
                <div className="font-pixel text-sm text-[#F5C84C]">
                  {lang === 'id'
                    ? 'BENGKEL MELAYANG (FASE BELANJA 20s)'
                    : 'HOVER WORKBENCH SHOP (20s BUY PHASE)'}
                </div>
                <div className="font-mono-keeb text-xs text-[#F4EBDD]/75 mt-0.5">
                  {lang === 'id'
                    ? 'Maks 4 Slot Skill · Tekan [TAB] untuk Quickbuy di tengah duel'
                    : 'Max 4 Skill Slots · Press [TAB] for mid-battle Quickbuy'}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCashChime();
                    setQuickbuyPinned(true);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] px-3 py-1.5 font-pixel text-[10px] cursor-pointer ${
                    quickbuyPinned
                      ? 'bg-[#8CCF8A] text-[#181822]'
                      : 'bg-[#F5C84C] text-[#181822]'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>
                    {quickbuyPinned
                      ? lang === 'id'
                        ? 'Quickbuy [TAB] TERSEMAT ✓'
                        : 'Quickbuy [TAB] PINNED ✓'
                      : lang === 'id'
                      ? 'Semat Quickbuy [TAB]'
                      : 'PIN Quickbuy [TAB]'}
                  </span>
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#181822] bg-[#2F2F40] px-2.5 py-1.5 font-pixel text-[10px] text-[#57DCE0]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Buku Montir [P]' : 'Compendium [P]'}</span>
                </span>
              </div>
            </div>

            {/* 4 Skill Cards + Rarity & Category Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {displayedSquad.map((card) => {
                const rStyle = RARITY_STYLES[card.rarity];
                const catInfo = CATEGORY_LABELS[card.category];
                return (
                  <div
                    key={card.id}
                    className="rounded-xl border-[3px] p-3 flex flex-col items-center text-center gap-2 keeb-shadow-sm"
                    style={rStyle.cardStyle}
                  >
                    <div className="flex flex-wrap justify-center gap-1">
                      <span
                        className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                        style={{ backgroundColor: catInfo.color }}
                      >
                        [{lang === 'id' ? catInfo.tag : catInfo.tagEn}]
                      </span>
                      <span
                        className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold"
                        style={{ backgroundColor: rStyle.pillBg, color: rStyle.pillText }}
                      >
                        {lang === 'id' ? rStyle.label : rStyle.labelEn}
                      </span>
                    </div>
                    <SkillCardArt id={card.id} size={76} />
                    <div className="font-display text-xs font-extrabold text-white">
                      {card.name}
                    </div>
                    <p className="text-[10px] text-[#F4EBDD]/85 leading-snug">
                      {card.description[lang]}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Glowing Live Merge Action */}
            {!shopMerged ? (
              <button
                type="button"
                onClick={triggerStep5Merge}
                className="w-full flex items-center justify-between gap-3 rounded-xl border-[3px] border-[#F5C84C] bg-gradient-to-r from-[#4A2E0E] via-[#3A2F12] to-[#143A42] px-4 py-3 text-left keeb-shadow cursor-pointer animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <GitMerge className="w-6 h-6 text-[#F5C84C] shrink-0" />
                  <div>
                    <div className="font-pixel text-xs text-[#F5C84C]">
                      {lang === 'id'
                        ? '[M] GABUNGKAN: Silent Clicky Hybrid'
                        : '[M] MERGE: Silent Clicky Hybrid'}
                    </div>
                    <div className="font-mono-keeb text-[11px] text-[#F4EBDD]/85">
                      {lang === 'id'
                        ? 'Switch Klik Biru + Busa Poron Lembut → [HYBRID] (Bebas 1 slot kartu!)'
                        : 'Blue Clicky Switch + Soft Poron Foam → [HYBRID] (Frees 1 skill slot!)'}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg border-2 border-[#181822] bg-[#F5C84C] px-3 py-1.5 font-pixel text-[10px] text-[#181822] shrink-0">
                  {lang === 'id' ? 'GABUNG [M]' : 'MERGE [M]'}
                </span>
              </button>
            ) : (
              <div className="rounded-xl border-2 border-[#8CCF8A] bg-[#153829] px-4 py-3 text-center font-pixel text-xs text-[#8CCF8A]">
                {lang === 'id'
                  ? '✓ SILENT CLICKY HYBRID TERBENTUK! (3/4 Slot Terpakai)'
                  : '✓ SILENT CLICKY HYBRID FORGED! (3/4 Slots Used)'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 6 Summary Modal (only rendered as centered overlay) */}
      {step === 6 && renderCalloutContent()}
    </div>
  );
};
