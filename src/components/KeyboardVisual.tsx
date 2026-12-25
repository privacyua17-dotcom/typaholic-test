import React from 'react';
import {
  ActiveDisruption,
  KeyboardShapeId as CoreKeyboardShapeId,
  KeyboardSkin,
  Language,
} from '../types/game';
import { TactileHpBar } from './arena/TactileHpBar';

export type AnyKeyboardShapeId =
  | CoreKeyboardShapeId
  | 'classic_office_tkl'
  | 'laptop_chiclet_75'
  | 'vintage_full_104'
  | 'gaming_65_oled'
  | 'true_split_rgb'
  | 'retro_1985'
  | 'retro_typewriter_1985'
  | 'antique_1910'
  | 'antique_typewriter_1910'
  | 'calc_2005';

export interface KeyboardBlocksHp {
  left: number;
  leftMax: number;
  main: number;
  mainMax: number;
  right: number;
  rightMax: number;
}

export interface KeyboardVisualProps {
  shape?: AnyKeyboardShapeId;
  skin: KeyboardSkin;
  pressedKeys?: Set<string>;
  targetLetters?: string[];
  blocks?: KeyboardBlocksHp;
  damage?: number; // 0..1 optional overall damage override
  hpRatio?: number;
  shieldAmount?: number;
  shieldMax?: number;
  wpm?: number;
  combo?: number;
  flowIntensity?: number;
  disruptions?: ActiveDisruption[];
  isRecoiling?: boolean;
  isHit?: boolean;
  isUltSweeping?: boolean;
  ultDirection?: 'right' | 'left';
  isRival?: boolean;
  compact?: boolean;
  showBlockBars?: boolean;
  lang?: Language;
  onVirtualKeyClick?: (key: string) => void;
}

function normalizeShape(shape?: AnyKeyboardShapeId, fallback?: CoreKeyboardShapeId): CoreKeyboardShapeId {
  const raw = shape || fallback || 'office_tkl';
  switch (raw) {
    case 'classic_office_tkl':
      return 'office_tkl';
    case 'laptop_chiclet_75':
      return 'laptop_chiclet';
    case 'vintage_full_104':
      return 'full_104';
    case 'gaming_65_oled':
      return 'oled_65';
    case 'true_split_rgb':
      return 'true_split';
    case 'retro_1985':
    case 'retro_typewriter_1985':
      return 'typewriter_vintage';
    case 'antique_1910':
    case 'antique_typewriter_1910':
      return 'typewriter_mansion';
    case 'calc_2005':
      return 'calculator';
    default:
      return raw as CoreKeyboardShapeId;
  }
}

interface KeyDef {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zone: 'left' | 'main' | 'right';
  kind?: 'alpha' | 'mod' | 'accent';
  round?: boolean;
}

const STANDARD_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

function getZoneByColRatio(ratio: number): 'left' | 'main' | 'right' {
  if (ratio < 0.3) return 'left';
  if (ratio > 0.7) return 'right';
  return 'main';
}

const LEFT_HAND_KEYS = new Set([
  '1', '2', '3', '4', '5',
  'Q', 'W', 'E', 'R', 'T',
  'A', 'S', 'D', 'F', 'G',
  'Z', 'X', 'C', 'V',
  'SPASI', 'SPACE', ' ',
]);

const RIGHT_HAND_KEYS = new Set([
  '6', '7', '8', '9', '0',
  'Y', 'U', 'I', 'O', 'P',
  'H', 'J', 'K', 'L',
  'B', 'N', 'M',
  'ENT', 'ENTER',
]);

export const KeyboardVisual: React.FC<KeyboardVisualProps> = ({
  shape,
  skin,
  pressedKeys = new Set(),
  targetLetters = [],
  blocks,
  damage,
  hpRatio = 1,
  shieldAmount = 0,
  shieldMax = 80,
  wpm = 0,
  combo = 0,
  flowIntensity = 1,
  isRecoiling = false,
  isHit = false,
  isUltSweeping = false,
  ultDirection,
  isRival = false,
  compact = false,
  showBlockBars = false,
  lang = 'id',
  onVirtualKeyClick,
}) => {
  const uid = React.useId();
  const vintageClipId = `vintagePaperClip-${uid}`;
  const mansionClipId = `mansionPaperClip-${uid}`;
  const ergoClipId = `ergoWaveClip-${uid}`;
  const calcReceiptClipId = `calcReceiptClip-${uid}`;
  const [strokeCount, setStrokeCount] = React.useState(0);

  React.useEffect(() => {
    if (pressedKeys.size > 0 || isRecoiling) {
      setStrokeCount((c) => c + 1);
    }
  }, [pressedKeys, isRecoiling]);

  const canonicalShape = normalizeShape(shape);
  const targetSet = new Set(targetLetters.map((t) => t.toUpperCase()));
  const pressedSet = new Set(Array.from(pressedKeys).map((k) => k.toUpperCase()));
  const isActivelyTyping = pressedSet.size > 0 || isRecoiling;
  const laserColor = skin.vfx?.accentColor || skin.underglowColor;

  const leftRatio = blocks
    ? Math.max(0, blocks.left / Math.max(1, blocks.leftMax))
    : damage !== undefined
    ? Math.max(0, 1 - damage)
    : hpRatio;
  const mainRatio = blocks
    ? Math.max(0, blocks.main / Math.max(1, blocks.mainMax))
    : damage !== undefined
    ? Math.max(0, 1 - damage)
    : hpRatio;
  const rightRatio = blocks
    ? Math.max(0, blocks.right / Math.max(1, blocks.rightMax))
    : damage !== undefined
    ? Math.max(0, 1 - damage)
    : hpRatio;

  const zoneRatio = (z: 'left' | 'main' | 'right') =>
    z === 'left' ? leftRatio : z === 'right' ? rightRatio : mainRatio;

  const shieldRatio =
    shieldAmount > 0 ? Math.min(1, shieldAmount / Math.max(1, shieldMax)) : 0;

  const isKeyPopped = (key: KeyDef, idx: number): boolean => {
    const zr = zoneRatio(key.zone);
    if (zr <= 0) return true;
    if (zr < 0.25 && (idx % 2 === 0 || key.label === 'W' || key.label === 'E' || key.label === 'I')) {
      return true;
    }
    if (zr < 0.5 && (idx % 3 === 1 || key.label === 'A' || key.label === 'K')) {
      return true;
    }
    if (zr < 0.75 && (idx % 6 === 1 || key.label === 'R' || key.label === 'J')) {
      return true;
    }
    return false;
  };

  // Generate 1-3 flying/scattered detached keycaps per threshold (<75%, <50%, <25%)
  const poppedFlyingKeycaps = (() => {
    const out: {
      id: string;
      label: string;
      leftPct: number;
      popX: string;
      popRot: string;
      isAccent: boolean;
    }[] = [];
    const defs: {
      zone: 'left' | 'main' | 'right';
      ratio: number;
      baseLeft: number;
      caps: { th: number; label: string; dx: string; rot: string; accent?: boolean }[];
    }[] = [
      {
        zone: 'left',
        ratio: leftRatio,
        baseLeft: 18,
        caps: [
          { th: 0.75, label: 'R', dx: '-18px', rot: '-26deg' },
          { th: 0.5, label: 'A', dx: '12px', rot: '22deg', accent: true },
          { th: 0.25, label: 'W', dx: '-8px', rot: '-42deg' },
        ],
      },
      {
        zone: 'main',
        ratio: mainRatio,
        baseLeft: 50,
        caps: [
          { th: 0.75, label: 'G', dx: '-14px', rot: '19deg' },
          { th: 0.5, label: 'T', dx: '18px', rot: '-31deg', accent: true },
          { th: 0.25, label: 'Y', dx: '4px', rot: '44deg' },
        ],
      },
      {
        zone: 'right',
        ratio: rightRatio,
        baseLeft: 82,
        caps: [
          { th: 0.75, label: 'J', dx: '16px', rot: '24deg' },
          { th: 0.5, label: 'K', dx: '-14px', rot: '-28deg' },
          { th: 0.25, label: 'I', dx: '10px', rot: '38deg', accent: true },
        ],
      },
    ];
    for (const d of defs) {
      d.caps.forEach((c, idx) => {
        if (d.ratio < c.th) {
          out.push({
            id: `pop_${d.zone}_${c.th}`,
            label: c.label,
            leftPct: d.baseLeft + (idx - 1) * 5,
            popX: c.dx,
            popRot: c.rot,
            isAccent: Boolean(c.accent),
          });
        }
      });
    }
    return out;
  })();

  const renderKeycap = (k: KeyDef, idx: number) => {
    const popped = isKeyPopped(k, idx);
    const upper = k.label.toUpperCase();
    const isPressed = pressedSet.has(upper) || (upper === 'SPACE' && pressedSet.has(' '));
    const isTarget = targetSet.has(upper) || (upper === 'SPACE' && targetSet.has(' '));

    const fill = isPressed
      ? '#F5C84C'
      : k.kind === 'accent'
      ? skin.accentKeyBg
      : k.kind === 'mod'
      ? skin.modKeyBg
      : skin.alphaKeyBg;
    const textFill = isPressed
      ? '#181822'
      : k.kind === 'accent'
      ? skin.accentKeyText
      : k.kind === 'mod'
      ? skin.modKeyText
      : skin.alphaKeyText;

    const handleClick = () => {
      if (!onVirtualKeyClick) return;
      onVirtualKeyClick(upper === 'SPACE' ? ' ' : upper);
    };

    if (popped) {
      const cx = k.x + k.w / 2;
      const cy = k.y + k.h / 2;
      return (
        <g key={`${k.label}_${idx}`} opacity={0.85}>
          <rect
            x={k.x + 1}
            y={k.y + 1}
            width={Math.max(4, k.w - 2)}
            height={Math.max(4, k.h - 2)}
            rx={k.round ? k.w / 2 : 3}
            fill="#14151E"
            stroke="#292936"
            strokeWidth={1}
          />
          <line x1={cx - 3} y1={cy} x2={cx + 3} y2={cy} stroke="#FF5559" strokeWidth={1.6} />
          <line x1={cx} y1={cy - 3} x2={cx} y2={cy + 3} stroke="#FF5559" strokeWidth={1.6} />
        </g>
      );
    }

    const isChiclet = canonicalShape === 'laptop_chiclet';
    const pressTranslate = isPressed ? (isChiclet ? 'translate(0, 1.5)' : 'translate(0, 2.5)') : undefined;
    const shadowOffset = isChiclet ? 1.2 : 2.6;
    const hasHomingBar = upper === 'F' || upper === 'J';
    const rOuter = isChiclet ? 2 : 3.2;
    const rTop = isChiclet ? 2 : 2.8;

    return (
      <g
        key={`${k.label}_${idx}`}
        transform={pressTranslate}
        onClick={handleClick}
        className={onVirtualKeyClick ? 'cursor-pointer' : undefined}
      >
        {k.round ? (
          <>
            {/* Layer 1: Recessed Switch Socket Skirt */}
            <circle
              cx={k.x + k.w / 2}
              cy={k.y + k.h / 2 + 2.4}
              r={k.w / 2 + 0.8}
              fill="#0C0D14"
            />
            {/* Layer 2: 3D Brass/Chrome Sidewall Bevel */}
            <circle
              cx={k.x + k.w / 2}
              cy={k.y + k.h / 2 + 1.1}
              r={k.w / 2}
              fill={isTarget ? '#318E92' : '#7E6424'}
              stroke="#14141C"
              strokeWidth={1}
            />
            {/* Layer 3: Dished Top Cap + Specular Highlight Arc */}
            <circle
              cx={k.x + k.w / 2}
              cy={k.y + k.h / 2}
              r={Math.max(3, k.w / 2 - 0.8)}
              fill={fill}
              stroke={isTarget ? '#57DCE0' : '#D4A838'}
              strokeWidth={isTarget ? 2 : 1.3}
            />
            <circle
              cx={k.x + k.w / 2}
              cy={k.y + k.h / 2 - 0.4}
              r={Math.max(2, k.w / 2 - 2.6)}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.2}
              strokeWidth={0.8}
            />
          </>
        ) : (
          <>
            {/* Layer 1: Recessed Housing Skirt */}
            <rect
              x={k.x - 0.5}
              y={k.y + shadowOffset - 0.4}
              width={k.w + 1}
              height={k.h + 1}
              rx={rOuter}
              fill="#0C0D14"
            />
            {/* Layer 2: Shaded 3D Sidewall Bevel */}
            <rect
              x={k.x}
              y={k.y + shadowOffset * 0.65}
              width={k.w}
              height={k.h}
              rx={rOuter}
              fill={fill}
              stroke="#14141C"
              strokeWidth={1}
            />
            <rect
              x={k.x}
              y={k.y + shadowOffset * 0.65}
              width={k.w}
              height={k.h}
              rx={rOuter}
              fill="#0B0C12"
              fillOpacity={0.48}
            />
            {/* Layer 3: Dished Top Face + Specular Top Rim Highlight */}
            <rect
              x={k.x}
              y={k.y}
              width={k.w}
              height={k.h}
              rx={rTop}
              fill={fill}
              stroke={isTarget ? '#57DCE0' : '#181822'}
              strokeWidth={isTarget ? 2 : 1.15}
            />
            {k.w >= 14 && k.h >= 12 && (
              <rect
                x={k.x + 1.8}
                y={k.y + 1.4}
                width={Math.max(4, k.w - 3.6)}
                height={Math.max(4, k.h - 4.2)}
                rx={Math.max(1.5, rTop - 1)}
                fill="#FFFFFF"
                fillOpacity={0.07}
                stroke="#FFFFFF"
                strokeOpacity={0.22}
                strokeWidth={0.7}
                pointerEvents="none"
              />
            )}
          </>
        )}
        <text
          x={k.x + k.w / 2}
          y={k.y + k.h / 2 + (hasHomingBar ? 2.6 : 3.4)}
          textAnchor="middle"
          fontSize={k.label.length > 2 ? 6.8 : 8.4}
          fontWeight="800"
          fontFamily="'JetBrains Mono', monospace"
          fill={textFill}
          pointerEvents="none"
        >
          {k.label}
        </text>
        {hasHomingBar && (
          <line
            x1={k.x + k.w / 2 - 4}
            y1={k.y + k.h - 3.2}
            x2={k.x + k.w / 2 + 4}
            y2={k.y + k.h - 3.2}
            stroke={textFill}
            strokeOpacity={0.75}
            strokeWidth={1.3}
            strokeLinecap="round"
            pointerEvents="none"
          />
        )}
      </g>
    );
  };

  const renderShapeBody = () => {
    // 0A. CLASSIC OFFICE TKL: Boxy matte chassis, Esc + F1..F12, 6-key nav cluster, inverted-T arrows, 3 status LEDs, zero RGB
    if (canonicalShape === 'office_tkl') {
      const tklKeys: KeyDef[] = [];
      const fRowLabels = ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
      fRowLabels.forEach((lbl, idx) => {
        const x = idx === 0 ? 22 : 48 + (idx - 1) * 20.5 + (idx > 4 ? 3 : 0) + (idx > 8 ? 3 : 0);
        tklKeys.push({
          label: lbl,
          x,
          y: 26,
          w: idx === 0 ? 20 : 18,
          h: 13,
          zone: getZoneByColRatio(idx / fRowLabels.length),
          kind: idx === 0 ? 'accent' : 'mod',
        });
      });

      STANDARD_ROWS.forEach((row, rIdx) => {
        const rowOffset = rIdx === 1 ? 8 : rIdx === 2 ? 14 : rIdx === 3 ? 22 : 0;
        row.forEach((lbl, cIdx) => {
          const x = 22 + rowOffset + cIdx * 25;
          if (x + 22 > 296) return;
          tklKeys.push({
            label: lbl,
            x,
            y: 44 + rIdx * 22,
            w: 22,
            h: 19,
            zone: getZoneByColRatio(cIdx / row.length),
            kind: 'alpha',
          });
        });
      });

      // Space & Enter + 6-key Nav cluster (Ins/Hm/PU, Del/End/PD) + Inverted-T arrows
      tklKeys.push(
        { label: 'ENT', x: 244, y: 88, w: 48, h: 19, zone: 'right', kind: 'accent' },
        { label: 'SPACE', x: 84, y: 132, w: 146, h: 19, zone: 'main', kind: 'mod' },
        { label: 'INS', x: 306, y: 44, w: 22, h: 17, zone: 'right', kind: 'mod' },
        { label: 'HM', x: 330, y: 44, w: 22, h: 17, zone: 'right', kind: 'mod' },
        { label: 'PU', x: 354, y: 44, w: 22, h: 17, zone: 'right', kind: 'mod' },
        { label: 'DEL', x: 306, y: 65, w: 22, h: 17, zone: 'right', kind: 'mod' },
        { label: 'END', x: 330, y: 65, w: 22, h: 17, zone: 'right', kind: 'mod' },
        { label: 'PD', x: 354, y: 65, w: 22, h: 17, zone: 'right', kind: 'mod' },
        { label: '▲', x: 330, y: 110, w: 22, h: 18, zone: 'right', kind: 'mod' },
        { label: '◀', x: 306, y: 132, w: 22, h: 19, zone: 'right', kind: 'mod' },
        { label: '▼', x: 330, y: 132, w: 22, h: 19, zone: 'right', kind: 'mod' },
        { label: '▶', x: 354, y: 132, w: 22, h: 19, zone: 'right', kind: 'mod' }
      );

      const led0 = isActivelyTyping || strokeCount % 3 === 1;
      const led1 = isActivelyTyping && strokeCount % 2 === 0;
      const led2 = wpm > 50 || strokeCount % 4 === 2;

      return (
        <>
          <rect
            x={10}
            y={18}
            width={380}
            height={157}
            rx={7}
            fill="#0D0E14"
          />
          <rect
            x={10}
            y={16}
            width={380}
            height={156}
            rx={7}
            fill={skin.caseBg}
            stroke={skin.caseBorder}
            strokeWidth={3}
          />
          <line x1={16} y1={18.5} x2={384} y2={18.5} stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={1.2} />
          <rect
            x={17}
            y={22}
            width={366}
            height={142}
            rx={4}
            fill={skin.plateBg}
            stroke="#181822"
            strokeWidth={1.5}
          />
          {/* Corner Chassis Screws */}
          {[
            [14, 20],
            [386, 20],
            [14, 168],
            [386, 168],
          ].map(([sx, sy], sIdx) => (
            <circle key={sIdx} cx={sx} cy={sy} r={1.8} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={0.6} />
          ))}
          {/* Subtle divider groove between main block and nav/arrows */}
          <line x1={300} y1={24} x2={300} y2={160} stroke="#181822" strokeOpacity={0.35} strokeWidth={1.5} />
          {/* 3 classic status LEDs (Num / Caps / Scr) */}
          <g>
            <rect x={312} y={26} width={58} height={11} rx={2} fill="#14161D" stroke="#2D323E" strokeWidth={1} />
            <circle cx={322} cy={31.5} r={2.3} fill={led0 ? '#8CCF8A' : '#334038'} />
            <circle cx={341} cy={31.5} r={2.3} fill={led1 ? '#57DCE0' : '#2C3B40'} />
            <circle cx={360} cy={31.5} r={2.3} fill={led2 ? '#F5C84C' : '#3E3928'} />
          </g>
          {tklKeys.map(renderKeycap)}
        </>
      );
    }

    // 0B. LAPTOP CHICLET 75%: Sleek rounded aluminum frame, tight flat chiclet keys, slim top row, shallow travel
    if (canonicalShape === 'laptop_chiclet') {
      const chicletKeys: KeyDef[] = [];
      const topRow = ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'DEL'];
      topRow.forEach((lbl, idx) => {
        chicletKeys.push({
          label: lbl,
          x: 24 + idx * 25,
          y: 26,
          w: 22,
          h: 11,
          zone: getZoneByColRatio(idx / topRow.length),
          kind: idx === 0 ? 'accent' : 'mod',
        });
      });

      STANDARD_ROWS.forEach((row, rIdx) => {
        const rowOffset = rIdx === 1 ? 8 : rIdx === 2 ? 15 : rIdx === 3 ? 24 : 0;
        row.forEach((lbl, cIdx) => {
          const x = 24 + rowOffset + cIdx * 31;
          if (x + 28 > 346) return;
          chicletKeys.push({
            label: lbl,
            x,
            y: 41 + rIdx * 23,
            w: 28,
            h: 20,
            zone: getZoneByColRatio(cIdx / row.length),
            kind: 'alpha',
          });
        });
      });

      chicletKeys.push(
        { label: 'RET', x: 324, y: 87, w: 50, h: 20, zone: 'right', kind: 'accent' },
        { label: 'SPACE', x: 100, y: 134, w: 174, h: 19, zone: 'main', kind: 'mod' },
        { label: '◀', x: 292, y: 138, w: 24, h: 15, zone: 'right', kind: 'mod' },
        { label: '▲', x: 319, y: 132, w: 24, h: 10, zone: 'right', kind: 'mod' },
        { label: '▼', x: 319, y: 144, w: 24, h: 10, zone: 'right', kind: 'mod' },
        { label: '▶', x: 346, y: 138, w: 24, h: 15, zone: 'right', kind: 'mod' }
      );

      return (
        <>
          <rect
            x={14}
            y={20}
            width={372}
            height={155}
            rx={15}
            fill="#0D0E14"
          />
          <rect
            x={14}
            y={18}
            width={372}
            height={154}
            rx={15}
            fill={skin.caseBg}
            stroke={skin.caseBorder}
            strokeWidth={2.5}
          />
          {/* Unibody machined chamfer highlight */}
          <rect
            x={16}
            y={20}
            width={368}
            height={150}
            rx={13}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.18}
            strokeWidth={1}
          />
          {/* Unibody recessed island tray */}
          <rect
            x={20}
            y={23}
            width={360}
            height={136}
            rx={8}
            fill={skin.plateBg}
            stroke={skin.caseBorder}
            strokeOpacity={0.4}
            strokeWidth={1.2}
          />
          {/* Slim laptop trackpad hint at bottom center */}
          <rect
            x={146}
            y={162}
            width={108}
            height={6}
            rx={3}
            fill={skin.plateBg}
            stroke={skin.caseBorder}
            strokeOpacity={0.45}
            strokeWidth={1}
          />
          {chicletKeys.map(renderKeycap)}
        </>
      );
    }

    // 0C. VINTAGE FULL-SIZE 104: Alphabet + Nav/Arrows + Right-hand Numpad (0-9, +, Ent) + 3 green status LEDs
    if (canonicalShape === 'full_104') {
      const fullKeys: KeyDef[] = [];
      const fLabels = ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
      fLabels.forEach((lbl, idx) => {
        fullKeys.push({
          label: lbl,
          x: 14 + idx * 17.6,
          y: 25,
          w: 15.5,
          h: 12,
          zone: getZoneByColRatio(idx / fLabels.length),
          kind: idx === 0 ? 'accent' : 'mod',
        });
      });

      STANDARD_ROWS.forEach((row, rIdx) => {
        const rowOffset = rIdx === 1 ? 6 : rIdx === 2 ? 10 : rIdx === 3 ? 16 : 0;
        row.forEach((lbl, cIdx) => {
          const x = 14 + rowOffset + cIdx * 21.5;
          if (x + 19 > 238) return;
          fullKeys.push({
            label: lbl,
            x,
            y: 42 + rIdx * 22,
            w: 19,
            h: 19,
            zone: getZoneByColRatio(cIdx / row.length),
            kind: 'alpha',
          });
        });
      });

      // Space & Enter + Nav + Arrows + Numpad
      fullKeys.push(
        { label: 'ENT', x: 206, y: 86, w: 32, h: 19, zone: 'main', kind: 'accent' },
        { label: 'SPACE', x: 64, y: 130, w: 126, h: 19, zone: 'main', kind: 'mod' },
        // Center Nav 6-pack + inverted-T arrows
        { label: 'IN', x: 244, y: 42, w: 16, h: 16, zone: 'main', kind: 'mod' },
        { label: 'HM', x: 262, y: 42, w: 16, h: 16, zone: 'main', kind: 'mod' },
        { label: 'PU', x: 280, y: 42, w: 16, h: 16, zone: 'main', kind: 'mod' },
        { label: 'DL', x: 244, y: 61, w: 16, h: 16, zone: 'main', kind: 'mod' },
        { label: 'EN', x: 262, y: 61, w: 16, h: 16, zone: 'main', kind: 'mod' },
        { label: 'PD', x: 280, y: 61, w: 16, h: 16, zone: 'main', kind: 'mod' },
        { label: '▲', x: 262, y: 109, w: 16, h: 18, zone: 'main', kind: 'mod' },
        { label: '◀', x: 244, y: 130, w: 16, h: 19, zone: 'main', kind: 'mod' },
        { label: '▼', x: 262, y: 130, w: 16, h: 19, zone: 'main', kind: 'mod' },
        { label: '▶', x: 280, y: 130, w: 16, h: 19, zone: 'main', kind: 'mod' },
        // Numpad (Right Zone)
        { label: '7', x: 304, y: 42, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '8', x: 324, y: 42, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '9', x: 344, y: 42, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '+', x: 364, y: 42, w: 20, h: 41, zone: 'right', kind: 'mod' },
        { label: '4', x: 304, y: 64, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '5', x: 324, y: 64, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '6', x: 344, y: 64, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '1', x: 304, y: 86, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '2', x: 324, y: 86, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '3', x: 344, y: 86, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: '0', x: 304, y: 130, w: 38, h: 19, zone: 'right', kind: 'alpha' },
        { label: '.', x: 344, y: 130, w: 18, h: 19, zone: 'right', kind: 'alpha' },
        { label: 'EN', x: 364, y: 108, w: 20, h: 41, zone: 'right', kind: 'accent' }
      );

      const ledPulse = wpm >= 60 || isActivelyTyping;
      return (
        <>
          <rect
            x={6}
            y={21}
            width={388}
            height={154}
            rx={6}
            fill="#0D0E14"
          />
          <rect
            x={6}
            y={18}
            width={388}
            height={154}
            rx={6}
            fill={skin.caseBg}
            stroke={skin.caseBorder}
            strokeWidth={3}
          />
          <line x1={12} y1={20} x2={388} y2={20} stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={1.2} />
          <rect
            x={11}
            y={22}
            width={378}
            height={142}
            rx={3}
            fill={skin.plateBg}
            stroke="#181822"
            strokeWidth={1.4}
          />
          <line x1={300} y1={24} x2={300} y2={160} stroke="#181822" strokeOpacity={0.35} strokeWidth={1.2} />
          {/* Status plate + 3 pulsing green LEDs above Numpad */}
          <rect x={304} y={24} width={80} height={13} rx={2} fill="#141815" stroke="#2E3630" strokeWidth={1} />
          <circle cx={322} cy={30.5} r={2.6} fill={ledPulse || strokeCount % 3 === 0 ? '#4ADE80' : '#265336'} />
          <circle cx={344} cy={30.5} r={2.6} fill={ledPulse && strokeCount % 2 === 0 ? '#4ADE80' : '#265336'} />
          <circle cx={366} cy={30.5} r={2.6} fill={wpm >= 40 || isActivelyTyping ? '#4ADE80' : '#265336'} />
          {fullKeys.map(renderKeycap)}
        </>
      );
    }

    // 1. TRUE SPLIT RGB: independent left/right half recoil + bridge cable electric pulse
    if (canonicalShape === 'true_split') {
      const leftKeys: KeyDef[] = [];
      const rightKeys: KeyDef[] = [];

      STANDARD_ROWS.forEach((row, rIdx) => {
        const splitAt = Math.ceil(row.length / 2);
        const lRow = row.slice(0, splitAt);
        const rRow = row.slice(splitAt);
        const keyW = 24;
        const gap = 4;
        lRow.forEach((lbl, cIdx) => {
          leftKeys.push({
            label: lbl,
            x: 20 + cIdx * (keyW + gap) + rIdx * 2,
            y: 44 + rIdx * 23,
            w: keyW,
            h: 19,
            zone: 'left',
            kind: rIdx === 0 && cIdx === 0 ? 'accent' : 'alpha',
          });
        });
        rRow.forEach((lbl, cIdx) => {
          rightKeys.push({
            label: lbl,
            x: 242 + cIdx * (keyW + gap) - rIdx * 2,
            y: 44 + rIdx * 23,
            w: keyW,
            h: 19,
            zone: 'right',
            kind: rIdx === 1 && cIdx === rRow.length - 1 ? 'accent' : 'alpha',
          });
        });
      });
      leftKeys.push({
        label: 'SPASI',
        x: 68,
        y: 138,
        w: 76,
        h: 18,
        zone: 'main',
        kind: 'mod',
      });
      rightKeys.push({
        label: 'ENT',
        x: 256,
        y: 138,
        w: 76,
        h: 18,
        zone: 'main',
        kind: 'accent',
      });

      const hasLeftKey = Array.from(pressedSet).some((k) => LEFT_HAND_KEYS.has(k));
      const hasRightKey = Array.from(pressedSet).some((k) => RIGHT_HAND_KEYS.has(k));
      const leftRecoil = hasLeftKey || (isRecoiling && !hasRightKey && strokeCount % 2 === 0);
      const rightRecoil = hasRightKey || (isRecoiling && !hasLeftKey && strokeCount % 2 === 1);
      const cablePulseActive = isActivelyTyping || wpm >= 35 || combo >= 3;

      return (
        <>
          {/* Curved Center Bridge Cable + Traveling Electric Signal Pulse */}
          <path
            d="M 168 42 Q 200 10 232 42"
            fill="none"
            stroke={skin.underglowColor}
            strokeWidth={cablePulseActive ? 4.8 : 4}
            strokeLinecap="round"
          />
          <path
            d="M 168 42 Q 200 10 232 42"
            fill="none"
            stroke="#181822"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          {cablePulseActive && (
            <circle
              key={`cable-${strokeCount}`}
              r={isActivelyTyping ? 4.5 : 3.2}
              fill="#FFFFFF"
              stroke={laserColor}
              strokeWidth={1.8}
              className="keeb-bridge-pulse"
            />
          )}

          {/* Left Split Half (independent recoil) */}
          <g
            transform={
              leftRecoil ? 'translate(-4, 2) rotate(-3.4 94 100)' : 'rotate(-2.5 94 100)'
            }
            className="transition-transform duration-75"
          >
            <rect
              x={10}
              y={35}
              width={166}
              height={136}
              rx={10}
              fill="#0C0D14"
            />
            <rect
              x={10}
              y={32}
              width={166}
              height={136}
              rx={10}
              fill={skin.caseBg}
              stroke={leftRecoil ? '#F5C84C' : skin.underglowColor}
              strokeWidth={3}
            />
            <rect
              x={16}
              y={38}
              width={154}
              height={124}
              rx={7}
              fill={skin.plateBg}
              stroke="#181822"
              strokeWidth={1.5}
            />
            <circle cx={14} cy={36} r={1.6} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={0.6} />
            <circle cx={172} cy={164} r={1.6} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={0.6} />
            {leftKeys.map(renderKeycap)}
          </g>

          {/* Right Split Half (independent recoil) */}
          <g
            transform={
              rightRecoil ? 'translate(4, 2) rotate(3.4 306 100)' : 'rotate(2.5 306 100)'
            }
            className="transition-transform duration-75"
          >
            <rect
              x={224}
              y={35}
              width={166}
              height={136}
              rx={10}
              fill="#0C0D14"
            />
            <rect
              x={224}
              y={32}
              width={166}
              height={136}
              rx={10}
              fill={skin.caseBg}
              stroke={rightRecoil ? '#F5C84C' : skin.underglowColor}
              strokeWidth={3}
            />
            <rect
              x={230}
              y={38}
              width={154}
              height={124}
              rx={7}
              fill={skin.plateBg}
              stroke="#181822"
              strokeWidth={1.5}
            />
            <circle cx={228} cy={36} r={1.6} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={0.6} />
            <circle cx={386} cy={164} r={1.6} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={0.6} />
            {rightKeys.map(renderKeycap)}
          </g>
        </>
      );
    }

    // 2. ERGO WAVE: rotating center dial + clipped expanding wave ripple across chassis
    if (canonicalShape === 'ergo_wave') {
      const waveKeys: KeyDef[] = [];
      STANDARD_ROWS.forEach((row, rIdx) => {
        const keyW = 24;
        const gap = 4;
        const rowOffset = (10 - row.length) * 14;
        row.forEach((lbl, cIdx) => {
          const halfSpread = cIdx >= row.length / 2 ? 24 : 0;
          const archLift = Math.sin((cIdx / Math.max(1, row.length - 1)) * Math.PI) * 8;
          waveKeys.push({
            label: lbl,
            x: 42 + rowOffset + cIdx * (keyW + gap) + halfSpread,
            y: 44 + rIdx * 22 - archLift,
            w: keyW,
            h: 18,
            zone: getZoneByColRatio(cIdx / Math.max(1, row.length - 1)),
            kind: lbl === 'Q' || lbl === 'P' ? 'accent' : 'alpha',
          });
        });
      });

      const dialAngle = (strokeCount * 40 + combo * 18) % 360;

      return (
        <>
          <defs>
            <clipPath id={ergoClipId}>
              <path d="M 16 40 Q 200 10 384 40 L 392 162 Q 200 184 8 162 Z" />
            </clipPath>
          </defs>
          {/* Curved Unibody Wave Polygon + Bevel Depth */}
          <path
            d="M 16 43 Q 200 13 384 43 L 392 165 Q 200 187 8 165 Z"
            fill="#0C0D14"
          />
          <path
            d="M 16 40 Q 200 10 384 40 L 392 162 Q 200 184 8 162 Z"
            fill={skin.caseBg}
            stroke={skin.caseBorder}
            strokeWidth={3}
          />
          <path
            d="M 24 44 Q 200 18 376 44 L 380 132 Q 200 144 20 132 Z"
            fill={skin.plateBg}
            stroke="#181822"
            strokeWidth={1.5}
          />
          {/* Expanding Wave Ripple Clipped Inside Chassis */}
          {strokeCount > 0 && (
            <g clipPath={`url(#${ergoClipId})`} pointerEvents="none">
              <ellipse
                key={`wave-${strokeCount}`}
                cx={200}
                cy={76}
                rx={36}
                ry={18}
                fill="none"
                stroke={laserColor}
                className="keeb-wave-ripple"
              />
            </g>
          )}
          {/* Cushioned Palm Rest */}
          <path
            d="M 18 138 Q 200 150 382 138 L 388 158 Q 200 176 12 158 Z"
            fill={skin.modKeyBg}
            stroke="#181822"
            strokeWidth={1.5}
          />
          {/* Rotating Circular Center Dial */}
          <g transform={`rotate(${dialAngle} 200 76)`}>
            <circle
              cx={200}
              cy={76}
              r={12}
              fill={skin.accentKeyBg}
              stroke="#181822"
              strokeWidth={2}
            />
            <line
              x1={200}
              y1={66}
              x2={200}
              y2={72}
              stroke={skin.accentKeyText}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <circle cx={200} cy={76} r={3.5} fill={skin.accentKeyText} />
          </g>
          {waveKeys.map(renderKeycap)}
          {renderKeycap(
            {
              label: 'SPACE',
              x: 138,
              y: 124,
              w: 124,
              h: 16,
              zone: 'main',
              kind: 'accent',
            },
            99
          )}
        </>
      );
    }

    // 3. MALTRON 3D: spinning center trackball + WPM RPM ring + sequential numpad LEDs
    if (canonicalShape === 'maltron_3d') {
      const leftWellKeys: KeyDef[] = [];
      const rightWellKeys: KeyDef[] = [];
      STANDARD_ROWS.slice(1).forEach((row, rIdx) => {
        const lPart = row.slice(0, Math.min(5, Math.ceil(row.length / 2)));
        const rPart = row.slice(Math.ceil(row.length / 2));
        lPart.forEach((lbl, cIdx) => {
          leftWellKeys.push({
            label: lbl,
            x: 24 + cIdx * 24,
            y: 44 + rIdx * 24 + Math.abs(cIdx - 2) * 2,
            w: 21,
            h: 19,
            zone: 'left',
            kind: lbl === 'Q' ? 'accent' : 'alpha',
          });
        });
        rPart.forEach((lbl, cIdx) => {
          rightWellKeys.push({
            label: lbl,
            x: 256 + cIdx * 24,
            y: 44 + rIdx * 24 + Math.abs(cIdx - 2) * 2,
            w: 21,
            h: 19,
            zone: 'right',
            kind: lbl === 'P' ? 'accent' : 'alpha',
          });
        });
      });

      const numpad = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
      const trackballAngle = (strokeCount * 48 + combo * 24 + wpm * 3) % 360;
      const rpmIntensity = Math.min(1, wpm / 95);
      const activeLedIdx = (combo + strokeCount) % 9;

      return (
        <>
          {/* Sculpted 3D Chassis + Lower Drop Skirt */}
          <rect
            x={10}
            y={21}
            width={380}
            height={156}
            rx={16}
            fill="#0C0D14"
          />
          <rect
            x={10}
            y={18}
            width={380}
            height={156}
            rx={16}
            fill={skin.caseBg}
            stroke={skin.caseBorder}
            strokeWidth={3}
          />
          {/* Left Concave Keywell */}
          <rect
            x={18}
            y={30}
            width={136}
            height={126}
            rx={14}
            fill={skin.plateBg}
            stroke="#181822"
            strokeWidth={2}
          />
          {/* Right Concave Keywell */}
          <rect
            x={246}
            y={30}
            width={136}
            height={126}
            rx={14}
            fill={skin.plateBg}
            stroke="#181822"
            strokeWidth={2}
          />
          {/* Ergonomic Keywell Rim Highlights */}
          <circle cx={20} cy={26} r={1.8} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={0.6} />
          <circle cx={380} cy={26} r={1.8} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={0.6} />
          {/* 3x3 Central Numpad + Sequential Status LED Strip */}
          <rect x={166} y={24} width={68} height={70} rx={6} fill="#181822" />
          <g>
            {Array.from({ length: 9 }).map((_, ledIdx) => {
              const lit = isActivelyTyping || wpm > 0 ? ledIdx <= activeLedIdx : ledIdx === 0;
              return (
                <circle
                  key={ledIdx}
                  cx={173 + ledIdx * 6.8}
                  cy={28}
                  r={1.7}
                  fill={lit ? (ledIdx >= 6 ? '#F5C84C' : '#57DCE0') : '#2C3042'}
                />
              );
            })}
          </g>
          {numpad.map((num, idx) =>
            renderKeycap(
              {
                label: num,
                x: 171 + (idx % 3) * 20,
                y: 34 + Math.floor(idx / 3) * 19,
                w: 17,
                h: 16,
                zone: 'main',
                kind: 'mod',
              },
              100 + idx
            )
          )}
          {/* Central Spinning Trackball + WPM RPM Ring */}
          <circle cx={200} cy={130} r={25} fill="#181822" />
          {(wpm > 0 || isActivelyTyping) && (
            <circle
              cx={200}
              cy={130}
              r={22}
              fill="none"
              stroke={rpmIntensity > 0.6 ? '#57DCE0' : '#F5C84C'}
              strokeWidth={1.5 + rpmIntensity * 1.5}
              strokeDasharray="10 6"
              opacity={0.45 + rpmIntensity * 0.55}
              transform={`rotate(${-trackballAngle * 0.7} 200 130)`}
            />
          )}
          <circle
            cx={200}
            cy={130}
            r={18}
            fill={skin.accentKeyBg}
            stroke="#F5C84C"
            strokeWidth={2}
          />
          <g transform={`rotate(${trackballAngle} 200 130)`}>
            <path
              d="M 186 126 Q 200 136 214 126"
              fill="none"
              stroke="#181822"
              strokeOpacity={0.35}
              strokeWidth={2}
            />
            <circle cx={194} cy={122} r={4.5} fill="#FFFFFF" opacity={0.75} />
          </g>

          {leftWellKeys.map(renderKeycap)}
          {rightWellKeys.map(renderKeycap)}
          {renderKeycap(
            { label: 'SPACE', x: 46, y: 128, w: 80, h: 18, zone: 'left', kind: 'mod' },
            200
          )}
          {renderKeycap(
            { label: 'ENTER', x: 274, y: 128, w: 80, h: 18, zone: 'right', kind: 'accent' },
            201
          )}
        </>
      );
    }

    // 4. RETRO 1985: vibrating typebasket hammer + shifting red-black ink ribbon + vertical buckling bounce
    if (canonicalShape === 'typewriter_vintage') {
      const wedgeKeys: KeyDef[] = [];
      STANDARD_ROWS.forEach((row, rIdx) => {
        const keyW = 28;
        const gap = 4;
        const startX = 40 + rIdx * 10;
        row.forEach((lbl, cIdx) => {
          wedgeKeys.push({
            label: lbl,
            x: startX + cIdx * (keyW + gap),
            y: 58 + rIdx * 21,
            w: keyW,
            h: 18,
            zone: getZoneByColRatio(cIdx / Math.max(1, row.length - 1)),
            kind: lbl === 'Q' || lbl === 'P' ? 'accent' : 'alpha',
          });
        });
      });

      const paperOffset = (wpm + combo * 5 + strokeCount * 3) % 14;
      const ribbonShiftY = isActivelyTyping || combo >= 5 ? -2.2 : 0;
      const activeHammerIdx = (strokeCount + combo) % 8;

      return (
        <>
          <defs>
            <clipPath id={vintageClipId}>
              <rect x={118} y={3} width={164} height={24} rx={2} />
            </clipPath>
          </defs>
          <g
            transform={isActivelyTyping ? 'translate(0, 3)' : undefined}
            className="transition-transform duration-75"
          >
            <rect
              x={118}
              y={3}
              width={164}
              height={24}
              rx={2}
              fill="#F4EBDD"
              stroke="#181822"
              strokeWidth={2}
            />
            <g clipPath={`url(#${vintageClipId})`}>
              {[0, 1, 2, 3].map((rowIdx) => {
                const ly = 26 - ((rowIdx * 7 + paperOffset) % 24);
                const lw = 70 + ((rowIdx * 29) % 52);
                return (
                  <line
                    key={rowIdx}
                    x1={132}
                    y1={ly}
                    x2={132 + lw}
                    y2={ly}
                    stroke={rowIdx % 2 === 0 ? '#292936' : skin.accentKeyBg}
                    strokeWidth={1.6}
                    opacity={0.85}
                  />
                );
              })}
            </g>
            <rect
              x={82}
              y={20}
              width={236}
              height={16}
              rx={5}
              fill="#20202C"
              stroke="#181822"
              strokeWidth={2}
            />

            {/* Sloped Wedge Trapezoid + Shadow Skirt */}
            <path
              d="M 28 39 L 372 39 L 390 171 L 10 171 Z"
              fill="#0C0D14"
            />
            <path
              d="M 28 36 L 372 36 L 390 168 L 10 168 Z"
              fill={skin.caseBg}
              stroke={skin.caseBorder}
              strokeWidth={3}
            />
            {/* Front Accent Stripe & Brass Nameplate */}
            <rect x={24} y={156} width={352} height={7} rx={2} fill={skin.accentKeyBg} />
            <rect x={166} y={156.5} width={68} height={6} rx={1.5} fill="#181822" />
            {/* Typebasket Window + Shifting Red-Black Ink Ribbon + Hammer */}
            <rect x={136} y={40} width={128} height={13} rx={3} fill="#181822" />
            <g transform={`translate(0, ${ribbonShiftY})`} className="transition-transform duration-75">
              <rect x={144} y={44} width={112} height={2.5} fill="#2B2E3B" />
              <rect x={144} y={46.5} width={112} height={2.5} fill="#E12D39" />
            </g>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const striking = isActivelyTyping && i === activeHammerIdx;
              return (
                <line
                  key={i}
                  x1={148 + i * 15}
                  y1={striking ? 37 : 42}
                  x2={200}
                  y2={52}
                  stroke={striking ? '#F5C84C' : '#C4B7A6'}
                  strokeWidth={striking ? 2.4 : 1.5}
                  className={striking ? 'keeb-hammer-strike' : undefined}
                />
              );
            })}
            <rect
              x={32}
              y={54}
              width={336}
              height={96}
              rx={6}
              fill={skin.plateBg}
              stroke="#181822"
              strokeWidth={1.5}
            />
            {wedgeKeys.map(renderKeycap)}
            {renderKeycap(
              { label: 'SPACE', x: 112, y: 140, w: 176, h: 16, zone: 'main', kind: 'accent' },
              210
            )}
          </g>
        </>
      );
    }

    // 5. ANTIQUE 1910: striking typebar rod, horizontal+vertical paper advance, carriage lever swing & brass bell
    if (canonicalShape === 'typewriter_mansion') {
      const roundKeys: KeyDef[] = [];
      STANDARD_ROWS.forEach((row, rIdx) => {
        const size = 20;
        const gap = 8;
        const startX = 60 + rIdx * 12;
        row.forEach((lbl, cIdx) => {
          roundKeys.push({
            label: lbl,
            x: startX + cIdx * (size + gap),
            y: 66 + rIdx * 21,
            w: size,
            h: size,
            zone: getZoneByColRatio(cIdx / Math.max(1, row.length - 1)),
            kind: lbl === 'Q' || lbl === 'P' ? 'accent' : 'alpha',
            round: true,
          });
        });
      });

      const mansionScroll = (wpm + combo * 5 + strokeCount * 3) % 14;
      const carriageXShift = ((strokeCount % 10) - 4.5) * 2.2;
      const leverSwing =
        isActivelyTyping && (pressedSet.has(' ') || pressedSet.has('ENTER') || isRecoiling)
          ? -14
          : isActivelyTyping
          ? -5
          : 0;
      const bellRinging =
        (isActivelyTyping && (pressedSet.has(' ') || pressedSet.has('ENTER') || isRecoiling)) ||
        combo >= 5;
      const strikingRodIdx = (strokeCount + combo) % 13;

      return (
        <>
          <defs>
            <clipPath id={mansionClipId}>
              <rect x={122 + carriageXShift} y={3} width={156} height={24} />
            </clipPath>
          </defs>
          {/* Platen + Horizontally & Vertically Advancing Paper Sheet */}
          <g>
            <rect
              x={122 + carriageXShift}
              y={3}
              width={156}
              height={24}
              fill="#E6DEC8"
              stroke="#181822"
              strokeWidth={2}
            />
            <g clipPath={`url(#${mansionClipId})`}>
              {[0, 1, 2, 3].map((rowIdx) => {
                const ly = 25 - ((rowIdx * 7 + mansionScroll) % 24);
                const lw = 64 + ((rowIdx * 23) % 54);
                return (
                  <line
                    key={rowIdx}
                    x1={136 + carriageXShift}
                    y1={ly}
                    x2={136 + carriageXShift + lw}
                    y2={ly}
                    stroke={rowIdx % 2 === 0 ? '#292936' : '#8B2635'}
                    strokeWidth={1.6}
                    opacity={0.88}
                  />
                );
              })}
            </g>
            <rect
              x={76 + carriageXShift * 0.6}
              y={20}
              width={248}
              height={15}
              rx={6}
              fill="#181822"
            />
          </g>
          {/* Swinging Curved Carriage Return Lever */}
          <path
            d="M 28 18 L 62 18 L 76 36"
            fill="none"
            stroke="#F5C84C"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`rotate(${leverSwing} 76 36)`}
            className="transition-transform duration-100"
          />
          {/* Shaking Brass Bell */}
          <g
            key={bellRinging ? `bell-${strokeCount}` : 'bell-idle'}
            className={bellRinging ? 'keeb-bell-shake' : undefined}
          >
            <circle cx={348} cy={20} r={9} fill="#F5C84C" stroke="#181822" strokeWidth={2} />
            {bellRinging && (
              <path
                d="M 361 14 Q 366 20 361 26"
                fill="none"
                stroke="#F5C84C"
                strokeWidth={2}
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Wooden / Iron Mansion Baseplate + Brass Corner Brackets */}
          <rect
            x={22}
            y={37}
            width={356}
            height={138}
            rx={10}
            fill="#0C0D14"
          />
          <rect
            x={22}
            y={34}
            width={356}
            height={138}
            rx={10}
            fill={skin.caseBg}
            stroke="#D4A838"
            strokeWidth={3}
          />
          {[
            [28, 40],
            [372, 40],
            [28, 166],
            [372, 166],
          ].map(([bx, by], bIdx) => (
            <circle key={bIdx} cx={bx} cy={by} r={2.2} fill="#D4A838" stroke="#181822" strokeWidth={0.8} />
          ))}
          {/* Open-Frame Striking Vertical Typebar Rods */}
          <rect x={88} y={38} width={224} height={24} rx={4} fill="#141215" />
          {Array.from({ length: 13 }).map((_, idx) => {
            const xTop = 100 + idx * 16.5;
            const isStriking = isActivelyTyping && idx === strikingRodIdx;
            return (
              <g key={idx}>
                <line
                  x1={isStriking ? 200 : xTop}
                  y1={isStriking ? 30 : 40}
                  x2={200 + (idx - 6) * 6}
                  y2={61}
                  stroke={isStriking ? '#FFF3B0' : '#D4A838'}
                  strokeWidth={isStriking ? 2.5 : 1.6}
                  className={isStriking ? 'keeb-hammer-strike' : undefined}
                />
                {isStriking && (
                  <rect x={197} y={28} width={6} height={4} rx={1} fill="#F5C84C" />
                )}
              </g>
            );
          })}

          {roundKeys.map(renderKeycap)}
          {renderKeycap(
            { label: 'SPACE', x: 112, y: 150, w: 176, h: 14, zone: 'main', kind: 'accent' },
            220
          )}
        </>
      );
    }

    // 6. CALCULATOR 2005: upward-feeding receipt strip + flashing green 7-segment LCD damage/WPM/combo readout
    if (canonicalShape === 'calculator') {
      const calcButtons: KeyDef[] = [
        { label: '7', x: 80, y: 72, w: 50, h: 20, zone: 'left', kind: 'alpha' },
        { label: '8', x: 140, y: 72, w: 50, h: 20, zone: 'main', kind: 'alpha' },
        { label: '9', x: 200, y: 72, w: 50, h: 20, zone: 'main', kind: 'alpha' },
        { label: 'CE', x: 264, y: 72, w: 56, h: 20, zone: 'right', kind: 'accent' },
        { label: '4', x: 80, y: 98, w: 50, h: 20, zone: 'left', kind: 'alpha' },
        { label: '5', x: 140, y: 98, w: 50, h: 20, zone: 'main', kind: 'alpha' },
        { label: '6', x: 200, y: 98, w: 50, h: 20, zone: 'main', kind: 'alpha' },
        { label: 'Q', x: 264, y: 98, w: 56, h: 20, zone: 'right', kind: 'mod' },
        { label: '1', x: 80, y: 124, w: 50, h: 20, zone: 'left', kind: 'alpha' },
        { label: '2', x: 140, y: 124, w: 50, h: 20, zone: 'main', kind: 'alpha' },
        { label: '3', x: 200, y: 124, w: 50, h: 20, zone: 'main', kind: 'alpha' },
        { label: '+', x: 264, y: 124, w: 56, h: 46, zone: 'right', kind: 'accent' },
        { label: '0', x: 80, y: 150, w: 110, h: 20, zone: 'left', kind: 'alpha' },
        { label: 'ENT', x: 200, y: 150, w: 50, h: 20, zone: 'main', kind: 'mod' },
      ];

      const receiptScroll = (strokeCount * 4 + combo * 3) % 14;
      const receiptExtraH = Math.min(8, Math.floor(combo / 3) * 2 + (isActivelyTyping ? 2 : 0));

      return (
        <>
          <defs>
            <clipPath id={calcReceiptClipId}>
              <rect x={144} y={0} width={112} height={18} />
            </clipPath>
          </defs>
          {/* Upward-Feeding Paper Receipt Strip */}
          <g clipPath={`url(#${calcReceiptClipId})`}>
            <rect
              x={144}
              y={3 - receiptExtraH * 0.4}
              width={112}
              height={16 + receiptExtraH}
              fill="#F4EBDD"
              stroke="#181822"
              strokeWidth={2}
            />
            {[0, 1, 2].map((idx) => {
              const ry = 15 - ((idx * 5 + receiptScroll) % 14);
              return (
                <line
                  key={idx}
                  x1={154}
                  y1={ry}
                  x2={idx === 2 ? 236 : 218}
                  y2={ry}
                  stroke={idx === 0 ? '#181822' : '#64748B'}
                  strokeWidth={1.6}
                />
              );
            })}
          </g>

          {/* Thick Calculator Body + Drop Bevel */}
          <rect
            x={56}
            y={17}
            width={288}
            height={166}
            rx={12}
            fill="#0C0D14"
          />
          <rect
            x={56}
            y={14}
            width={288}
            height={166}
            rx={12}
            fill={skin.caseBg}
            stroke={skin.caseBorder}
            strokeWidth={3}
          />
          <line x1={66} y1={16.5} x2={334} y2={16.5} stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={1.1} />
          {/* 7-Segment LCD Display with Damage/WPM/Combo Flash */}
          <rect
            x={76}
            y={26}
            width={248}
            height={36}
            rx={5}
            fill={isRecoiling ? '#A8F59C' : '#8CCF8A'}
            stroke="#181822"
            strokeWidth={2.5}
          />
          <text
            x={88}
            y={49}
            fontSize={13.5}
            fontWeight="800"
            fontFamily="'JetBrains Mono', monospace"
            fill="#142419"
          >
            {isRecoiling ? `HIT! ×${combo}` : wpm > 0 ? `${wpm} WPM` : 'KASIR 2005'}
          </text>
          <text
            x={312}
            y={49}
            textAnchor="end"
            fontSize={11.5}
            fontWeight="800"
            fontFamily="'JetBrains Mono', monospace"
            fill="#142419"
          >
            {combo > 0 ? `×${combo} · ${blocks ? blocks.main : 160}HP` : `HP ${blocks ? blocks.main : 160}`}
          </text>

          <rect x={72} y={66} width={256} height={108} rx={6} fill={skin.plateBg} />
          {calcButtons.map(renderKeycap)}
        </>
      );
    }

    // 7. DEFAULT: GAMING 65% OLED (rotating knob, 3-bar OLED equalizer + streak expression, pulsing arrow keys)
    const oledKeys: KeyDef[] = [];
    STANDARD_ROWS.forEach((row, rIdx) => {
      const keyW = 26;
      const gap = 3;
      const startX = 28 + rIdx * 10;
      row.forEach((lbl, cIdx) => {
        oledKeys.push({
          label: lbl,
          x: startX + cIdx * (keyW + gap),
          y: 34 + rIdx * 24,
          w: keyW,
          h: 20,
          zone: getZoneByColRatio(cIdx / Math.max(1, row.length - 1)),
          kind: lbl === 'Q' || lbl === '1' ? 'accent' : 'alpha',
        });
      });
    });
    oledKeys.push(
      { label: '▲', x: 326, y: 106, w: 20, h: 20, zone: 'right', kind: 'accent' },
      { label: '◀', x: 302, y: 130, w: 20, h: 20, zone: 'right', kind: 'accent' },
      { label: '▼', x: 326, y: 130, w: 20, h: 20, zone: 'right', kind: 'accent' },
      { label: '▶', x: 350, y: 130, w: 20, h: 20, zone: 'right', kind: 'accent' },
      { label: 'SPACE', x: 102, y: 130, w: 176, h: 20, zone: 'main', kind: 'mod' }
    );

    const knobAngle = (strokeCount * 42 + combo * 24) % 360;
    const eqPulse = isActivelyTyping || wpm > 0;
    const eqBars = [
      4 + ((strokeCount * 5 + wpm) % 9),
      5 + ((strokeCount * 7 + combo * 3) % 10),
      3 + ((strokeCount * 3 + Math.round(wpm / 8)) % 9),
    ];
    const oledText = combo >= 10 ? `⚡×${combo}` : combo >= 5 ? `^‿^×${combo}` : `${wpm}W×${combo}`;
    const arrowPulse = isActivelyTyping || combo >= 3;

    return (
      <>
        <rect
          x={14}
          y={23}
          width={372}
          height={150}
          rx={10}
          fill="#0C0D14"
        />
        <rect
          x={14}
          y={20}
          width={372}
          height={150}
          rx={10}
          fill={skin.caseBg}
          stroke={skin.caseBorder}
          strokeWidth={3}
        />
        <line x1={22} y1={22.5} x2={378} y2={22.5} stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={1.2} />
        <rect
          x={22}
          y={28}
          width={356}
          height={134}
          rx={6}
          fill={skin.plateBg}
          stroke="#181822"
          strokeWidth={1.5}
        />
        {[
          [18, 24],
          [382, 24],
          [18, 166],
          [382, 166],
        ].map(([sx, sy], sIdx) => (
          <circle key={sIdx} cx={sx} cy={sy} r={1.8} fill="#14161D" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={0.6} />
        ))}
        {/* Rotating Rotary Knob */}
        <g transform={`rotate(${knobAngle} 306 44)`}>
          <circle cx={306} cy={44} r={10} fill="#181822" />
          <circle cx={306} cy={44} r={7} fill={skin.accentKeyBg} />
          <line
            x1={306}
            y1={38}
            x2={306}
            y2={42}
            stroke={skin.accentKeyText}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
        {/* Live Mini OLED Display: 3-bar Equalizer + Streak Expression */}
        <rect
          x={320}
          y={31}
          width={54}
          height={26}
          rx={4}
          fill="#11131C"
          stroke={combo >= 5 ? '#F5C84C' : '#57DCE0'}
          strokeWidth={1.5}
        />
        <g>
          {eqBars.map((h, bIdx) => (
            <rect
              key={bIdx}
              x={324 + bIdx * 4.5}
              y={53 - (eqPulse ? h : 3)}
              width={3}
              height={eqPulse ? h : 3}
              rx={0.5}
              fill={combo >= 5 ? '#F5C84C' : '#57DCE0'}
            />
          ))}
        </g>
        <text
          x={370}
          y={48}
          textAnchor="end"
          fontSize={7.6}
          fontWeight="800"
          fontFamily="'JetBrains Mono', monospace"
          fill={combo >= 5 ? '#F5C84C' : '#57DCE0'}
        >
          {oledText}
        </text>

        {oledKeys.map(renderKeycap)}
        {arrowPulse && (
          <g pointerEvents="none" opacity={isActivelyTyping ? 0.85 : 0.45}>
            <rect
              x={300}
              y={104}
              width={72}
              height={48}
              rx={5}
              fill="none"
              stroke={laserColor}
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
          </g>
        )}
      </>
    );
  };

  const maltronHueShift =
    canonicalShape === 'maltron_3d' ? Math.min(95, Math.round(wpm * 0.7 + (flowIntensity - 1) * 40)) : 0;
  const noRgbUnderglow =
    canonicalShape === 'office_tkl' ||
    skin.underglowColor === 'transparent' ||
    skin.id.startsWith('office_');

  const resolvedUltDir = ultDirection ?? (isRival ? 'left' : 'right');

  return (
    <div
      className={`relative w-full overflow-visible transition-transform duration-150 ${
        isHit ? 'animate-keeb-hit' : ''
      }`}
      style={{
        filter:
          !noRgbUnderglow && (flowIntensity > 1.25 || isUltSweeping)
            ? `drop-shadow(0 0 ${isUltSweeping ? 16 : 10}px ${skin.underglowColor})`
            : `drop-shadow(0 4px 0 #181822)`,
      }}
    >
      {isUltSweeping && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-xl"
        >
          <div
            className={`absolute inset-y-0 left-0 w-1/2 ${
              resolvedUltDir === 'left' ? 'animate-ult-sweep-reverse' : 'animate-ult-sweep'
            }`}
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${
                noRgbUnderglow ? skin.finisherColor : skin.underglowColor
              }88 50%, transparent 100%)`,
            }}
          />
        </div>
      )}
      <svg
        viewBox="0 0 400 190"
        className="w-full aspect-[400/190] h-auto block select-none overflow-visible"
        role="img"
        aria-label={`${canonicalShape} keyboard`}
      >
        {/* Soft Underglow Rim (disabled on classic RGB-free office TKL, hue-shifts dynamically on Maltron 3D) */}
        <ellipse
          cx={200}
          cy={102}
          rx={184}
          ry={72}
          fill={noRgbUnderglow ? 'transparent' : skin.underglowColor}
          opacity={noRgbUnderglow ? 0 : isUltSweeping ? 0.36 : flowIntensity > 1.15 ? 0.24 : 0.14}
          style={
            maltronHueShift > 0
              ? { filter: `hue-rotate(${maltronHueShift}deg)` }
              : undefined
          }
        />

        {renderShapeBody()}

        {/* Diegetic PCB Cracks & Spark Bolts when < 35% Block HP */}
        {leftRatio < 0.35 && (
          <g stroke="#FF5559" strokeWidth={2.5} fill="none">
            <path d="M 35 45 L 55 78 L 42 105 L 68 140" />
            <polygon points="48,70 58,76 52,92" fill="#F5C84C" stroke="none" />
          </g>
        )}
        {mainRatio < 0.35 && (
          <g stroke="#FF5559" strokeWidth={2.5} fill="none">
            <path d="M 185 38 L 210 74 L 190 108 L 218 148" />
            <polygon points="198,64 212,72 202,90" fill="#F5C84C" stroke="none" />
          </g>
        )}
        {rightRatio < 0.35 && (
          <g stroke="#FF5559" strokeWidth={2.5} fill="none">
            <path d="M 345 45 L 325 82 L 348 112 L 320 144" />
            <polygon points="330,74 344,82 334,98" fill="#F5C84C" stroke="none" />
          </g>
        )}

        {/* Translucent Acrylic / Vintage Brass Shield Dome */}
        {shieldAmount > 0 && (
          <g pointerEvents="none">
            <rect
              x={6}
              y={10}
              width={388}
              height={170}
              rx={16}
              fill={
                canonicalShape === 'typewriter_mansion'
                  ? 'rgba(245, 200, 76, 0.16)'
                  : 'rgba(140, 207, 138, 0.16)'
              }
              stroke={
                canonicalShape === 'typewriter_mansion' ? '#F5C84C' : '#8CCF8A'
              }
              strokeWidth={3}
              strokeDasharray={shieldRatio < 0.45 ? '10 6' : undefined}
            />
            {shieldRatio < 0.45 && (
              <path
                d="M 140 16 L 155 48 L 138 74 M 262 164 L 246 130 L 266 106"
                stroke="#FF5559"
                strokeWidth={2.2}
                fill="none"
              />
            )}
            <rect
              x={152}
              y={4}
              width={96}
              height={16}
              rx={4}
              fill="#181822"
              stroke="#8CCF8A"
              strokeWidth={1.5}
            />
            <text
              x={200}
              y={15}
              textAnchor="middle"
              fontSize={9}
              fontWeight="800"
              fontFamily="'JetBrains Mono', monospace"
              fill="#8CCF8A"
            >
              {lang === 'en' ? `SHIELD +${shieldAmount}` : `TAMENG +${shieldAmount}`}
            </text>
          </g>
        )}

      </svg>

      {/* Scattered Flying Detached 22px Keycaps (<75%, <50%, <25% HP) in unclipped layer over deskmat edge */}
      {poppedFlyingKeycaps.length > 0 && (
        <div className="pointer-events-none relative z-40 h-0 w-full overflow-visible">
          {poppedFlyingKeycaps.map((cap) => (
            <span
              key={cap.id}
              style={
                {
                  left: `${cap.leftPct}%`,
                  backgroundColor: cap.isAccent ? skin.accentKeyBg : skin.alphaKeyBg,
                  color: cap.isAccent ? skin.accentKeyText : skin.alphaKeyText,
                  '--pop-x': cap.popX,
                  '--pop-rot': cap.popRot,
                } as React.CSSProperties
              }
              className="animate-keycap-popoff absolute -top-3 inline-flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border-2 border-[#181822] font-mono-keeb text-[10px] font-extrabold shadow-[2px_2px_0_#181822]"
            >
              {cap.label}
            </span>
          ))}
        </div>
      )}

      {/* Attached Crisp Segmented Block HP Bars + Shield Bar (fixed height so popups never shift sibling layout) */}
      {showBlockBars && blocks && (
        <div className="mt-1.5 h-[46px] shrink-0 space-y-0.5 rounded-lg border-2 border-[#181822] bg-[#12141E]/90 px-2 py-0.5 overflow-visible">
          <div className="grid grid-cols-3 gap-1">
            {[
              { tag: lang === 'en' ? 'LEFT' : 'KIRI', val: blocks.left, max: blocks.leftMax, isMain: false },
              { tag: 'PCB', val: blocks.main, max: blocks.mainMax, isMain: true },
              { tag: lang === 'en' ? 'RIGHT' : 'KANAN', val: blocks.right, max: blocks.rightMax, isMain: false },
            ].map((b) => (
              <div key={b.tag} className="space-y-0.5">
                <div className="flex items-center justify-between font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/85 leading-none tabular-nums">
                  <span className={compact ? 'text-[10px]' : 'text-[10px]'}>{b.tag}</span>
                  <span className={compact ? 'text-[10px]' : 'text-[10px]'}>{b.val}</span>
                </div>
                <TactileHpBar
                  val={b.val}
                  max={b.max}
                  baseColor={isRival ? '#FF91B5' : '#57DCE0'}
                  heightClass="h-2.5"
                  borderClass="border-[1.5px] border-[#181822]"
                  isMainPcb={b.isMain}
                  lang={lang}
                />
              </div>
            ))}
          </div>

          {/* Crisp Shield Bar */}
          <div className="flex items-center gap-1.5">
            <span className="font-pixel text-[10px] text-[#8CCF8A] shrink-0">
              {lang === 'en' ? 'SHLD' : 'TMG'}
            </span>
            <div className="flex-1">
              <TactileHpBar
                val={shieldAmount}
                max={shieldMax}
                baseColor="#8CCF8A"
                heightClass="h-2"
                borderClass="border border-[#181822]"
                isShield
                lang={lang}
              />
            </div>
            <span className="font-mono-keeb text-[10px] font-extrabold text-[#8CCF8A] tabular-nums shrink-0">
              {shieldAmount}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
