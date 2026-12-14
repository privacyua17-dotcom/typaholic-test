import React from 'react';
import { ArenaBackgroundId } from '../types/game';

interface DeskmatArtOverlayProps {
  deskmatId: ArenaBackgroundId;
  variant?: 'stage' | 'card' | 'preview';
}

export const DeskmatArtOverlay: React.FC<DeskmatArtOverlayProps> = ({
  deskmatId,
  variant = 'stage',
}) => {
  const uid = React.useId();
  const isPreview = variant === 'preview';
  const isCard = variant === 'card';
  const opacityScale = isPreview ? 'opacity-95' : isCard ? 'opacity-75' : 'opacity-65';

  if (deskmatId === 'cutting_mat_senja') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        {/* Diagonal sunlit window blind shadows */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-32deg, rgba(24,10,4,0.28) 0px, rgba(24,10,4,0.28) 22px, rgba(255,216,158,0.08) 22px, rgba(255,216,158,0.08) 46px)',
          }}
        />
        <svg
          viewBox="0 0 800 400"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          {/* Crisp outer architectural border + tick marks */}
          <rect
            x="10"
            y="10"
            width="780"
            height="380"
            fill="none"
            stroke="rgba(255,245,232,0.52)"
            strokeWidth="1.5"
          />
          {/* 45-degree diagonal cutting guideline */}
          <line
            x1="10"
            y1="390"
            x2="390"
            y2="10"
            stroke="rgba(255,245,232,0.34)"
            strokeWidth="1.25"
            strokeDasharray="6 4"
          />
          <line
            x1="410"
            y1="390"
            x2="790"
            y2="10"
            stroke="rgba(255,245,232,0.28)"
            strokeWidth="1.25"
            strokeDasharray="6 4"
          />
          {/* Top & Bottom ruler ticks */}
          {Array.from({ length: 38 }).map((_, i) => {
            const x = 24 + i * 20;
            const h = i % 5 === 0 ? 10 : 5;
            return (
              <g key={i} stroke="rgba(255,245,232,0.55)" strokeWidth="1.2">
                <line x1={x} y1="10" x2={x} y2={10 + h} />
                <line x1={x} y1="390" x2={x} y2={390 - h} />
              </g>
            );
          })}
          {/* Minimal serif motto bottom-right */}
          <text
            x="772"
            y="372"
            textAnchor="end"
            fill="rgba(255,245,232,0.72)"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontStyle="italic"
            fontSize={isPreview ? '20' : '15'}
          >
            Get things done.
          </text>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'marmer_zamrud' || deskmatId === 'marmer_tembaga' || deskmatId === 'marmer_emas') {
    const veinColor =
      deskmatId === 'marmer_zamrud'
        ? 'rgba(245, 200, 76, 0.36)'
        : deskmatId === 'marmer_tembaga'
        ? 'rgba(255, 206, 130, 0.36)'
        : 'rgba(26, 18, 6, 0.55)';
    const highlightVein =
      deskmatId === 'marmer_emas'
        ? 'rgba(255, 244, 194, 0.38)'
        : 'rgba(255, 255, 255, 0.12)';
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M -20 90 C 120 40, 210 155, 340 110 C 480 60, 560 190, 820 120"
            fill="none"
            stroke={veinColor}
            strokeWidth="3"
          />
          <path
            d="M -20 270 C 140 310, 260 220, 410 280 C 570 340, 660 240, 820 295"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.4"
          />
          <path
            d="M 80 -10 C 190 120, 120 260, 260 410"
            fill="none"
            stroke={highlightVein}
            strokeWidth="1.5"
          />
          <path
            d="M 590 -10 C 510 130, 670 260, 540 410"
            fill="none"
            stroke={veinColor}
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  if (deskmatId === 'topografi_kontur') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          <g fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2">
            <ellipse cx="140" cy="110" rx="180" ry="95" />
            <ellipse cx="140" cy="110" rx="130" ry="66" />
            <ellipse cx="140" cy="110" rx="82" ry="40" />
            <ellipse cx="670" cy="295" rx="200" ry="110" />
            <ellipse cx="670" cy="295" rx="145" ry="78" />
          </g>
          <g fill="none" stroke="rgba(255,122,51,0.48)" strokeWidth="2">
            <ellipse cx="140" cy="110" rx="45" ry="22" />
            <path d="M 480 410 C 520 300, 650 220, 815 245" />
            <path d="M -10 300 C 130 270, 240 340, 380 410" />
          </g>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'terrazzo_kafe') {
    const chips = [
      { x: 48, y: 42, c: '#65C496', r: 12 },
      { x: 142, y: 74, c: '#E66E5E', r: 45 },
      { x: 240, y: 36, c: '#E8B647', r: -20 },
      { x: 640, y: 48, c: '#65C496', r: 28 },
      { x: 730, y: 92, c: '#E66E5E', r: -35 },
      { x: 96, y: 326, c: '#E8B647', r: 15 },
      { x: 185, y: 356, c: '#65C496', r: 52 },
      { x: 615, y: 334, c: '#E66E5E', r: -14 },
      { x: 718, y: 350, c: '#E8B647', r: 34 },
    ];
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          {chips.map((ch, idx) => (
            <polygon
              key={idx}
              points="0,-10 11,4 -7,9"
              fill={ch.c}
              fillOpacity="0.65"
              transform={`translate(${ch.x}, ${ch.y}) rotate(${ch.r}) scale(${isPreview ? 1.35 : 1.05})`}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (deskmatId === 'ombak_ukiyoe') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          {/* Crimson rising sun */}
          <circle cx="670" cy="96" r="56" fill="#D93B48" fillOpacity="0.72" />
          <circle cx="670" cy="96" r="64" fill="none" stroke="rgba(244,235,221,0.32)" strokeWidth="2" />
          {/* Corner Torii Gate silhouette */}
          <g fill="#101524" fillOpacity="0.88" transform="translate(612, 46)">
            <rect x="0" y="6" width="116" height="9" rx="2" />
            <rect x="12" y="21" width="92" height="6" />
            <rect x="24" y="12" width="9" height="58" />
            <rect x="83" y="12" width="9" height="58" />
          </g>
          {/* Styled Seigaiha wave arcs along bottom edge */}
          <path
            d="M 0 365 Q 75 315 150 365 T 300 365 T 450 365 T 600 365 T 750 365 T 820 365 L 820 405 L 0 405 Z"
            fill="rgba(244,235,221,0.14)"
          />
          <path
            d="M 0 382 Q 65 342 130 382 T 260 382 T 390 382 T 520 382 T 650 382 T 800 382"
            fill="none"
            stroke="rgba(244,235,221,0.38)"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    );
  }

  if (deskmatId === 'synthwave_horizon') {
    const synthSunId = `synthSun-${uid}`;
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id={synthSunId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE169" />
              <stop offset="55%" stopColor="#FF7A33" />
              <stop offset="100%" stopColor="#FF3C9E" />
            </linearGradient>
          </defs>
          {/* Retro Striped Sun */}
          <circle cx="400" cy="185" r="78" fill={`url(#${synthSunId})`} fillOpacity="0.45" />
          {[168, 184, 198, 211, 223].map((y, idx) => (
            <rect key={idx} x="315" y={y} width="170" height={3 + idx * 1.4} fill="#1B1130" />
          ))}
          {/* Horizon Line & Perspective Grid */}
          <line x1="0" y1="242" x2="800" y2="242" stroke="#FF66B3" strokeOpacity="0.55" strokeWidth="2" />
          {[-340, -210, -100, 0, 100, 210, 340].map((dx, i) => (
            <line
              key={i}
              x1={400 + dx * 0.25}
              y1="242"
              x2={400 + dx * 1.45}
              y2="400"
              stroke="rgba(169,139,239,0.42)"
              strokeWidth="1.5"
            />
          ))}
          {[268, 304, 348].map((y, idx) => (
            <line key={idx} x1="0" y1={y} x2="800" y2={y} stroke="rgba(169,139,239,0.34)" strokeWidth="1.2" />
          ))}
        </svg>
      </div>
    );
  }

  if (deskmatId === 'warnet_2005') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          {/* Coffee cup ring stain */}
          <circle
            cx="688"
            cy="315"
            r="46"
            fill="none"
            stroke="rgba(22, 12, 6, 0.65)"
            strokeWidth="6"
          />
          <circle
            cx="691"
            cy="318"
            r="42"
            fill="none"
            stroke="rgba(68, 36, 14, 0.38)"
            strokeWidth="2"
          />
          {/* Corner billing sticker */}
          <g transform="translate(18, 18)">
            <rect
              x="0"
              y="0"
              width="138"
              height="34"
              rx="5"
              fill="#F5C84C"
              fillOpacity="0.82"
              stroke="#181822"
              strokeWidth="2"
            />
            <text
              x="10"
              y="21"
              fill="#181822"
              fontFamily="monospace"
              fontWeight="900"
              fontSize="11"
            >
              BILLING // PC-07
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'save_room_mansion') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          {/* Velvet frame & gold ink ribbon seal */}
          <rect
            x="14"
            y="14"
            width="772"
            height="372"
            fill="none"
            stroke="rgba(245,200,76,0.34)"
            strokeWidth="1.8"
          />
          <g transform="translate(680, 304)">
            <circle cx="38" cy="38" r="28" fill="#8C1D2A" stroke="#F5C84C" strokeWidth="2.5" />
            <circle cx="38" cy="38" r="20" fill="none" stroke="rgba(245,200,76,0.7)" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="38" y="42" textAnchor="middle" fill="#F5C84C" fontFamily="serif" fontWeight="900" fontSize="12">
              SAVE
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'sakura_kelopak') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          {[
            { x: 64, y: 54, r: 22 },
            { x: 140, y: 92, r: -18 },
            { x: 710, y: 62, r: 35 },
            { x: 640, y: 332, r: -28 },
            { x: 96, y: 336, r: 44 },
          ].map((p, idx) => (
            <path
              key={idx}
              d="M0,-10 C6,-8 8,2 0,10 C-8,2 -6,-8 0,-10 Z"
              fill="#FF91B5"
              fillOpacity="0.48"
              transform={`translate(${p.x}, ${p.y}) rotate(${p.r}) scale(${isPreview ? 1.5 : 1.15})`}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (deskmatId === 'glasspad_frost') {
    const frostGradId = `glassFrost-${uid}`;
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id={frostGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B8F6FF" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#3DA4BD" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          {/* Tempered glass bevel frame */}
          <rect
            x="10"
            y="10"
            width="780"
            height="380"
            rx="14"
            fill="none"
            stroke="rgba(168,245,255,0.45)"
            strokeWidth="2"
          />
          <line x1="0" y1="70" x2="140" y2="0" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
          <line x1="650" y1="400" x2="800" y2="305" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
          {/* Top-left corner crystals */}
          <g fill={`url(#${frostGradId})`} stroke="#A8F5FF" strokeOpacity="0.65" strokeWidth="1.4">
            <polygon points="18,18 68,26 42,66 14,54" />
            <polygon points="68,26 112,18 96,50 42,66" />
            <polygon points="18,60 44,70 30,104 14,88" />
          </g>
          {/* Bottom-right corner crystals */}
          <g fill={`url(#${frostGradId})`} stroke="#A8F5FF" strokeOpacity="0.65" strokeWidth="1.4">
            <polygon points="782,382 728,372 752,332 786,346" />
            <polygon points="728,372 686,382 706,348 752,332" />
            <polygon points="782,338 754,328 770,294 786,312" />
          </g>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'komik_manga') {
    const mangaDotId = `mangaDots-${uid}`;
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <pattern id={mangaDotId} width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.8" fill="rgba(244,235,221,0.35)" />
              <circle cx="8" cy="8" r="1.2" fill="rgba(244,235,221,0.2)" />
            </pattern>
          </defs>
          {/* Manga panel border */}
          <rect
            x="10"
            y="10"
            width="780"
            height="380"
            fill="none"
            stroke="rgba(244,235,221,0.65)"
            strokeWidth="2.5"
          />
          {/* Corner screentone triangles */}
          <polygon points="10,10 190,10 10,150" fill={`url(#${mangaDotId})`} />
          <polygon points="790,390 610,390 790,250" fill={`url(#${mangaDotId})`} />
          {/* Edge speed lines framing center cleanly */}
          <g stroke="rgba(244,235,221,0.52)" strokeWidth="1.8">
            <line x1="12" y1="36" x2="108" y2="56" />
            <line x1="12" y1="68" x2="88" y2="82" />
            <line x1="12" y1="322" x2="94" y2="306" />
            <line x1="12" y1="356" x2="118" y2="334" />
            <line x1="788" y1="38" x2="684" y2="62" />
            <line x1="788" y1="74" x2="710" y2="90" />
            <line x1="788" y1="326" x2="704" y2="310" />
            <line x1="788" y1="362" x2="676" y2="340" />
          </g>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'hutan_pixel') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg
          viewBox="0 0 800 400"
          preserveAspectRatio="none"
          className="h-full w-full"
          shapeRendering="crispEdges"
        >
          {/* Top-left & bottom-left pixel moss tufts */}
          <g fill="#4E9E5E" fillOpacity="0.68">
            <rect x="18" y="18" width="24" height="10" />
            <rect x="26" y="12" width="12" height="6" fill="#8CCF8A" />
            <rect x="46" y="22" width="16" height="8" />
            <rect x="16" y="368" width="32" height="14" />
            <rect x="24" y="360" width="14" height="8" fill="#8CCF8A" />
            <rect x="52" y="372" width="22" height="10" />
          </g>
          {/* Cozy pixel-art campfire bottom-right */}
          <g transform="translate(696, 318)">
            <circle cx="34" cy="36" r="42" fill="#FF9159" fillOpacity="0.18" />
            {/* Crossed logs */}
            <rect x="12" y="48" width="44" height="8" fill="#6E4427" />
            <rect x="18" y="42" width="32" height="8" fill="#8B5835" />
            {/* Pixel flame */}
            <rect x="24" y="22" width="20" height="22" fill="#FF6B35" />
            <rect x="28" y="14" width="12" height="12" fill="#FF9159" />
            <rect x="30" y="24" width="8" height="14" fill="#F5C84C" />
            <rect x="22" y="8" width="4" height="4" fill="#F5C84C" />
            <rect x="44" y="12" width="4" height="4" fill="#FF9159" />
          </g>
        </svg>
      </div>
    );
  }

  if (deskmatId === 'cetak_biru_switch') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
      >
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
          {/* Technical drafting border + corner crosshairs */}
          <rect
            x="12"
            y="12"
            width="776"
            height="376"
            fill="none"
            stroke="rgba(142,219,255,0.58)"
            strokeWidth="1.6"
          />
          <text
            x="24"
            y="34"
            fill="rgba(142,219,255,0.72)"
            fontFamily="monospace"
            fontWeight="800"
            fontSize="11"
          >
            SPEC // MX-LINEAR REV.2 · 45g ACTUATION
          </text>
          {/* Exploded MX Switch Schematic top-right corner */}
          <g
            transform="translate(650, 34)"
            fill="none"
            stroke="#8EDBFF"
            strokeWidth="1.6"
            strokeOpacity="0.72"
          >
            {/* Cross stem */}
            <rect x="46" y="4" width="24" height="12" rx="1" fill="rgba(87,220,224,0.16)" />
            <line x1="58" y1="-4" x2="58" y2="16" strokeWidth="2.4" />
            <line x1="52" y1="2" x2="64" y2="2" strokeWidth="2.4" />
            {/* Top housing */}
            <polygon points="34,26 82,26 92,46 24,46" />
            {/* Coil spring */}
            <path d="M 50 54 L 66 60 L 50 66 L 66 72 L 50 78 L 66 84" stroke="#F5C84C" />
            {/* Bottom housing + pins */}
            <rect x="26" y="92" width="64" height="26" rx="3" />
            <line x1="44" y1="118" x2="44" y2="132" stroke="#F5C84C" strokeWidth="2.2" />
            <line x1="72" y1="118" x2="72" y2="132" stroke="#F5C84C" strokeWidth="2.2" />
          </g>
        </svg>
      </div>
    );
  }

  // sirkuit_emas
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
    >
      <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="h-full w-full">
        <g stroke="rgba(245,200,76,0.42)" strokeWidth="2" fill="none">
          <path d="M 18 70 L 110 70 L 145 105 L 230 105" />
          <path d="M 18 320 L 135 320 L 175 280 L 265 280" />
          <path d="M 782 85 L 675 85 L 640 120 L 555 120" />
          <path d="M 782 325 L 660 325 L 620 285 L 540 285" />
        </g>
        <g fill="#F5C84C" fillOpacity="0.55">
          <circle cx="230" cy="105" r="4" />
          <circle cx="265" cy="280" r="4" />
          <circle cx="555" cy="120" r="4" />
          <circle cx="540" cy="285" r="4" />
        </g>
      </svg>
    </div>
  );
};
