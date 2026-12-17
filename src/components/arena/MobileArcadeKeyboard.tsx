import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../engine/audio';
import { KeyboardSkin, Language } from '../../types/game';
import {
  Delete,
  Keyboard,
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
            ? 'flex-1 min-w-0 h-[36px] text-xs'
            : 'flex-1 min-w-0 max-w-[40px] h-[36px] text-[13px]'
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
      className="touch-manipulation select-none shrink-0 w-full max-w-[1440px] mx-auto rounded-xl border-2 p-1.5 flex flex-col gap-1"
      style={{
        backgroundColor: skin.caseBg,
        borderColor: skin.caseBorder,
        boxShadow: `0 0 14px ${skin.underglowColor}33, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      {/* Slim Deck Header Strip: Layout Switcher + Compact Battle Controls (or Mode Info) + OS Toggle */}
      <div className="flex items-center justify-between gap-1 min-h-[26px]">
        {/* Left: Compact Action Strips (in QWERTY battle mode) or Split Mode Label */}
        {battleControls && layout === 'qwerty' ? (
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
              className={`touch-manipulation flex items-center gap-1 rounded-md border px-1.5 h-[26px] font-mono-keeb text-[10px] font-extrabold truncate cursor-pointer disabled:opacity-45 ${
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
              className={`touch-manipulation flex items-center gap-1 rounded-md border px-1.5 h-[26px] font-mono-keeb text-[10px] font-extrabold truncate cursor-pointer disabled:opacity-45 ${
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

            {battleControls.onQuickbuy && battleControls.hasQuickbuy && (
              <button
                type="button"
                disabled={!battleControls.quickbuyAffordable}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  battleControls.onQuickbuy?.();
                }}
                className={`touch-manipulation rounded-md border px-1.5 h-[26px] font-pixel text-[8px] shrink-0 cursor-pointer disabled:opacity-40 ${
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
          <div className="flex items-center gap-1.5 font-pixel text-[8px] text-[#F4EBDD]/70 truncate">
            <span
              className="inline-block w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: skin.underglowColor }}
            />
            <span className="truncate">{skin.name}</span>
          </div>
        )}

        {/* Right: Layout Switcher + OS Keyboard Pill */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleLayout();
            }}
            className="touch-manipulation inline-flex items-center gap-1 rounded-md border border-[#353C54] bg-[#141724] px-1.5 h-[24px] font-pixel text-[8px] text-[#57DCE0] cursor-pointer"
            title={lang === 'id' ? 'Ganti tata letak dek' : 'Switch arcade layout'}
          >
            <Split className="w-2.5 h-2.5" />
            <span>{layout === 'split' ? 'SPLIT' : 'QWERTY'}</span>
          </button>

          {onSwitchToOsKeyboard && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                soundEngine.playKeystroke(1);
                onSwitchToOsKeyboard();
              }}
              className="touch-manipulation inline-flex items-center gap-1 rounded-md border border-[#F5C84C]/65 bg-[#2A2314] px-1.5 h-[24px] font-pixel text-[8px] text-[#F5C84C] cursor-pointer"
            >
              <Keyboard className="w-2.5 h-2.5" />
              <span>{lang === 'id' ? 'KB HP/OS' : 'OS KB'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Keycap Plate */}
      <div
        className="rounded-lg border p-1 flex flex-col gap-1"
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
                className="flex items-center justify-center gap-1"
                style={{
                  paddingLeft: rIdx === 1 ? '10px' : rIdx === 2 ? '20px' : '0px',
                  paddingRight: rIdx === 1 ? '10px' : rIdx === 2 ? '20px' : '0px',
                }}
              >
                {row.map((ch) => renderKeycap(ch, false))}
              </div>
            ))}

            {/* Bottom Utility Bar: SPACE/ACAK · ⌫ · JURUS/ENTER */}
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
                className="touch-manipulation flex-1 h-[32px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-pixel text-[8px] font-bold disabled:opacity-40 cursor-pointer"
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
                className="touch-manipulation w-[64px] h-[32px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-mono-keeb text-[11px] font-extrabold cursor-pointer"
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
                className={`touch-manipulation min-w-[96px] px-2.5 h-[32px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-pixel text-[8px] font-extrabold cursor-pointer disabled:opacity-65 ${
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
          /* SPLIT 2-JEMPOL ERGONOMIC LAYOUT */
          <div className="flex flex-col gap-1">
            {[0, 1, 2].map((rowIdx) => (
              <div key={rowIdx} className="grid grid-cols-[1fr_76px_1fr] gap-1 items-center">
                {/* Left Hand Block */}
                <div className="flex items-center gap-0.5">
                  {SPLIT_LEFT_ROWS[rowIdx].map((ch) => renderKeycap(ch, true))}
                </div>

                {/* Center Thumb Gap: SERANG (row 0), TANGKIS (row 1), JURUS / BACKSPACE (row 2) */}
                {rowIdx === 0 ? (
                  battleControls ? (
                    <button
                      type="button"
                      disabled={!battleControls.serangReady || battleControls.serangBlocked}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        soundEngine.unlock();
                        battleControls.onFocusAction('SERANG');
                      }}
                      className={`touch-manipulation h-[36px] rounded-md border px-1 flex flex-col items-center justify-center font-mono-keeb leading-none cursor-pointer disabled:opacity-40 ${
                        battleControls.manualFocus === 'SERANG' || battleControls.serangMatches
                          ? 'border-white bg-[#144354] text-[#57DCE0]'
                          : 'border-[#57DCE0]/70 bg-[#0F2733] text-[#57DCE0]'
                      }`}
                    >
                      <span className="font-pixel text-[6px]">SERANG</span>
                      <span className="text-[9px] font-extrabold truncate max-w-full mt-0.5">
                        {battleControls.serangReady
                          ? battleControls.serangWord
                          : `${battleControls.serangRemSec.toFixed(1)}s`}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onPointerDown={fireSpace}
                      style={{
                        backgroundColor: skin.modKeyBg,
                        color: skin.modKeyText,
                        borderColor: skin.caseBorder,
                      }}
                      className="touch-manipulation h-[36px] rounded-md border px-1 flex items-center justify-center font-pixel text-[7px] cursor-pointer"
                    >
                      {spaceLabel || 'ACAK'}
                    </button>
                  )
                ) : rowIdx === 1 ? (
                  battleControls ? (
                    <button
                      type="button"
                      disabled={!battleControls.defenseReady || battleControls.defenseBlocked}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        soundEngine.unlock();
                        battleControls.onFocusAction('TANGKIS');
                      }}
                      className={`touch-manipulation h-[36px] rounded-md border px-1 flex flex-col items-center justify-center font-mono-keeb leading-none cursor-pointer disabled:opacity-40 ${
                        battleControls.manualFocus === 'TANGKIS' || battleControls.tangkisMatches
                          ? 'border-white bg-[#18482F] text-[#8CCF8A]'
                          : battleControls.hasCriticalPacket && battleControls.defenseReady
                          ? 'border-[#F5C84C] bg-[#1C472E] text-[#F5C84C]'
                          : 'border-[#8CCF8A]/70 bg-[#122E20] text-[#8CCF8A]'
                      }`}
                    >
                      <span className="font-pixel text-[6px]">TANGKIS</span>
                      <span className="text-[9px] font-extrabold truncate max-w-full mt-0.5">
                        {battleControls.defenseReady
                          ? battleControls.defenseWord
                          : `${battleControls.defenseRemSec.toFixed(1)}s`}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onPointerDown={fireBackspace}
                      style={{
                        backgroundColor: skin.modKeyBg,
                        color: skin.modKeyText,
                        borderColor: skin.caseBorder,
                      }}
                      className="touch-manipulation h-[36px] rounded-md border px-1 flex items-center justify-center font-mono-keeb text-xs font-extrabold cursor-pointer"
                    >
                      ⌫
                    </button>
                  )
                ) : battleControls ? (
                  <button
                    type="button"
                    disabled={!battleControls.comboReady}
                    onPointerDown={fireEnter}
                    className={`touch-manipulation h-[36px] rounded-md border px-1 flex flex-col items-center justify-center leading-none cursor-pointer disabled:opacity-55 ${
                      battleControls.comboReady
                        ? 'border-white bg-[#F5C84C] text-[#181822] animate-pulse'
                        : 'border-[#F5C84C]/55 bg-[#2A200D] text-[#F5C84C]'
                    }`}
                  >
                    <Zap className="w-3 h-3" />
                    <span className="font-pixel text-[7px] mt-0.5">
                      {battleControls.jurusCooling
                        ? `${Math.ceil(battleControls.jurusRemSec)}s`
                        : battleControls.comboReady
                        ? 'JURUS!'
                        : `${Math.min(100, battleControls.overdrive)}%`}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onPointerDown={fireEnter}
                    style={{
                      backgroundColor: skin.accentKeyBg,
                      color: skin.accentKeyText,
                      borderColor: skin.caseBorder,
                    }}
                    className="touch-manipulation h-[36px] rounded-md border px-1 flex items-center justify-center font-pixel text-[7px] cursor-pointer"
                  >
                    {enterLabel || 'SELESAI'}
                  </button>
                )}

                {/* Right Hand Block (plus ⌫ & ACAK tucked neatly in rows 1 & 2 on right side) */}
                <div className="flex items-center gap-0.5">
                  {SPLIT_RIGHT_ROWS[rowIdx].map((ch) => renderKeycap(ch, true))}
                  {rowIdx === 1 && (
                    <button
                      type="button"
                      onPointerDown={fireBackspace}
                      style={{
                        backgroundColor: pressedKey === 'BACKSPACE' ? '#5A222A' : skin.modKeyBg,
                        color: skin.modKeyText,
                        borderColor: skin.caseBorder,
                      }}
                      className="touch-manipulation flex-1 min-w-0 h-[36px] rounded-md border-[1.5px] flex items-center justify-center font-mono-keeb text-xs font-extrabold cursor-pointer"
                    >
                      ⌫
                    </button>
                  )}
                  {rowIdx === 2 && (
                    <button
                      type="button"
                      disabled={Boolean(battleControls && battleControls.flushesLeft <= 0)}
                      onPointerDown={fireSpace}
                      style={{
                        backgroundColor: skin.modKeyBg,
                        color: skin.modKeyText,
                        borderColor: skin.caseBorder,
                      }}
                      className="touch-manipulation flex-[2] min-w-0 h-[36px] rounded-md border-[1.5px] flex items-center justify-center gap-1 font-pixel text-[7px] font-bold disabled:opacity-40 cursor-pointer"
                    >
                      <RefreshCw className="w-2.5 h-2.5 shrink-0" />
                      <span>
                        {battleControls
                          ? `ACAK(${battleControls.flushesLeft})`
                          : spaceLabel || 'ACAK'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
