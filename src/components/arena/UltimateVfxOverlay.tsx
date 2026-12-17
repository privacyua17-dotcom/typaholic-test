import React, { useEffect, useRef } from 'react';
import { KeyboardShapeId, Language, SkinId } from '../../types/game';
import { ActiveUltSweepBeam } from './arenaTypes';

interface UltimateVfxOverlayProps {
  beam: ActiveUltSweepBeam | null;
  lang?: Language;
}

const DURATION_MS = 720;

interface Palette {
  primary: string;
  secondary: string;
  core: string;
  dark: string;
  glow: string;
}

function getSkinPalette(skinId: SkinId, fallbackColor: string): Palette {
  switch (skinId) {
    // OFFICE TKL
    case 'office_matte_black':
      return {
        primary: '#57DCE0',
        secondary: '#CBD5E1',
        core: '#FFFFFF',
        dark: '#14161B',
        glow: 'rgba(87, 220, 224, 0.5)',
      };
    case 'office_classic_white':
      return {
        primary: '#E2E8F0',
        secondary: '#8CCF8A',
        core: '#FFFFFF',
        dark: '#1D2129',
        glow: 'rgba(226, 232, 240, 0.55)',
      };
    case 'office_slate_cream':
      return {
        primary: '#CBD5E1',
        secondary: '#57DCE0',
        core: '#F4F0E6',
        dark: '#22242B',
        glow: 'rgba(203, 213, 225, 0.55)',
      };

    // LAPTOP CHICLET 75%
    case 'chiclet_silver_white':
      return {
        primary: '#E2E8F0',
        secondary: '#57DCE0',
        core: '#FFFFFF',
        dark: '#1F2229',
        glow: 'rgba(226, 232, 240, 0.6)',
      };
    case 'chiclet_space_gray':
      return {
        primary: '#94A3B8',
        secondary: '#57DCE0',
        core: '#FFFFFF',
        dark: '#1B1E24',
        glow: 'rgba(87, 220, 224, 0.55)',
      };
    case 'chiclet_milk_white':
      return {
        primary: '#F8FAFC',
        secondary: '#94A3B8',
        core: '#FFFFFF',
        dark: '#232730',
        glow: 'rgba(248, 250, 252, 0.6)',
      };

    // FULL 104
    case 'full_104_cream':
      return {
        primary: '#8CCF8A',
        secondary: '#E3DDD0',
        core: '#FFFFFF',
        dark: '#202229',
        glow: 'rgba(140, 207, 138, 0.6)',
      };
    case 'full_104_black':
      return {
        primary: '#8CCF8A',
        secondary: '#94A3B8',
        core: '#F1F5F9',
        dark: '#15171C',
        glow: 'rgba(140, 207, 138, 0.55)',
      };
    case 'full_104_white':
      return {
        primary: '#57DCE0',
        secondary: '#E2E8F0',
        core: '#FFFFFF',
        dark: '#1C2026',
        glow: 'rgba(87, 220, 224, 0.55)',
      };

    // 65% OLED
    case 'cyberpunk_neon':
      return {
        primary: '#57DCE0',
        secondary: '#FF588C',
        core: '#FFFFFF',
        dark: '#141B29',
        glow: 'rgba(87, 220, 224, 0.65)',
      };
    case 'keychron_88':
      return {
        primary: '#FF6B35',
        secondary: '#F4EBDD',
        core: '#FFF7EA',
        dark: '#232635',
        glow: 'rgba(255, 107, 53, 0.65)',
      };
    case 'oled_aurora':
      return {
        primary: '#FF70A6',
        secondary: '#57DCE0',
        core: '#FFFFFF',
        dark: '#191828',
        glow: 'rgba(255, 112, 166, 0.65)',
      };

    // TRUE SPLIT
    case 'industrial_metal':
      return {
        primary: '#F5C84C',
        secondary: '#A6B0C2',
        core: '#FFF6D6',
        dark: '#252A36',
        glow: 'rgba(245, 200, 76, 0.65)',
      };
    case 'warnet_2008':
      return {
        primary: '#39FF7A',
        secondary: '#8CCF8A',
        core: '#E8FFF0',
        dark: '#0E2818',
        glow: 'rgba(57, 255, 122, 0.65)',
      };
    case 'split_glacier':
      return {
        primary: '#57DCE0',
        secondary: '#FF588C',
        core: '#FFFFFF',
        dark: '#182436',
        glow: 'rgba(87, 220, 224, 0.65)',
      };

    // ERGO WAVE
    case 'sakura_pastel':
      return {
        primary: '#FF91B5',
        secondary: '#FFE2EC',
        core: '#FFFFFF',
        dark: '#3B2230',
        glow: 'rgba(255, 145, 181, 0.65)',
      };
    case 'bubblegum':
      return {
        primary: '#FF70A6',
        secondary: '#57DCE0',
        core: '#FFFFFF',
        dark: '#2A1D36',
        glow: 'rgba(255, 112, 166, 0.65)',
      };
    case 'ergo_botanical':
      return {
        primary: '#5CE0A4',
        secondary: '#8CCF8A',
        core: '#E8FFF3',
        dark: '#143324',
        glow: 'rgba(92, 224, 164, 0.65)',
      };

    // MALTRON 3D
    case 'gold_edition':
      return {
        primary: '#F5C84C',
        secondary: '#FFF0A8',
        core: '#FFFFFF',
        dark: '#2A2110',
        glow: 'rgba(245, 200, 76, 0.7)',
      };
    case 'noir_keeb':
      return {
        primary: '#A98BEF',
        secondary: '#E2D8FF',
        core: '#FFFFFF',
        dark: '#141622',
        glow: 'rgba(169, 139, 239, 0.65)',
      };
    case 'maltron_emerald':
      return {
        primary: '#5CE0A4',
        secondary: '#57DCE0',
        core: '#E8FFF7',
        dark: '#102C24',
        glow: 'rgba(92, 224, 164, 0.65)',
      };

    // 1985 TYPEWRITER
    case 'ibm_model_m':
      return {
        primary: '#57DCE0',
        secondary: '#DDE2DC',
        core: '#FFFFFF',
        dark: '#2A3038',
        glow: 'rgba(87, 220, 224, 0.6)',
      };
    case 'retro_beige':
      return {
        primary: '#FF9159',
        secondary: '#F4EBDD',
        core: '#FFF8ED',
        dark: '#342A22',
        glow: 'rgba(255, 145, 89, 0.6)',
      };
    case 'vintage_cobalt_1985':
      return {
        primary: '#FF5559',
        secondary: '#4E7BFF',
        core: '#FFFFFF',
        dark: '#161B2E',
        glow: 'rgba(255, 85, 89, 0.65)',
      };

    // 1910 MANSION TYPEWRITER
    case 'save_room_typewriter':
      return {
        primary: '#C92A3E',
        secondary: '#F5C84C',
        core: '#FFE2E6',
        dark: '#2A0E14',
        glow: 'rgba(201, 42, 62, 0.7)',
      };
    case 'mansion_ivory_brass':
      return {
        primary: '#F5C84C',
        secondary: '#F4EBDD',
        core: '#FFFFFF',
        dark: '#382C18',
        glow: 'rgba(245, 200, 76, 0.65)',
      };
    case 'mansion_mahogany_1910':
      return {
        primary: '#A98BEF',
        secondary: '#F5C84C',
        core: '#FFF5D6',
        dark: '#211419',
        glow: 'rgba(169, 139, 239, 0.65)',
      };

    // 2005 CALCULATOR
    case 'kalkulator_raksasa':
      return {
        primary: '#39FF7A',
        secondary: '#D98A4E',
        core: '#F0FFF4',
        dark: '#15251D',
        glow: 'rgba(57, 255, 122, 0.65)',
      };
    case 'calc_solar_mint':
      return {
        primary: '#5CE0A4',
        secondary: '#A6F7C7',
        core: '#FFFFFF',
        dark: '#143328',
        glow: 'rgba(92, 224, 164, 0.65)',
      };
    case 'calc_clear_90s':
      return {
        primary: '#F5C84C',
        secondary: '#57DCE0',
        core: '#FFFCE0',
        dark: '#2B2310',
        glow: 'rgba(245, 200, 76, 0.72)',
      };

    default:
      return {
        primary: fallbackColor || '#57DCE0',
        secondary: '#F5C84C',
        core: '#FFFFFF',
        dark: '#181822',
        glow: 'rgba(87, 220, 224, 0.6)',
      };
  }
}

interface ParticleSeed {
  idx: number;
  rx: number;
  ry: number;
  angle: number;
  speed: number;
  size: number;
  rotSpeed: number;
  phase: number;
  alt: boolean;
}

function createSeeds(count: number, seedBase: string): ParticleSeed[] {
  let h = 2166136261;
  for (let i = 0; i < seedBase.length; i++) {
    h ^= seedBase.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
  const out: ParticleSeed[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      idx: i,
      rx: rand(),
      ry: rand(),
      angle: rand() * Math.PI * 2,
      speed: 0.45 + rand() * 0.95,
      size: 0.55 + rand() * 0.95,
      rotSpeed: (rand() - 0.5) * 14,
      phase: rand() * Math.PI * 2,
      alt: rand() > 0.5,
    });
  }
  return out;
}

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  fill: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.3;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  teeth: number,
  rot: number,
  fill: string,
  stroke: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const inner = r * 0.74;
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? r : inner;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = stroke;
  ctx.fill();
  ctx.restore();
}

function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.9, -size * 0.4, size * 0.8, size * 0.7, 0, size);
  ctx.bezierCurveTo(-size * 0.8, size * 0.7, -size * 0.9, -size * 0.4, 0, -size);
  ctx.fill();
  ctx.restore();
}

function drawBotanicalLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  fill: string,
  vein: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.75, size, 0);
  ctx.quadraticCurveTo(0, size * 0.75, -size, 0);
  ctx.fill();
  ctx.strokeStyle = vein;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-size * 0.8, 0);
  ctx.lineTo(size * 0.8, 0);
  ctx.stroke();
  ctx.restore();
}

export const UltimateVfxOverlay: React.FC<UltimateVfxOverlayProps> = ({ beam }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!beam) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = getSkinPalette(beam.skinId, beam.color);
    const seeds = createSeeds(40, `${beam.id}_${beam.skinId}_${beam.shape}`);
    let rafId = 0;
    const startMs = performance.now();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(140, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      return { w, h, dpr };
    };

    const drawFrame = (nowMs: number) => {
      const { w, h, dpr } = resize();
      const rawT = Math.min(1, (nowMs - startMs) / DURATION_MS);
      const fadeOut = rawT > 0.82 ? Math.max(0, 1 - (rawT - 0.82) / 0.18) : 1;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.globalAlpha = fadeOut;

      // Subtle atmospheric darken wash behind VFX
      ctx.fillStyle = `rgba(10, 12, 20, ${0.42 * (rawT < 0.15 ? rawT / 0.15 : 1)})`;
      ctx.fillRect(0, 0, w, h);

      // Mirror horizontally if Rival cast the ultimate
      if (beam.team === 'rival') {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }

      renderShapeChoreography(ctx, w, h, rawT, beam.shape, beam.skinId, palette, seeds);

      // Duo Overclock outer twin golden-cyan shockwaves & star bursts
      if (beam.isDuo) {
        renderDuoOverlay(ctx, w, h, rawT, seeds);
      }

      ctx.restore();

      if (rawT < 1) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [beam]);

  if (!beam) return null;

  return (
    <div
      ref={containerRef}
      key={beam.id}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 rounded-2xl overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

function renderDuoOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  seeds: ParticleSeed[]
) {
  const sweepX = easeOutCubic(Math.min(1, t / 0.72)) * (w + 140) - 70;
  [h * 0.08, h * 0.92].forEach((y, idx) => {
    const col = idx === 0 ? '#F5C84C' : '#57DCE0';
    ctx.save();
    ctx.strokeStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(Math.max(0, sweepX), y);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.max(0, sweepX - 180), y);
    ctx.lineTo(Math.max(0, sweepX), y);
    ctx.stroke();
    ctx.restore();
  });

  if (t > 0.25) {
    const bt = (t - 0.25) / 0.75;
    for (let i = 0; i < 12; i++) {
      const s = seeds[i];
      const dist = bt * Math.min(w, h) * 0.58 * s.speed;
      const sx = w * 0.5 + Math.cos(s.angle) * dist;
      const sy = h * 0.5 + Math.sin(s.angle) * dist;
      drawFourPointStar(
        ctx,
        sx,
        sy,
        (6 + s.size * 6) * (1 - bt * 0.45),
        t * s.rotSpeed,
        i % 2 === 0 ? '#F5C84C' : '#57DCE0'
      );
    }
  }
}

function renderShapeChoreography(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  shape: KeyboardShapeId,
  skinId: SkinId,
  pal: Palette,
  seeds: ParticleSeed[]
) {
  const lanes = [h * 0.22, h * 0.5, h * 0.78];

  // =========================================================================
  // 0A. OFFICE TKL: Tactical Keycap Volley & 3 Status LED Shock Grid
  // =========================================================================
  if (shape === 'office_tkl') {
    const reach = easeOutCubic(Math.min(1, t / 0.68)) * (w + 60);
    lanes.forEach((ly, laneIdx) => {
      ctx.save();
      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(reach, ly);
      ctx.stroke();

      // Tactile square keycap projectiles flying cleanly down each lane
      for (let k = 0; k < 4; k++) {
        const kx = reach - k * 54;
        if (kx < -20 || kx > w + 20) continue;
        const size = 14 - k * 1.5;
        ctx.fillStyle = k === 0 ? pal.core : pal.secondary;
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2;
        ctx.fillRect(kx - size / 2, ly - size / 2, size, size);
        ctx.strokeRect(kx - size / 2, ly - size / 2, size, size);
      }
      if (laneIdx === 1) {
        // 3 status LED indicator pulses near source edge
        ['#8CCF8A', '#57DCE0', '#F5C84C'].forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(24 + idx * 14, h * 0.1, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    });
    return;
  }

  // =========================================================================
  // 0B. LAPTOP CHICLET 75%: High-Speed Triple Scissor Blade Streaks
  // =========================================================================
  if (shape === 'laptop_chiclet') {
    const headX = easeOutCubic(Math.min(1, t / 0.55)) * (w + 160);
    lanes.forEach((ly, laneIdx) => {
      ctx.save();
      const stagger = laneIdx * 42;
      const tip = headX - stagger;
      const tail = Math.max(0, tip - 240);
      const grad = ctx.createLinearGradient(tail, ly, tip, ly);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.55, pal.secondary);
      grad.addColorStop(1, pal.core);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(tail, ly);
      ctx.lineTo(tip - 24, ly - 9);
      ctx.lineTo(tip, ly);
      ctx.lineTo(tip - 24, ly + 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    return;
  }

  // =========================================================================
  // 0C. FULL-SIZE 104: Cascading Numpad Grid Surge + Green LED Beam
  // =========================================================================
  if (shape === 'full_104') {
    const sweep = easeOutCubic(Math.min(1, t / 0.72)) * w;
    lanes.forEach((ly) => {
      ctx.save();
      ctx.fillStyle = pal.primary;
      ctx.globalAlpha *= 0.25;
      ctx.fillRect(0, ly - 16, sweep, 32);
      ctx.restore();
    });
    // 3x4 Numpad block formations marching across the arena
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const bx = sweep - col * 34 - row * 12;
        const by = lanes[row] - 12;
        if (bx < -24 || bx > w + 24) continue;
        ctx.save();
        ctx.fillStyle = col === 0 ? '#4ADE80' : pal.secondary;
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2;
        ctx.fillRect(bx - 11, by, 22, 22);
        ctx.strokeRect(bx - 11, by, 22, 22);
        ctx.restore();
      }
    }
    return;
  }

  // =========================================================================
  // 1. OLED 65%: 3-Lane Laser Barrage
  // =========================================================================
  if (shape === 'oled_65') {
    if (skinId === 'cyberpunk_neon') {
      // Subtle cyber grid flash
      ctx.save();
      ctx.strokeStyle = 'rgba(87, 220, 224, 0.22)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (t < 0.35) {
      // 0..0.35: 3 targeting reticles lock & charge along Rows 1-3
      const lockT = t / 0.35;
      lanes.forEach((ly, idx) => {
        const rx = w * (0.22 + (idx % 2) * 0.08);
        const radius = (44 - lockT * 26) * (1 + 0.08 * Math.sin(lockT * 18));
        ctx.save();
        ctx.translate(rx, ly);
        ctx.rotate(lockT * Math.PI * (idx % 2 === 0 ? 1.5 : -1.5));
        ctx.strokeStyle = idx === 1 ? pal.secondary : pal.primary;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(8, radius), 0, Math.PI * 2);
        ctx.stroke();
        // Crosshair ticks
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(radius - 5, 0);
          ctx.lineTo(radius + 8, 0);
          ctx.stroke();
        }
        // Charge core
        ctx.fillStyle = pal.core;
        ctx.beginPath();
        ctx.arc(0, 0, 3 + lockT * 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else {
      // 0.35..1.0: 3 multi-core parallel lasers blast across the stage + trailing rings
      const bt = (t - 0.35) / 0.65;
      const beamLen = easeOutCubic(Math.min(1, bt * 2.2)) * w;
      const beamThick = Math.max(4, (1 - bt * 0.45) * 24);

      lanes.forEach((ly, idx) => {
        const laneCol = idx === 1 ? pal.secondary : pal.primary;
        ctx.save();
        ctx.shadowColor = laneCol;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = laneCol;
        ctx.lineWidth = beamThick;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(beamLen, ly);
        ctx.stroke();

        ctx.strokeStyle = pal.core;
        ctx.lineWidth = beamThick * 0.42;
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(beamLen, ly);
        ctx.stroke();
        ctx.restore();

        // Trailing shock rings along the beam
        for (let r = 0; r < 3; r++) {
          const ringX = ((bt * 1.4 + r * 0.28) % 1) * beamLen;
          const ringR = 12 + r * 6 + bt * 12;
          ctx.save();
          ctx.strokeStyle = laneCol;
          ctx.globalAlpha *= 0.65;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(ringX, ly, 6, ringR, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      });

      // Skin-specific particles
      for (let i = 0; i < 24; i++) {
        const s = seeds[i];
        const laneY = lanes[i % 3];
        if (skinId === 'cyberpunk_neon') {
          // Jagged cyan/pink plasma lightning arcs
          if (i % 3 === 0) {
            ctx.save();
            ctx.strokeStyle = i % 2 === 0 ? '#57DCE0' : '#FF588C';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const startX = s.rx * beamLen * 0.8;
            ctx.moveTo(startX, laneY);
            ctx.lineTo(startX + 24, laneY + (s.ry - 0.5) * 44);
            ctx.lineTo(startX + 52, laneY + (s.rx - 0.5) * 34);
            ctx.stroke();
            ctx.restore();
          }
        } else if (skinId === 'keychron_88') {
          // Spinning pixel keycaps
          const kx = ((s.rx + bt * s.speed * 0.9) % 1) * w;
          const ky = laneY + Math.sin(bt * 8 + s.phase) * 26;
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(t * s.rotSpeed);
          const sz = 10 + s.size * 8;
          ctx.fillStyle = s.alt ? '#FF6B35' : '#262938';
          ctx.strokeStyle = '#F4EBDD';
          ctx.lineWidth = 1.8;
          ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
          ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        } else {
          // oled_aurora: rising neon bubbles popping into pixel stars
          const bx = s.rx * w;
          const by = h - ((s.ry + bt * s.speed * 0.85) % 1.1) * h;
          if (bt > 0.4 && s.alt) {
            drawFourPointStar(ctx, bx, by, 7 * s.size, t * s.rotSpeed, i % 2 === 0 ? '#FF70A6' : '#57DCE0');
          } else {
            ctx.save();
            ctx.strokeStyle = i % 2 === 0 ? '#FF91B5' : '#57DCE0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(bx, by, 5 + s.size * 6, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
    return;
  }

  // =========================================================================
  // 2. TRUE SPLIT: Dual Diagonal X-Slash
  // =========================================================================
  if (shape === 'true_split') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const clashT = Math.min(1, t / 0.4);
    const postT = Math.max(0, (t - 0.4) / 0.6);

    if (skinId === 'warnet_2008') {
      // Cascading green matrix scan lines
      ctx.save();
      ctx.fillStyle = 'rgba(10, 38, 18, 0.35)';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        const s = seeds[i];
        const mx = s.rx * w;
        const my = ((s.ry + t * s.speed * 1.4) % 1) * h;
        ctx.fillStyle = s.alt ? '#39FF7A' : '#8CCF8A';
        ctx.fillRect(mx, my, 4, 16 + s.size * 18);
      }
      ctx.restore();
    }

    // Two diagonal blades shooting from top-left & bottom-left across center
    const reach = easeOutCubic(clashT) * 0.5 + postT * 0.6;
    const p1x = w * reach;
    const p1y = h * reach;
    const p2x = w * reach;
    const p2y = h * (1 - reach);

    const drawBlade = (x1: number, y1: number, x2: number, y2: number, col: string) => {
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = col;
      ctx.lineWidth = 18 * (1 - postT * 0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = pal.core;
      ctx.lineWidth = 6 * (1 - postT * 0.4);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    drawBlade(0, 0, p1x, p1y, pal.primary);
    drawBlade(0, h, p2x, p2y, pal.secondary);

    if (t >= 0.38) {
      // Dead-center X-slash shockwave + 28 radial sparks
      const shockR = postT * Math.min(w, h) * 0.68;
      ctx.save();
      ctx.strokeStyle = pal.core;
      ctx.lineWidth = Math.max(1.5, 7 * (1 - postT));
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(6, shockR), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < 30; i++) {
        const s = seeds[i];
        const dist = postT * Math.max(w, h) * 0.55 * s.speed;
        const sx = cx + Math.cos(s.angle) * dist;
        const sy = cy + Math.sin(s.angle) * dist;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(s.angle);
        if (skinId === 'split_glacier') {
          // Diamond ice shards
          const sz = 5 + s.size * 7;
          ctx.fillStyle = i % 2 === 0 ? '#57DCE0' : '#FF588C';
          ctx.beginPath();
          ctx.moveTo(sz, 0);
          ctx.lineTo(0, sz * 0.45);
          ctx.lineTo(-sz, 0);
          ctx.lineTo(0, -sz * 0.45);
          ctx.closePath();
          ctx.fill();
        } else {
          // Molten sparks / neon dashes
          ctx.fillStyle = i % 2 === 0 ? pal.primary : pal.secondary;
          ctx.fillRect(-8 * s.size, -2, 16 * s.size, 4);
        }
        ctx.restore();
      }
    }
    return;
  }

  // =========================================================================
  // 3. ERGO WAVE: Sonic Crescent Tsunami
  // =========================================================================
  if (shape === 'ergo_wave') {
    const waveX = easeOutCubic(Math.min(1, t / 0.88)) * (w + 140) - 40;

    // Secondary harmonic trails
    [0, 1, 2].forEach((layer) => {
      const lx = waveX - layer * 52;
      if (lx < -80) return;
      ctx.save();
      ctx.strokeStyle = layer === 0 ? pal.core : layer === 1 ? pal.primary : pal.secondary;
      ctx.shadowColor = pal.primary;
      ctx.shadowBlur = layer === 0 ? 18 : 10;
      ctx.lineWidth = layer === 0 ? 14 : layer === 1 ? 26 : 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx - 75, -10);
      ctx.bezierCurveTo(lx + 55, h * 0.28, lx + 55, h * 0.72, lx - 75, h + 10);
      ctx.stroke();
      ctx.restore();
    });

    // 36+ swirling sprites in wave wake
    for (let i = 0; i < 36; i++) {
      const s = seeds[i];
      const px = waveX - s.rx * 240;
      if (px < -30 || px > w + 30) continue;
      const py = s.ry * h + Math.sin(t * 9 + s.phase) * 18;
      const sz = 6 + s.size * 7;

      if (skinId === 'sakura_pastel') {
        drawSakuraPetal(ctx, px, py, sz, t * s.rotSpeed, i % 2 === 0 ? '#FF91B5' : '#FFE2EC');
      } else if (skinId === 'bubblegum') {
        if (s.alt) {
          ctx.save();
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 112, 166, 0.78)' : 'rgba(87, 220, 224, 0.78)';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, sz * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          drawFourPointStar(ctx, px, py, sz * 1.1, t * s.rotSpeed, '#FFFFFF');
        }
      } else {
        // ergo_botanical: leaves & soft steam wisps
        if (i % 4 === 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(232, 255, 243, 0.65)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(px, py, sz, 0, Math.PI * 1.2);
          ctx.stroke();
          ctx.restore();
        } else {
          drawBotanicalLeaf(ctx, px, py, sz * 1.1, t * s.rotSpeed, '#5CE0A4', '#143324');
        }
      }
    }
    return;
  }

  // =========================================================================
  // 4. MALTRON 3D: Trackball Meteor & Shock Pillars
  // =========================================================================
  if (shape === 'maltron_3d') {
    const ballX = easeOutCubic(Math.min(1, t / 0.82)) * (w + 120) - 60;
    const ballY = h * 0.5;
    const ballR = Math.min(46, h * 0.21);

    // Emit vertical shock pillars into Rows 1 & 3 at 4 impact checkpoints
    [0.2, 0.42, 0.64, 0.84].forEach((pxNorm, idx) => {
      const px = w * pxNorm;
      if (ballX >= px - 10) {
        const age = Math.min(1, (ballX - px + 10) / (w * 0.35));
        const pillarAlpha = Math.max(0, 1 - age);
        ctx.save();
        ctx.globalAlpha *= pillarAlpha;
        ctx.fillStyle = idx % 2 === 0 ? pal.primary : pal.secondary;
        ctx.shadowColor = pal.primary;
        ctx.shadowBlur = 14;
        const pw = 18 * (1 - age * 0.5);
        ctx.fillRect(px - pw / 2, 0, pw, h);
        ctx.fillStyle = pal.core;
        ctx.fillRect(px - pw * 0.2, 0, pw * 0.4, h);
        ctx.restore();
      }
    });

    // Motion comet trail behind the trackball
    ctx.save();
    const grad = ctx.createLinearGradient(Math.max(0, ballX - 240), ballY, ballX, ballY);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, pal.primary);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ballX, ballY - ballR * 0.85);
    ctx.lineTo(ballX - 240, ballY);
    ctx.lineTo(ballX, ballY + ballR * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3D-shaded rotating trackball sphere
    ctx.save();
    ctx.translate(ballX, ballY);
    const sphereGrad = ctx.createRadialGradient(-ballR * 0.32, -ballR * 0.32, ballR * 0.12, 0, 0, ballR);
    sphereGrad.addColorStop(0, pal.core);
    sphereGrad.addColorStop(0.45, pal.primary);
    sphereGrad.addColorStop(1, pal.dark);
    ctx.fillStyle = sphereGrad;
    ctx.strokeStyle = pal.secondary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, ballR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating meridian wireframe curves
    ctx.rotate(t * 7);
    ctx.strokeStyle = pal.core;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ballR * 0.9, ballR * 0.36, 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, ballR * 0.36, ballR * 0.9, -0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Skin particles around meteor
    for (let i = 0; i < 16; i++) {
      const s = seeds[i];
      const px = ballX - s.rx * 180;
      const py = ballY + (s.ry - 0.5) * h * 0.72;
      if (skinId === 'gold_edition') {
        drawGear(ctx, px, py, 9 + s.size * 8, 8, t * s.rotSpeed, '#F5C84C', '#2A2110');
      } else if (skinId === 'noir_keeb') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * s.rotSpeed);
        ctx.fillStyle = s.alt ? '#A98BEF' : '#181B26';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        const sz = 8 + s.size * 8;
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.7, sz);
        ctx.lineTo(-sz * 0.7, sz);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        // maltron_emerald holographic rings
        ctx.save();
        ctx.strokeStyle = i % 2 === 0 ? '#5CE0A4' : '#57DCE0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 7 + s.size * 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    return;
  }

  // =========================================================================
  // 5. TYPEWRITER VINTAGE: Carriage Bar Slam
  // =========================================================================
  if (shape === 'typewriter_vintage') {
    const barX = easeOutCubic(Math.min(1, t / 0.58)) * (w + 60) - 20;

    // Whipping horizontal ink ribbons across Rows 1 & 3
    [h * 0.28, h * 0.72].forEach((ry, idx) => {
      ctx.save();
      ctx.strokeStyle = idx === 0 ? pal.primary : pal.dark;
      ctx.lineWidth = idx === 0 ? 12 : 9;
      ctx.beginPath();
      for (let x = 0; x <= Math.min(w, barX); x += 20) {
        const wave = Math.sin(x * 0.045 - t * 18 + idx * 2) * 14 * (1 - t * 0.3);
        if (x === 0) ctx.moveTo(x, ry + wave);
        else ctx.lineTo(x, ry + wave);
      }
      ctx.stroke();
      ctx.restore();
    });

    // Metallic Carriage Bar sweeping left-to-right
    ctx.save();
    ctx.fillStyle = '#C8D0D8';
    ctx.strokeStyle = '#181822';
    ctx.lineWidth = 3;
    ctx.fillRect(barX - 16, h * 0.1, 32, h * 0.8);
    ctx.strokeRect(barX - 16, h * 0.1, 32, h * 0.8);
    // Chrome highlight & return lever arm
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(barX - 8, h * 0.12, 6, h * 0.76);
    ctx.fillStyle = pal.primary;
    ctx.fillRect(barX - 24, h * 0.06, 48, 16);
    ctx.strokeRect(barX - 24, h * 0.06, 48, 16);
    ctx.restore();

    // Tumbling paper wads & bouncing coiled buckling springs
    for (let i = 0; i < 22; i++) {
      const s = seeds[i];
      const originX = Math.min(barX, s.rx * w);
      if (barX < originX - 5) continue;
      const age = Math.min(1, (barX - originX) / (w * 0.6) + 0.15);
      const px = originX + age * 85 * (s.alt ? 1 : -0.6);
      const py = s.ry * h + Math.sin(age * Math.PI * 2 + s.phase) * 24;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * s.rotSpeed);
      if (i % 3 === 0) {
        // Coiled steel buckling spring zig-zag
        ctx.strokeStyle = skinId === 'ibm_model_m' ? '#57DCE0' : pal.secondary;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.lineTo(-5, 4);
        ctx.lineTo(0, -4);
        ctx.lineTo(5, 4);
        ctx.lineTo(10, -4);
        ctx.stroke();
      } else {
        // Crumpled paper wad / vintage keycap
        const sz = 7 + s.size * 6;
        ctx.fillStyle = s.alt ? '#F4EBDD' : pal.primary;
        ctx.strokeStyle = '#181822';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, sz, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  // =========================================================================
  // 6. TYPEWRITER MANSION: Directional Unrolling Parchment & Ink Stamp Slam
  // =========================================================================
  if (shape === 'typewriter_mansion') {
    const startX = w * 0.06;
    const stampX = w * 0.58;
    const cy = h * 0.5;
    const unrollT = easeOutCubic(Math.min(1, t / 0.4));
    const scrollW = Math.max(28, w * 0.86 * unrollT);
    const scrollH = h * 0.62;

    // Unrolling aged parchment scroll from caster's edge toward target
    ctx.save();
    ctx.fillStyle = skinId === 'mansion_mahogany_1910' ? '#24181C' : '#F4EBDD';
    ctx.strokeStyle = pal.secondary;
    ctx.lineWidth = 4;
    ctx.fillRect(startX, cy - scrollH * 0.5, scrollW, scrollH);
    ctx.strokeRect(startX, cy - scrollH * 0.5, scrollW, scrollH);

    // Horizontal decorative ink lines (no text)
    if (unrollT > 0.35) {
      ctx.strokeStyle = skinId === 'mansion_mahogany_1910' ? 'rgba(245, 200, 76, 0.35)' : 'rgba(60, 40, 30, 0.25)';
      ctx.lineWidth = 2;
      [-0.24, -0.08, 0.08, 0.24].forEach((offset) => {
        ctx.beginPath();
        ctx.moveTo(startX + scrollW * 0.08, cy + scrollH * offset);
        ctx.lineTo(startX + scrollW * 0.92, cy + scrollH * offset);
        ctx.stroke();
      });
    }

    // Ornate wooden/brass scroll rollers on anchor & leading edges
    [startX, startX + scrollW].forEach((rx) => {
      ctx.fillStyle = pal.secondary;
      ctx.strokeStyle = '#181822';
      ctx.lineWidth = 2.5;
      ctx.fillRect(rx - 7, cy - scrollH * 0.56, 14, scrollH * 1.12);
      ctx.strokeRect(rx - 7, cy - scrollH * 0.56, 14, scrollH * 1.12);
    });
    ctx.restore();

    // Heavy brass/iron stamp slams onto forward parchment at t = 0.42
    if (t >= 0.32) {
      const slamApproach = Math.min(1, (t - 0.32) / 0.1);
      const scale = t < 0.42 ? 2.3 - slamApproach * 1.3 : 1.0;
      const sealR = Math.min(48, h * 0.21) * scale;

      ctx.save();
      ctx.translate(stampX, cy);
      ctx.fillStyle = pal.primary;
      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, sealR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner emblem octagon/diamond
      ctx.rotate(t >= 0.42 ? 0.25 : t * 4);
      ctx.strokeStyle = pal.core;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = sealR * 0.64;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Expanding shockwave rings + ink-splatter droplets across all 3 rows (0.42..1.0)
    if (t >= 0.42) {
      const postT = (t - 0.42) / 0.58;
      [0, 0.14].forEach((delay) => {
        const rt = Math.max(0, postT - delay);
        if (rt <= 0) return;
        ctx.save();
        ctx.strokeStyle = delay === 0 ? pal.primary : pal.secondary;
        ctx.lineWidth = Math.max(2, 8 * (1 - rt));
        ctx.beginPath();
        ctx.arc(stampX, cy, rt * Math.max(w, h) * 0.56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      for (let i = 0; i < 32; i++) {
        const s = seeds[i];
        const dist = easeOutCubic(postT) * Math.max(w, h) * 0.5 * s.speed;
        const dx = stampX + Math.cos(s.angle) * dist + postT * w * 0.12;
        const dy = cy + Math.sin(s.angle) * dist;
        ctx.save();
        ctx.fillStyle = i % 2 === 0 ? pal.primary : pal.secondary;
        ctx.beginPath();
        ctx.arc(dx, dy, (3 + s.size * 5) * (1 - postT * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    return;
  }

  // =========================================================================
  // 7. CALCULATOR: Receipt Streamers & Coin Jackpot
  // =========================================================================
  if (shape === 'calculator') {
    const receiptReach = easeOutCubic(Math.min(1, t / 0.72)) * (w * 0.92);

    // 3 undulating thermal paper receipt ribbons across Rows 1-3
    lanes.forEach((ly, laneIdx) => {
      ctx.save();
      ctx.fillStyle = skinId === 'calc_clear_90s' ? 'rgba(255, 250, 224, 0.92)' : '#F4EBDD';
      ctx.strokeStyle = pal.dark;
      ctx.lineWidth = 2;
      const ribbonH = 22;
      ctx.beginPath();
      ctx.moveTo(0, ly - ribbonH * 0.5);
      for (let x = 0; x <= receiptReach; x += 24) {
        const wy = Math.sin(x * 0.035 - t * 14 + laneIdx * 1.4) * 7;
        ctx.lineTo(x, ly - ribbonH * 0.5 + wy);
      }
      for (let x = receiptReach; x >= 0; x -= 24) {
        const wy = Math.sin(x * 0.035 - t * 14 + laneIdx * 1.4) * 7;
        ctx.lineTo(x, ly + ribbonH * 0.5 + wy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Printed geometric dot-bars on receipt (NO text!)
      ctx.fillStyle = pal.primary;
      for (let x = 22; x < receiptReach - 18; x += 34) {
        const wy = Math.sin(x * 0.035 - t * 14 + laneIdx * 1.4) * 7;
        const barW = 12 + ((x + laneIdx * 7) % 10);
        ctx.fillRect(x, ly + wy - 3, barW, 6);
      }
      ctx.restore();
    });

    // Glowing LED equalizer / solar prism bars along the bottom/top
    for (let b = 0; b < 14; b++) {
      const bx = (w / 14) * b + 6;
      const bh = (18 + Math.abs(Math.sin(t * 16 + b * 0.7)) * 42) * (1 - t * 0.35);
      ctx.save();
      ctx.fillStyle = b % 2 === 0 ? pal.primary : pal.secondary;
      ctx.globalAlpha *= 0.65;
      ctx.fillRect(bx, h - bh, w / 14 - 12, bh);
      ctx.restore();
    }

    // 34+ spinning pixel coins & gold bullion bursting outward from t = 0.22
    if (t >= 0.22) {
      const ct = (t - 0.22) / 0.78;
      for (let i = 0; i < 34; i++) {
        const s = seeds[i];
        const dist = easeOutCubic(ct) * Math.max(w, h) * 0.52 * s.speed;
        const px = w * 0.34 + ct * w * 0.24 + Math.cos(s.angle) * dist;
        const py = h * 0.5 + Math.sin(s.angle) * dist + ct * ct * 38;
        const spinScale = Math.max(0.25, Math.abs(Math.cos(t * 14 + s.phase)));
        const r = 7 + s.size * 6;

        ctx.save();
        ctx.translate(px, py);
        if (skinId === 'calc_clear_90s' && s.alt) {
          // Gold bullion ingot
          ctx.rotate(t * s.rotSpeed);
          ctx.fillStyle = '#F5C84C';
          ctx.strokeStyle = '#181822';
          ctx.lineWidth = 1.8;
          ctx.fillRect(-r * 1.2, -r * 0.65, r * 2.4, r * 1.3);
          ctx.strokeRect(-r * 1.2, -r * 0.65, r * 2.4, r * 1.3);
        } else {
          // Spinning coin
          ctx.scale(spinScale, 1);
          ctx.fillStyle =
            skinId === 'kalkulator_raksasa'
              ? i % 2 === 0
                ? '#D98A4E'
                : '#F5C84C'
              : skinId === 'calc_solar_mint'
              ? '#5CE0A4'
              : '#F5C84C';
          ctx.strokeStyle = '#181822';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-2, -r * 0.45, 4, r * 0.9);
        }
        ctx.restore();
      }
    }
    return;
  }
}
