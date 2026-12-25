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
  const uid = React.useId().replace(/:/g, '');
  const isPreview = variant === 'preview';
  const isCard = variant === 'card';
  const isStage = variant === 'stage';

  // Opacity & focal emblem sizing tuned per surface role so center keyboards & combat text stay clear
  const opacityScale = isPreview ? 'opacity-95' : isCard ? 'opacity-80' : 'opacity-55';
  const cornerSize = isStage
    ? 'w-24 h-24 sm:w-32 sm:h-32'
    : 'w-11 h-11 sm:w-14 sm:h-14';
  const wideCornerSize = isStage
    ? 'w-32 h-20 sm:w-44 sm:h-24'
    : 'w-16 h-10 sm:w-20 sm:h-12';

  const wrap = (children: React.ReactNode) => (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityScale}`}
    >
      {children}
    </div>
  );

  // 1-3: Plain Starters (Minimal Stitched Border Frame)
  if (
    deskmatId === 'polos_hitam' ||
    deskmatId === 'polos_putih_mint' ||
    deskmatId === 'polos_abu_studio'
  ) {
    const stitchColor =
      deskmatId === 'polos_putih_mint'
        ? 'rgba(30, 52, 46, 0.2)'
        : deskmatId === 'polos_abu_studio'
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(255, 255, 255, 0.09)';
    return wrap(
      <div
        className="absolute inset-2.5 rounded-xl border border-dashed"
        style={{ borderColor: stitchColor }}
      />
    );
  }

  // 4: Cutting Mat Senja
  if (deskmatId === 'cutting_mat_senja') {
    return wrap(
      <>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-32deg, rgba(24,10,4,0.28) 0px, rgba(24,10,4,0.28) 22px, rgba(255,216,158,0.08) 22px, rgba(255,216,158,0.08) 46px)',
          }}
        />
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <line x1="20" y1="380" x2="380" y2="20" stroke="rgba(255,245,232,0.34)" strokeWidth="1.4" strokeDasharray="6 4" />
          <line x1="420" y1="380" x2="780" y2="20" stroke="rgba(255,245,232,0.28)" strokeWidth="1.4" strokeDasharray="6 4" />
          {Array.from({ length: 36 }).map((_, i) => {
            const x = 32 + i * 20;
            const tick = i % 5 === 0 ? 11 : 5;
            return (
              <g key={i} stroke="rgba(255,245,232,0.52)" strokeWidth="1.3">
                <line x1={x} y1="12" x2={x} y2={12 + tick} />
                <line x1={x} y1="388" x2={x} y2={388 - tick} />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-2.5 border border-[#FFF5E8]/45 rounded-lg" />
        <div className={`absolute ${isPreview ? 'top-2 right-2.5' : 'bottom-2.5 right-3'} font-serif italic text-[#FFF5E8]/75 ${isStage ? 'text-xs sm:text-sm' : 'text-[10px]'}`}>
          Get things done.
        </div>
      </>
    );
  }

  // 5: Kayu Walnut Gelap (New BIASA)
  if (deskmatId === 'kayu_walnut') {
    const grainId = `walnutGrain-${uid}`;
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id={grainId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D9A05B" stopOpacity="0.16" />
              <stop offset="50%" stopColor="#D9A05B" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#D9A05B" stopOpacity="0.16" />
            </linearGradient>
          </defs>
          <path d="M -20 64 Q 210 38 420 72 T 820 56" fill="none" stroke={`url(#${grainId})`} strokeWidth="3" />
          <path d="M -20 150 Q 250 176 470 142 T 820 162" fill="none" stroke={`url(#${grainId})`} strokeWidth="2.2" />
          <path d="M -20 264 Q 190 242 400 274 T 820 250" fill="none" stroke={`url(#${grainId})`} strokeWidth="2.8" />
          <path d="M -20 340 Q 260 364 520 330 T 820 346" fill="none" stroke={`url(#${grainId})`} strokeWidth="2" />
        </svg>
        {/* Brass bench corner pin emblem */}
        <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 right-2 ${cornerSize}`}>
          <circle cx="56" cy="24" r="14" fill="#3E2818" stroke="#D9A05B" strokeOpacity="0.72" strokeWidth="2.5" />
          <circle cx="56" cy="24" r="6" fill="#D9A05B" fillOpacity="0.55" />
          <line x1="48" y1="16" x2="64" y2="32" stroke="#1E1109" strokeWidth="2" />
        </svg>
      </>
    );
  }

  // 6: Warnet 2005
  if (deskmatId === 'warnet_2005') {
    return wrap(
      <>
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-1 right-1' : 'bottom-2 right-2'} ${cornerSize}`}>
          <circle cx="66" cy="66" r="34" fill="none" stroke="rgba(22, 12, 6, 0.72)" strokeWidth="7" />
          <circle cx="70" cy="69" r="30" fill="none" stroke="rgba(104, 62, 26, 0.48)" strokeWidth="2.2" />
        </svg>
        <svg viewBox="0 0 160 56" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 left-2 ${wideCornerSize}`}>
          <rect x="4" y="4" width="144" height="38" rx="6" fill="#F5C84C" fillOpacity="0.86" stroke="#181822" strokeWidth="2.5" />
          <text x="16" y="28" fill="#181822" fontFamily="monospace" fontWeight="900" fontSize="13">
            BILLING // PC-07
          </text>
        </svg>
      </>
    );
  }

  // 7: Glasspad Frost
  if (deskmatId === 'glasspad_frost') {
    const frostGradId = `glassFrost-${uid}`;
    return wrap(
      <>
        <div className="absolute inset-2.5 rounded-xl border-2 border-[#A8F5FF]/40" />
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <line x1="0" y1="88" x2="170" y2="0" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" />
          <line x1="630" y1="400" x2="800" y2="305" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" />
        </svg>
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 left-2 ${cornerSize}`}>
          <defs>
            <linearGradient id={frostGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C8FAFF" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#3DA4BD" stopOpacity="0.16" />
            </linearGradient>
          </defs>
          <g fill={`url(#${frostGradId})`} stroke="#A8F5FF" strokeOpacity="0.72" strokeWidth="1.6">
            <polygon points="8,8 60,16 34,58 6,46" />
            <polygon points="60,16 102,8 88,42 34,58" />
            <polygon points="8,52 34,62 20,96 6,80" />
          </g>
        </svg>
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-2 right-2' : 'bottom-2 right-2'} ${cornerSize}`}>
          <g fill={`url(#${frostGradId})`} stroke="#A8F5FF" strokeOpacity="0.68" strokeWidth="1.6">
            <polygon points="112,112 60,102 84,62 114,76" />
            <polygon points="60,102 18,112 36,78 84,62" />
          </g>
        </svg>
      </>
    );
  }

  // 8: Hutan Pixel RPG
  if (deskmatId === 'hutan_pixel') {
    return wrap(
      <>
        <svg viewBox="0 0 96 64" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges" className={`absolute top-2 left-2 ${wideCornerSize}`}>
          <g fill="#4E9E5E" fillOpacity="0.74">
            <rect x="4" y="10" width="28" height="12" />
            <rect x="12" y="2" width="14" height="8" fill="#8CCF8A" />
            <rect x="36" y="14" width="18" height="8" />
          </g>
        </svg>
        <svg viewBox="0 0 96 96" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges" className={`absolute ${isPreview ? 'top-1.5 right-1.5' : 'bottom-2 right-2'} ${cornerSize}`}>
          <circle cx="48" cy="54" r="36" fill="#FF9159" fillOpacity="0.18" />
          <rect x="20" y="64" width="56" height="10" fill="#6E4427" />
          <rect x="28" y="56" width="40" height="10" fill="#8B5835" />
          <rect x="36" y="32" width="24" height="26" fill="#FF6B35" />
          <rect x="40" y="22" width="16" height="14" fill="#FF9159" />
          <rect x="43" y="34" width="10" height="16" fill="#F5C84C" />
          <rect x="32" y="14" width="5" height="5" fill="#F5C84C" />
          <rect x="58" y="18" width="5" height="5" fill="#FF9159" />
        </svg>
      </>
    );
  }

  // 9: Cetak Biru Switch
  if (deskmatId === 'cetak_biru_switch') {
    return wrap(
      <>
        <div className="absolute inset-2.5 border border-[#8EDBFF]/55" />
        <div className={`absolute top-3 left-3.5 font-mono-keeb font-extrabold text-[#8EDBFF]/75 ${isStage ? 'text-[10px]' : 'text-[10px]'}`}>
          SPEC // MX-LINEAR REV.2
        </div>
        <svg viewBox="0 0 120 140" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 right-2 ${cornerSize}`}>
          <g fill="none" stroke="#8EDBFF" strokeWidth="2.2" strokeOpacity="0.78">
            <rect x="44" y="10" width="32" height="14" rx="2" fill="rgba(87,220,224,0.18)" />
            <line x1="60" y1="2" x2="60" y2="24" strokeWidth="2.8" />
            <line x1="52" y1="8" x2="68" y2="8" strokeWidth="2.8" />
            <polygon points="32,34 88,34 98,56 22,56" />
            <path d="M 50 64 L 70 71 L 50 78 L 70 85 L 50 92 L 70 99" stroke="#F5C84C" />
            <rect x="26" y="104" width="68" height="24" rx="4" />
            <line x1="46" y1="128" x2="46" y2="138" stroke="#F5C84C" strokeWidth="2.5" />
            <line x1="74" y1="128" x2="74" y2="138" stroke="#F5C84C" strokeWidth="2.5" />
          </g>
        </svg>
      </>
    );
  }

  // 10: Kopi Latte Bengkel (New JARANG)
  if (deskmatId === 'kopi_latte') {
    const cupGradId = `latteCup-${uid}`;
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <path d="M -20 310 C 180 265, 420 340, 820 275" fill="none" stroke="rgba(229, 195, 153, 0.16)" strokeWidth="2.4" />
        </svg>
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-1.5 right-1.5' : 'bottom-2 right-2'} ${cornerSize}`}>
          <defs>
            <radialGradient id={cupGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#6D472E" />
              <stop offset="100%" stopColor="#3B2314" />
            </radialGradient>
          </defs>
          <circle cx="62" cy="60" r="40" fill="#E5C399" fillOpacity="0.18" stroke="#E5C399" strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="62" cy="60" r="30" fill={`url(#${cupGradId})`} stroke="#F4EBDD" strokeOpacity="0.7" strokeWidth="3" />
          {/* Rosetta leaf foam art */}
          <g fill="#F4EBDD" fillOpacity="0.82">
            <ellipse cx="62" cy="48" rx="11" ry="5" />
            <ellipse cx="62" cy="58" rx="8" ry="4" />
            <ellipse cx="62" cy="67" rx="5" ry="3" />
            <circle cx="62" cy="75" r="3" />
          </g>
        </svg>
      </>
    );
  }

  // 11: Taman Zen Pasir (New JARANG)
  if (deskmatId === 'taman_zen_pasir') {
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g fill="none" stroke="rgba(232, 224, 200, 0.18)" strokeWidth="1.6">
            <circle cx="680" cy="310" r="95" />
            <circle cx="680" cy="310" r="130" />
            <circle cx="680" cy="310" r="165" />
          </g>
        </svg>
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-1.5 right-1.5' : 'bottom-2 right-2'} ${cornerSize}`}>
          <ellipse cx="64" cy="74" rx="26" ry="18" fill="#52544D" stroke="#A8B899" strokeOpacity="0.65" strokeWidth="2" />
          <ellipse cx="38" cy="84" rx="14" ry="10" fill="#676A60" stroke="#A8B899" strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M 88 18 L 76 58" stroke="#8CCF8A" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="72" cy="36" rx="11" ry="4" transform="rotate(-24 72 36)" fill="#B5D99C" fillOpacity="0.78" />
          <ellipse cx="94" cy="42" rx="10" ry="3.8" transform="rotate(28 94 42)" fill="#8CCF8A" fillOpacity="0.78" />
        </svg>
      </>
    );
  }

  // 12: Terrazzo Kafe
  if (deskmatId === 'terrazzo_kafe') {
    const chips = [
      { x: 52, y: 48, c: '#65C496', r: 12 },
      { x: 146, y: 76, c: '#E66E5E', r: 45 },
      { x: 244, y: 40, c: '#E8B647', r: -20 },
      { x: 640, y: 50, c: '#65C496', r: 28 },
      { x: 730, y: 94, c: '#E66E5E', r: -35 },
      { x: 96, y: 326, c: '#E8B647', r: 15 },
      { x: 185, y: 356, c: '#65C496', r: 52 },
      { x: 615, y: 334, c: '#E66E5E', r: -14 },
      { x: 718, y: 350, c: '#E8B647', r: 34 },
    ];
    return wrap(
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        {chips.map((ch, idx) => (
          <polygon
            key={idx}
            points="0,-12 13,5 -8,11"
            fill={ch.c}
            fillOpacity="0.72"
            transform={`translate(${ch.x}, ${ch.y}) rotate(${ch.r}) scale(${isPreview ? 1.35 : 1.05})`}
          />
        ))}
      </svg>
    );
  }

  // 13: Sakura Kelopak
  if (deskmatId === 'sakura_kelopak') {
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {[
            { x: 68, y: 56, r: 22 },
            { x: 148, y: 98, r: -18 },
            { x: 710, y: 66, r: 35 },
            { x: 640, y: 332, r: -28 },
            { x: 96, y: 336, r: 44 },
          ].map((p, idx) => (
            <path
              key={idx}
              d="M0,-12 C7,-9 10,3 0,12 C-10,3 -7,-9 0,-12 Z"
              fill="#FF91B5"
              fillOpacity="0.54"
              transform={`translate(${p.x}, ${p.y}) rotate(${p.r}) scale(${isPreview ? 1.4 : 1.15})`}
            />
          ))}
        </svg>
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className={`absolute top-1.5 right-1.5 ${cornerSize}`}>
          <g transform="translate(56, 44)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M0,-4 C8,-18 14,-24 0,-30 C-14,-24 -8,-18 0,-4 Z"
                fill="#FF91B5"
                fillOpacity="0.72"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="6" fill="#F5C84C" fillOpacity="0.88" />
          </g>
        </svg>
      </>
    );
  }

  // 14: Batik Parang Klasik (New JARANG)
  if (deskmatId === 'batik_parang') {
    const batikPatId = `batikParang-${uid}`;
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <pattern id={batikPatId} width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
              <path d="M 6 30 Q 24 8 42 30 T 60 30" fill="none" stroke="#E8B647" strokeOpacity="0.22" strokeWidth="3" />
              <circle cx="30" cy="18" r="3" fill="#E8B647" fillOpacity="0.22" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="800" height="400" fill={`url(#${batikPatId})`} />
        </svg>
        <div className="absolute inset-2.5 rounded-xl border-2 border-[#E8B647]/45" />
        {/* Corner Kawung diamond medallion */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 right-2 ${cornerSize}`}>
          <g transform="translate(56, 44)" stroke="#E8B647" strokeWidth="1.8" fill="rgba(232,182,71,0.18)">
            <ellipse cx="0" cy="-16" rx="7" ry="12" />
            <ellipse cx="0" cy="16" rx="7" ry="12" />
            <ellipse cx="-16" cy="0" rx="12" ry="7" />
            <ellipse cx="16" cy="0" rx="12" ry="7" />
            <circle cx="0" cy="0" r="5" fill="#F5C84C" />
          </g>
        </svg>
      </>
    );
  }

  // 15: Topografi Kontur
  if (deskmatId === 'topografi_kontur') {
    return wrap(
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <g fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.3">
          <ellipse cx="140" cy="110" rx="180" ry="95" />
          <ellipse cx="140" cy="110" rx="130" ry="66" />
          <ellipse cx="140" cy="110" rx="82" ry="40" />
          <ellipse cx="670" cy="295" rx="200" ry="110" />
          <ellipse cx="670" cy="295" rx="145" ry="78" />
        </g>
        <g fill="none" stroke="rgba(255,122,51,0.52)" strokeWidth="2.2">
          <ellipse cx="140" cy="110" rx="45" ry="22" />
          <path d="M 480 410 C 520 300, 650 220, 815 245" />
          <path d="M -10 300 C 130 270, 240 340, 380 410" />
        </g>
      </svg>
    );
  }

  // 16: Komik Manga
  if (deskmatId === 'komik_manga') {
    const mangaDotId = `mangaDots-${uid}`;
    return wrap(
      <>
        <div className="absolute inset-2.5 border-2 border-[#F4EBDD]/65" />
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <pattern id={mangaDotId} width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.8" fill="rgba(244,235,221,0.35)" />
              <circle cx="8" cy="8" r="1.2" fill="rgba(244,235,221,0.2)" />
            </pattern>
          </defs>
          <polygon points="0,0 190,0 0,150" fill={`url(#${mangaDotId})`} />
          <polygon points="800,400 610,400 800,250" fill={`url(#${mangaDotId})`} />
          <g stroke="rgba(244,235,221,0.52)" strokeWidth="2">
            <line x1="0" y1="36" x2="108" y2="56" />
            <line x1="0" y1="68" x2="88" y2="82" />
            <line x1="0" y1="322" x2="94" y2="306" />
            <line x1="0" y1="356" x2="118" y2="334" />
            <line x1="800" y1="38" x2="684" y2="62" />
            <line x1="800" y1="74" x2="710" y2="90" />
            <line x1="800" y1="326" x2="704" y2="310" />
            <line x1="800" y1="362" x2="676" y2="340" />
          </g>
        </svg>
      </>
    );
  }

  // 17: Kosmos Orbit (New LANGKA)
  if (deskmatId === 'astro_luar_angkasa') {
    const planetId = `planetGrad-${uid}`;
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g stroke="rgba(169, 139, 239, 0.25)" strokeWidth="1.2" fill="none">
            <path d="M 48 280 L 112 245 L 154 295 L 210 265" />
            <ellipse cx="400" cy="200" rx="340" ry="135" strokeDasharray="5 7" />
          </g>
          <g fill="#F4EBDD" fillOpacity="0.65">
            <circle cx="48" cy="280" r="2.5" />
            <circle cx="112" cy="245" r="3" />
            <circle cx="154" cy="295" r="2" />
            <circle cx="210" cy="265" r="2.8" />
          </g>
        </svg>
        {/* Aspect-locked ringed planet corner emblem */}
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute top-1.5 right-1.5 ${cornerSize}`}>
          <defs>
            <linearGradient id={planetId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A98BEF" />
              <stop offset="100%" stopColor="#3B2D7A" />
            </linearGradient>
          </defs>
          <circle cx="62" cy="56" r="26" fill={`url(#${planetId})`} stroke="#57DCE0" strokeOpacity="0.55" strokeWidth="1.5" />
          <ellipse cx="62" cy="56" rx="46" ry="12" transform="rotate(-22 62 56)" fill="none" stroke="#57DCE0" strokeOpacity="0.82" strokeWidth="3" />
          <circle cx="24" cy="26" r="3" fill="#F5C84C" />
        </svg>
      </>
    );
  }

  // 18: Serat Karbon Balap (New LANGKA)
  if (deskmatId === 'karbon_balap') {
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <polygon points="0,350 95,400 0,400" fill="#FF5559" fillOpacity="0.28" />
          <line x1="650" y1="0" x2="735" y2="400" stroke="#FF5559" strokeOpacity="0.45" strokeWidth="10" />
          <line x1="672" y1="0" x2="757" y2="400" stroke="#F4EBDD" strokeOpacity="0.24" strokeWidth="3" />
        </svg>
        <svg viewBox="0 0 110 72" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 left-2 ${wideCornerSize}`}>
          <rect x="4" y="8" width="96" height="32" rx="4" fill="#181822" stroke="#FF5559" strokeWidth="2" />
          <text x="16" y="29" fill="#F4EBDD" fontFamily="monospace" fontWeight="900" fontSize="13">
            APEX // GT
          </text>
        </svg>
      </>
    );
  }

  // 19-20 & 30: Marmer Zamrud / Marmer Tembaga / Marmer Emas
  if (deskmatId === 'marmer_zamrud' || deskmatId === 'marmer_tembaga' || deskmatId === 'marmer_emas') {
    const veinColor =
      deskmatId === 'marmer_zamrud'
        ? 'rgba(245, 200, 76, 0.36)'
        : deskmatId === 'marmer_tembaga'
        ? 'rgba(255, 206, 130, 0.38)'
        : 'rgba(26, 18, 6, 0.55)';
    const highlightVein =
      deskmatId === 'marmer_emas' ? 'rgba(255, 244, 194, 0.42)' : 'rgba(255, 255, 255, 0.14)';
    return wrap(
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <path d="M -20 90 C 120 40, 210 155, 340 110 C 480 60, 560 190, 820 120" fill="none" stroke={veinColor} strokeWidth="3.2" />
        <path d="M -20 270 C 140 310, 260 220, 410 280 C 570 340, 660 240, 820 295" fill="none" stroke={veinColor} strokeWidth="2.6" />
        <path d="M 80 -10 C 190 120, 120 260, 260 410" fill="none" stroke={highlightVein} strokeWidth="1.6" />
        <path d="M 590 -10 C 510 130, 670 260, 540 410" fill="none" stroke={veinColor} strokeWidth="2.2" />
      </svg>
    );
  }

  // 21: Terminal CRT 1984 (New LANGKA)
  if (deskmatId === 'terminal_crt_1984') {
    return wrap(
      <>
        <div className="absolute inset-2.5 rounded-2xl border-2 border-[#5CE082]/45 shadow-[inset_0_0_24px_rgba(92,224,130,0.12)]" />
        <svg viewBox="0 0 160 64" preserveAspectRatio="xMidYMid meet" className={`absolute top-2.5 left-3 ${wideCornerSize}`}>
          <text x="6" y="22" fill="#5CE082" fillOpacity="0.85" fontFamily="monospace" fontWeight="800" fontSize="13">
            C:\TYPAHOLIC&gt;_
          </text>
          <rect x="122" y="10" width="9" height="14" fill="#5CE082" fillOpacity="0.75" />
          <text x="6" y="42" fill="#5CE082" fillOpacity="0.55" fontFamily="monospace" fontSize="10">
            640K OK · CRT-84
          </text>
        </svg>
      </>
    );
  }

  // 22: Hanggar Mecha 01 (New LANGKA)
  if (deskmatId === 'mecha_hangar') {
    return wrap(
      <>
        <div className="absolute inset-2 border-2 border-[#F5C84C]/35" />
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute top-1.5 right-1.5 ${cornerSize}`}>
          <g fill="#F5C84C" fillOpacity="0.72">
            <polygon points="18,16 38,16 26,38 6,38" />
            <polygon points="48,16 68,16 56,38 36,38" />
            <polygon points="78,16 98,16 86,38 66,38" />
          </g>
          <circle cx="96" cy="58" r="5" fill="#181822" stroke="#F5C84C" strokeWidth="2" />
          <text x="18" y="66" fill="#F5C84C" fillOpacity="0.85" fontFamily="monospace" fontWeight="900" fontSize="14">
            UNIT-01
          </text>
        </svg>
      </>
    );
  }

  // 23: Synthwave Horizon
  if (deskmatId === 'synthwave_horizon') {
    const synthSunId = `synthSun-${uid}`;
    return wrap(
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id={synthSunId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE169" />
            <stop offset="55%" stopColor="#FF7A33" />
            <stop offset="100%" stopColor="#FF3C9E" />
          </linearGradient>
        </defs>
        <circle cx="400" cy="185" r="78" fill={`url(#${synthSunId})`} fillOpacity="0.48" />
        {[168, 184, 198, 211, 223].map((y, idx) => (
          <rect key={idx} x="315" y={y} width="170" height={3 + idx * 1.4} fill="#1B1130" />
        ))}
        <line x1="0" y1="242" x2="800" y2="242" stroke="#FF66B3" strokeOpacity="0.58" strokeWidth="2" />
        {[-340, -210, -100, 0, 100, 210, 340].map((dx, i) => (
          <line key={i} x1={400 + dx * 0.25} y1="242" x2={400 + dx * 1.45} y2="400" stroke="rgba(169,139,239,0.42)" strokeWidth="1.5" />
        ))}
        {[268, 304, 348].map((y, idx) => (
          <line key={idx} x1="0" y1={y} x2="800" y2={y} stroke="rgba(169,139,239,0.34)" strokeWidth="1.2" />
        ))}
      </svg>
    );
  }

  // 24: Gang Neon Hujan (New LANGKA)
  if (deskmatId === 'neon_tokyo_hujan') {
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g stroke="#57DCE0" strokeOpacity="0.32" strokeWidth="1.5">
            <line x1="90" y1="20" x2="68" y2="85" />
            <line x1="150" y1="290" x2="128" y2="365" />
            <line x1="690" y1="280" x2="668" y2="355" />
          </g>
        </svg>
        {/* Corner neon shop lantern sign */}
        <svg viewBox="0 0 110 110" preserveAspectRatio="xMidYMid meet" className={`absolute top-1.5 right-1.5 ${cornerSize}`}>
          <rect x="34" y="10" width="44" height="72" rx="14" fill="#1E1035" stroke="#FF66B3" strokeWidth="3" />
          <line x1="36" y1="30" x2="76" y2="30" stroke="#57DCE0" strokeWidth="2" />
          <line x1="36" y1="62" x2="76" y2="62" stroke="#57DCE0" strokeWidth="2" />
          <text x="56" y="52" textAnchor="middle" fill="#57DCE0" fontFamily="sans-serif" fontWeight="900" fontSize="18">
            鍵
          </text>
        </svg>
      </>
    );
  }

  // 25: Save Room 1996
  if (deskmatId === 'save_room_mansion') {
    return wrap(
      <>
        <div className="absolute inset-2.5 border-2 border-[#F5C84C]/35" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-1.5 right-1.5' : 'bottom-2 right-2'} ${cornerSize}`}>
          <circle cx="50" cy="50" r="34" fill="#8C1D2A" stroke="#F5C84C" strokeWidth="3" />
          <circle cx="50" cy="50" r="24" fill="none" stroke="rgba(245,200,76,0.72)" strokeWidth="1.5" strokeDasharray="4 2" />
          <text x="50" y="55" textAnchor="middle" fill="#F5C84C" fontFamily="serif" fontWeight="900" fontSize="15">
            SAVE
          </text>
        </svg>
      </>
    );
  }

  // 26: Ombak Ukiyoe
  if (deskmatId === 'ombak_ukiyoe') {
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <path
            d="M 0 365 Q 75 315 150 365 T 300 365 T 450 365 T 600 365 T 750 365 T 820 365 L 820 405 L 0 405 Z"
            fill="rgba(244,235,221,0.14)"
          />
          <path
            d="M 0 382 Q 65 342 130 382 T 260 382 T 390 382 T 520 382 T 650 382 T 800 382"
            fill="none"
            stroke="rgba(244,235,221,0.4)"
            strokeWidth="2.5"
          />
        </svg>
        {/* Aspect-locked Rising Sun & Torii Gate corner emblem */}
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute top-1.5 right-1.5 ${cornerSize}`}>
          <circle cx="62" cy="54" r="38" fill="#D93B48" fillOpacity="0.78" />
          <circle cx="62" cy="54" r="44" fill="none" stroke="rgba(244,235,221,0.36)" strokeWidth="2" />
          <g fill="#101524" fillOpacity="0.9">
            <rect x="18" y="34" width="88" height="8" rx="2" />
            <rect x="28" y="47" width="68" height="5" />
            <rect x="38" y="40" width="8" height="46" />
            <rect x="78" y="40" width="8" height="46" />
          </g>
        </svg>
      </>
    );
  }

  // 27: Kolam Koi Teratai (New LEGENDARIS)
  if (deskmatId === 'kolam_koi') {
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g fill="none" stroke="rgba(92, 224, 164, 0.22)" strokeWidth="1.6">
            <circle cx="150" cy="110" r="68" />
            <circle cx="150" cy="110" r="102" />
            <circle cx="670" cy="295" r="78" />
          </g>
        </svg>
        {/* Twin koi + lotus pad corner emblem */}
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-1.5 right-1.5' : 'bottom-2 right-2'} ${cornerSize}`}>
          {/* Lotus pad */}
          <path d="M 38 76 A 22 22 0 1 1 56 64 L 38 76 Z" fill="#2A7A59" stroke="#5CE0A4" strokeWidth="1.8" />
          {/* Koi orange-gold */}
          <path d="M 54 34 C 72 24, 88 38, 84 62 C 74 52, 62 48, 54 34 Z" fill="#FF9159" stroke="#F4EBDD" strokeWidth="1.5" />
          <circle cx="76" cy="40" r="3" fill="#181822" />
          <circle cx="62" cy="84" r="5" fill="#FF91B5" />
        </svg>
      </>
    );
  }

  // 28: Perpustakaan Tua (New LEGENDARIS)
  if (deskmatId === 'perpus_klasik') {
    return wrap(
      <>
        <div className="absolute inset-2.5 rounded-xl border-2 border-[#F5C84C]/55" />
        <div className="absolute inset-4 rounded-lg border border-[#F5C84C]/25" />
        <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 right-2 ${cornerSize}`}>
          <path d="M 96 14 L 54 14 M 96 14 L 96 56" stroke="#F5C84C" strokeWidth="3" strokeOpacity="0.82" fill="none" />
          <circle cx="78" cy="34" r="14" fill="#8C1D2A" stroke="#F5C84C" strokeWidth="2" />
          <path d="M 72 34 L 78 26 L 84 34 L 78 42 Z" fill="#F5C84C" />
        </svg>
      </>
    );
  }

  // 29: Aurora Borealis (New LEGENDARIS)
  if (deskmatId === 'kuarsa_aurora') {
    const auroraGradId = `auroraWave-${uid}`;
    return wrap(
      <>
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id={auroraGradId} x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#5CE0A4" stopOpacity="0.42" />
              <stop offset="50%" stopColor="#57DCE0" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#A98BEF" stopOpacity="0.42" />
            </linearGradient>
          </defs>
          <path d="M -20 130 C 180 40, 420 200, 820 80 L 820 165 C 440 265, 190 110, -20 200 Z" fill={`url(#${auroraGradId})`} />
        </svg>
        <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid meet" className={`absolute ${isPreview ? 'top-1.5 right-1.5' : 'bottom-1.5 right-2'} ${wideCornerSize}`}>
          <polygon points="8,82 42,26 74,82" fill="#182C3E" stroke="#57DCE0" strokeOpacity="0.6" strokeWidth="1.8" />
          <polygon points="48,82 82,36 114,82" fill="#132232" stroke="#A98BEF" strokeOpacity="0.6" strokeWidth="1.8" />
          <polygon points="34,40 42,26 50,40 42,44" fill="#E8FAFF" fillOpacity="0.78" />
        </svg>
      </>
    );
  }

  // 31: Sirkuit Emas
  if (deskmatId === 'sirkuit_emas') {
    return wrap(
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <g stroke="rgba(245,200,76,0.45)" strokeWidth="2.2" fill="none">
          <path d="M 18 70 L 110 70 L 145 105 L 230 105" />
          <path d="M 18 320 L 135 320 L 175 280 L 265 280" />
          <path d="M 782 85 L 675 85 L 640 120 L 555 120" />
          <path d="M 782 325 L 660 325 L 620 285 L 540 285" />
        </g>
        <g fill="#F5C84C" fillOpacity="0.62">
          <circle cx="230" cy="105" r="4.5" />
          <circle cx="265" cy="280" r="4.5" />
          <circle cx="555" cy="120" r="4.5" />
          <circle cx="540" cy="285" r="4.5" />
        </g>
      </svg>
    );
  }

  // 32: Prisma Holografik (New LEGENDARIS — default fallback)
  const prismGradId = `prismCrest-${uid}`;
  return wrap(
    <>
      <div className="absolute inset-2.5 rounded-xl border border-[#F5C84C]/45" />
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <line x1="0" y1="320" x2="320" y2="0" stroke="rgba(87, 220, 224, 0.24)" strokeWidth="2" />
        <line x1="480" y1="400" x2="800" y2="80" stroke="rgba(255, 102, 179, 0.24)" strokeWidth="2" />
      </svg>
      <svg viewBox="0 0 110 110" preserveAspectRatio="xMidYMid meet" className={`absolute top-2 right-2 ${cornerSize}`}>
        <defs>
          <linearGradient id={prismGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#57DCE0" />
            <stop offset="50%" stopColor="#A98BEF" />
            <stop offset="100%" stopColor="#F5C84C" />
          </linearGradient>
        </defs>
        <polygon
          points="55,14 92,82 18,82"
          fill={`url(#${prismGradId})`}
          fillOpacity="0.28"
          stroke={`url(#${prismGradId})`}
          strokeWidth="2.5"
        />
        <polygon points="55,34 74,72 36,72" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.4" />
      </svg>
    </>
  );
};
