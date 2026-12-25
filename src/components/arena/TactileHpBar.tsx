import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../../types/game';

interface TactileHpBarProps {
  val: number;
  max: number;
  baseColor: string;
  heightClass?: string;
  borderClass?: string;
  isShield?: boolean;
  isMainPcb?: boolean;
  lang?: Language;
  compactPopup?: boolean;
}

export const TactileHpBar: React.FC<TactileHpBarProps> = ({
  val,
  max,
  baseColor,
  heightClass = 'h-3',
  borderClass = 'border-[1.5px] border-[#181822]',
  isShield = false,
  isMainPcb = false,
  lang = 'id',
  compactPopup = false,
}) => {
  const safeMax = Math.max(1, max);
  const clampedVal = Math.max(0, val);
  const ratio = clampedVal / safeMax;
  const pct = Math.max(0, Math.min(100, ratio * 100));

  const prevValRef = useRef(clampedVal);
  const prevMaxRef = useRef(safeMax);
  const isSnapRef = useRef(false);

  const [isFlashing, setIsFlashing] = useState(false);
  const [dmgPop, setDmgPop] = useState<{ id: number; amount: number } | null>(null);
  const popIdRef = useRef(0);

  if (safeMax !== prevMaxRef.current || clampedVal > prevValRef.current) {
    isSnapRef.current = true;
  } else if (clampedVal < prevValRef.current) {
    isSnapRef.current = false;
  }

  useEffect(() => {
    const prevVal = prevValRef.current;
    const prevMax = prevMaxRef.current;
    prevValRef.current = clampedVal;
    prevMaxRef.current = safeMax;

    if (safeMax === prevMax && clampedVal < prevVal) {
      const dmg = prevVal - clampedVal;
      setIsFlashing(true);
      popIdRef.current += 1;
      const pid = popIdRef.current;
      setDmgPop({ id: pid, amount: dmg });

      const flashTimer = setTimeout(() => setIsFlashing(false), 170);
      const popTimer = setTimeout(() => {
        setDmgPop((cur) => (cur?.id === pid ? null : cur));
      }, 620);

      return () => {
        clearTimeout(flashTimer);
        clearTimeout(popTimer);
      };
    }
  }, [clampedVal, safeMax]);

  const isCritical = !isShield && clampedVal > 0 && ratio <= 0.3;

  const liveColor = isShield
    ? baseColor
    : clampedVal <= 0
    ? '#3A2329'
    : isCritical
    ? '#FF3B4E'
    : ratio < 0.65
    ? '#F5C84C'
    : baseColor;

  return (
    <div className={`relative w-full ${isFlashing ? 'animate-bar-hit' : ''}`}>
      <div
        className={`relative ${heightClass} w-full rounded-sm ${borderClass} bg-[#12141E] overflow-hidden transition-shadow duration-100 ${
          isFlashing
            ? 'ring-1 ring-white shadow-[0_0_8px_rgba(255,255,255,0.85)]'
            : isCritical
            ? 'ring-1 ring-[#FF5559]/80'
            : ''
        }`}
      >
        {/* Back Delayed White-Gold Ghost Damage Trail */}
        {!isShield && (
          <div
            className={`absolute inset-y-0 left-0 bg-[#FFF3B0] ${
              isSnapRef.current
                ? 'transition-[width] duration-150 ease-out'
                : 'transition-[width] duration-700 ease-out delay-200'
            }`}
            style={{ width: `${pct}%` }}
          />
        )}

        {/* Front Live HP Fill */}
        <div
          className={`relative h-full transition-[width] duration-100 ease-out ${
            isCritical ? 'animate-pulse shadow-[0_0_8px_#FF5559]' : ''
          }`}
          style={{
            width: `${pct}%`,
            backgroundColor: liveColor,
          }}
        />

        {/* Hit White/Crimson Flash Wash */}
        {isFlashing && (
          <div className="pointer-events-none absolute inset-0 bg-white/45" />
        )}

        {/* Crisp Pixel Segment Dividers */}
        <div className="absolute inset-0 hp-segments pointer-events-none" />
      </div>

      {/* Critical PCB Utama Tag (desktop/full bars only so mobile HP numbers stay uncovered) */}
      {isMainPcb && isCritical && !compactPopup && (
        <span
          className="pointer-events-none absolute -top-2.5 right-0 rounded bg-[#FF3B4E] border border-[#181822] px-1 font-pixel text-[10px] leading-tight text-white animate-pulse z-20"
        >
          {lang === 'en' ? 'CRIT!' : 'KRITIS!'}
        </span>
      )}

      {/* Snappy -DMG Popup Beside/Above Bar */}
      {dmgPop && (
        <span
          key={dmgPop.id}
          className={`pointer-events-none absolute -top-3 right-0 font-mono-keeb font-extrabold text-[#FFF3B0] drop-shadow-[0_1px_1px_#181822] animate-pop-dmg-badge z-30 ${
            compactPopup ? 'text-[10px]' : 'text-[10px]'
          }`}
        >
          -{dmgPop.amount}
        </span>
      )}
    </div>
  );
};
