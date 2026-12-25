import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../engine/audio';
import { KeyboardSkin, Language } from '../../types/game';
import {
  Delete,
  RefreshCw,
  Shield,
  Split,
  Swords,
  Zap,
} from 'lucide-react';

export type MobileArcadeLayout = 'qwerty' | 'split';

const LAYOUT_STORAGE_KEY = 'typaholic_mobile_arcade_layout';

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const SPLIT_LEFT_ROWS = [
  ['Q', 'W', 'E', 'R', 'T'],
  ['A', 'S', 'D', 'F', 'G'],
  ['Z', 'X', 'C', 'V', 'B'],
];

const SPLIT_RIGHT_ROWS = [
  ['Y', 'U', 'I', 'O', 'P'],
  ['H', 'J', 'K', 'L'],
  ['N', 'M'],
];

export interface MobileArcadeBattleControls {
  serangWord: string;
  serangReady: boolean;
  serangRemSec: number;
  serangMatches: boolean;
  serangBlocked: boolean;
  defenseWord: string;
  defenseReady: boolean;
  defenseRemSec: number;
  tangkisMatches: boolean;
  defenseBlocked: boolean;
  hasCriticalPacket: boolean;
  manualFocus: 'SERANG' | 'TANGKIS' | null;
  overdrive: number;
  comboReady: boolean;
  jurusCooling: boolean;
  jurusRemSec: number;
  flushesLeft: number;
  hasQuickbuy?: boolean;
  quickbuyAffordable?: boolean;
  quickbuyPrice?: number;
  onFocusAction: (kind: 'SERANG' | 'TANGKIS') => void;
  onActivateJurus: () => void;
  onFlushDeck: () => void;
  onQuickbuy?: () => void;
}

interface MobileArcadeKeyboardProps {
  lang: Language;
  skin: KeyboardSkin;
  targetLetters: string[];
  lastTypoChar?: string | null;
  onChar: (ch: string) => void;
  onBackspace: () => void;
  onSpaceOrShuffle?: () => void;
  onEnterAction?: () => void;
  onSwitchToOsKeyboard?: () => void;
  battleControls?: MobileArcadeBattleControls;
  spaceLabel?: string;
  enterLabel?: string;
}

export const MobileArcadeKeyboard: React.FC<MobileArcadeKeyboardProps> = ({
  lang,
  skin,
  targetLetters,
  lastTypoChar = null,
  onChar,
  onBackspace,
  onSpaceOrShuffle,
  onEnterAction,
  onSwitchToOsKeyboard,
  battleControls,
  spaceLabel,
  enterLabel,
}) => {
  const [layout, setLayout] = useState<MobileArcadeLayout>(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (saved === 'split' || saved === 'qwerty') return saved;
    } catch {
      // ignore storage read error
    }
    return 'qwerty';
  });
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    };
  }, []);

  const targetSet = new Set(targetLetters.map((c) => c.toUpperCase()));

  const triggerPressVisual = (keyId: string) => {
    setPressedKey(keyId);
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    pressTimerRef.current = setTimeout(() => {
      setPressedKey((cur) => (cur === keyId ? null : cur));
    }, 95);
  };

  const toggleLayout = () => {
    soundEngine.playKeystroke(1);
    setLayout((prev) => {
      const next: MobileArcadeLayout = prev === 'qwerty' ? 'split' : 'qwerty';
      try {
        localStorage.setItem(LAYOUT_STORAGE_KEY, next);
      } catch {
        // ignore storage error
      }
      return next;
    });
  };

  const fireLetter = (e: React.PointerEvent<HTMLButtonElement>, ch: string) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    triggerPressVisual(ch);
    onChar(ch);
  };

  const fireBackspace = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    soundEngine.playKeystroke(0);
    triggerPressVisual('BACKSPACE');
    onBackspace();
  };

  const fireSpace = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    triggerPressVisual('SPACE');
    if (battleControls) {
      battleControls.onFlushDeck();
    } else {
      onSpaceOrShuffle?.();
    }
  };

  const fireEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    triggerPressVisual('ENTER');
    if (battleControls) {
      if (battleControls.comboReady) {
        battleControls.onActivateJurus();
      }
    } else {
      onEnterAction?.();
    }
  };

  const renderKeycap = (ch: string, compactWidth = false) => {
    const isTarget = targetSet.has(ch);
    const isPressed = pressedKey === ch;
    const isTypo = lastTypoChar?.toUpperCase() === ch;
    const isAccentEdge = ch === 'F' || ch === 'J';

    const bg = isTypo
      ? '#6B1C28'
      : isPressed
      ? skin.accentKeyBg
      : isTarget
      ? '#332A12'
      : skin.alphaKeyBg;
    const fg = isTypo
      ? '#FFFFFF'
      : isPressed
      ? skin.accentKeyText
      : isTarget
      ? '#F5C84C'
      : skin.alphaKeyText;
    const borderCol = isTypo
      ? '#FF5559'
      : isPressed
      ? '#FFFFFF'
      : isTarget
      ? '#F5C84C'
      : skin.caseBorder;

    return (
      <button
        key={ch}
        type="button"
        onPointerDown={(e) => fireLetter(e, ch)}
        style={{
          backgroundColor: bg,
          color: fg,
          borderColor: borderCol,
          boxShadow: isPressed
            ? 'none'
            : isTarget
            ? '0 0 8px rgba(245, 200, 76, 0.42), 0 2px 0 #11131C'
            : '0 2px 0 #11131C',
          transform: isPressed ? 'translateY(1.5px) scale(0.95)' : undefined,
        }}
        className={`touch-manipulation select-none relative flex flex-col items-center justify-center rounded-md border-[1.5px] font-mono-keeb font-extrabold transition-transform duration-75 cursor-pointer ${
          compactWidth
            ? 'flex-1 min-w-0 h-[32px] text-[12px]'
            : 'flex-1 min-w-0 max-w-[40px] h-[32px] text-[12px]'
        }`}
      >
        <span className="leading-none">{ch}</span>
        {isTarget && (
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#57DCE0]" />
        )}
        {isAccentEdge && (
          <span
            className="mt-0.5 w-2.5 h-[2px] rounded-full opacity-75"
            style={{ backgroundColor: isTarget ? '#F5C84C' : skin.accentKeyBg }}
          />
        )}
      </button>
    );
  };

  return (
    <div
      className="touch-manipulation select-none shrink-0 w-full max-w-[1440px] mx-auto rounded-xl border-2 p-1 flex flex-col gap-[3px]"
      style={{
        backgroundColor: skin.caseBg,
        borderColor: skin.caseBorder,
        boxShadow: `0 0 14px ${skin.underglowColor}33, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      {/* Slim Deck Header Strip: Battle Controls (QWERTY & SPLIT) + Layout Switcher */}
      <div className="flex items-center justify-between gap-1 min-h-[24px]">
        {battleControls ? (
          <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
            <button
              type="button"
              disabled={!battleControls.serangReady || battleControls.serangBlocked}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                soundEngine.unlock();
                battleControls.onFocusAction('SERANG');
              }}
              className={`touch-manipulation flex-1 min-w-0 flex items-center justify-center gap-1 rounded-md border px-1.5 h-[24px] font-mono-keeb text-[10px] font-extrabold truncate cursor-pointer disabled:opacity-45 ${
                battleControls.manualFocus === 'SERANG' || battleControls.serangMatches
                  ? 'border-white bg-[#144354] text-[#57DCE0]'
                  : 'border-[#57DCE0]/65 bg-[#0F2733] text-[#57DCE0]'
              }`}
            >
              <Swords className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {battleControls.serangReady
                  ? battleControls.serangWord
                  : `${battleControls.serangRemSec.toFixed(1)}s`}
              </span>
            </button>

            <button
              type="button"
              disabled={!battleControls.defenseReady || battleControls.defenseBlocked}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                soundEngine.unlock();
                battleControls.onFocusAction('TANGKIS');
              }}
              className={`touch-manipulation flex-1 min-w-0 flex items-center justify-center gap-1 rounded-md border px-1.5 h-[24px] font-mono-keeb text-[10px] font-extrabold truncate cursor-pointer disabled:opacity-45 ${
                battleControls.manualFocus === 'TANGKIS' || battleControls.tangkisMatches
                  ? 'border-white bg-[#18482F] text-[#8CCF8A]'
                  : battleControls.hasCriticalPacket && battleControls.defenseReady
                  ? 'border-[#F5C84C] bg-[#1C472E] text-[#F5C84C]'
                  : 'border-[#8CCF8A]/65 bg-[#122E20] text-[#8CCF8A]'
              }`}
            >
              <Shield className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {battleControls.defenseReady
                  ? battleControls.defenseWord
                  : `${battleControls.defenseRemSec.toFixed(1)}s`}
              </span>
            </button>

            <button
              type="button"
              disabled={!battleControls.comboReady}
              onPointerDown={fireEnter}
              style={{
                backgroundColor: battleControls.comboReady
                  ? '#F5C84C'
                  : battleControls.jurusCooling
                  ? '#3D1A18'
                  : '#2A200D',
                color: battleControls.comboReady
                  ? '#181822'
                  : battleControls.jurusCooling
                  ? '#FF9159'
                  : '#F5C84C',
                borderColor: battleControls.comboReady ? '#FFFFFF' : 'rgba(245, 200, 76, 0.55)',
              }}
              className={`touch-manipulation shrink-0 flex items-center justify-center gap-0.5 rounded-md border px-1.5 h-[24px] font-mono-keeb text-[10px] font-extrabold cursor-pointer disabled:opacity-65 tabular-nums ${
                battleControls.comboReady ? 'animate-pulse' : ''
              }`}
            >
              <Zap className="w-3 h-3 shrink-0" />
              <span>
                {battleControls.jurusCooling
                  ? `${Math.ceil(battleControls.jurusRemSec)}s`
                  : battleControls.comboReady
                  ? lang === 'id'
                    ? 'JRS!'
                    : 'ULT!'
                  : `${Math.min(100, battleControls.overdrive)}%`}
              </span>
            </button>

            {battleControls.onQuickbuy && battleControls.hasQuickbuy && (
              <button
                type="button"
                disabled={!battleControls.quickbuyAffordable}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  battleControls.onQuickbuy?.();
                }}
                className={`touch-manipulation rounded-md border px-1.5 h-[24px] font-mono-keeb text-[10px] font-extrabold shrink-0 cursor-pointer disabled:opacity-40 ${
                  battleControls.quickbuyAffordable
                    ? 'border-[#181822] bg-[#8CCF8A] text-[#181822]'
                    : 'border-[#343B52] bg-[#1B1E2B] text-[#F5C84C]'
                }`}
              >
                ${battleControls.quickbuyPrice ?? 3}
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/75 truncate">
            <span
              className="inline-block w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: skin.underglowColor }}
            />
            <span className="truncate">{skin.name}</span>
          </div>
        )}

        {/* Right: Single Layout Switcher (OS/Web toggle lives cleanly in BottomActionDock Row 1) */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleLayout();
          }}
          className="touch-manipulation shrink-0 inline-flex items-center gap-1 rounded-md border border-[#353C54] bg-[#141724] px-2 h-[24px] font-mono-keeb text-[10px] font-extrabold text-[#57DCE0] cursor-pointer"
          title={lang === 'id' ? 'Ganti tata letak dek' : 'Switch arcade layout'}
        >
          <Split className="w-3 h-3 shrink-0" />
          <span>{layout === 'split' ? 'SPLIT' : 'QWERTY'}</span>
        </button>
      </div>

      {/* Keycap Plate */}
      <div
        className="rounded-lg border p-1 flex flex-col gap-[3px]"
        style={{
          backgroundColor: skin.plateBg,
          borderColor: skin.caseBorder,
        }}
      >
        {layout === 'qwerty' ? (
          <>
            {QWERTY_ROWS.map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex items-center justify-center gap-[3px]"
                style={{
                  paddingLeft: rIdx === 1 ? '10px' : rIdx === 2 ? '20px' : '0px',
                  paddingRight: rIdx === 1 ? '10px' : rIdx === 2 ? '20px' : '0px',
                }}
              >
                {row.map((ch) => renderKeycap(ch, false))}
              </div>
            ))}

            {/* Bottom Utility Bar: ACAK/SPACE · ⌫ · JURUS/ENTER */}
            <div className="flex items-center gap-[3px] pt-0.5">
              <button
                type="button"
                disabled={Boolean(battleControls && battleControls.flushesLeft <= 0)}
                onPointerDown={fireSpace}
                style={{
                  backgroundColor: pressedKey === 'SPACE' ? skin.accentKeyBg : skin.modKeyBg,
                  color: pressedKey === 'SPACE' ? skin.accentKeyText : skin.modKeyText,
                  borderColor: skin.caseBorder,
                }}
                className="touch-manipulation flex-1 h-[29px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[10.5px] font-extrabold disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3 shrink-0" />
                <span>
                  {battleControls
                    ? lang === 'id'
                      ? `ACAK (${battleControls.flushesLeft})`
                      : `REROLL (${battleControls.flushesLeft})`
                    : spaceLabel || 'SPACE'}
                </span>
              </button>

              <button
                type="button"
                onPointerDown={fireBackspace}
                style={{
                  backgroundColor: pressedKey === 'BACKSPACE' ? '#5A222A' : skin.modKeyBg,
                  color: skin.modKeyText,
                  borderColor: skin.caseBorder,
                }}
                className="touch-manipulation w-[64px] h-[29px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[11px] font-extrabold cursor-pointer shrink-0"
              >
                <Delete className="w-3.5 h-3.5" />
                <span>⌫</span>
              </button>

              <button
                type="button"
                disabled={Boolean(battleControls && !battleControls.comboReady)}
                onPointerDown={fireEnter}
                style={{
                  backgroundColor: battleControls?.comboReady
                    ? '#F5C84C'
                    : battleControls?.jurusCooling
                    ? '#3D1A18'
                    : skin.accentKeyBg,
                  color: battleControls?.comboReady
                    ? '#181822'
                    : battleControls?.jurusCooling
                    ? '#FF9159'
                    : skin.accentKeyText,
                  borderColor: battleControls?.comboReady ? '#FFFFFF' : skin.caseBorder,
                }}
                className={`touch-manipulation min-w-[88px] px-2 h-[29px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[10.5px] font-extrabold cursor-pointer disabled:opacity-65 whitespace-nowrap ${
                  battleControls?.comboReady ? 'animate-pulse' : ''
                }`}
              >
                <Zap className="w-3 h-3 shrink-0" />
                <span>
                  {battleControls
                    ? battleControls.jurusCooling
                      ? `${Math.ceil(battleControls.jurusRemSec)}s`
                      : battleControls.comboReady
                      ? lang === 'id'
                        ? 'JURUS!'
                        : 'ULT!'
                      : `JRS ${Math.min(100, battleControls.overdrive)}%`
                    : enterLabel || 'ENTER'}
                </span>
              </button>
            </div>
          </>
        ) : (
          /* SPLIT 2-JEMPOL ERGONOMIC LAYOUT — Full 50/50 Width Halves */
          <div className="flex flex-col gap-[3px]">
            {[0, 1, 2].map((rowIdx) => (
              <div key={rowIdx} className="grid grid-cols-2 gap-1.5 items-center">
                {/* Left Hand Half (50%) */}
                <div className="flex items-center gap-[3px]">
                  {SPLIT_LEFT_ROWS[rowIdx].map((ch) => renderKeycap(ch, true))}
                </div>

                {/* Right Hand Half (50%) */}
                <div className="flex items-center gap-[3px]">
                  {SPLIT_RIGHT_ROWS[rowIdx].map((ch) => renderKeycap(ch, true))}
                </div>
              </div>
            ))}

            {/* Clean Split Bottom Bar: ACAK · ⌫ · (optional JURUS/ENTER) */}
            <div className="flex items-center gap-1 pt-0.5">
              <button
                type="button"
                disabled={Boolean(battleControls && battleControls.flushesLeft <= 0)}
                onPointerDown={fireSpace}
                style={{
                  backgroundColor: pressedKey === 'SPACE' ? skin.accentKeyBg : skin.modKeyBg,
                  color: pressedKey === 'SPACE' ? skin.accentKeyText : skin.modKeyText,
                  borderColor: skin.caseBorder,
                }}
                className="touch-manipulation flex-1 h-[29px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[10.5px] font-extrabold disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3 shrink-0" />
                <span>
                  {battleControls
                    ? lang === 'id'
                      ? `ACAK (${battleControls.flushesLeft})`
                      : `REROLL (${battleControls.flushesLeft})`
                    : spaceLabel || 'SPACE'}
                </span>
              </button>

              <button
                type="button"
                onPointerDown={fireBackspace}
                style={{
                  backgroundColor: pressedKey === 'BACKSPACE' ? '#5A222A' : skin.modKeyBg,
                  color: skin.modKeyText,
                  borderColor: skin.caseBorder,
                }}
                className="touch-manipulation flex-1 max-w-[104px] h-[29px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
              >
                <Delete className="w-3.5 h-3.5" />
                <span>⌫</span>
              </button>

              {!battleControls && (
                <button
                  type="button"
                  onPointerDown={fireEnter}
                  style={{
                    backgroundColor: skin.accentKeyBg,
                    color: skin.accentKeyText,
                    borderColor: skin.caseBorder,
                  }}
                  className="touch-manipulation flex-1 max-w-[104px] h-[29px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap"
                >
                  <span>{enterLabel || 'ENTER'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
