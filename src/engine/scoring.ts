import { getCharacterBalance, JURUS_GAUGE } from '../data/balance';
import { getDeskmatMaterialMods } from '../data/deskmats';
import {
  ArenaBackgroundId,
  ArtisanItem,
  KeyboardCharacterId,
  LaneType,
  Language,
  WordCard,
  WordTier,
} from '../types/game';

export interface BaseTierStats {
  chips: number;
  mult: number;
  overdriveGain: number;
}

export function isPalindrome(word: string): boolean {
  if (word.length < 3) return false;
  const clean = word.toUpperCase();
  return clean === clean.split('').reverse().join('');
}

export function getWordTierBaseValues(word: string, explicitTier?: WordTier): BaseTierStats {
  if (explicitTier === 'palindrome' || isPalindrome(word)) {
    return { chips: 22, mult: 2.2, overdriveGain: 25 };
  }
  const len = word.length;
  if (len <= 4) return { chips: 10, mult: 1.2, overdriveGain: 20 };
  if (len <= 6) return { chips: 14, mult: 1.5, overdriveGain: 20 };
  if (len <= 8) return { chips: 20, mult: 2.0, overdriveGain: 25 };
  return { chips: 26, mult: 2.5, overdriveGain: 35 };
}

export interface ScoreComputationInput {
  lane: LaneType;
  card: WordCard;
  typingSeconds: number;
  allPerfect: boolean;
  cleanStreak: number;
  luckyCatStacks: number;
  artisans: ArtisanItem[];
  otherActiveWordsCount?: number;
  isRedClipChain?: boolean;
  hasOtherGoldClip?: boolean;
  defenseReady: boolean;
  sideSetupMultBonus: number;
  characterId?: KeyboardCharacterId;
  deskmatId?: ArenaBackgroundId;
  blockLane?: 'left' | 'main' | 'right';
  isSerangCard?: boolean;
  allowCharPassives?: boolean;
  shieldAmount?: number;
  parryDmgBonus?: number;
  lang?: Language;
}

export interface ComboTierInfo {
  tier: 0 | 1 | 2 | 3 | 4;
  dmgMult: number;
  ultChargeMult: number;
  cashEveryThree: boolean;
  label: { id: string; en: string };
  shortLabel: string;
  color: string;
  min: number;
  nextMin: number | null;
}

export function getComboTierInfo(streak: number): ComboTierInfo {
  const s = Math.max(0, Math.floor(streak));
  if (s >= 15) {
    return {
      tier: 4,
      dmgMult: 1.52,
      ultChargeMult: 1.35,
      cashEveryThree: true,
      label: { id: 'SINGULARITY', en: 'SINGULARITY' },
      shortLabel: 'SINGULARITY',
      color: '#F5C84C',
      min: 15,
      nextMin: null,
    };
  }
  if (s >= 10) {
    return {
      tier: 3,
      dmgMult: 1.38,
      ultChargeMult: 1.28,
      cashEveryThree: true,
      label: { id: 'APEX HYPER', en: 'APEX HYPER' },
      shortLabel: 'APEX',
      color: '#FF70A6',
      min: 10,
      nextMin: 15,
    };
  }
  if (s >= 6) {
    return {
      tier: 2,
      dmgMult: 1.25,
      ultChargeMult: 1.2,
      cashEveryThree: false,
      label: { id: 'MEMBARA II', en: 'BLAZING II' },
      shortLabel: 'BLAZING II',
      color: '#FF9159',
      min: 6,
      nextMin: 10,
    };
  }
  if (s >= 3) {
    return {
      tier: 1,
      dmgMult: 1.12,
      ultChargeMult: 1.1,
      cashEveryThree: false,
      label: { id: 'OVERCLOCK I', en: 'OVERCLOCK I' },
      shortLabel: 'OVERCLOCK I',
      color: '#57DCE0',
      min: 3,
      nextMin: 6,
    };
  }
  return {
    tier: 0,
    dmgMult: 1.0,
    ultChargeMult: 1.0,
    cashEveryThree: false,
    label: { id: 'BASE', en: 'BASE' },
    shortLabel: 'BASE',
    color: '#94A3B8',
    min: 0,
    nextMin: 3,
  };
}

export interface ScoreBreakdown {
  baseChips: number;
  bonusChips: number;
  baseMult: number;
  bonusMult: number;
  xMultProduct: number;
  wpmRaw: number;
  wpmEff: number;
  speedBonus: number;
  flowMod: number;
  comboTier: number;
  finalDamage: number;
  guardGain: number;
  healHp: number;
  cashGain: number;
  overdriveGain: number;
  guardBreakMultiplier: number;
  retriggerCount: number;
  retriggerSideEffect: boolean;
  ceramicShattered: boolean;
  triggeredArtisanIndices: number[];
  notes: string[];
}

export function computeWordScore(input: ScoreComputationInput): ScoreBreakdown {
  const {
    lane,
    card,
    typingSeconds,
    allPerfect,
    cleanStreak,
    luckyCatStacks,
    artisans,
    otherActiveWordsCount = 0,
    isRedClipChain = false,
    hasOtherGoldClip = false,
    defenseReady,
    sideSetupMultBonus,
    characterId = 'classic_office_tkl',
    deskmatId,
    blockLane = 'main',
    isSerangCard = false,
    allowCharPassives = true,
    shieldAmount = 0,
    parryDmgBonus = 0,
    lang = 'id',
  } = input;
  const isId = lang === 'id';

  const charBal = getCharacterBalance(characterId);
  const deskmatMods = getDeskmatMaterialMods(deskmatId);
  const word = card.word.toUpperCase();
  const base = getWordTierBaseValues(word, card.tier);

  let baseChips = base.chips;
  let baseMult = base.mult;

  if (card.debuffed) {
    baseChips = Math.max(4, Math.floor(baseChips / 2));
    baseMult = Math.max(1, baseMult * 0.5);
  }

  let bonusChips = 0;
  let bonusMult = sideSetupMultBonus;
  let xMultProduct = 1.0;
  let guardGain = lane === 'DEFENSE' ? 24 : 0;
  let healHp = 0;
  let cashGain = 0;
  let overdriveGain: number;
  if (lane === 'DEFENSE') {
    overdriveGain = JURUS_GAUGE.tangkis;
  } else if (word.length <= 4) {
    overdriveGain = allPerfect ? JURUS_GAUGE.shortClean : JURUS_GAUGE.short;
  } else if (word.length <= 6) {
    overdriveGain = allPerfect ? JURUS_GAUGE.standardClean : JURUS_GAUGE.standard;
  } else {
    overdriveGain = allPerfect ? JURUS_GAUGE.complexClean : JURUS_GAUGE.complex;
  }
  const guardBreakBase = 1.0;
  let guardBreakMultiplier = guardBreakBase;
  let retriggerCount = 0;
  let retriggerSideEffect = false;
  const triggeredArtisanIndices: number[] = [];
  const notes: string[] = [];

  // Keyboard Character Passives (explicit pros & cons from balance.ts)
  let jurusChargeMult = 1.0;
  if (allowCharPassives) {
    if (
      characterId === 'gaming_65_oled' &&
      allPerfect &&
      (cleanStreak + 1) % 5 === 0
    ) {
      xMultProduct *= charBal.streak5Mult;
      notes.push(isId ? 'OLED Kombo 5 ×1.25' : 'OLED 5-Streak ×1.25');
    } else if (
      characterId === 'true_split_rgb' &&
      (blockLane === 'left' || blockLane === 'right')
    ) {
      xMultProduct *= charBal.sideLaneMult;
      notes.push(isId ? 'Split Jalur Tepi ×1.18' : 'Split Side Lane ×1.18');
    } else if (characterId === 'ergo_wave' && isSerangCard) {
      xMultProduct *= charBal.serangDmgMult;
      notes.push(isId ? 'Ergo SERANG ×0.90' : 'Ergo ATTACK ×0.90');
    } else if (characterId === 'antique_typewriter_1910' && word.length >= 7) {
      xMultProduct *= charBal.longWordMult;
      notes.push(isId ? 'Tuas Besi 7+ ×1.40' : 'Iron Typebar 7+ ×1.40');
    } else if (charBal.shortWordDmgMult !== 1.0 && word.length <= 4) {
      xMultProduct *= charBal.shortWordDmgMult;
      notes.push(isId ? 'Chiclet Pendek ×1.12' : 'Scissor Short ×1.12');
    }
    if (charBal.jurusGainMult !== 1.0) {
      jurusChargeMult *= charBal.jurusGainMult;
    }
  }
  if (deskmatMods.jurusGainMult !== 1.0) {
    jurusChargeMult *= deskmatMods.jurusGainMult;
    notes.push(isId ? 'Deskmat Speed +10% Jurus' : 'Speed Mat +10% Ult');
  }
  if (deskmatMods.longWordDmgMult > 1.0 && word.length >= 6) {
    xMultProduct *= deskmatMods.longWordDmgMult;
    notes.push(isId ? 'Deskmat Berat 6+ ×1.10' : 'Heavy Mat 6+ ×1.10');
  }

  // Weighted WPM & FlowMod capped cleanly at 1.50x
  const safeSeconds = Math.max(0.25, typingSeconds);
  const wpmRaw = (word.length / 5) / (safeSeconds / 60);
  const wpmEff = Math.min(140, wpmRaw) * Math.min(1.0, word.length / 5.0);
  const rawSpeedBonus = Math.max(0, Math.min(0.25, (wpmEff - 35) / 200));
  const speedBonus = Math.min(0.35, rawSpeedBonus);

  const apBonus = allPerfect ? 0.15 : 0;
  const flowMod = Math.min(1.5, 1.0 + speedBonus + apBonus);

  // 5-Tier Escalating Combo Momentum Bonus (DMG mult, Ult charge mult, +$1 every 3 clean words at 10x+)
  const comboInfo = getComboTierInfo(allPerfect ? cleanStreak : 0);
  if (allPerfect && comboInfo.tier > 0) {
    xMultProduct *= comboInfo.dmgMult;
    if (comboInfo.cashEveryThree && cleanStreak >= 10 && cleanStreak % 3 === 0) {
      cashGain += 1;
      notes.push(`${comboInfo.label[lang]} +$1`);
    }
  }

  // Keycap Enhancements
  if (card.enhancement === 'gold' && allPerfect) {
    cashGain += 3;
    notes.push(isId ? 'Emas +$3' : 'Gold +$3');
  } else if (card.enhancement === 'glass') {
    xMultProduct *= 1.75;
    notes.push(isId ? 'Kaca ×1.75' : 'Glass ×1.75');
  } else if (card.enhancement === 'steel') {
    bonusChips += 14;
    guardGain += 8;
    notes.push(isId ? 'Baja +14/+8 Tameng' : 'Steel +14/+8 Shield');
  } else if (card.enhancement === 'ceramic') {
    cashGain += 3;
    notes.push(isId ? 'Keramik +$3' : 'Ceramic +$3');
  } else if (card.enhancement === 'bandaged') {
    healHp += 10;
    notes.push(isId ? 'Balsem +10 HP' : 'Balm +10 HP');
  } else if (card.enhancement === 'soaked') {
    if (otherActiveWordsCount > 0) {
      bonusChips += otherActiveWordsCount * 6;
      notes.push(isId ? `Basah +${otherActiveWordsCount * 6}` : `Soaked +${otherActiveWordsCount * 6}`);
    }
  } else if (card.enhancement === 'obsidian') {
    if (word.length >= 6) {
      xMultProduct *= 1.5;
      notes.push(isId ? 'Obsidian 6+ ×1.5' : 'Obsidian 6+ ×1.5');
    }
  } else if (card.enhancement === 'vampire') {
    if (allPerfect) {
      healHp += 6;
      notes.push(isId ? 'Vampir +6 HP' : 'Vampire +6 HP');
    }
  }

  // Switch O-Ring Clips
  if (card.clip === 'red' && isRedClipChain) {
    bonusMult += 1.5;
    notes.push(isId ? 'Klip Merah +1.5x' : 'Red Clip +1.5x');
  } else if (card.clip === 'black' && defenseReady) {
    retriggerCount += 1;
    notes.push(isId ? 'Klip Hitam 2x' : 'Black Clip 2x');
  } else if (card.clip === 'emerald') {
    guardGain += 12;
    notes.push(isId ? 'Klip Zamrud +12 Tameng' : 'Emerald +12 Shield');
  }

  if (card.clip && (card.clip === 'gold' || hasOtherGoldClip)) {
    cashGain += 1;
    notes.push(isId ? 'Klip Emas +$1' : 'Gold Clip +$1');
  }

  // Evaluate Artisans left-to-right!
  for (let artIdx = 0; artIdx < artisans.length; artIdx += 1) {
    const artisan = artisans[artIdx];
    const notesBefore = notes.length;
    const prevGuard = guardGain;
    const prevGuardBreak = guardBreakMultiplier;
    const prevJurusMult = jurusChargeMult;
    const prevXMult = xMultProduct;

    if (artisan.isFoil) {
      xMultProduct *= 1.25;
      notes.push(`FOIL ${artisan.name.split(' ')[0]} ×1.25`);
    }

    switch (artisan.id) {
      case 'krytox_205g0': {
        if (word.length <= 4) {
          bonusMult += 1.5;
          notes.push('Krytox +1.5x');
        }
        break;
      }
      case 'brass_plate': {
        const vowels = (word.match(/[AIUEO]/g) || []).length;
        if (vowels > 0) {
          bonusChips += vowels * 4;
          notes.push(isId ? `Kuningan +${vowels * 4}` : `Brass +${vowels * 4}`);
        }
        break;
      }
      case 'tempest_tape': {
        if (blockLane === 'main') {
          xMultProduct *= 1.15;
          notes.push('Tape ×1.15');
        }
        break;
      }
      case 'holee_mod': {
        if (lane === 'DEFENSE') {
          guardGain += 10;
          notes.push(isId ? 'Holee +10 Tameng' : 'Holee +10 Shield');
        }
        break;
      }
      case 'coiled_aviator': {
        if (/^[KSPC]/.test(word)) {
          bonusMult += 1.5;
          notes.push('Aviator +1.5x');
        }
        break;
      }
      case 'lucky_cat': {
        if (luckyCatStacks > 0) {
          const catMult = 1 + Math.min(0.6, luckyCatStacks * 0.12);
          xMultProduct *= catMult;
          notes.push(isId ? `Kucing ×${catMult.toFixed(2)}` : `Lucky Cat ×${catMult.toFixed(2)}`);
        }
        break;
      }
      case 'thock_master': {
        if (word.length >= 7) {
          bonusChips += 18;
          guardBreakMultiplier = Math.max(guardBreakMultiplier, 1.25);
          notes.push('Thock +18');
        }
        break;
      }
      case 'outemu_blue': {
        bonusMult += 1.5;
        notes.push(isId ? 'Switch Biru +1.5x' : 'Blue Switch +1.5x');
        break;
      }
      case 'holy_panda': {
        bonusMult += 2.5;
        jurusChargeMult *= 1.15;
        if (parryDmgBonus > 0) {
          bonusChips += parryDmgBonus;
        }
        notes.push(parryDmgBonus > 0 ? `Holy Panda +${parryDmgBonus}` : 'Holy Panda +2.5x');
        break;
      }
      case 'black_cherry_pie': {
        const bcpMult = word.length >= 6 ? 1.65 : 1.55;
        xMultProduct *= bcpMult;
        guardBreakMultiplier = Math.max(guardBreakMultiplier, 1.35);
        notes.push(`BCP ×${bcpMult}`);
        break;
      }
      case 'linear_red_card': {
        bonusChips += 10;
        notes.push(isId ? 'Linear Merah +10' : 'Linear Red +10');
        break;
      }
      case 'poron_foam': {
        // 2 typos/phase forgiveness handled directly in ArenaBoard
        break;
      }
      case 'pe_foam': {
        if (allPerfect) {
          jurusChargeMult *= 1.3;
          notes.push(isId ? 'PE Foam +30% Jurus' : 'PE Foam +30% Ult');
        }
        break;
      }
      case 'silent_clicky_hybrid': {
        bonusChips += 22;
        notes.push('Silent Clicky +22');
        break;
      }
      case 'creamy_butter_linear': {
        if (allPerfect) {
          xMultProduct *= 1.2;
          jurusChargeMult *= 1.15;
          notes.push('Creamy Butter ×1.20');
        }
        break;
      }
      case 'poppy_acoustic_board': {
        bonusChips += 22;
        jurusChargeMult *= 1.2;
        notes.push('Poppy Board +22');
        break;
      }
      case 'tanker_brass_build': {
        if (lane === 'DEFENSE') {
          guardGain += 12;
          notes.push(isId ? 'Tanker Brass +12 Tameng' : 'Tanker Brass +12 Shield');
        }
        break;
      }
      case 'kucing_begadang': {
        if (luckyCatStacks > 0) {
          const catMult = 1 + Math.min(0.6, luckyCatStacks * 0.12);
          xMultProduct *= catMult;
        }
        if (allPerfect && cleanStreak >= 3 && cleanStreak % 3 === 0) {
          cashGain += 2;
          retriggerSideEffect = true;
          notes.push(isId ? 'Kucing Begadang +$2!' : 'Night Owl Cat +$2!');
        }
        break;
      }
      case 'kopi_susu': {
        if (wpmRaw >= 75) {
          xMultProduct *= 1.45;
          notes.push(isId ? 'Kopi ×1.45' : 'Coffee ×1.45');
        }
        break;
      }
      case 'gateron_oil_king': {
        if (wpmRaw >= 70) {
          xMultProduct *= 1.35;
          notes.push('Oil King ×1.35');
        }
        break;
      }
      case 'double_shot_pbt': {
        break;
      }
      case 'kabel_konslet': {
        if (lane === 'MAIN' || lane === 'SIDE') {
          xMultProduct *= 1.6;
          notes.push(isId ? 'Kabel Konslet ×1.6' : 'Shorted Cable ×1.6');
        }
        break;
      }
      case 'gateron_speed_silver': {
        if (safeSeconds <= 1.2) {
          xMultProduct *= 1.3;
          notes.push('Speed Silver ×1.30');
        }
        break;
      }
      case 'gasket_mount_poron': {
        if (shieldAmount > 0) {
          xMultProduct *= 1.1;
          notes.push(isId ? 'Gasket Tameng ×1.10' : 'Gasket Shield ×1.10');
        }
        break;
      }
      case 'tactile_panda_raw': {
        if (parryDmgBonus > 0) {
          bonusChips += parryDmgBonus;
          notes.push(`Panda +${parryDmgBonus}`);
        }
        break;
      }
      case 'spring_67g': {
        if (word.length >= 6) {
          bonusChips += 12;
          guardBreakMultiplier = Math.max(guardBreakMultiplier, 1.1);
          notes.push('Per 67g +12');
        }
        break;
      }
      case 'cherry_mx_black': {
        if (allPerfect) {
          bonusMult += 1.2;
          notes.push('Cherry Black +1.2x');
        }
        guardBreakMultiplier = Math.max(guardBreakMultiplier, 1.2);
        break;
      }
      case 'macro_pad_usb': {
        jurusChargeMult *= 1.2;
        notes.push(isId ? 'Macropad +20% Jurus' : 'Macropad +20% Ult');
        break;
      }
      case 'command_deck_overdrive': {
        jurusChargeMult *= 1.4;
        notes.push(isId ? 'Command +40% Jurus' : 'Command +40% Ult');
        break;
      }
      case 'artisan_koi': {
        if ((blockLane === 'right' || card.enhancement === 'gold') && lane !== 'DEFENSE') {
          cashGain += 2;
          healHp += 6;
          notes.push('Koi +$2/+6HP');
        }
        break;
      }
      case 'stabilizer_krytox': {
        break;
      }
      default:
        break;
    }

    if (
      notes.length > notesBefore ||
      guardGain > prevGuard ||
      guardBreakMultiplier > prevGuardBreak ||
      jurusChargeMult > prevJurusMult ||
      xMultProduct !== prevXMult
    ) {
      triggeredArtisanIndices.push(artIdx);
    }
  }

  // Apply clamped multiplicative Jurus charge rate from items (max 1.60x), then 5-tier combo momentum & additive clips/tape
  overdriveGain = Math.round(
    overdriveGain * Math.min(1.6, jurusChargeMult) * comboInfo.ultChargeMult
  );
  if (card.clip === 'blue' && allPerfect) {
    overdriveGain += 15;
    notes.push(isId ? 'Klip Biru +15% Jurus' : 'Blue Clip +15% Ult');
  } else if (card.clip === 'violet' && allPerfect) {
    overdriveGain += 15;
    retriggerSideEffect = true;
    notes.push(isId ? 'Klip Ungu +15% JRS · Tinta!' : 'Violet +15% Ult · Ink!');
  }
  if (blockLane === 'main') {
    artisans.forEach((a, idx) => {
      if (a.id === 'tempest_tape') {
        overdriveGain += 5;
        if (!triggeredArtisanIndices.includes(idx)) {
          triggeredArtisanIndices.push(idx);
        }
      }
    });
  }

  const laneDamageRatio =
    lane === 'SIDE' ? 0.55 : lane === 'DEFENSE' ? 0.45 : 1.0;

  const totalChips = baseChips + bonusChips;
  const totalMult = baseMult + bonusMult;
  const rawDamage = Math.round(totalChips * totalMult * xMultProduct * flowMod * laneDamageRatio);
  const finalDamage = Math.max(8, rawDamage) * (1 + retriggerCount);

  if (lane === 'DEFENSE') {
    guardGain += Math.min(18, Math.floor(totalMult * 2.5));
  }

  const ceramicShattered = card.enhancement === 'ceramic' && totalMult > 10;

  return {
    baseChips,
    bonusChips,
    baseMult,
    bonusMult,
    xMultProduct,
    wpmRaw: Math.round(wpmRaw),
    wpmEff: Math.round(wpmEff),
    speedBonus,
    flowMod,
    comboTier: comboInfo.tier,
    finalDamage,
    guardGain,
    healHp,
    cashGain,
    overdriveGain,
    guardBreakMultiplier,
    retriggerCount,
    retriggerSideEffect,
    ceramicShattered,
    triggeredArtisanIndices,
    notes,
  };
}
