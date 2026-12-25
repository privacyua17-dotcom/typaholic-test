import React from 'react';

export interface PixelHudIconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 16 16',
  shapeRendering: 'crispEdges' as const,
  className: `pixelated shrink-0 ${className || ''}`.trim(),
  'aria-hidden': true,
});

/** Gold Workshop Coin (3-tone cel-shaded with #0D0E17 outline) */
export const PixelCoinIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="5" y="1" width="6" height="1" fill="#0D0E17" />
    <rect x="3" y="2" width="10" height="1" fill="#0D0E17" />
    <rect x="2" y="3" width="12" height="2" fill="#0D0E17" />
    <rect x="1" y="5" width="14" height="6" fill="#0D0E17" />
    <rect x="2" y="11" width="12" height="2" fill="#0D0E17" />
    <rect x="3" y="13" width="10" height="1" fill="#0D0E17" />
    <rect x="5" y="14" width="6" height="1" fill="#0D0E17" />
    {/* Shadow rim */}
    <rect x="5" y="2" width="6" height="12" fill="#B87A14" />
    <rect x="3" y="3" width="10" height="10" fill="#B87A14" />
    <rect x="2" y="5" width="12" height="6" fill="#B87A14" />
    {/* Mid gold */}
    <rect x="5" y="3" width="6" height="9" fill="#F0B93C" />
    <rect x="3" y="5" width="9" height="6" fill="#F0B93C" />
    <rect x="4" y="4" width="7" height="8" fill="#F0B93C" />
    {/* Specular top-left highlight */}
    <rect x="5" y="3" width="4" height="1" fill="#FFF3B0" />
    <rect x="4" y="4" width="2" height="1" fill="#FFF3B0" />
    <rect x="3" y="5" width="1" height="3" fill="#FFF3B0" />
    {/* Center keycap notch */}
    <rect x="7" y="5" width="2" height="6" fill="#9E620C" />
    <rect x="7" y="5" width="1" height="4" fill="#FFE07D" />
    <rect x="6" y="6" width="1" height="1" fill="#9E620C" />
  </svg>
);

/** Crisp Cash Banknote for Workshop $ Dana */
export const PixelCashNoteIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="1" y="3" width="14" height="10" fill="#0D0E17" />
    <rect x="2" y="4" width="12" height="8" fill="#3D7F43" />
    <rect x="2" y="4" width="11" height="6" fill="#78C87A" />
    <rect x="3" y="5" width="10" height="6" fill="#52A357" />
    <rect x="3" y="5" width="4" height="1" fill="#C9F2CB" />
    <rect x="6" y="6" width="4" height="4" fill="#F0B93C" />
    <rect x="7" y="7" width="2" height="2" fill="#FFF3B0" />
    <rect x="3" y="9" width="2" height="1" fill="#2A5E2F" />
    <rect x="11" y="6" width="2" height="1" fill="#2A5E2F" />
  </svg>
);

/** Attack Sword (Cyan #52D6DE) */
export const PixelSwordIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="11" y="1" width="4" height="4" fill="#0D0E17" />
    <rect x="9" y="3" width="4" height="4" fill="#0D0E17" />
    <rect x="7" y="5" width="4" height="4" fill="#0D0E17" />
    <rect x="5" y="7" width="4" height="4" fill="#0D0E17" />
    <rect x="3" y="6" width="3" height="2" fill="#0D0E17" />
    <rect x="6" y="10" width="3" height="3" fill="#0D0E17" />
    <rect x="2" y="10" width="4" height="4" fill="#0D0E17" />
    <rect x="1" y="12" width="3" height="3" fill="#0D0E17" />
    {/* Cyan blade */}
    <rect x="12" y="2" width="2" height="2" fill="#E6FCFF" />
    <rect x="10" y="4" width="2" height="2" fill="#52D6DE" />
    <rect x="11" y="3" width="1" height="1" fill="#FFFFFF" />
    <rect x="8" y="6" width="2" height="2" fill="#52D6DE" />
    <rect x="9" y="5" width="1" height="1" fill="#B8F4F8" />
    <rect x="6" y="8" width="2" height="2" fill="#2094A6" />
    <rect x="7" y="7" width="1" height="1" fill="#52D6DE" />
    {/* Gold crossguard */}
    <rect x="4" y="7" width="2" height="1" fill="#F0B93C" />
    <rect x="7" y="10" width="1" height="2" fill="#F0B93C" />
    <rect x="5" y="9" width="2" height="2" fill="#FFF3B0" />
    {/* Hilt */}
    <rect x="3" y="11" width="2" height="2" fill="#8C5A32" />
    <rect x="2" y="13" width="1" height="1" fill="#F0B93C" />
  </svg>
);

/** Parry Shield (Mint #78C87A) */
export const PixelShieldIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="1" width="10" height="2" fill="#0D0E17" />
    <rect x="2" y="2" width="12" height="7" fill="#0D0E17" />
    <rect x="3" y="9" width="10" height="3" fill="#0D0E17" />
    <rect x="5" y="12" width="6" height="2" fill="#0D0E17" />
    <rect x="7" y="14" width="2" height="1" fill="#0D0E17" />
    {/* Base shield */}
    <rect x="3" y="3" width="10" height="5" fill="#46964B" />
    <rect x="4" y="2" width="8" height="9" fill="#46964B" />
    <rect x="6" y="11" width="4" height="2" fill="#326E36" />
    <rect x="7" y="13" width="2" height="1" fill="#326E36" />
    {/* Lit top-left half */}
    <rect x="4" y="3" width="4" height="7" fill="#78C87A" />
    <rect x="3" y="4" width="2" height="4" fill="#78C87A" />
    <rect x="4" y="3" width="3" height="1" fill="#D5F7D6" />
    <rect x="3" y="4" width="1" height="2" fill="#D5F7D6" />
    {/* Center rim */}
    <rect x="7" y="4" width="2" height="6" fill="#EFEAD8" />
    <rect x="5" y="6" width="6" height="2" fill="#EFEAD8" />
    <rect x="7" y="4" width="1" height="5" fill="#FFFFFF" />
  </svg>
);

/** Ult / Overclock Bolt (Gold #F0B93C) */
export const PixelBoltIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="7" y="1" width="5" height="2" fill="#0D0E17" />
    <rect x="5" y="3" width="6" height="3" fill="#0D0E17" />
    <rect x="3" y="6" width="10" height="3" fill="#0D0E17" />
    <rect x="5" y="9" width="6" height="3" fill="#0D0E17" />
    <rect x="4" y="12" width="5" height="3" fill="#0D0E17" />
    {/* Gold fill */}
    <rect x="8" y="2" width="3" height="2" fill="#FFF3B0" />
    <rect x="6" y="4" width="4" height="2" fill="#F0B93C" />
    <rect x="4" y="7" width="8" height="1" fill="#F0B93C" />
    <rect x="5" y="7" width="4" height="1" fill="#FFF3B0" />
    <rect x="6" y="8" width="4" height="2" fill="#D4941A" />
    <rect x="5" y="10" width="4" height="2" fill="#F0B93C" />
    <rect x="5" y="12" width="2" height="2" fill="#B87A14" />
  </svg>
);

/** Ranked Trophy (Gold #F0B93C) */
export const PixelTrophyIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="2" width="10" height="2" fill="#0D0E17" />
    <rect x="1" y="3" width="14" height="4" fill="#0D0E17" />
    <rect x="3" y="7" width="10" height="3" fill="#0D0E17" />
    <rect x="6" y="10" width="4" height="2" fill="#0D0E17" />
    <rect x="4" y="12" width="8" height="3" fill="#0D0E17" />
    {/* Cup handles */}
    <rect x="2" y="4" width="2" height="2" fill="#D4941A" />
    <rect x="12" y="4" width="2" height="2" fill="#B87A14" />
    {/* Cup body */}
    <rect x="4" y="3" width="8" height="5" fill="#F0B93C" />
    <rect x="5" y="8" width="6" height="1" fill="#D4941A" />
    <rect x="4" y="3" width="3" height="3" fill="#FFF3B0" />
    <rect x="10" y="3" width="2" height="5" fill="#D4941A" />
    {/* Stem & base */}
    <rect x="7" y="9" width="2" height="3" fill="#F0B93C" />
    <rect x="5" y="13" width="6" height="1" fill="#D4941A" />
    <rect x="5" y="12" width="5" height="1" fill="#F0B93C" />
  </svg>
);

/** Mission / History Scroll (Warm Cream #EFEAD8 + Gold Seal) */
export const PixelScrollIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2" width="12" height="12" fill="#0D0E17" />
    <rect x="1" y="3" width="14" height="2" fill="#0D0E17" />
    <rect x="1" y="11" width="14" height="2" fill="#0D0E17" />
    {/* Rolled ends */}
    <rect x="2" y="3" width="12" height="2" fill="#C9C0AA" />
    <rect x="2" y="3" width="8" height="1" fill="#EFEAD8" />
    <rect x="2" y="11" width="12" height="2" fill="#B5AB94" />
    {/* Parchment body */}
    <rect x="3" y="5" width="10" height="6" fill="#EFEAD8" />
    <rect x="3" y="5" width="2" height="6" fill="#FFFDF6" />
    {/* Lines */}
    <rect x="5" y="6" width="6" height="1" fill="#6E6759" />
    <rect x="5" y="8" width="4" height="1" fill="#6E6759" />
    {/* Crimson wax seal */}
    <rect x="10" y="8" width="2" height="2" fill="#EB5358" />
    <rect x="10" y="8" width="1" height="1" fill="#FF9FA3" />
  </svg>
);

/** Workshop Supply Chest / Compendium Box */
export const PixelChestIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="3" width="12" height="11" fill="#0D0E17" />
    <rect x="1" y="5" width="14" height="8" fill="#0D0E17" />
    {/* Lid */}
    <rect x="3" y="4" width="10" height="3" fill="#B87A14" />
    <rect x="3" y="4" width="6" height="2" fill="#D99B26" />
    <rect x="3" y="4" width="3" height="1" fill="#FFE07D" />
    {/* Base */}
    <rect x="2" y="8" width="12" height="5" fill="#7C4E2D" />
    <rect x="2" y="8" width="4" height="4" fill="#A0673F" />
    {/* Brass straps & latch */}
    <rect x="3" y="4" width="2" height="9" fill="#F0B93C" />
    <rect x="11" y="4" width="2" height="9" fill="#D4941A" />
    <rect x="6" y="7" width="4" height="3" fill="#0D0E17" />
    <rect x="7" y="7" width="2" height="2" fill="#FFF3B0" />
    <rect x="7" y="9" width="2" height="1" fill="#B87A14" />
  </svg>
);

/** Precision Workshop Gear */
export const PixelGearIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="6" y="1" width="4" height="14" fill="#0D0E17" />
    <rect x="1" y="6" width="14" height="4" fill="#0D0E17" />
    <rect x="3" y="3" width="10" height="10" fill="#0D0E17" />
    {/* Teeth + body */}
    <rect x="7" y="2" width="2" height="12" fill="#9BA3C2" />
    <rect x="2" y="7" width="12" height="2" fill="#9BA3C2" />
    <rect x="4" y="4" width="8" height="8" fill="#6F7796" />
    <rect x="4" y="4" width="5" height="5" fill="#9BA3C2" />
    <rect x="7" y="2" width="1" height="2" fill="#EFEAD8" />
    <rect x="4" y="4" width="2" height="1" fill="#EFEAD8" />
    {/* Center shaft */}
    <rect x="6" y="6" width="4" height="4" fill="#0D0E17" />
    <rect x="7" y="7" width="2" height="2" fill="#1A1C2E" />
  </svg>
);

/** Mini Mechanical Keyboard Icon */
export const PixelKeyboardIcon: React.FC<PixelHudIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="1" y="3" width="14" height="10" fill="#0D0E17" />
    <rect x="2" y="4" width="12" height="8" fill="#2F3454" />
    <rect x="2" y="4" width="12" height="1" fill="#525B87" />
    {/* Row 1 keys */}
    <rect x="3" y="5" width="2" height="2" fill="#EB5358" />
    <rect x="6" y="5" width="2" height="2" fill="#EFEAD8" />
    <rect x="9" y="5" width="2" height="2" fill="#EFEAD8" />
    <rect x="12" y="5" width="1" height="2" fill="#52D6DE" />
    {/* Row 2 keys + spacebar */}
    <rect x="3" y="8" width="2" height="2" fill="#F0B93C" />
    <rect x="6" y="8" width="5" height="2" fill="#52D6DE" />
    <rect x="6" y="8" width="2" height="1" fill="#B8F4F8" />
    <rect x="12" y="8" width="1" height="2" fill="#78C87A" />
  </svg>
);
