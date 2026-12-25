import { BgmPreset, KeyboardShapeId, SwitchSoundProfile } from '../types/game';

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export type BgmScene =
  | 'menu'
  | 'shop'
  | 'practice'
  | 'faceoff'
  | 'battle_kroco'
  | 'battle_elite'
  | 'battle_boss'
  | 'victory'
  | 'defeat';

interface ChordBar {
  bass: number;
  chord: number[];
  arp: number[];
  lead: number[];
}

// =============================================================================
// DISTINCT MUSICAL ARRANGEMENTS PER SCENE — 16-BAR (256-STEP) A-A'-B-TURNAROUND
// Bars 0-3: Section A (Core Theme)
// Bars 4-7: Section A' (Harmonic 3rd/5th layer, busier arp, bass bounce, Bar 7 fill)
// Bars 8-11: Section B (Contrasting Bridge Progression & Counter-Melody)
// Bars 12-15: Turnaround & Climax (Tension rebuild, Bar 15 tom/snare fill -> crash)
// =============================================================================

// MENU: Warm welcoming Major-7th theme (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
const MENU_BARS: ChordBar[] = [
  {
    bass: 87.31, // F2
    chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
    arp: [329.63, 349.23, 440.0, 523.25],
    lead: [523.25, 0, 440.0, 0, 392.0, 0, 349.23, 0, 329.63, 0, 0, 349.23, 440.0, 0, 392.0, 0],
  },
  {
    bass: 82.41, // E2
    chord: [164.81, 196.0, 246.94, 293.66], // Em7
    arp: [293.66, 329.63, 392.0, 493.88],
    lead: [493.88, 0, 392.0, 0, 329.63, 0, 293.66, 0, 329.63, 0, 392.0, 0, 440.0, 0, 392.0, 0],
  },
  {
    bass: 73.42, // D2
    chord: [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
    arp: [261.63, 329.63, 349.23, 440.0],
    lead: [440.0, 0, 349.23, 0, 329.63, 0, 293.66, 0, 261.63, 0, 293.66, 0, 329.63, 0, 349.23, 0],
  },
  {
    bass: 65.41, // C2
    chord: [130.81, 164.81, 196.0, 246.94], // Cmaj7
    arp: [246.94, 261.63, 329.63, 392.0],
    lead: [392.0, 0, 329.63, 0, 293.66, 0, 261.63, 0, 246.94, 0, 261.63, 0, 329.63, 0, 440.0, 0],
  },
];

// MENU Bridge (Am9 -> Fmaj7 -> Dm9 -> G13sus4)
const MENU_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 110.0,
    chord: [164.81, 196.0, 246.94, 261.63],
    arp: [261.63, 329.63, 392.0, 493.88],
    lead: [392.0, 0, 440.0, 0, 493.88, 0, 523.25, 0, 493.88, 0, 392.0, 0, 329.63, 0, 0, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63, 329.63],
    arp: [329.63, 392.0, 440.0, 523.25],
    lead: [440.0, 0, 523.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 392.0, 0, 349.23, 0, 392.0, 0],
  },
  {
    bass: 73.42,
    chord: [146.83, 174.61, 220.0, 261.63],
    arp: [261.63, 293.66, 349.23, 440.0],
    lead: [349.23, 0, 440.0, 0, 493.88, 0, 440.0, 0, 392.0, 0, 349.23, 0, 329.63, 0, 0, 0],
  },
  {
    bass: 98.0,
    chord: [196.0, 261.63, 293.66, 329.63],
    arp: [293.66, 329.63, 392.0, 493.88],
    lead: [392.0, 0, 440.0, 0, 493.88, 0, 523.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 392.0, 0],
  },
];

// SHOP: Cozy "Workshop Lounge" (Bbmaj7 -> Am7 -> Gm9 -> C9sus4)
const SHOP_BARS: ChordBar[] = [
  {
    bass: 116.54,
    chord: [174.61, 220.0, 293.66, 349.23],
    arp: [293.66, 349.23, 440.0, 466.16],
    lead: [440.0, 0, 0, 392.0, 349.23, 0, 293.66, 0, 0, 349.23, 392.0, 0, 440.0, 0, 0, 0],
  },
  {
    bass: 110.0,
    chord: [164.81, 196.0, 261.63, 329.63],
    arp: [261.63, 329.63, 392.0, 440.0],
    lead: [392.0, 0, 0, 349.23, 329.63, 0, 261.63, 0, 0, 293.66, 329.63, 0, 392.0, 0, 0, 0],
  },
  {
    bass: 98.0,
    chord: [146.83, 174.61, 220.0, 293.66],
    arp: [233.08, 293.66, 349.23, 440.0],
    lead: [349.23, 0, 0, 329.63, 293.66, 0, 233.08, 0, 261.63, 0, 293.66, 0, 349.23, 0, 0, 0],
  },
  {
    bass: 65.41,
    chord: [130.81, 174.61, 233.08, 293.66],
    arp: [261.63, 293.66, 349.23, 440.0],
    lead: [293.66, 0, 349.23, 0, 392.0, 0, 440.0, 0, 392.0, 0, 349.23, 0, 329.63, 0, 293.66, 0],
  },
];

// SHOP Bridge (Dm9 -> Gm7 -> Ebmaj7 -> C9)
const SHOP_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 73.42,
    chord: [174.61, 220.0, 261.63, 329.63],
    arp: [261.63, 329.63, 349.23, 440.0],
    lead: [349.23, 0, 392.0, 0, 440.0, 0, 523.25, 0, 440.0, 0, 392.0, 0, 349.23, 0, 0, 0],
  },
  {
    bass: 98.0,
    chord: [146.83, 174.61, 233.08, 293.66],
    arp: [233.08, 261.63, 293.66, 349.23],
    lead: [293.66, 0, 349.23, 0, 392.0, 0, 466.16, 0, 440.0, 0, 392.0, 0, 349.23, 0, 0, 0],
  },
  {
    bass: 77.78,
    chord: [155.56, 196.0, 233.08, 293.66],
    arp: [233.08, 293.66, 311.13, 392.0],
    lead: [392.0, 0, 466.16, 0, 523.25, 0, 466.16, 0, 392.0, 0, 349.23, 0, 311.13, 0, 0, 0],
  },
  {
    bass: 65.41,
    chord: [130.81, 164.81, 233.08, 293.66],
    arp: [233.08, 293.66, 329.63, 392.0],
    lead: [329.63, 0, 349.23, 0, 392.0, 0, 466.16, 0, 440.0, 0, 392.0, 0, 349.23, 0, 329.63, 0],
  },
];

// FACEOFF: Rising pre-duel tension pulse (Am -> Bb -> Bdim -> E7)
const FACEOFF_BARS: ChordBar[] = [
  {
    bass: 110.0,
    chord: [220.0, 261.63, 329.63],
    arp: [220.0, 329.63, 440.0, 329.63],
    lead: [440.0, 0, 0, 0, 440.0, 0, 0, 0, 493.88, 0, 0, 0, 523.25, 0, 0, 0],
  },
  {
    bass: 116.54,
    chord: [233.08, 293.66, 349.23],
    arp: [233.08, 349.23, 466.16, 349.23],
    lead: [466.16, 0, 0, 0, 466.16, 0, 0, 0, 523.25, 0, 0, 0, 587.33, 0, 0, 0],
  },
  {
    bass: 123.47,
    chord: [246.94, 293.66, 349.23],
    arp: [246.94, 349.23, 493.88, 349.23],
    lead: [493.88, 0, 493.88, 0, 523.25, 0, 523.25, 0, 587.33, 0, 587.33, 0, 622.25, 0, 659.25, 0],
  },
  {
    bass: 82.41,
    chord: [164.81, 207.65, 246.94, 293.66],
    arp: [329.63, 415.3, 493.88, 659.25],
    lead: [659.25, 0, 622.25, 0, 659.25, 0, 739.99, 0, 830.61, 0, 880.0, 0, 987.77, 0, 0, 0],
  },
];

// FACEOFF Bridge (F -> Dm -> Esus4 -> E7)
const FACEOFF_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63],
    arp: [261.63, 349.23, 440.0, 523.25],
    lead: [523.25, 0, 440.0, 0, 523.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 392.0, 0, 0, 0],
  },
  {
    bass: 73.42,
    chord: [146.83, 174.61, 220.0],
    arp: [220.0, 293.66, 349.23, 440.0],
    lead: [440.0, 0, 523.25, 0, 587.33, 0, 659.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 0, 0],
  },
  {
    bass: 82.41,
    chord: [164.81, 220.0, 246.94, 329.63],
    arp: [246.94, 329.63, 440.0, 493.88],
    lead: [493.88, 0, 493.88, 0, 587.33, 0, 659.25, 0, 659.25, 0, 587.33, 0, 493.88, 0, 0, 0],
  },
  {
    bass: 82.41,
    chord: [164.81, 207.65, 246.94, 329.63],
    arp: [329.63, 415.3, 493.88, 622.25],
    lead: [622.25, 0, 659.25, 0, 739.99, 0, 830.61, 0, 830.61, 0, 739.99, 0, 659.25, 0, 523.25, 0],
  },
];

// BATTLE KROCO: Playful upbeat arcade groove (C -> G/B -> Am -> F)
const BATTLE_KROCO_BARS: ChordBar[] = [
  {
    bass: 130.81,
    chord: [261.63, 329.63, 392.0],
    arp: [261.63, 329.63, 392.0, 523.25],
    lead: [523.25, 0, 659.25, 0, 783.99, 0, 659.25, 587.33, 523.25, 0, 392.0, 0, 440.0, 523.25, 659.25, 0],
  },
  {
    bass: 123.47,
    chord: [246.94, 293.66, 392.0],
    arp: [246.94, 392.0, 493.88, 587.33],
    lead: [587.33, 0, 493.88, 0, 392.0, 0, 493.88, 587.33, 659.25, 0, 587.33, 0, 493.88, 440.0, 392.0, 0],
  },
  {
    bass: 110.0,
    chord: [220.0, 261.63, 329.63],
    arp: [220.0, 261.63, 329.63, 440.0],
    lead: [440.0, 0, 523.25, 0, 659.25, 0, 523.25, 493.88, 440.0, 0, 392.0, 0, 329.63, 392.0, 440.0, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63, 349.23],
    arp: [261.63, 349.23, 440.0, 523.25],
    lead: [523.25, 0, 440.0, 0, 349.23, 0, 440.0, 523.25, 587.33, 0, 659.25, 0, 783.99, 0, 659.25, 0],
  },
];

// BATTLE KROCO Bridge (Fmaj7 -> Em7 -> Dm7 -> G7)
const BATTLE_KROCO_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63, 329.63],
    arp: [349.23, 440.0, 523.25, 659.25],
    lead: [659.25, 0, 587.33, 0, 523.25, 0, 659.25, 0, 698.46, 0, 659.25, 0, 587.33, 523.25, 440.0, 0],
  },
  {
    bass: 82.41,
    chord: [164.81, 196.0, 246.94, 293.66],
    arp: [329.63, 392.0, 493.88, 587.33],
    lead: [587.33, 0, 523.25, 0, 493.88, 0, 587.33, 0, 659.25, 0, 587.33, 0, 493.88, 440.0, 392.0, 0],
  },
  {
    bass: 73.42,
    chord: [146.83, 174.61, 220.0, 261.63],
    arp: [293.66, 349.23, 440.0, 523.25],
    lead: [523.25, 0, 440.0, 0, 392.0, 0, 440.0, 523.25, 587.33, 0, 523.25, 0, 440.0, 392.0, 349.23, 0],
  },
  {
    bass: 98.0,
    chord: [196.0, 246.94, 293.66, 349.23],
    arp: [293.66, 349.23, 493.88, 587.33],
    lead: [587.33, 0, 659.25, 0, 783.99, 0, 659.25, 0, 783.99, 0, 880.0, 0, 783.99, 659.25, 587.33, 0],
  },
];

// BATTLE ELITE: Faster driving tactical groove (Dm -> Bb -> C -> A7)
const BATTLE_ELITE_BARS: ChordBar[] = [
  {
    bass: 73.42,
    chord: [146.83, 174.61, 220.0],
    arp: [293.66, 349.23, 440.0, 587.33],
    lead: [587.33, 0, 523.25, 587.33, 659.25, 0, 587.33, 0, 440.0, 0, 523.25, 0, 440.0, 392.0, 349.23, 0],
  },
  {
    bass: 58.27,
    chord: [116.54, 146.83, 174.61],
    arp: [233.08, 293.66, 349.23, 466.16],
    lead: [466.16, 0, 440.0, 466.16, 587.33, 0, 466.16, 0, 349.23, 0, 440.0, 0, 466.16, 523.25, 587.33, 0],
  },
  {
    bass: 65.41,
    chord: [130.81, 164.81, 196.0],
    arp: [261.63, 329.63, 392.0, 523.25],
    lead: [659.25, 0, 587.33, 523.25, 587.33, 0, 523.25, 0, 392.0, 0, 523.25, 0, 659.25, 587.33, 523.25, 0],
  },
  {
    bass: 55.0,
    chord: [110.0, 138.59, 164.81, 196.0],
    arp: [220.0, 277.18, 329.63, 440.0],
    lead: [554.37, 0, 440.0, 554.37, 659.25, 0, 554.37, 0, 440.0, 0, 392.0, 0, 440.0, 554.37, 659.25, 0],
  },
];

// BATTLE ELITE Bridge (Gm7 -> F -> Eb -> A7sus4)
const BATTLE_ELITE_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 98.0,
    chord: [196.0, 233.08, 293.66, 349.23],
    arp: [293.66, 349.23, 466.16, 587.33],
    lead: [698.46, 0, 659.25, 0, 587.33, 0, 466.16, 0, 523.25, 0, 587.33, 0, 659.25, 587.33, 523.25, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63],
    arp: [261.63, 349.23, 440.0, 523.25],
    lead: [523.25, 0, 587.33, 0, 659.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 523.25, 587.33, 659.25, 0],
  },
  {
    bass: 77.78,
    chord: [155.56, 196.0, 233.08],
    arp: [233.08, 311.13, 392.0, 466.16],
    lead: [622.25, 0, 587.33, 0, 466.16, 0, 392.0, 0, 466.16, 0, 587.33, 0, 622.25, 0, 587.33, 0],
  },
  {
    bass: 55.0,
    chord: [110.0, 146.83, 164.81, 220.0],
    arp: [220.0, 293.66, 329.63, 440.0],
    lead: [440.0, 0, 554.37, 0, 587.33, 0, 659.25, 0, 783.99, 0, 659.25, 0, 587.33, 554.37, 440.0, 0],
  },
];

// BATTLE BOSS: Dramatic Phrygian / Harmonic Minor Boss Theme (Em -> F -> Dm -> B7)
const BATTLE_BOSS_BARS: ChordBar[] = [
  {
    bass: 82.41,
    chord: [164.81, 196.0, 246.94],
    arp: [329.63, 392.0, 493.88, 659.25],
    lead: [659.25, 659.25, 0, 587.33, 659.25, 0, 783.99, 0, 659.25, 0, 523.25, 493.88, 440.0, 493.88, 523.25, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63],
    arp: [349.23, 440.0, 523.25, 698.46],
    lead: [698.46, 698.46, 0, 659.25, 698.46, 0, 783.99, 0, 698.46, 0, 659.25, 587.33, 523.25, 493.88, 440.0, 0],
  },
  {
    bass: 73.42,
    chord: [146.83, 174.61, 220.0],
    arp: [293.66, 349.23, 440.0, 587.33],
    lead: [587.33, 0, 659.25, 587.33, 523.25, 0, 493.88, 440.0, 523.25, 0, 587.33, 0, 659.25, 587.33, 523.25, 0],
  },
  {
    bass: 61.74,
    chord: [123.47, 155.56, 185.0, 220.0],
    arp: [246.94, 311.13, 369.99, 493.88],
    lead: [622.25, 0, 493.88, 622.25, 739.99, 0, 622.25, 0, 493.88, 0, 622.25, 739.99, 987.77, 0, 880.0, 0],
  },
];

// BATTLE BOSS Bridge (Cm -> Am -> F#dim -> B7)
const BATTLE_BOSS_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 65.41,
    chord: [130.81, 155.56, 196.0],
    arp: [261.63, 311.13, 392.0, 523.25],
    lead: [523.25, 0, 622.25, 0, 783.99, 0, 622.25, 587.33, 523.25, 0, 466.16, 0, 392.0, 466.16, 523.25, 0],
  },
  {
    bass: 110.0,
    chord: [220.0, 261.63, 329.63],
    arp: [261.63, 329.63, 440.0, 523.25],
    lead: [659.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 523.25, 0, 587.33, 0, 659.25, 0, 587.33, 0],
  },
  {
    bass: 92.5,
    chord: [185.0, 220.0, 261.63, 311.13],
    arp: [261.63, 311.13, 369.99, 440.0],
    lead: [622.25, 0, 523.25, 0, 440.0, 0, 369.99, 0, 440.0, 0, 523.25, 0, 622.25, 739.99, 622.25, 0],
  },
  {
    bass: 61.74,
    chord: [123.47, 155.56, 185.0, 246.94],
    arp: [246.94, 311.13, 369.99, 493.88],
    lead: [739.99, 0, 622.25, 739.99, 880.0, 0, 739.99, 0, 622.25, 0, 739.99, 880.0, 987.77, 880.0, 739.99, 0],
  },
];

// VICTORY / DEFEAT soft ambient loops
const VICTORY_BARS: ChordBar[] = [
  {
    bass: 130.81,
    chord: [261.63, 329.63, 392.0, 493.88],
    arp: [523.25, 659.25, 783.99, 659.25],
    lead: [523.25, 0, 659.25, 0, 783.99, 0, 987.77, 0, 783.99, 0, 659.25, 0, 523.25, 0, 0, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63, 329.63],
    arp: [349.23, 440.0, 523.25, 659.25],
    lead: [698.46, 0, 659.25, 0, 587.33, 0, 523.25, 0, 440.0, 0, 523.25, 0, 587.33, 0, 0, 0],
  },
  {
    bass: 98.0,
    chord: [196.0, 246.94, 293.66, 392.0],
    arp: [392.0, 493.88, 587.33, 783.99],
    lead: [783.99, 0, 659.25, 0, 587.33, 0, 493.88, 0, 587.33, 0, 659.25, 0, 783.99, 0, 0, 0],
  },
  {
    bass: 130.81,
    chord: [261.63, 329.63, 392.0, 493.88],
    arp: [523.25, 659.25, 783.99, 987.77],
    lead: [987.77, 0, 0, 0, 783.99, 0, 0, 0, 659.25, 0, 0, 0, 523.25, 0, 0, 0],
  },
];

const DEFEAT_BARS: ChordBar[] = [
  {
    bass: 110.0,
    chord: [220.0, 261.63, 329.63],
    arp: [220.0, 261.63, 329.63, 261.63],
    lead: [440.0, 0, 0, 0, 392.0, 0, 0, 0, 349.23, 0, 0, 0, 329.63, 0, 0, 0],
  },
  {
    bass: 98.0,
    chord: [196.0, 246.94, 293.66],
    arp: [196.0, 246.94, 293.66, 246.94],
    lead: [392.0, 0, 0, 0, 349.23, 0, 0, 0, 329.63, 0, 0, 0, 293.66, 0, 0, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63],
    arp: [174.61, 220.0, 261.63, 220.0],
    lead: [349.23, 0, 0, 0, 329.63, 0, 0, 0, 293.66, 0, 0, 0, 261.63, 0, 0, 0],
  },
  {
    bass: 82.41,
    chord: [164.81, 196.0, 246.94],
    arp: [164.81, 196.0, 246.94, 196.0],
    lead: [329.63, 0, 0, 0, 293.66, 0, 0, 0, 246.94, 0, 0, 0, 220.0, 0, 0, 0],
  },
];

// PRACTICE: Warm Lo-Fi / marimba electric-piano focus groove (Cmaj9 -> Am9 -> Fmaj7 -> G6)
const PRACTICE_BARS: ChordBar[] = [
  {
    bass: 130.81,
    chord: [196.0, 246.94, 293.66, 329.63],
    arp: [329.63, 392.0, 493.88, 587.33],
    lead: [587.33, 0, 523.25, 0, 493.88, 0, 392.0, 0, 0, 440.0, 493.88, 0, 523.25, 0, 392.0, 0],
  },
  {
    bass: 110.0,
    chord: [164.81, 246.94, 261.63, 329.63],
    arp: [293.66, 329.63, 392.0, 493.88],
    lead: [523.25, 0, 493.88, 0, 392.0, 0, 329.63, 0, 0, 392.0, 440.0, 0, 493.88, 0, 329.63, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63, 329.63],
    arp: [261.63, 329.63, 349.23, 440.0],
    lead: [440.0, 0, 392.0, 0, 349.23, 0, 329.63, 0, 293.66, 0, 329.63, 0, 392.0, 0, 440.0, 0],
  },
  {
    bass: 98.0,
    chord: [196.0, 246.94, 293.66, 329.63],
    arp: [293.66, 329.63, 392.0, 493.88],
    lead: [392.0, 0, 440.0, 0, 493.88, 0, 587.33, 0, 493.88, 0, 440.0, 0, 392.0, 0, 329.63, 0],
  },
];

// PRACTICE Bridge (Em7 -> Dm9 -> Fmaj7 -> G9sus4)
const PRACTICE_BRIDGE_BARS: ChordBar[] = [
  {
    bass: 82.41,
    chord: [164.81, 196.0, 246.94, 293.66],
    arp: [293.66, 329.63, 392.0, 493.88],
    lead: [493.88, 0, 523.25, 0, 587.33, 0, 493.88, 0, 440.0, 0, 392.0, 0, 329.63, 0, 0, 0],
  },
  {
    bass: 73.42,
    chord: [146.83, 174.61, 220.0, 261.63],
    arp: [261.63, 293.66, 349.23, 440.0],
    lead: [440.0, 0, 493.88, 0, 523.25, 0, 440.0, 0, 392.0, 0, 349.23, 0, 293.66, 0, 0, 0],
  },
  {
    bass: 87.31,
    chord: [174.61, 220.0, 261.63, 329.63],
    arp: [261.63, 329.63, 349.23, 440.0],
    lead: [392.0, 0, 440.0, 0, 523.25, 0, 440.0, 0, 392.0, 0, 349.23, 0, 329.63, 0, 0, 0],
  },
  {
    bass: 98.0,
    chord: [196.0, 261.63, 293.66, 349.23],
    arp: [293.66, 349.23, 392.0, 493.88],
    lead: [440.0, 0, 493.88, 0, 523.25, 0, 587.33, 0, 523.25, 0, 493.88, 0, 440.0, 0, 392.0, 0],
  },
];

function getSceneBars(scene: BgmScene): ChordBar[] {
  switch (scene) {
    case 'shop':
      return SHOP_BARS;
    case 'practice':
      return PRACTICE_BARS;
    case 'faceoff':
      return FACEOFF_BARS;
    case 'battle_kroco':
      return BATTLE_KROCO_BARS;
    case 'battle_elite':
      return BATTLE_ELITE_BARS;
    case 'battle_boss':
      return BATTLE_BOSS_BARS;
    case 'victory':
      return VICTORY_BARS;
    case 'defeat':
      return DEFEAT_BARS;
    case 'menu':
    default:
      return MENU_BARS;
  }
}

function getSceneBridgeBars(scene: BgmScene): ChordBar[] {
  switch (scene) {
    case 'shop':
      return SHOP_BRIDGE_BARS;
    case 'practice':
      return PRACTICE_BRIDGE_BARS;
    case 'faceoff':
      return FACEOFF_BRIDGE_BARS;
    case 'battle_kroco':
      return BATTLE_KROCO_BRIDGE_BARS;
    case 'battle_elite':
      return BATTLE_ELITE_BRIDGE_BARS;
    case 'battle_boss':
      return BATTLE_BOSS_BRIDGE_BARS;
    case 'victory':
      return VICTORY_BARS;
    case 'defeat':
      return DEFEAT_BARS;
    case 'menu':
    default:
      return MENU_BRIDGE_BARS;
  }
}

function getSceneCutoff(scene: BgmScene): number {
  if (scene === 'shop') return 640;
  if (scene === 'menu') return 880;
  if (scene === 'practice') return 820;
  if (scene === 'battle_boss') return 1120;
  return 1040;
}

function getSceneBpm(scene: BgmScene, preset: BgmPreset, intensity: number): number {
  if (preset === 'cyber_breakbeat') {
    if (scene === 'shop' || scene === 'defeat') return 116;
    if (scene === 'menu' || scene === 'practice') return 124;
    if (scene === 'battle_boss') return 140;
    return 134;
  }
  if (preset === 'bossa_workshop') {
    if (scene === 'battle_boss') return 108;
    if (scene === 'battle_elite') return 102;
    if (scene === 'shop') return 92;
    return 96;
  }
  if (preset === 'chiptune_jazz') {
    if (scene === 'shop') return 106;
    if (scene === 'menu' || scene === 'practice') return 112;
    if (scene === 'battle_boss') return 126;
    return 118;
  }

  const presetOffset =
    preset === 'arcade_16bit' ? 4 : preset === 'synthwave_cyber' ? 2 : -2;
  switch (scene) {
    case 'menu':
      return Math.max(92, Math.min(100, 96 + presetOffset));
    case 'shop':
      return Math.max(84, Math.min(88, 86 + (preset === 'arcade_16bit' ? 2 : -1)));
    case 'practice':
      return 104;
    case 'faceoff':
      return 124;
    case 'battle_kroco':
      return Math.max(114, Math.min(124, 118 + presetOffset));
    case 'battle_elite':
      return Math.max(124, Math.min(132, 127 + presetOffset + (intensity > 0.7 ? 2 : 0)));
    case 'battle_boss':
      return Math.max(134, Math.min(142, 138 + presetOffset + (intensity > 0.85 ? 2 : 0)));
    case 'victory':
      return 112;
    case 'defeat':
      return 84;
    default:
      return 96;
  }
}

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.1;
const SONG_TOTAL_STEPS = 256; // 16 bars x 16 sixteenth notes

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmMasterFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private switchProfile: SwitchSoundProfile = 'tactile_brown';

  // Sample-accurate Web Audio lookahead sequencer (256 steps = 16 bars: A - A' - B - Turnaround)
  private bgmScene: BgmScene | null = null;
  private bgmIntensity = 0.25; // 0.0 -> 1.0
  private comboTier = 0; // 0..4
  private bgmPaused = false;
  private bgmStep = 0;
  private loopCycle = 0;
  private activeSceneCutoff = 1040;
  private nextNoteTime = 0;
  private schedulerIntervalId: ReturnType<typeof setInterval> | null = null;
  private bgmPreset: BgmPreset = 'lofi_warnet';
  private bgmVolume = 0.7; // 0.0 -> 1.0
  private sfxVolume = 0.85; // 0.0 -> 1.0

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.compressor || ctx.destination;
  }

  private getBgmOutputNode(ctx: AudioContext): AudioNode {
    return this.bgmMasterGain || this.getOutputNode(ctx);
  }

  private rampBgmMasterGain(targetVol: number, rampSec = 0.18) {
    if (!this.ctx || !this.bgmMasterGain) return;
    const now = this.ctx.currentTime;
    const g = this.bgmMasterGain.gain;
    const clamped = Math.max(0.0001, Math.min(1, targetVol));
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(clamped, now + rampSec);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.rampBgmMasterGain(0.0001, 0.18);
      this.stopSchedulerTimer();
    } else {
      const ctx = this.ensureContext();
      if (ctx && this.bgmScene && !this.bgmPaused) {
        this.rampBgmMasterGain(this.bgmVolume, 0.18);
        this.startSchedulerLoop();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setBgmPreset(preset: BgmPreset) {
    const changed = this.bgmPreset !== preset;
    this.bgmPreset = preset;
    if (preset === 'asmr_only') {
      this.rampBgmMasterGain(0.0001, 0.18);
      this.stopSchedulerTimer();
      return;
    }
    if (changed && this.ctx) {
      this.bgmStep = 0;
      this.loopCycle = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
    if (this.bgmScene && !this.muted && !this.bgmPaused) {
      this.rampBgmMasterGain(this.bgmVolume, 0.18);
      if (!this.schedulerIntervalId) {
        this.startSchedulerLoop();
      }
    }
  }

  public getBgmPreset(): BgmPreset {
    return this.bgmPreset;
  }

  public setBgmVolume(volPct: number) {
    this.bgmVolume = Math.max(0, Math.min(1, volPct / 100));
    if (!this.muted && !this.bgmPaused && this.bgmPreset !== 'asmr_only') {
      this.rampBgmMasterGain(this.bgmVolume > 0 ? this.bgmVolume : 0.0001, 0.12);
    }
  }

  public setSfxVolume(volPct: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volPct / 100));
  }

  public setSwitchProfile(profile: SwitchSoundProfile) {
    this.switchProfile = profile;
  }

  public getSwitchProfile(): SwitchSoundProfile {
    return this.switchProfile;
  }

  public startBgm(scene: BgmScene, intensity = 0.25) {
    const changed = this.bgmScene !== scene;
    this.bgmScene = scene;
    this.bgmIntensity = Math.max(0, Math.min(1, intensity));
    this.activeSceneCutoff = getSceneCutoff(scene);

    if (this.muted || this.bgmPaused || this.bgmPreset === 'asmr_only' || this.bgmVolume <= 0) {
      if (changed) {
        this.bgmStep = 0;
        this.loopCycle = 0;
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.bgmMasterFilter) {
      const now = ctx.currentTime;
      const f = this.bgmMasterFilter.frequency;
      f.cancelScheduledValues(now);
      f.setValueAtTime(Math.max(220, Math.min(1150, f.value || this.activeSceneCutoff)), now);
      f.exponentialRampToValueAtTime(this.activeSceneCutoff, now + 0.18);
    }

    if (changed) {
      this.bgmStep = 0;
      this.loopCycle = 0;
      this.nextNoteTime = ctx.currentTime + 0.065;
      if (this.bgmMasterGain) {
        const now = ctx.currentTime;
        const g = this.bgmMasterGain.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(Math.max(0.0001, g.value), now);
        g.linearRampToValueAtTime(Math.max(0.0001, this.bgmVolume * 0.18), now + 0.055);
        g.linearRampToValueAtTime(Math.max(0.0001, this.bgmVolume), now + 0.18);
      }
    } else if (this.bgmMasterGain) {
      this.rampBgmMasterGain(this.bgmVolume, 0.18);
    }

    if (!this.schedulerIntervalId) {
      this.startSchedulerLoop();
    }
  }

  public setBgmIntensity(intensity: number) {
    this.bgmIntensity = Math.max(0, Math.min(1, intensity));
  }

  public setComboTier(tier: number) {
    this.comboTier = Math.max(0, Math.min(4, Math.floor(tier)));
  }

  public getComboTier(): number {
    return this.comboTier;
  }

  public triggerComboBreakDip() {
    if (!this.ctx || !this.bgmMasterFilter) return;
    const now = this.ctx.currentTime;
    const f = this.bgmMasterFilter.frequency;
    const q = this.bgmMasterFilter.Q;
    const recoverCutoff = Math.min(1150, Math.max(600, this.activeSceneCutoff));
    // 380ms low-pass 220Hz tape-stop dip on BGM master filter that ramps back to scene cutoff
    f.cancelScheduledValues(now);
    f.setValueAtTime(Math.max(220, f.value), now);
    f.exponentialRampToValueAtTime(220, now + 0.04);
    f.setValueAtTime(220, now + 0.14);
    f.exponentialRampToValueAtTime(recoverCutoff, now + 0.38);

    q.cancelScheduledValues(now);
    q.setValueAtTime(Math.max(0.7, q.value), now);
    q.linearRampToValueAtTime(2.8, now + 0.05);
    q.linearRampToValueAtTime(0.7, now + 0.38);

    if (this.bgmMasterGain && !this.muted && !this.bgmPaused && this.bgmPreset !== 'asmr_only') {
      const g = this.bgmMasterGain.gain;
      const targetVol = Math.max(0.0001, this.bgmVolume);
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.linearRampToValueAtTime(Math.max(0.0001, targetVol * 0.48), now + 0.045);
      g.linearRampToValueAtTime(targetVol, now + 0.38);
    }
  }

  public setBgmPaused(paused: boolean) {
    if (this.bgmPaused === paused) return;
    this.bgmPaused = paused;
    if (paused) {
      this.rampBgmMasterGain(0.0001, 0.18);
      this.stopSchedulerTimer();
    } else if (this.bgmScene && !this.muted && this.bgmPreset !== 'asmr_only' && this.bgmVolume > 0) {
      const ctx = this.ensureContext();
      if (ctx) {
        this.nextNoteTime = Math.max(this.nextNoteTime, ctx.currentTime + 0.05);
        this.rampBgmMasterGain(this.bgmVolume, 0.18);
        this.startSchedulerLoop();
      }
    }
  }

  public stopBgm() {
    this.bgmScene = null;
    this.rampBgmMasterGain(0.0001, 0.18);
    this.stopSchedulerTimer();
  }

  private stopSchedulerTimer() {
    if (this.schedulerIntervalId !== null) {
      clearInterval(this.schedulerIntervalId);
      this.schedulerIntervalId = null;
    }
  }

  private startSchedulerLoop() {
    this.stopSchedulerTimer();
    if (
      typeof window === 'undefined' ||
      this.muted ||
      this.bgmPaused ||
      this.bgmPreset === 'asmr_only' ||
      this.bgmVolume <= 0 ||
      !this.bgmScene
    ) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.nextNoteTime < ctx.currentTime) {
      this.nextNoteTime = ctx.currentTime + 0.04;
    }

    this.schedulerIntervalId = setInterval(() => {
      this.runLookaheadScheduler();
    }, LOOKAHEAD_MS);

    this.runLookaheadScheduler();
  }

  private runLookaheadScheduler() {
    if (
      this.muted ||
      this.bgmPaused ||
      this.bgmPreset === 'asmr_only' ||
      this.bgmVolume <= 0 ||
      !this.bgmScene
    ) {
      this.stopSchedulerTimer();
      return;
    }

    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !Number.isFinite(ctx.currentTime)) return;

    // Catch up cleanly if the browser tab was throttled or nextNoteTime was invalid
    if (!Number.isFinite(this.nextNoteTime) || this.nextNoteTime < ctx.currentTime - 0.25) {
      this.nextNoteTime = ctx.currentTime + 0.03;
    }

    const scene = this.bgmScene;
    const preset = this.bgmPreset;
    const bpm = getSceneBpm(scene, preset, this.bgmIntensity);
    const safeBpm = Number.isFinite(bpm) && bpm > 20 ? bpm : 100;
    const sixteenthSec = 60 / safeBpm / 4;

    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleBgmStep(scene, this.bgmStep, this.nextNoteTime, sixteenthSec);

      // Genre-authentic rhythmic feel: gentle swing for Lo-Fi / Jazz / Bossa; straight grid for Breakbeat / Arcade / Synthwave
      const isSwung =
        (preset === 'lofi_warnet' && (scene === 'menu' || scene === 'shop' || scene === 'battle_kroco')) ||
        preset === 'chiptune_jazz';
      const swingFactor = isSwung ? (this.bgmStep % 2 === 0 ? 1.13 : 0.87) : 1.0;

      this.nextNoteTime += sixteenthSec * swingFactor;
      if (this.bgmStep + 1 >= SONG_TOTAL_STEPS) {
        this.bgmStep = 0;
        this.loopCycle += 1;
      } else {
        this.bgmStep += 1;
      }
    }
  }

  private scheduleBgmStep(
    scene: BgmScene,
    step: number,
    when: number,
    sixteenthSec: number
  ) {
    if (!this.ctx || this.ctx.state !== 'running' || this.bgmPreset === 'asmr_only') return;
    const ctx = this.ctx;
    const out = this.getBgmOutputNode(ctx);
    const preset = this.bgmPreset;

    const bar16 = Math.floor(step / 16) % 16;
    const stepInBar = step % 16;
    const phraseIdx = bar16 % 4;
    // Song Form: 0-3 = A, 4-7 = A', 8-11 = B (Bridge), 12-15 = Turnaround & Climax
    const section: 'A' | 'A_PRIME' | 'B' | 'TURN' =
      bar16 < 4 ? 'A' : bar16 < 8 ? 'A_PRIME' : bar16 < 12 ? 'B' : 'TURN';
    const altCycle = this.loopCycle % 2 === 1;
    const isBar7Fill = bar16 === 7 && stepInBar >= 12;
    const isBar15Fill = bar16 === 15 && stepInBar >= 12;

    const barsA = getSceneBars(scene);
    const barsB = getSceneBridgeBars(scene);
    const bar = section === 'B' ? barsB[phraseIdx] : barsA[phraseIdx];

    // Keep melodic BGM sculpted cleanly below 1.15 kHz so 1.5–4 kHz mechanical switches always pop
    const sceneCutoff = getSceneCutoff(scene);
    const sectionLift = section === 'TURN' ? 60 : section === 'A_PRIME' ? 30 : 0;
    const comboLift = this.comboTier >= 4 ? 90 : this.comboTier >= 2 ? 45 : 0;
    const dynCutoff = Math.min(1150, sceneCutoff + sectionLift + comboLift);

    // Timbre adaptation per preset
    const chordWave: OscillatorType =
      preset === 'arcade_16bit' || preset === 'chiptune_jazz'
        ? 'triangle'
        : preset === 'synthwave_cyber'
        ? 'sawtooth'
        : 'sine';
    const bassWave: OscillatorType =
      preset === 'arcade_16bit' || preset === 'chiptune_jazz'
        ? 'triangle'
        : preset === 'synthwave_cyber'
        ? 'sawtooth'
        : 'sine';
    const leadWave: OscillatorType =
      preset === 'arcade_16bit' || preset === 'chiptune_jazz'
        ? 'square'
        : preset === 'synthwave_cyber'
        ? 'sawtooth'
        : preset === 'cyber_breakbeat'
        ? 'triangle'
        : scene === 'battle_boss'
        ? 'triangle'
        : 'sine';
    const detuneAmount =
      preset === 'synthwave_cyber'
        ? 8
        : preset === 'cyber_breakbeat'
        ? 6
        : preset === 'lofi_warnet' || preset === 'bossa_workshop'
        ? 4
        : 3;

    const triggerTone = (
      freq: number,
      type: OscillatorType,
      vol: number,
      dur: number,
      detuneCents = 0,
      cutoff = dynCutoff
    ) => {
      if (
        !Number.isFinite(freq) ||
        freq <= 0 ||
        !Number.isFinite(when) ||
        !Number.isFinite(dur) ||
        dur <= 0
      ) {
        return;
      }
      const clampedFreq = Math.max(20, Math.min(freq, 990));
      const safeCutoff = Number.isFinite(cutoff) ? cutoff : 900;
      const clampedCutoff = Math.max(80, Math.min(1150, safeCutoff));
      const safeVol = Number.isFinite(vol) ? vol : 0.0005;
      const scaledVol = Math.max(0.0005, safeVol);
      const safeDetune = Number.isFinite(detuneCents) ? detuneCents : 0;
      const safeWhen = Math.max(ctx.currentTime, when);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clampedCutoff, safeWhen);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, safeWhen);
      gain.gain.linearRampToValueAtTime(scaledVol, safeWhen + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0006, safeWhen + Math.max(0.04, dur));

      const oscA = ctx.createOscillator();
      oscA.type = type;
      oscA.frequency.setValueAtTime(clampedFreq, safeWhen);
      if (safeDetune !== 0) oscA.detune.setValueAtTime(-safeDetune, safeWhen);
      oscA.connect(lp);
      oscA.start(safeWhen);
      oscA.stop(safeWhen + dur + 0.03);

      if (safeDetune !== 0) {
        const oscB = ctx.createOscillator();
        oscB.type = type;
        oscB.frequency.setValueAtTime(clampedFreq, safeWhen);
        oscB.detune.setValueAtTime(safeDetune, safeWhen);
        oscB.connect(lp);
        oscB.start(safeWhen);
        oscB.stop(safeWhen + dur + 0.03);
      }

      lp.connect(gain);
      gain.connect(out);
    };

    // Crisp FM-style lead pluck (2-op sine->carrier) for cyber_breakbeat & high-tier accents
    const triggerFmLead = (freq: number, vol: number, dur: number, modIndex = 2.2) => {
      if (
        !Number.isFinite(freq) ||
        freq <= 0 ||
        !Number.isFinite(when) ||
        !Number.isFinite(dur) ||
        !Number.isFinite(vol)
      ) {
        return;
      }
      const clampedFreq = Math.min(freq, 960);
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(clampedFreq, when);
      mod.type = 'triangle';
      mod.frequency.setValueAtTime(clampedFreq * 2, when);
      modGain.gain.setValueAtTime(clampedFreq * modIndex * 0.45, when);
      modGain.gain.exponentialRampToValueAtTime(12, when + Math.max(0.05, dur * 0.7));

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(1140, dynCutoff), when);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(Math.max(0.0005, vol), when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0006, when + Math.max(0.05, dur));

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(lp);
      lp.connect(gain);
      gain.connect(out);
      mod.start(when);
      carrier.start(when);
      mod.stop(when + dur + 0.03);
      carrier.stop(when + dur + 0.03);
    };

    const triggerKick = (punchVol: number, startHz: number, dur = 0.12) => {
      if (
        !Number.isFinite(punchVol) ||
        !Number.isFinite(startHz) ||
        startHz <= 0 ||
        !Number.isFinite(when) ||
        !Number.isFinite(dur)
      ) {
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, when);
      osc.frequency.exponentialRampToValueAtTime(42, when + dur);
      gain.gain.setValueAtTime(Math.max(0.0005, punchVol), when);
      gain.gain.exponentialRampToValueAtTime(0.0007, when + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(when);
      osc.stop(when + dur + 0.02);
    };

    const triggerTom = (pitchHz: number, vol: number, dur = 0.1) => {
      if (
        !Number.isFinite(pitchHz) ||
        pitchHz <= 0 ||
        !Number.isFinite(vol) ||
        !Number.isFinite(when) ||
        !Number.isFinite(dur)
      ) {
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitchHz, when);
      osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.56, when + dur);
      gain.gain.setValueAtTime(Math.max(0.0005, vol), when);
      gain.gain.exponentialRampToValueAtTime(0.0006, when + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(when);
      osc.stop(when + dur + 0.02);
    };

    const triggerNoisePerc = (
      vol: number,
      filterType: BiquadFilterType,
      freq: number,
      dur: number,
      q = 1.0
    ) => {
      if (
        !this.noiseBuffer ||
        !Number.isFinite(vol) ||
        !Number.isFinite(freq) ||
        !Number.isFinite(when) ||
        !Number.isFinite(dur) ||
        !Number.isFinite(q)
      ) {
        return;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.frequency.setValueAtTime(Math.max(60, Math.min(1150, freq)), when);
      filt.Q.setValueAtTime(Math.max(0.1, q), when);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(Math.max(0.0005, vol), when);
      nGain.gain.exponentialRampToValueAtTime(0.0006, when + dur);
      noise.connect(filt);
      filt.connect(nGain);
      nGain.connect(out);
      noise.start(when);
      noise.stop(when + dur + 0.02);
    };

    // Soft filtered crash cymbal on Bar 0 beat 1 of looping cycles
    if (bar16 === 0 && stepInBar === 0 && this.loopCycle > 0) {
      triggerNoisePerc(0.018, 'bandpass', 1100, 0.21, 0.75);
      triggerTone(bar.bass * 2, 'triangle', 0.016, sixteenthSec * 6, 4, 920);
    }

    // Shared musical fill helpers: Bar 7 -> Section B, Bar 15 -> Turnaround crash
    if (isBar7Fill) {
      const fillPitch = [220, 195, 175, 155][stepInBar - 12];
      triggerTom(fillPitch, 0.022, 0.085);
      if (stepInBar === 14 || stepInBar === 15) {
        triggerNoisePerc(0.018, 'bandpass', 1060, 0.055, 1.0);
      }
    } else if (isBar15Fill) {
      const tomPitch = [260, 220, 185, 150][stepInBar - 12];
      triggerTom(tomPitch, 0.028, 0.095);
      triggerNoisePerc(stepInBar >= 14 ? 0.026 : 0.019, 'bandpass', 1120, 0.06, 0.9);
      if (stepInBar === 15) {
        triggerKick(0.055, 145, 0.09);
      }
    }

    // ── GENRE A: Breakbeat Bengkel (cyber_breakbeat — 134 BPM syncopated breakbeat + sub-bass + FM lead) ──
    if (preset === 'cyber_breakbeat') {
      // Deep sub-bass following syncopated breakbeat pocket
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || (section !== 'A' && stepInBar === 14)) {
        const oct = section === 'A_PRIME' && stepInBar === 10 ? 2.0 : section === 'TURN' && stepInBar === 14 ? 1.5 : 1.0;
        triggerTone(bar.bass * oct, 'sine', 0.048, sixteenthSec * 2.2, 0, 320);
      }
      if (stepInBar === 0 || stepInBar === 8 || (section === 'B' && stepInBar === 12)) {
        bar.chord.forEach((hz) => triggerTone(hz, 'triangle', 0.012, sixteenthSec * 3.2, 6, 860));
      }
      // FM-style lead melody with loopCycle ornament
      const leadRaw = bar.lead[stepInBar];
      const leadHz =
        leadRaw > 0 && altCycle && stepInBar === 14 ? leadRaw * 1.122 : leadRaw;
      if (leadHz > 0) {
        triggerFmLead(leadHz, section === 'TURN' ? 0.021 : 0.018, sixteenthSec * 1.9, section === 'B' ? 1.7 : 2.3);
        if (section === 'A_PRIME' || section === 'TURN') {
          triggerTone(leadHz * 1.5, 'sine', 0.008, sixteenthSec * 1.3, 3, 1120);
        }
      }
      // High-sparkle arp density in A' / B / comboTier >= 2
      if (
        (section === 'A_PRIME' && stepInBar % 2 === 1) ||
        (section === 'TURN' && stepInBar % 2 === 0) ||
        (this.comboTier >= 2 && stepInBar % 2 === 1)
      ) {
        const arpHz = bar.arp[(stepInBar + phraseIdx) % bar.arp.length];
        triggerTone(arpHz, 'triangle', this.comboTier >= 2 ? 0.012 : 0.009, sixteenthSec * 0.9, 4, 1080);
      }
      // Authentic syncopated breakbeat kick & snare (Amen-inspired)
      if (stepInBar === 0 || stepInBar === 10 || (section !== 'A' && stepInBar === 2)) {
        triggerKick(0.058, 148, 0.11);
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 4 || stepInBar === 12 || stepInBar === 7 || (section === 'TURN' && stepInBar === 15))) {
        const ghost = stepInBar === 7 || stepInBar === 15;
        triggerNoisePerc(ghost ? 0.012 : 0.024, 'bandpass', ghost ? 980 : 1090, ghost ? 0.04 : 0.075, 1.0);
        if (!ghost) triggerTone(205, 'triangle', 0.018, 0.05, 0, 740);
      }
      if (stepInBar % 2 === 1 || this.comboTier >= 2) {
        triggerNoisePerc(this.comboTier >= 4 ? 0.012 : 0.008, 'bandpass', 1130, 0.022, 1.5);
      }
      return;
    }

    // ── GENRE B: Bossa Kafe Santai (bossa_workshop — 96 BPM syncopated comping + walking root-fifth bass) ──
    if (preset === 'bossa_workshop') {
      // Classic Bossa Nova clave chord comping (0, 3, 6, 10, 12)
      const isBossaComp =
        stepInBar === 0 ||
        stepInBar === 3 ||
        stepInBar === 6 ||
        stepInBar === 10 ||
        (section !== 'A' && stepInBar === 12);
      if (isBossaComp) {
        bar.chord.forEach((hz) => {
          triggerTone(hz, 'sine', 0.014, sixteenthSec * 2.4, 3, Math.min(820, dynCutoff));
        });
      }
      // Walking root-fifth acoustic bassline (beat 1 root, beat 3 fifth, pickup in A'/TURN)
      if (stepInBar === 0) {
        triggerTone(bar.bass, 'sine', 0.036, sixteenthSec * 4.5, 0, 380);
      } else if (stepInBar === 8) {
        const fifthMult = section === 'B' ? 1.335 : 1.498;
        triggerTone(bar.bass * fifthMult, 'sine', 0.034, sixteenthSec * 4.0, 0, 400);
      } else if ((section === 'A_PRIME' || section === 'TURN') && stepInBar === 14) {
        triggerTone(bar.bass * (altCycle ? 1.122 : 1.25), 'sine', 0.024, sixteenthSec * 2.0, 0, 390);
      }
      // Warm nylon-guitar style melody + harmonic 3rd in A'
      const bossaLead = bar.lead[stepInBar];
      if (bossaLead > 0) {
        triggerTone(bossaLead, 'triangle', 0.015, sixteenthSec * 2.6, 2, Math.min(920, dynCutoff));
        if (section === 'A_PRIME' || section === 'TURN') {
          triggerTone(bossaLead * 1.25, 'sine', 0.008, sixteenthSec * 1.8, 2, 1020);
        }
      }
      if (this.comboTier >= 2 && stepInBar % 2 === 1) {
        const arpHz = bar.arp[stepInBar % bar.arp.length];
        triggerTone(arpHz, 'sine', 0.009, sixteenthSec * 1.1, 2, 1060);
      }
      // Soft Bossa rim-click & shaker groove
      if (stepInBar === 0 || stepInBar === 8) {
        triggerKick(0.032, 108, 0.12);
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 10 || stepInBar === 13)) {
        triggerNoisePerc(0.009, 'bandpass', 940, 0.024, 2.6);
      }
      if (this.comboTier >= 2 && stepInBar % 2 === 0) {
        triggerNoisePerc(0.006, 'bandpass', 1100, 0.02, 1.8);
      }
      return;
    }

    // ── GENRE C: Jazz Fusion 8-Bit (chiptune_jazz — 118 BPM slap-triangle bass + 7th/9th chiptune riffs) ──
    if (preset === 'chiptune_jazz') {
      // Bouncy slap-triangle bassline with chromatic octaves
      const bassStep =
        stepInBar === 0 ||
        stepInBar === 3 ||
        stepInBar === 6 ||
        stepInBar === 8 ||
        stepInBar === 11 ||
        stepInBar === 14;
      if (bassStep) {
        const mult =
          stepInBar === 6
            ? 1.498
            : stepInBar === 11
            ? section === 'B'
              ? 1.782
              : 2.0
            : stepInBar === 14
            ? 1.25
            : 1.0;
        triggerTone(bar.bass * mult, 'triangle', 0.038, sixteenthSec * 1.35, 0, 620);
      }
      // Extended 7th/9th jazz stab chords
      if (stepInBar === 0 || stepInBar === 6 || (section !== 'A' && stepInBar === 12)) {
        bar.chord.forEach((hz) => triggerTone(hz, 'triangle', 0.013, sixteenthSec * 2.1, 3, dynCutoff));
        if (bar.chord[0]) {
          // Jazzy 9th shimmer note capped below 1kHz
          triggerTone(Math.min(920, bar.chord[0] * 2.245), 'sine', 0.008, sixteenthSec * 1.8, 2, 1080);
        }
      }
      // Syncopated 8-bit jazz riffing
      const jazzLead = bar.lead[stepInBar];
      if (jazzLead > 0) {
        const riffMult = altCycle && section === 'TURN' && stepInBar === 8 ? 1.122 : 1.0;
        triggerTone(jazzLead * riffMult, 'square', 0.013, sixteenthSec * 1.5, 2, Math.min(1080, dynCutoff));
        if (section === 'A_PRIME' || this.comboTier >= 2) {
          triggerTone(jazzLead * 1.5, 'triangle', 0.008, sixteenthSec * 1.1, 3, 1120);
        }
      }
      if (section !== 'A' && stepInBar % 2 === 1) {
        const arpHz = bar.arp[(stepInBar + bar16) % bar.arp.length];
        triggerTone(arpHz, 'triangle', this.comboTier >= 2 ? 0.012 : 0.009, sixteenthSec * 0.9, 3, 1060);
      }
      // Tight jazz-fusion drums
      if (stepInBar === 0 || stepInBar === 8 || stepInBar === 10) {
        triggerKick(0.048, 134, 0.1);
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 4 || stepInBar === 12)) {
        triggerNoisePerc(0.019, 'bandpass', 1050, 0.058, 1.1);
        triggerTone(198, 'triangle', 0.014, 0.045, 0, 720);
      }
      if (stepInBar % 2 === 0 || this.comboTier >= 2) {
        triggerNoisePerc(this.comboTier >= 4 ? 0.012 : 0.007, 'bandpass', 1120, 0.022, 1.6);
      }
      return;
    }

    // ── 1. MENU: Warm welcoming Major-7th theme (A-A'-B-Turnaround) ──
    if (scene === 'menu') {
      if (stepInBar === 0) {
        bar.chord.forEach((hz) => {
          triggerTone(hz, chordWave, 0.017, sixteenthSec * 12, detuneAmount, 820 + sectionLift);
        });
      }
      if (stepInBar === 0 || stepInBar === 8 || (section === 'A_PRIME' && stepInBar === 12)) {
        const oct = section === 'A_PRIME' && stepInBar === 12 ? 2.0 : 1.0;
        triggerTone(bar.bass * oct, bassWave, 0.03, sixteenthSec * 4, 0, 420);
      }
      if (stepInBar % 2 === 0 || (section !== 'A' && stepInBar % 4 === 3)) {
        const arpHz = bar.arp[(stepInBar + phraseIdx) % bar.arp.length];
        triggerTone(arpHz, preset === 'arcade_16bit' ? 'triangle' : 'sine', 0.012, sixteenthSec * 2.2, 3, 880);
      }
      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0) {
        triggerTone(leadHz, leadWave, 0.016, sixteenthSec * 3, detuneAmount, 920);
        if (section === 'A_PRIME' || (altCycle && section === 'TURN')) {
          triggerTone(leadHz * 1.25, 'sine', 0.008, sixteenthSec * 2.0, 2, 980);
        }
      }
      if (stepInBar % 4 === 2) {
        triggerNoisePerc(0.005, 'bandpass', 950, 0.03, 1.2);
      }
      return;
    }

    // ── 2. SHOP: Cozy "Workshop Lounge" groove (A-A'-B-Turnaround) ──
    if (scene === 'shop') {
      if (stepInBar === 0 || stepInBar === 10) {
        const dur = stepInBar === 0 ? sixteenthSec * 7 : sixteenthSec * 4;
        bar.chord.forEach((hz) => {
          triggerTone(hz, chordWave, 0.014, dur, 4, 580 + sectionLift * 0.6);
        });
      }
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
        const mult = stepInBar === 10 ? 1.5 : stepInBar === 14 ? (section === 'A_PRIME' ? 2.0 : 1.25) : 1.0;
        triggerTone(bar.bass * mult, 'sine', 0.032, sixteenthSec * 2.4, 0, 380);
      }
      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0) {
        triggerTone(leadHz, preset === 'arcade_16bit' ? 'triangle' : 'sine', 0.015, sixteenthSec * 3.2, 4, 640);
        if (section === 'B' || altCycle) {
          triggerTone(leadHz * 1.5, 'sine', 0.006, sixteenthSec * 2.2, 2, 720);
        }
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 4 || stepInBar === 12)) {
        triggerNoisePerc(0.008, 'bandpass', 880, 0.045, 1.4);
      }
      return;
    }

    // ── 2B. PRACTICE: Focused 104 BPM Lo-Fi marimba & electric-piano groove ──
    if (scene === 'practice') {
      if (stepInBar === 0 || stepInBar === 8) {
        bar.chord.forEach((hz) => {
          triggerTone(hz, 'sine', 0.014, sixteenthSec * 6.5, 3, 680 + sectionLift * 0.8);
        });
      }
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
        const oct = section === 'A_PRIME' && stepInBar === 10 ? 2.0 : 1.0;
        triggerTone(bar.bass * oct, 'triangle', 0.028, sixteenthSec * 2.8, 0, 400);
      }
      if (stepInBar % 4 === 2 || (section !== 'A' && stepInBar === 15)) {
        const arpIdx = (Math.floor(stepInBar / 2) + phraseIdx) % bar.arp.length;
        const arpHz = bar.arp[arpIdx];
        triggerTone(arpHz, 'sine', 0.013, sixteenthSec * 2.2, 2, 760);
      }
      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0) {
        triggerTone(leadHz, 'triangle', 0.014, sixteenthSec * 2.1, 2, 780);
      }
      if (stepInBar % 4 === 2) {
        triggerNoisePerc(0.005, 'bandpass', 940, 0.026, 1.5);
      }
      return;
    }

    // ── 3. FACEOFF: Rising 124 BPM tension pulse + snare build-up ──
    if (scene === 'faceoff') {
      if (stepInBar % 2 === 0) {
        const oct = section !== 'A' && stepInBar % 4 === 2 ? 2.0 : 1.0;
        triggerTone(bar.bass * oct, bassWave, 0.038, sixteenthSec * 1.4, 0, 640);
      }
      if (stepInBar === 0 || stepInBar === 8) {
        bar.chord.forEach((hz) => triggerTone(hz, chordWave, 0.015, sixteenthSec * 4, detuneAmount, 900));
      }
      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0) {
        triggerTone(leadHz, leadWave, 0.02, sixteenthSec * 2, detuneAmount, 1060);
      }
      if (stepInBar % 4 === 0) {
        triggerKick(0.052, 130, 0.1);
      }
      if (
        !isBar7Fill &&
        !isBar15Fill &&
        ((phraseIdx >= 2 && stepInBar % 2 === 0) ||
          (section === 'TURN' && stepInBar >= 8) ||
          stepInBar === 4 ||
          stepInBar === 12)
      ) {
        const rollVol = section === 'TURN' && stepInBar >= 8 ? 0.022 : 0.014;
        triggerNoisePerc(rollVol, 'bandpass', 1050, 0.055, 1.1);
      }
      return;
    }

    // ── 4. BATTLE KROCO: Upbeat arcade groove (A-A'-B-Turnaround) ──
    if (scene === 'battle_kroco') {
      if (stepInBar % 2 === 0) {
        const oct =
          stepInBar % 4 === 2 && (section !== 'A' || phraseIdx >= 2) ? 2.0 : 1.0;
        triggerTone(bar.bass * oct, bassWave, 0.036, sixteenthSec * 1.6, 0, 620);
      }
      if (stepInBar === 0 || stepInBar === 6) {
        bar.chord.forEach((hz) => triggerTone(hz, chordWave, 0.014, sixteenthSec * 3.5, detuneAmount, dynCutoff));
      }
      if (
        (stepInBar % 2 === 1 && (this.bgmIntensity > 0.45 || section !== 'A' || this.comboTier >= 2)) ||
        (section === 'TURN' && stepInBar % 2 === 0)
      ) {
        const arpHz = bar.arp[(stepInBar + phraseIdx) % bar.arp.length];
        triggerTone(arpHz, chordWave, this.comboTier >= 2 ? 0.014 : 0.011, sixteenthSec * 1.2, 3, Math.min(1120, dynCutoff));
      }
      const leadRaw = bar.lead[stepInBar];
      const leadHz = leadRaw > 0 && altCycle && section === 'A_PRIME' && stepInBar === 14 ? leadRaw * 1.122 : leadRaw;
      if (leadHz > 0) {
        triggerTone(leadHz, leadWave, 0.019, sixteenthSec * 1.9, detuneAmount, Math.min(1120, dynCutoff));
        if (section === 'A_PRIME' || section === 'TURN' || this.comboTier >= 2) {
          triggerTone(leadHz * 1.5, 'triangle', 0.009, sixteenthSec * 1.4, 4, 1140);
        }
        if (this.comboTier >= 4) {
          triggerTone(leadHz * 2, 'sine', 0.009, sixteenthSec * 1.2, 6, 1150);
        }
      }
      if (stepInBar === 0 || stepInBar === 8 || stepInBar === 10) {
        triggerKick(0.05, 132, 0.11);
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 4 || stepInBar === 12)) {
        triggerTone(210, 'triangle', 0.018, 0.05, 0, 720);
        triggerNoisePerc(0.018, 'bandpass', 1020, 0.06, 1.0);
      }
      if (this.comboTier >= 2 && stepInBar % 2 === 1) {
        triggerNoisePerc(this.comboTier >= 4 ? 0.012 : 0.008, 'bandpass', 1120, 0.022, 1.5);
      }
      return;
    }

    // ── 5. BATTLE ELITE: Driving tactical groove (A-A'-B-Turnaround) ──
    if (scene === 'battle_elite') {
      const bassAccent = stepInBar % 4 === 0;
      const bounceOct = section === 'A_PRIME' || section === 'TURN' ? (stepInBar % 4 === 2 ? 2.0 : 1.0) : 1.0;
      triggerTone(
        bar.bass * bounceOct,
        bassWave,
        bassAccent ? 0.042 : 0.026,
        sixteenthSec * 0.9,
        0,
        bassAccent ? 720 : 500
      );
      if (stepInBar === 0 || stepInBar === 8) {
        bar.chord.forEach((hz) => triggerTone(hz, chordWave, 0.014, sixteenthSec * 4, detuneAmount, dynCutoff));
      }
      const arpHz = bar.arp[(stepInBar + bar16) % bar.arp.length];
      triggerTone(
        arpHz,
        preset === 'arcade_16bit' ? 'square' : 'triangle',
        this.comboTier >= 2 ? 0.015 : 0.011,
        sixteenthSec * 0.9,
        4,
        Math.min(1120, dynCutoff)
      );

      const leadRaw = bar.lead[stepInBar];
      const leadHz = leadRaw > 0 && altCycle && stepInBar === 12 ? leadRaw * 1.122 : leadRaw;
      if (leadHz > 0) {
        triggerTone(leadHz, leadWave, 0.02, sixteenthSec * 1.7, detuneAmount, Math.min(1120, dynCutoff));
        if (section === 'A_PRIME' || section === 'TURN' || this.comboTier >= 2) {
          triggerTone(leadHz * 1.5, 'triangle', 0.01, sixteenthSec * 1.35, 5, 1140);
        }
        if (this.comboTier >= 4) {
          triggerTone(leadHz * 2, 'sine', 0.01, sixteenthSec * 1.15, 7, 1150);
        }
      }
      if (stepInBar % 4 === 0 || stepInBar === 14) {
        triggerKick(0.056, 138, 0.1);
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 4 || stepInBar === 12)) {
        triggerTone(195, 'triangle', 0.02, 0.065, 0, 740);
        triggerNoisePerc(0.022, 'bandpass', 1080, 0.075, 0.95);
      }
      if (stepInBar % 2 === 1 || (section === 'TURN' && this.comboTier >= 2)) {
        triggerNoisePerc(this.comboTier >= 4 ? 0.014 : 0.01, 'bandpass', 1140, 0.024, 1.6);
      }
      return;
    }

    // ── 6. BATTLE BOSS: Dramatic Phrygian / Harmonic Minor (A-A'-B-Turnaround) ──
    if (scene === 'battle_boss') {
      const isDouble =
        stepInBar === 0 ||
        stepInBar === 2 ||
        stepInBar === 6 ||
        stepInBar === 8 ||
        stepInBar === 10 ||
        stepInBar === 14;
      triggerTone(
        bar.bass * (stepInBar % 4 === 3 && section !== 'A' ? 2.0 : 1.0),
        preset === 'lofi_warnet' ? 'sawtooth' : bassWave,
        isDouble ? 0.046 : 0.028,
        sixteenthSec * 0.9,
        4,
        780
      );
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
        bar.chord.forEach((hz) =>
          triggerTone(hz, preset === 'lofi_warnet' ? 'sawtooth' : chordWave, 0.016, sixteenthSec * 3.5, 9, 980)
        );
      }
      const arpHz = bar.arp[(stepInBar + phraseIdx) % bar.arp.length];
      triggerTone(arpHz, 'square', this.comboTier >= 2 ? 0.016 : 0.012, sixteenthSec * 0.85, 5, 1080);

      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0) {
        triggerTone(leadHz, preset === 'lofi_warnet' ? 'sawtooth' : leadWave, 0.022, sixteenthSec * 1.8, 8, 1120);
        triggerTone(leadHz * 0.5, 'triangle', 0.014, sixteenthSec * 1.8, 0, 880);
        if (section === 'A_PRIME' || section === 'TURN' || this.comboTier >= 2) {
          triggerTone(leadHz * 1.5, 'sawtooth', 0.009, sixteenthSec * 1.3, 6, 1140);
        }
        if (this.comboTier >= 4) {
          triggerTone(leadHz * 2, 'triangle', 0.01, sixteenthSec * 1.15, 7, 1150);
        }
      }
      if (isDouble) {
        triggerKick(0.064, 152, 0.095);
      }
      if (!isBar7Fill && !isBar15Fill && (stepInBar === 4 || stepInBar === 12)) {
        triggerTone(215, 'triangle', 0.024, 0.075, 0, 780);
        triggerNoisePerc(0.026, 'bandpass', 1120, 0.085, 0.9);
      }
      if (stepInBar % 2 === 1) {
        triggerNoisePerc(this.comboTier >= 4 ? 0.016 : 0.012, 'bandpass', 1140, 0.026, 1.4);
      }
      return;
    }

    // ── 7. VICTORY / DEFEAT soft ambient continuation ──
    if (stepInBar === 0) {
      bar.chord.forEach((hz) => triggerTone(hz, 'sine', 0.014, sixteenthSec * 10, 4, 780));
    }
    const endLead = bar.lead[stepInBar];
    if (endLead > 0) {
      triggerTone(endLead, 'triangle', 0.014, sixteenthSec * 3, 3, 860);
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
        comp.knee.setValueAtTime(18, this.ctx.currentTime);
        comp.ratio.setValueAtTime(6, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
        comp.release.setValueAtTime(0.15, this.ctx.currentTime);
        comp.connect(this.ctx.destination);
        this.compressor = comp;
      }
      const bgmGain = this.ctx.createGain();
      bgmGain.gain.setValueAtTime(
        this.muted || this.bgmPaused || this.bgmPreset === 'asmr_only' ? 0.0001 : Math.max(0.0001, this.bgmVolume),
        this.ctx.currentTime
      );
      const bgmFilter = this.ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.setValueAtTime(18000, this.ctx.currentTime);
      bgmFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);
      bgmGain.connect(bgmFilter);
      bgmFilter.connect(this.compressor || this.ctx.destination);
      this.bgmMasterGain = bgmGain;
      this.bgmMasterFilter = bgmFilter;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.22);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (ctx && this.bgmScene && !this.bgmPaused && !this.schedulerIntervalId && !this.muted) {
      this.rampBgmMasterGain(this.bgmVolume, 0.18);
      this.startSchedulerLoop();
    }
  }

  // ===========================================================================
  // TACTILE SFX & SIGNATURE ULTIMATE / RESULT STINGERS
  // ===========================================================================

  public playKeystroke(streakStep = 0, profileOverride?: SwitchSoundProfile) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const profile = profileOverride || this.switchProfile;
    const sfx = this.sfxVolume;
    // Organic ±3.5% pitch micro-variation so 90+ WPM bursts feel like real switches
    const pitchJitter = 0.965 + Math.random() * 0.07;

    // 1. Switch housing / typewriter hammer noise transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();

    if (profile === 'linear_red') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100 * pitchJitter, now);
      noiseGain.gain.setValueAtTime(0.14 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    } else if (profile === 'tactile_brown') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900 * pitchJitter, now);
      filter.Q.setValueAtTime(1.8, now);
      noiseGain.gain.setValueAtTime(0.18 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    } else if (profile === 'typewriter_classic') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2800 * pitchJitter, now);
      filter.Q.setValueAtTime(2.6, now);
      noiseGain.gain.setValueAtTime(0.28 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    } else {
      // clicky_blue
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3600 * pitchJitter, now);
      noiseGain.gain.setValueAtTime(0.22 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    }

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.getOutputNode(ctx));
    noise.start(now);
    noise.stop(now + 0.06);

    // 2. Bottom-out mechanical thock / metallic clack
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    const baseHz =
      profile === 'linear_red'
        ? 110
        : profile === 'tactile_brown'
        ? 140
        : profile === 'typewriter_classic'
        ? 240
        : 190;
    const tierStepOffset = this.comboTier * 1;
    const tierPitchMult = 1 + this.comboTier * 0.045;
    const ladderHz = PENTATONIC_HZ[(streakStep + tierStepOffset) % PENTATONIC_HZ.length];
    const blendedHz =
      (profile === 'typewriter_classic'
        ? baseHz * (1 + this.comboTier * 0.025)
        : (baseHz * 0.72 + ladderHz * 0.28) * tierPitchMult) * pitchJitter;

    osc.type =
      profile === 'typewriter_classic'
        ? 'square'
        : profile === 'clicky_blue'
        ? 'triangle'
        : 'sine';
    osc.frequency.setValueAtTime(blendedHz * 1.18, now);
    osc.frequency.exponentialRampToValueAtTime(baseHz * 0.55 * pitchJitter, now + 0.05);

    oscGain.gain.setValueAtTime((profile === 'typewriter_classic' ? 0.14 : 0.16) * sfx, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.054);

    osc.connect(oscGain);
    oscGain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.062);

    // 3. Subtle rising harmonic chime on high combo tiers (6x+ and 15x+)
    if (this.comboTier >= 2) {
      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = this.comboTier >= 4 ? 'triangle' : 'sine';
      const chimeHz = ladderHz * (this.comboTier >= 4 ? 3.0 : 2.0) * pitchJitter;
      chime.frequency.setValueAtTime(chimeHz, now);
      cGain.gain.setValueAtTime((this.comboTier >= 4 ? 0.06 : 0.038) * sfx, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      chime.connect(cGain);
      cGain.connect(this.getOutputNode(ctx));
      chime.start(now);
      chime.stop(now + 0.072);
    }
  }

  public playCarriageDing() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [1567.98, 3135.96].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime((idx === 0 ? 0.18 : 0.07) * sfx, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  public playTypo() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.setValueAtTime(48, now + 0.05);
    gain.gain.setValueAtTime(0.12 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playAttackLaunch(isCombo = false, skipCarriageDing = false) {
    if (this.sfxVolume <= 0) return;
    if (isCombo && !skipCarriageDing && this.switchProfile === 'typewriter_classic') {
      this.playCarriageDing();
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isCombo ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isCombo ? 220 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(isCombo ? 880 : 620, now + 0.14);
    gain.gain.setValueAtTime((isCombo ? 0.18 : 0.12) * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playHitImpact(isMega = false) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;

    // Layer 1: Sub-bass punch
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isMega ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(isMega ? 175 : 135, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + (isMega ? 0.28 : 0.14));
    gain.gain.setValueAtTime((isMega ? 0.24 : 0.16) * sfx, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isMega ? 0.3 : 0.15));
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.32);

    // Layer 2: Crisp filtered noise thwack
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(isMega ? 1650 : 1200, now);
      filt.Q.setValueAtTime(1.2, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime((isMega ? 0.22 : 0.13) * sfx, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (isMega ? 0.12 : 0.065));
      noise.connect(filt);
      filt.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.14);
    }
  }

  public playUltimateSfx(shape: KeyboardShapeId) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;

    if (shape === 'office_tkl') {
      // Crisp 4-note mechanical tactile cadence + firm punchy bottom-out
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const t0 = now + idx * 0.048;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.14 * sfx, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.15);
      });
      return;
    }

    if (shape === 'laptop_chiclet') {
      // Snappy triple scissor whoosh + airy high chime
      [680, 960, 1360].forEach((freq, idx) => {
        const t0 = now + idx * 0.04;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t0 + 0.14);
        g.gain.setValueAtTime(0.13 * sfx, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.19);
      });
      return;
    }

    if (shape === 'full_104') {
      // Heavy steel-backplate clicky surge + resonant Numpad thump
      [260, 390, 520].forEach((freq, idx) => {
        const t0 = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t0 + 0.16);
        g.gain.setValueAtTime(0.11 * sfx, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.2);
      });
      return;
    }

    if (shape === 'oled_65' || shape === 'true_split') {
      // Sweeping twin-laser beam charge + electric burst
      [340, 510].forEach((startHz, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(startHz, now);
        osc.frequency.exponentialRampToValueAtTime(startHz * 4.2, now + 0.24);
        osc.frequency.exponentialRampToValueAtTime(220 + idx * 110, now + 0.52);
        gain.gain.setValueAtTime(0.14 * sfx, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.58);
      });
      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2600, now + 0.22);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(0.24 * sfx, now + 0.24);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        noise.connect(bp);
        bp.connect(ng);
        ng.connect(out);
        noise.start(now);
        noise.stop(now + 0.58);
      }
      return;
    }

    if (shape === 'ergo_wave') {
      // Resonant sonic wave sweep + shimmer
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(196, now);
      osc.frequency.exponentialRampToValueAtTime(784, now + 0.34);
      osc.frequency.exponentialRampToValueAtTime(392, now + 0.62);
      filt.type = 'bandpass';
      filt.Q.setValueAtTime(4.5, now);
      filt.frequency.setValueAtTime(420, now);
      filt.frequency.exponentialRampToValueAtTime(2800, now + 0.32);
      gain.gain.setValueAtTime(0.2 * sfx, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.64);
      osc.connect(filt);
      filt.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.66);

      [987.77, 1318.51, 1567.98].forEach((freq, i) => {
        const sh = ctx.createOscillator();
        const sg = ctx.createGain();
        sh.type = 'sine';
        sh.frequency.setValueAtTime(freq, now + 0.16 + i * 0.055);
        sg.gain.setValueAtTime(0.1 * sfx, now + 0.16 + i * 0.055);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        sh.connect(sg);
        sg.connect(out);
        sh.start(now + 0.16 + i * 0.055);
        sh.stop(now + 0.6);
      });
      return;
    }

    if (shape === 'maltron_3d') {
      // Spinning pitch-rising whirr + heavy trackball slam
      const whirr = ctx.createOscillator();
      const wGain = ctx.createGain();
      whirr.type = 'sawtooth';
      whirr.frequency.setValueAtTime(140, now);
      whirr.frequency.exponentialRampToValueAtTime(720, now + 0.28);
      wGain.gain.setValueAtTime(0.13 * sfx, now);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      whirr.connect(wGain);
      wGain.connect(out);
      whirr.start(now);
      whirr.stop(now + 0.33);

      const slam = ctx.createOscillator();
      const sGain = ctx.createGain();
      slam.type = 'sine';
      slam.frequency.setValueAtTime(185, now + 0.28);
      slam.frequency.exponentialRampToValueAtTime(34, now + 0.65);
      sGain.gain.setValueAtTime(0.001, now);
      sGain.gain.setValueAtTime(0.28 * sfx, now + 0.28);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      slam.connect(sGain);
      sGain.connect(out);
      slam.start(now + 0.28);
      slam.stop(now + 0.7);
      return;
    }

    if (shape === 'typewriter_vintage' || shape === 'typewriter_mansion') {
      // Rapid carriage-return zip + resonant iron "TING!" bell
      for (let i = 0; i < 4; i++) {
        const t0 = now + i * 0.045;
        const clack = ctx.createOscillator();
        const cg = ctx.createGain();
        clack.type = 'square';
        clack.frequency.setValueAtTime(320 + i * 75, t0);
        cg.gain.setValueAtTime(0.11 * sfx, t0);
        cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.038);
        clack.connect(cg);
        cg.connect(out);
        clack.start(t0);
        clack.stop(t0 + 0.042);
      }
      const tingAt = now + 0.21;
      [1567.98, 2349.32, 3135.96].forEach((freq, idx) => {
        const bell = ctx.createOscillator();
        const bg = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq, tingAt);
        bg.gain.setValueAtTime((idx === 0 ? 0.22 : 0.09) * sfx, tingAt);
        bg.gain.exponentialRampToValueAtTime(0.001, tingAt + 0.52);
        bell.connect(bg);
        bg.connect(out);
        bell.start(tingAt);
        bell.stop(tingAt + 0.55);
      });
      return;
    }

    // calculator: Rapid receipt-printer burst (trrrt) + cash register "CHA-CHING!" chime
    for (let i = 0; i < 6; i++) {
      const t0 = now + i * 0.036;
      const tick = ctx.createOscillator();
      const tg = ctx.createGain();
      tick.type = 'square';
      tick.frequency.setValueAtTime(620 + (i % 2) * 180, t0);
      tg.gain.setValueAtTime(0.09 * sfx, t0);
      tg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.025);
      tick.connect(tg);
      tg.connect(out);
      tick.start(t0);
      tick.stop(t0 + 0.028);
    }
    const chingAt = now + 0.24;
    [1046.5, 1318.51, 2093.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, chingAt + (i > 0 ? 0.055 : 0));
      gain.gain.setValueAtTime(0.16 * sfx, chingAt + (i > 0 ? 0.055 : 0));
      gain.gain.exponentialRampToValueAtTime(0.001, chingAt + 0.52);
      osc.connect(gain);
      gain.connect(out);
      osc.start(chingAt + (i > 0 ? 0.055 : 0));
      osc.stop(chingAt + 0.55);
    });
  }

  public playResultStinger(won: boolean) {
    if (this.sfxVolume <= 0 && this.bgmVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const vol = Math.max(0.25, this.sfxVolume || this.bgmVolume);
    const now = ctx.currentTime;

    if (won) {
      // Crisp 1.5s victory fanfare (C5 -> E5 -> G5 -> C6 chord shimmer)
      const notes = [
        { hz: 523.25, t: 0, dur: 0.14 },
        { hz: 659.25, t: 0.11, dur: 0.14 },
        { hz: 783.99, t: 0.22, dur: 0.16 },
        { hz: 1046.5, t: 0.35, dur: 1.05 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.hz, now + n.t);
        gain.gain.setValueAtTime(0.0001, now + n.t);
        gain.gain.linearRampToValueAtTime(0.16 * vol, now + n.t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.dur + 0.04);
      });
      [523.25, 659.25, 783.99].forEach((hz) => {
        const pad = ctx.createOscillator();
        const pg = ctx.createGain();
        pad.type = 'sine';
        pad.frequency.setValueAtTime(hz, now + 0.35);
        pg.gain.setValueAtTime(0.08 * vol, now + 0.35);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
        pad.connect(pg);
        pg.connect(out);
        pad.start(now + 0.35);
        pad.stop(now + 1.5);
      });
    } else {
      // Gentle melancholic 1.5s outro stinger (A4 -> G4 -> F4 -> E4)
      const notes = [
        { hz: 440.0, t: 0, dur: 0.24 },
        { hz: 392.0, t: 0.2, dur: 0.24 },
        { hz: 349.23, t: 0.4, dur: 0.28 },
        { hz: 329.63, t: 0.62, dur: 0.85 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.hz, now + n.t);
        gain.gain.setValueAtTime(0.0001, now + n.t);
        gain.gain.linearRampToValueAtTime(0.14 * vol, now + n.t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.dur + 0.04);
      });
    }
  }

  public playGuardClank() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [340, 510].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.02);
      gain.gain.setValueAtTime(0.11 * sfx, now + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.16);
    });
  }

  public playParryRing() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [880, 1318.5, 1760].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.025);
      gain.gain.setValueAtTime(0.14 * sfx, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + idx * 0.025);
      osc.stop(now + 0.38);
    });
  }

  public playDisruptionStatic() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    noise.start(now);
    noise.stop(now + 0.17);
  }

  public playCashChime() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [784, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.13 * sfx, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.24);
    });
  }

  public playSkillTriggerChain(triggerCount: number, hasCash = false) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    const steps = Math.max(1, Math.min(8, triggerCount));
    const baseFreq = 440;

    for (let i = 0; i < steps; i++) {
      const t0 = now + i * 0.065;
      const freq = baseFreq * Math.pow(2, (i * 2) / 12);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i >= steps - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.12 * sfx, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    }

    if (hasCash) {
      const coinStart = now + steps * 0.065;
      [987.77, 1318.51].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, coinStart + idx * 0.055);
        gain.gain.setValueAtTime(0.12 * sfx, coinStart + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, coinStart + idx * 0.055 + 0.19);
        osc.connect(gain);
        gain.connect(out);
        osc.start(coinStart + idx * 0.055);
        osc.stop(coinStart + idx * 0.055 + 0.21);
      });
    }
  }

  public playGlassShatter() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [2200, 3100, 1750].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.02);
      osc.frequency.exponentialRampToValueAtTime(600, now + i * 0.02 + 0.12);
      gain.gain.setValueAtTime(0.1 * sfx, now + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.02 + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.02);
      osc.stop(now + i * 0.02 + 0.14);
    });
  }

  public playStreakMilestone(tier: number) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const now = ctx.currentTime;
    const baseMult = 1 + Math.min(4, Math.max(0, tier - 1)) * 0.18;
    const freqs = [523.25 * baseMult, 659.25 * baseMult, 783.99 * baseMult, 1046.5 * baseMult];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.14 * this.sfxVolume, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.26);
    });
  }

  public playComboShatter(lostStreak = 3) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;

    if (lostStreak >= 12) {
      // 12x+: Heavy power-down pitch drop + sub-bass thud + multi-shard crystal burst
      const dive = ctx.createOscillator();
      const diveGain = ctx.createGain();
      dive.type = 'sawtooth';
      const diveLp = ctx.createBiquadFilter();
      diveLp.type = 'lowpass';
      diveLp.frequency.setValueAtTime(1600, now);
      diveLp.frequency.exponentialRampToValueAtTime(180, now + 0.42);
      dive.frequency.setValueAtTime(520, now);
      dive.frequency.exponentialRampToValueAtTime(38, now + 0.42);
      diveGain.gain.setValueAtTime(0.22 * sfx, now);
      diveGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      dive.connect(diveLp);
      diveLp.connect(diveGain);
      diveGain.connect(out);
      dive.start(now);
      dive.stop(now + 0.47);

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(145, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.36);
      subGain.gain.setValueAtTime(0.32 * sfx, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      sub.connect(subGain);
      subGain.connect(out);
      sub.start(now);
      sub.stop(now + 0.4);

      [2850, 2240, 1890, 3420, 1520].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + i * 0.022;
        osc.type = i % 2 === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 0.25), t0 + 0.22);
        gain.gain.setValueAtTime(0.11 * sfx, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      });

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.setValueAtTime(1800, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.26 * sfx, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(out);
        noise.start(now);
        noise.stop(now + 0.2);
      }
      return;
    }

    if (lostStreak >= 6) {
      // 6–11x: Multi-layer glass shatter + descending crackle
      [520, 360, 220].forEach((startHz, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 2 ? 'sawtooth' : 'triangle';
        const t0 = now + idx * 0.038;
        osc.frequency.setValueAtTime(startHz, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(52, startHz * 0.28), t0 + 0.22);
        gain.gain.setValueAtTime(0.16 * sfx, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.25);
      });
      [2600, 1980, 3150].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + i * 0.025;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(480, t0 + 0.16);
        gain.gain.setValueAtTime(0.09 * sfx, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.19);
      });
      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2200, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22 * sfx, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(out);
        noise.start(now);
        noise.stop(now + 0.15);
      }
      return;
    }

    // 3–5x: Sharp glitch crack
    [420, 295].forEach((startHz, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 1 ? 'square' : 'triangle';
      const t0 = now + idx * 0.032;
      osc.frequency.setValueAtTime(startHz, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(60, startHz * 0.32), t0 + 0.14);
      gain.gain.setValueAtTime(0.14 * sfx, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.17);
    });

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1500, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18 * sfx, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.1);
    }
  }

  public playMatchFound() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [523.25, 659.25, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.16 * sfx, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.25);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.27);
    });
  }

  public playCountdownTick(isFinal = false) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    if (isFinal) {
      [880, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(0.16 * sfx, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.26);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      gain.gain.setValueAtTime(0.11 * sfx, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  public playKO() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.15 * sfx, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.37);
    });
  }
}

export const soundEngine = new SoundEngine();
