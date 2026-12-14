import { BgmPreset, SwitchSoundProfile } from '../types/game';

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export type BgmScene = 'menu' | 'faceoff' | 'battle' | 'shop';

interface ChordBar {
  bass: number;
  chord: number[];
  arp: number[];
  lead: number[];
}

// 1) LO-FI WARNET (90 BPM, Swung 4/4): Warm jazz-hop Fmaj7 -> Em7 -> Dm9 -> Cmaj7
const LOFI_BARS: ChordBar[] = [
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

// 2) 16-BIT ARCADE (134 BPM, Straight 4/4): Heroic Am -> F -> C -> G/E7 chiptune
const ARCADE_BARS: ChordBar[] = [
  {
    bass: 110.0, // A2
    chord: [220.0, 261.63, 329.63], // Am
    arp: [440.0, 523.25, 659.25, 523.25],
    lead: [440.0, 0, 523.25, 0, 659.25, 659.25, 587.33, 523.25, 440.0, 0, 392.0, 0, 440.0, 523.25, 659.25, 0],
  },
  {
    bass: 87.31, // F2
    chord: [174.61, 220.0, 261.63], // F
    arp: [349.23, 440.0, 523.25, 440.0],
    lead: [523.25, 0, 659.25, 0, 698.46, 0, 659.25, 523.25, 440.0, 0, 349.23, 0, 440.0, 523.25, 587.33, 0],
  },
  {
    bass: 130.81, // C3
    chord: [261.63, 329.63, 392.0], // C
    arp: [523.25, 659.25, 783.99, 659.25],
    lead: [783.99, 0, 659.25, 0, 523.25, 587.33, 659.25, 0, 523.25, 0, 392.0, 0, 523.25, 659.25, 783.99, 0],
  },
  {
    bass: 98.0, // G2 -> E2 turnaround
    chord: [196.0, 246.94, 293.66], // G / E7
    arp: [392.0, 493.88, 587.33, 659.25],
    lead: [587.33, 0, 493.88, 0, 392.0, 493.88, 587.33, 0, 659.25, 0, 587.33, 493.88, 415.3, 493.88, 659.25, 0],
  },
];

// 3) SYNTHWAVE CYBER (120 BPM, Driving 16th): Dark retrowave Dm -> Bb -> Gm -> A7
const SYNTHWAVE_BARS: ChordBar[] = [
  {
    bass: 73.42, // D2 running 16ths
    chord: [146.83, 174.61, 220.0], // Dm
    arp: [293.66, 349.23, 440.0, 587.33],
    lead: [587.33, 0, 0, 523.25, 440.0, 0, 349.23, 0, 392.0, 0, 440.0, 0, 523.25, 0, 440.0, 0],
  },
  {
    bass: 58.27, // Bb1 running 16ths
    chord: [116.54, 146.83, 174.61], // Bb
    arp: [233.08, 293.66, 349.23, 466.16],
    lead: [466.16, 0, 0, 440.0, 349.23, 0, 293.66, 0, 349.23, 0, 440.0, 0, 466.16, 0, 587.33, 0],
  },
  {
    bass: 98.0, // G2 running 16ths
    chord: [196.0, 233.08, 293.66], // Gm
    arp: [392.0, 466.16, 587.33, 783.99],
    lead: [587.33, 0, 466.16, 0, 392.0, 0, 349.23, 0, 392.0, 0, 466.16, 0, 587.33, 0, 698.46, 0],
  },
  {
    bass: 55.0, // A1 running 16ths
    chord: [110.0, 138.59, 164.81, 196.0], // A7
    arp: [220.0, 277.18, 329.63, 440.0],
    lead: [554.37, 0, 440.0, 0, 329.63, 0, 392.0, 0, 440.0, 0, 554.37, 0, 659.25, 0, 554.37, 0],
  },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private switchProfile: SwitchSoundProfile = 'tactile_brown';

  // Adaptive Procedural BGM Sequencer (64 steps = 4 bars x 16 sixteenth-note subdivisions)
  private bgmScene: BgmScene | null = null;
  private bgmIntensity = 0.25; // 0.0 -> 1.0
  private bgmPaused = false;
  private bgmStep = 0;
  private bgmTimerId: ReturnType<typeof setTimeout> | null = null;
  private bgmPreset: BgmPreset = 'lofi_warnet';
  private bgmVolume = 0.7; // 0.0 -> 1.0
  private sfxVolume = 0.85; // 0.0 -> 1.0

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.compressor || ctx.destination;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.clearBgmTimer();
    } else {
      this.ensureContext();
      if (this.bgmScene && !this.bgmPaused) {
        this.scheduleNextBgmTick();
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
      this.clearBgmTimer();
      return;
    }
    if (changed) {
      this.bgmStep = 0;
    }
    if (this.bgmScene && !this.muted && !this.bgmPaused && (changed || !this.bgmTimerId)) {
      this.scheduleNextBgmTick();
    }
  }

  public getBgmPreset(): BgmPreset {
    return this.bgmPreset;
  }

  public setBgmVolume(volPct: number) {
    this.bgmVolume = Math.max(0, Math.min(1, volPct / 100));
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
    if (changed) {
      this.bgmStep = 0;
    }
    if (!this.muted && !this.bgmPaused && (changed || !this.bgmTimerId)) {
      this.scheduleNextBgmTick();
    }
  }

  public setBgmIntensity(intensity: number) {
    this.bgmIntensity = Math.max(0, Math.min(1, intensity));
  }

  public setBgmPaused(paused: boolean) {
    this.bgmPaused = paused;
    if (paused) {
      this.clearBgmTimer();
    } else if (this.bgmScene && !this.muted && !this.bgmTimerId) {
      this.scheduleNextBgmTick();
    }
  }

  public stopBgm() {
    this.bgmScene = null;
    this.clearBgmTimer();
  }

  private clearBgmTimer() {
    if (this.bgmTimerId !== null) {
      clearTimeout(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  private scheduleNextBgmTick() {
    this.clearBgmTimer();
    if (
      this.muted ||
      this.bgmPaused ||
      this.bgmPreset === 'asmr_only' ||
      this.bgmVolume <= 0 ||
      !this.bgmScene ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const scene = this.bgmScene;
    const isClimax = (scene === 'battle' || scene === 'faceoff') && this.bgmIntensity >= 0.78;
    const preset = this.bgmPreset;

    // Distinct tempo per genre with smooth scene adaptation
    const baseBpm =
      preset === 'arcade_16bit'
        ? 134
        : preset === 'synthwave_cyber'
        ? 120
        : 90; // lofi_warnet

    const sceneRate =
      scene === 'shop'
        ? 0.8
        : scene === 'menu'
        ? 0.94
        : isClimax
        ? 1.07
        : 1.0;

    const bpm = baseBpm * sceneRate;
    const sixteenthMs = 60000 / bpm / 4;

    // Swung 4/4 timing for Lo-Fi Warnet (delays off-beat 8th/16th steps for laid-back pocket)
    let stepMs = sixteenthMs;
    if (preset === 'lofi_warnet') {
      const sub = this.bgmStep % 2;
      stepMs = sub === 0 ? sixteenthMs * 1.18 : sixteenthMs * 0.82;
    }

    this.playBgmStep(scene, this.bgmStep);
    this.bgmStep = (this.bgmStep + 1) % 64;

    this.bgmTimerId = setTimeout(() => {
      this.bgmTimerId = null;
      this.scheduleNextBgmTick();
    }, Math.max(45, Math.round(stepMs)));
  }

  private playBgmStep(scene: BgmScene, step: number) {
    if (!this.ctx || this.ctx.state !== 'running' || this.bgmPreset === 'asmr_only') return;
    const ctx = this.ctx;
    const out = this.getOutputNode(ctx);
    const now = ctx.currentTime;
    const volScale = this.bgmVolume;
    const preset = this.bgmPreset;
    const isClimax = (scene === 'battle' || scene === 'faceoff') && this.bgmIntensity >= 0.78;
    const isBattleLike = scene === 'battle' || scene === 'faceoff';
    const barIdx = Math.floor(step / 16) % 4;
    const stepInBar = step % 16;

    // Carve melodic tones gently below 1.1 kHz so 1.5-4 kHz mechanical switches remain prominent
    const lpCutoff = scene === 'shop' ? 560 : scene === 'menu' ? 880 : 1060;

    const triggerTone = (
      freq: number,
      type: OscillatorType,
      vol: number,
      dur: number,
      detuneCents = 0,
      cutoff = lpCutoff
    ) => {
      if (freq <= 0) return;
      const clampedFreq = Math.min(freq, 880);
      const scaledVol = Math.max(0.0005, vol * volScale);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cutoff, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaledVol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0007, now + dur);

      const oscA = ctx.createOscillator();
      oscA.type = type;
      oscA.frequency.setValueAtTime(clampedFreq, now);
      if (detuneCents !== 0) {
        oscA.detune.setValueAtTime(-detuneCents, now);
      }
      oscA.connect(lp);
      oscA.start(now);
      oscA.stop(now + dur + 0.03);

      if (detuneCents !== 0) {
        const oscB = ctx.createOscillator();
        oscB.type = type;
        oscB.frequency.setValueAtTime(clampedFreq, now);
        oscB.detune.setValueAtTime(detuneCents, now);
        oscB.connect(lp);
        oscB.start(now);
        oscB.stop(now + dur + 0.03);
      }

      lp.connect(gain);
      gain.connect(out);
    };

    const triggerKick = (punchVol: number, startHz: number, dur = 0.13) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + dur);
      gain.gain.setValueAtTime(Math.max(0.0005, punchVol * volScale), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    };

    const triggerNoisePerc = (
      vol: number,
      filterType: BiquadFilterType,
      freq: number,
      dur: number,
      q = 1.0
    ) => {
      if (!this.noiseBuffer) return;
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.frequency.setValueAtTime(freq, now);
      filt.Q.setValueAtTime(q, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(Math.max(0.0005, vol * volScale), now);
      nGain.gain.exponentialRampToValueAtTime(0.0007, now + dur);
      noise.connect(filt);
      filt.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + dur + 0.02);
    };

    // =========================================================================
    // 1. LO-FI WARNET (90 BPM, Swung 4/4): Fmaj7 -> Em7 -> Dm9 -> Cmaj7
    // =========================================================================
    if (preset === 'lofi_warnet') {
      const bar = LOFI_BARS[barIdx];

      // Detuned Rhodes sine-wave chords on beat 1 (and warm turnaround stab on step 10)
      if (stepInBar === 0 || (stepInBar === 10 && isBattleLike)) {
        const chordDur = stepInBar === 0 ? 0.72 : 0.34;
        const chordVol = scene === 'shop' ? 0.015 : 0.019;
        bar.chord.forEach((hz) => {
          triggerTone(hz, 'sine', chordVol, chordDur, 6, scene === 'shop' ? 540 : 880);
        });
      }

      // Walking warm sub-bass (steps 0, 6, 8, 14)
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14) {
        const bassMult = stepInBar === 8 ? 1.5 : stepInBar === 14 ? 1.25 : 1.0;
        triggerTone(
          bar.bass * bassMult,
          'sine',
          isBattleLike ? 0.048 : 0.032,
          0.28,
          0,
          420
        );
      }

      // Gentle Rhodes bell lead melody
      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0 && (scene !== 'shop' || stepInBar % 4 === 0)) {
        triggerTone(
          leadHz,
          'sine',
          isClimax ? 0.022 : 0.016,
          0.26,
          5,
          scene === 'shop' ? 560 : 960
        );
      }

      // Soft boom-bap kick + rim-snare on beats 2 & 4 (steps 4 & 12) + ultra-subtle vinyl texture
      if (isBattleLike) {
        if (stepInBar === 0 || stepInBar === 7 || stepInBar === 10) {
          triggerKick(0.055, 105, 0.14);
        }
        if (stepInBar === 4 || stepInBar === 12) {
          // Rim-snare (warm wood-rim tone + subtle brush)
          triggerTone(340, 'triangle', 0.02, 0.055, 0, 950);
          triggerNoisePerc(0.016, 'bandpass', 1800, 0.05, 1.8);
        }
      }

      // Ultra-subtle warm vinyl crackle / brush texture (even on menu/shop)
      if (stepInBar % 4 === 2) {
        triggerNoisePerc(isClimax ? 0.008 : 0.004, 'bandpass', 2400, 0.035, 1.2);
      }
      return;
    }

    // =========================================================================
    // 2. 16-BIT ARCADE (134 BPM, Straight 4/4): Am -> F -> C -> G/E7
    // =========================================================================
    if (preset === 'arcade_16bit') {
      const bar = ARCADE_BARS[barIdx];

      // Octave-jumping triangle bassline on 8th-note steps
      if (stepInBar % 2 === 0) {
        const baseBass = barIdx === 3 && stepInBar >= 8 ? 82.41 : bar.bass; // E2 turnaround
        const octaveJump = stepInBar % 4 === 2 ? 2.0 : 1.0;
        triggerTone(
          baseBass * octaveJump,
          'triangle',
          isBattleLike ? 0.044 : 0.026,
          0.14,
          0,
          760
        );
      }

      // Fast 16th-note pulse-square arpeggio lead (muted in shop, soft in menu, full in battle/climax)
      if (scene !== 'shop') {
        const arpHz = bar.arp[stepInBar % bar.arp.length];
        const playArp =
          isClimax || isBattleLike || stepInBar % 2 === 0;
        if (playArp) {
          triggerTone(
            arpHz,
            'square',
            isClimax ? 0.016 : isBattleLike ? 0.013 : 0.009,
            0.09,
            3,
            980
          );
        }
      }

      // Heroic chiptune lead motif
      const leadHz = bar.lead[stepInBar];
      if (leadHz > 0) {
        triggerTone(
          leadHz,
          scene === 'shop' ? 'triangle' : 'square',
          scene === 'shop' ? 0.014 : 0.018,
          0.16,
          4,
          scene === 'shop' ? 580 : 1040
        );
      }

      // Crisp white-noise arcade snares + tight 8-bit kick
      if (isBattleLike) {
        if (stepInBar === 0 || stepInBar === 8 || (isClimax && stepInBar === 14)) {
          triggerKick(0.048, 145, 0.095);
        }
        if (stepInBar === 4 || stepInBar === 12) {
          triggerNoisePerc(0.024, 'bandpass', 2200, 0.07, 1.1);
        }
        if (isClimax && stepInBar % 2 === 1) {
          triggerNoisePerc(0.009, 'highpass', 5200, 0.024);
        }
      }
      return;
    }

    // =========================================================================
    // 3. SYNTHWAVE CYBER (120 BPM, Driving 16th): Dm -> Bb -> Gm -> A7
    // =========================================================================
    const bar = SYNTHWAVE_BARS[barIdx];

    // Driving 16th-note running synth bass (D-D-D-D...)
    if (scene !== 'shop' || stepInBar % 4 === 0) {
      const accent = stepInBar % 4 === 0;
      triggerTone(
        bar.bass,
        'sawtooth',
        isBattleLike ? (accent ? 0.04 : 0.028) : 0.022,
        0.1,
        0,
        accent ? 680 : 480
      );
    }

    // Dual-detuned sawtooth pads on beat 1 (and sustain pulse on beat 3)
    if (stepInBar === 0 || (stepInBar === 8 && scene !== 'shop')) {
      const padVol = scene === 'shop' ? 0.011 : 0.014;
      bar.chord.forEach((hz) => {
        triggerTone(hz, 'sawtooth', padVol, 0.52, 9, scene === 'shop' ? 540 : 860);
      });
    }

    // Retrowave lead / climax arp
    const synthLead = isClimax ? bar.arp[stepInBar % bar.arp.length] : bar.lead[stepInBar];
    if (synthLead > 0 && (scene !== 'shop' || stepInBar % 4 === 0)) {
      triggerTone(
        synthLead,
        'sawtooth',
        isClimax ? 0.017 : 0.014,
        0.19,
        7,
        scene === 'shop' ? 580 : 1020
      );
    }

    // Four-on-the-floor kick (steps 0, 4, 8, 12) + punchy gated snare (steps 4, 12)
    if (isBattleLike) {
      if (stepInBar % 4 === 0) {
        triggerKick(0.058, 130, 0.12);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        triggerTone(195, 'triangle', 0.022, 0.09, 0, 720);
        triggerNoisePerc(0.026, 'bandpass', 1650, 0.11, 0.9);
      }
      if (isClimax && stepInBar % 4 === 2) {
        triggerNoisePerc(0.011, 'highpass', 5400, 0.03);
      }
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
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.12);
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
    if (ctx && this.bgmScene && !this.bgmPaused && !this.bgmTimerId && !this.muted) {
      this.scheduleNextBgmTick();
    }
  }

  public playKeystroke(streakStep = 0, profileOverride?: SwitchSoundProfile) {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const profile = profileOverride || this.switchProfile;
    const sfx = this.sfxVolume;

    // 1. Switch housing / typewriter hammer noise transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();

    if (profile === 'linear_red') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      noiseGain.gain.setValueAtTime(0.14 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    } else if (profile === 'tactile_brown') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900, now);
      filter.Q.setValueAtTime(1.8, now);
      noiseGain.gain.setValueAtTime(0.18 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    } else if (profile === 'typewriter_classic') {
      // Heavy mechanical typewriter clack + paper strike
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2800, now);
      filter.Q.setValueAtTime(2.6, now);
      noiseGain.gain.setValueAtTime(0.28 * sfx, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    } else {
      // clicky_blue
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3600, now);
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
    const ladderHz = PENTATONIC_HZ[streakStep % PENTATONIC_HZ.length];
    const blendedHz =
      profile === 'typewriter_classic'
        ? baseHz
        : baseHz * 0.72 + ladderHz * 0.28;

    osc.type =
      profile === 'typewriter_classic'
        ? 'square'
        : profile === 'clicky_blue'
        ? 'triangle'
        : 'sine';
    osc.frequency.setValueAtTime(blendedHz * 1.18, now);
    osc.frequency.exponentialRampToValueAtTime(baseHz * 0.55, now + 0.05);

    oscGain.gain.setValueAtTime((profile === 'typewriter_classic' ? 0.14 : 0.16) * sfx, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.054);

    osc.connect(oscGain);
    oscGain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.062);
  }

  public playCarriageDing() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;
    // Crisp carriage-return metallic "DING!" bell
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

  public playAttackLaunch(isCombo = false) {
    if (this.sfxVolume <= 0) return;
    if (isCombo) {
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
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isMega ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(isMega ? 160 : 130, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + (isMega ? 0.28 : 0.14));
    gain.gain.setValueAtTime((isMega ? 0.24 : 0.16) * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isMega ? 0.3 : 0.15));
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.32);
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

  // Balatro-inspired sequential +2 semitone ascending skill chimes staggered by 65ms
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

  public playComboShatter() {
    if (this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getOutputNode(ctx);
    const sfx = this.sfxVolume;
    const now = ctx.currentTime;

    // Descending pitch-drop crack SFX for breaking a >=3x combo
    [420, 310, 195].forEach((startHz, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 2 ? 'sawtooth' : 'triangle';
      const t0 = now + idx * 0.045;
      osc.frequency.setValueAtTime(startHz, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(55, startHz * 0.34), t0 + 0.16);
      gain.gain.setValueAtTime(0.15 * sfx, t0);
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
      bp.frequency.setValueAtTime(1400, now);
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
