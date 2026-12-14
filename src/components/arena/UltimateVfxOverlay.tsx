import React from 'react';
import { Language } from '../../types/game';
import { ActiveUltSweepBeam } from './arenaTypes';

interface UltimateVfxOverlayProps {
  beam: ActiveUltSweepBeam | null;
  lang: Language;
}

export const UltimateVfxOverlay: React.FC<UltimateVfxOverlayProps> = ({ beam, lang }) => {
  const uid = React.useId();
  if (!beam) return null;

  const { shape, skinId, color, isDuo, id } = beam;
  const gridPatternId = `ultGridCyan-${uid}`;

  const renderSkinSignatureArt = () => {
    switch (skinId) {
      // ── 65% OLED ──────────────────────────────────────────────────────────
      case 'cyberpunk_neon':
        return (
          <g>
            <rect x="0" y="0" width="600" height="260" fill={`url(#${gridPatternId})`} opacity="0.55" />
            <line x1="0" y1="54" x2="600" y2="54" stroke="#57DCE0" strokeWidth="10" strokeOpacity="0.9" />
            <line x1="0" y1="130" x2="600" y2="130" stroke="#FFFFFF" strokeWidth="18" strokeOpacity="0.95" />
            <line x1="0" y1="206" x2="600" y2="206" stroke="#FF588C" strokeWidth="10" strokeOpacity="0.9" />
            <polygon points="180,130 225,92 270,130 225,168" fill="none" stroke="#57DCE0" strokeWidth="4" />
            <polygon points="330,130 375,92 420,130 375,168" fill="none" stroke="#FF588C" strokeWidth="4" />
          </g>
        );
      case 'keychron_88':
        return (
          <g>
            <line x1="0" y1="68" x2="600" y2="68" stroke="#FF6B35" strokeWidth="16" strokeOpacity="0.9" />
            <line x1="0" y1="130" x2="600" y2="130" stroke="#F4EBDD" strokeWidth="14" strokeOpacity="0.95" />
            <line x1="0" y1="192" x2="600" y2="192" stroke="#FF6B35" strokeWidth="16" strokeOpacity="0.9" />
            {[90, 170, 250, 330, 410, 490].map((kx) => (
              <rect
                key={kx}
                x={kx}
                y={108}
                width={38}
                height={44}
                rx={7}
                fill={kx % 160 === 90 ? '#FF6B35' : '#262938'}
                stroke="#181822"
                strokeWidth={3}
              />
            ))}
          </g>
        );
      case 'oled_aurora':
        return (
          <g>
            <path
              d="M -20 155 Q 110 40 260 125 T 620 100"
              fill="none"
              stroke="#FF70A6"
              strokeWidth="28"
              strokeOpacity="0.88"
            />
            <path
              d="M -20 110 Q 150 215 320 130 T 620 155"
              fill="none"
              stroke="#57DCE0"
              strokeWidth="18"
              strokeOpacity="0.88"
            />
            {[110, 210, 310, 420, 510].map((bx, i) => (
              <circle
                key={bx}
                cx={bx}
                cy={i % 2 === 0 ? 84 : 178}
                r={14 + (i % 3) * 5}
                fill={i % 2 === 0 ? '#FF91B5' : '#57DCE0'}
                fillOpacity="0.72"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            ))}
          </g>
        );

      // ── TRUE SPLIT RGB ────────────────────────────────────────────────────
      case 'industrial_metal':
        return (
          <g>
            <line x1="-20" y1="20" x2="620" y2="240" stroke="#A6B0C2" strokeWidth="24" strokeOpacity="0.88" />
            <line x1="-20" y1="240" x2="620" y2="20" stroke="#F5C84C" strokeWidth="20" strokeOpacity="0.88" />
            <circle cx="300" cy="130" r="46" fill="#2A303E" stroke="#E2E8F0" strokeWidth="6" strokeDasharray="12 6" />
            {[140, 220, 380, 460].map((rx) => (
              <circle key={rx} cx={rx} cy={130} r="6" fill="#F5C84C" stroke="#181822" strokeWidth="2" />
            ))}
          </g>
        );
      case 'warnet_2008':
        return (
          <g>
            <rect x="0" y="0" width="600" height="260" fill="rgba(16, 48, 28, 0.35)" />
            {[42, 86, 130, 174, 218].map((sy, idx) => (
              <line
                key={sy}
                x1="0"
                y1={sy}
                x2="600"
                y2={sy}
                stroke={idx === 2 ? '#8CCF8A' : '#39FF7A'}
                strokeWidth={idx === 2 ? 18 : 6}
                strokeDasharray={idx === 2 ? undefined : '16 8'}
                strokeOpacity="0.88"
              />
            ))}
            <text
              x="300"
              y="138"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="24"
              fontWeight="900"
              fontFamily="'JetBrains Mono', monospace"
            >
              {lang === 'id' ? 'BILLING OVERCLOCK!' : 'CYBER OVERCLOCK!'}
            </text>
          </g>
        );
      case 'split_glacier':
        return (
          <g>
            <line x1="0" y1="15" x2="600" y2="245" stroke="#FF588C" strokeWidth="22" strokeOpacity="0.9" />
            <line x1="0" y1="245" x2="600" y2="15" stroke="#57DCE0" strokeWidth="22" strokeOpacity="0.9" />
            <polygon points="300,66 346,130 300,194 254,130" fill="#FFFFFF" fillOpacity="0.22" stroke="#FF588C" strokeWidth="5" />
          </g>
        );

      // ── ERGO WAVE ─────────────────────────────────────────────────────────
      case 'sakura_pastel':
        return (
          <g>
            <path d="M 0 130 Q 150 28 300 130 T 600 130" fill="none" stroke="#FF91B5" strokeWidth="24" strokeOpacity="0.88" />
            <path d="M 0 130 Q 150 232 300 130 T 600 130" fill="none" stroke="#FFE2EC" strokeWidth="10" strokeOpacity="0.9" />
            {[80, 165, 250, 350, 445, 530].map((px, idx) => (
              <ellipse
                key={px}
                cx={px}
                cy={idx % 2 === 0 ? 74 : 184}
                rx="13"
                ry="7"
                transform={`rotate(${idx * 28} ${px} ${idx % 2 === 0 ? 74 : 184})`}
                fill="#FFB6D0"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            ))}
          </g>
        );
      case 'bubblegum':
        return (
          <g>
            <path d="M 0 130 Q 150 24 300 130 T 600 130" fill="none" stroke="#FF70A6" strokeWidth="28" strokeOpacity="0.9" />
            <path d="M 0 130 Q 150 236 300 130 T 600 130" fill="none" stroke="#57DCE0" strokeWidth="14" strokeOpacity="0.9" />
            <circle cx="190" cy="130" r="24" fill="#FF70A6" fillOpacity="0.55" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="410" cy="130" r="28" fill="#57DCE0" fillOpacity="0.55" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        );
      case 'ergo_botanical':
        return (
          <g>
            <path d="M 0 135 Q 155 34 305 135 T 600 135" fill="none" stroke="#5CE0A4" strokeWidth="24" strokeOpacity="0.88" />
            <path d="M 0 125 Q 155 224 305 125 T 600 125" fill="none" stroke="#8CCF8A" strokeWidth="12" strokeOpacity="0.9" />
            {[110, 230, 360, 490].map((lx, idx) => (
              <path
                key={lx}
                d={`M ${lx} ${idx % 2 === 0 ? 86 : 174} Q ${lx + 18} ${idx % 2 === 0 ? 64 : 196} ${lx + 34} ${idx % 2 === 0 ? 86 : 174} Q ${lx + 18} ${idx % 2 === 0 ? 104 : 154} ${lx} ${idx % 2 === 0 ? 86 : 174} Z`}
                fill="#A6F7C7"
                stroke="#18422C"
                strokeWidth="2"
              />
            ))}
          </g>
        );

      // ── MALTRON 3D ────────────────────────────────────────────────────────
      case 'gold_edition':
        return (
          <g className="animate-trackball-spin" style={{ transformOrigin: '300px 130px' }}>
            <circle cx="300" cy="130" r="68" fill="#F5C84C" fillOpacity="0.88" stroke="#FFFFFF" strokeWidth="6" />
            <circle cx="300" cy="130" r="90" fill="none" stroke="#F5C84C" strokeWidth="4" strokeDasharray="16 10" />
            <path d="M 244 106 Q 300 142 356 106" fill="none" stroke="#181822" strokeWidth="6" />
            <path d="M 248 156 Q 300 118 352 156" fill="none" stroke="#181822" strokeWidth="6" />
          </g>
        );
      case 'noir_keeb':
        return (
          <g className="animate-trackball-spin" style={{ transformOrigin: '300px 130px' }}>
            <circle cx="300" cy="130" r="66" fill="#181B26" stroke="#A98BEF" strokeWidth="6" />
            <polygon points="300,48 368,130 300,212 232,130" fill="none" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="300" cy="130" r="24" fill="#A98BEF" fillOpacity="0.7" />
          </g>
        );
      case 'maltron_emerald':
        return (
          <g className="animate-trackball-spin" style={{ transformOrigin: '300px 130px' }}>
            <circle cx="300" cy="130" r="64" fill="#183A31" fillOpacity="0.92" stroke="#5CE0A4" strokeWidth="6" />
            <path d="M 235 130 L 270 130 L 285 92 L 308 168 L 325 130 L 365 130" fill="none" stroke="#5CE0A4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      // ── 1985 TYPEWRITER ───────────────────────────────────────────────────
      case 'ibm_model_m':
        return (
          <g>
            <rect x="24" y="64" width="552" height="132" rx="10" fill="#DDE2DC" fillOpacity="0.25" stroke="#F5C84C" strokeWidth="4" />
            <path d="M 44 130 L 110 92 L 176 168 L 242 92 L 308 168 L 374 92 L 440 168 L 506 92 L 556 130" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinejoin="round" />
            <text x="300" y="138" textAnchor="middle" fill="#F5C84C" fontSize="26" fontWeight="900">
              BUCKLING ★ SPRING!
            </text>
          </g>
        );
      case 'retro_beige':
        return (
          <g>
            <rect x="34" y="56" width="532" height="148" rx="8" fill="#F4EBDD" fillOpacity="0.26" stroke="#FF9159" strokeWidth="4" />
            <line x1="48" y1="100" x2="552" y2="100" stroke="#181822" strokeWidth="8" strokeDasharray="18 10" />
            <line x1="48" y1="160" x2="552" y2="160" stroke="#FF9159" strokeWidth="10" />
            <text x="300" y="138" textAnchor="middle" fill="#F4EBDD" fontSize="25" fontWeight="900">
              TING! ★ CARRIAGE
            </text>
          </g>
        );
      case 'vintage_cobalt_1985':
        return (
          <g>
            <rect x="30" y="60" width="540" height="140" rx="10" fill="#1E1820" fillOpacity="0.45" stroke="#FF5559" strokeWidth="4" />
            <line x1="36" y1="102" x2="564" y2="102" stroke="#FF5559" strokeWidth="16" strokeOpacity="0.92" />
            <line x1="36" y1="158" x2="564" y2="158" stroke="#111118" strokeWidth="14" strokeOpacity="0.95" />
            <text x="300" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900">
              CRIMSON ★ STRIKE
            </text>
          </g>
        );

      // ── 1910 ANTIQUE TYPEWRITER ───────────────────────────────────────────
      case 'save_room_typewriter':
        return (
          <g className="animate-ult-stamp">
            <rect x="36" y="56" width="528" height="148" rx="14" fill="#3B1119" fillOpacity="0.48" stroke="#F5C84C" strokeWidth="5" />
            <circle cx="300" cy="130" r="54" fill="#9E2432" stroke="#F5C84C" strokeWidth="5" />
            <text x="300" y="138" textAnchor="middle" fill="#F5C84C" fontSize="24" fontWeight="900">
              INK RIBBON SEAL
            </text>
          </g>
        );
      case 'mansion_ivory_brass':
        return (
          <g>
            <circle cx="195" cy="130" r="50" fill="none" stroke="#F5C84C" strokeWidth="10" strokeDasharray="16 8" />
            <circle cx="405" cy="130" r="50" fill="none" stroke="#F5C84C" strokeWidth="10" strokeDasharray="16 8" />
            <rect x="70" y="96" width="460" height="68" rx="10" fill="#F4EBDD" fillOpacity="0.24" stroke="#F5C84C" strokeWidth="4" />
            <text x="300" y="138" textAnchor="middle" fill="#F5C84C" fontSize="25" fontWeight="900">
              ROYAL ★ CLOCKWORK
            </text>
          </g>
        );
      case 'mansion_mahogany_1910':
        return (
          <g>
            <rect x="28" y="58" width="544" height="144" rx="14" fill="#181214" fillOpacity="0.6" stroke="#F5C84C" strokeWidth="4" />
            <path d="M 48 82 Q 160 130 48 178 M 552 82 Q 440 130 552 178" fill="none" stroke="#F5C84C" strokeWidth="6" />
            <text x="300" y="138" textAnchor="middle" fill="#F5C84C" fontSize="26" fontWeight="900">
              OBSIDIAN ★ FILIGREE
            </text>
          </g>
        );

      // ── 2005 CALCULATOR ───────────────────────────────────────────────────
      case 'kalkulator_raksasa':
        return (
          <g>
            <rect x="52" y="42" width="496" height="176" rx="10" fill="#1D2B24" fillOpacity="0.4" stroke={color} strokeWidth="5" strokeDasharray="12 6" />
            <text x="155" y="108" textAnchor="middle" fill="#F5C84C" fontSize="34" fontWeight="900">9999!</text>
            <text x="315" y="156" textAnchor="middle" fill="#57DCE0" fontSize="42" fontWeight="900">9999!</text>
            <text x="468" y="102" textAnchor="middle" fill="#8CCF8A" fontSize="30" fontWeight="900">9999!</text>
          </g>
        );
      case 'calc_solar_mint':
        return (
          <g>
            <rect x="64" y="46" width="472" height="168" rx="8" fill="#5CE0A4" fillOpacity="0.22" stroke="#5CE0A4" strokeWidth="5" />
            <line x1="88" y1="92" x2="512" y2="92" stroke="#183D2D" strokeWidth="6" strokeDasharray="10 6" />
            <line x1="88" y1="168" x2="512" y2="168" stroke="#183D2D" strokeWidth="6" strokeDasharray="10 6" />
            <text x="300" y="140" textAnchor="middle" fill="#A6F7C7" fontSize="34" fontWeight="900">
              +777% TOTAL
            </text>
          </g>
        );
      case 'calc_clear_90s':
        return (
          <g>
            <rect x="52" y="42" width="496" height="176" rx="12" fill="#3B2E12" fillOpacity="0.38" stroke="#F5C84C" strokeWidth="5" />
            <circle cx="150" cy="130" r="24" fill="#F5C84C" stroke="#181822" strokeWidth="4" />
            <circle cx="450" cy="130" r="24" fill="#F5C84C" stroke="#181822" strokeWidth="4" />
            <text x="300" y="142" textAnchor="middle" fill="#F5C84C" fontSize="34" fontWeight="900">
              JACKPOT 9999$
            </text>
          </g>
        );
      default:
        return (
          <g>
            {shape === 'maltron_3d' ? (
              <circle cx="300" cy="130" r="64" fill={color} fillOpacity="0.82" stroke="#FFFFFF" strokeWidth="6" />
            ) : (
              <line x1="0" y1="130" x2="600" y2="130" stroke={color} strokeWidth="20" strokeOpacity="0.9" />
            )}
          </g>
        );
    }
  };

  return (
    <div
      key={id}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 rounded-2xl bg-black/48 overflow-hidden flex items-center justify-center"
    >
      <div className="animate-beam-sweep absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 0 600 260" className="w-full h-full preserve-3d">
          <defs>
            <pattern id={gridPatternId} width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#57DCE0" strokeWidth="1.5" strokeOpacity="0.45" />
            </pattern>
          </defs>
          {renderSkinSignatureArt()}
          {isDuo && (
            <g>
              <line x1="0" y1="48" x2="600" y2="48" stroke="#F5C84C" strokeWidth="14" strokeOpacity="0.92" />
              <line x1="0" y1="212" x2="600" y2="212" stroke="#57DCE0" strokeWidth="14" strokeOpacity="0.92" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
