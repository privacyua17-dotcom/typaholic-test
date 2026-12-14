import React from 'react';
import { BellOff, Flame, Info, MessageSquare, RefreshCw, Shield, Zap } from 'lucide-react';
import {
  JURUS_COOLDOWN_MS,
  SERANG_COOLDOWN_MS,
  TANGKIS_COOLDOWN_MS,
} from '../../data/balance';
import {
  DISRUPTION_INFO,
  KEYCAP_ENHANCEMENTS,
  MAX_SKILL_SLOTS,
  ORING_CLIPS,
} from '../../data/catalog';
import { ARENA_I18N } from '../../data/i18n';
import { soundEngine } from '../../engine/audio';
import {
  ActiveDisruption,
  ArtisanItem,
  BossBlindId,
  KeycapEnhancementId,
  LAN_EMOTES,
  LanEmoteId,
  Language,
  ORingClipId,
} from '../../types/game';
import { CatPawSprite } from '../BrandAndVfxAssets';
import { SkillCardArt } from '../SkillCardArt';
import { InspectableSkill } from '../SkillMergePopover';
import { ActionCardSlot, ManualActionFocus } from './arenaTypes';

interface BottomActionDockProps {
  lang: Language;
  overdrive: number;
  defenseCooldownUntil: number;
  defenseCooldownDurationMs: number;
  jurusCooldownUntil: number;
  serangCooldownUntil: number;
  serangCooldownDurationMs?: number;
  nowTick: number;
  activeBossBlind: BossBlindId | null;
  catBlockedCard: 'SERANG' | 'TANGKIS' | null;
  typedBuffer: string;
  typoShake: boolean;
  manualFocus: ManualActionFocus;
  matchCount: number;
  serangMatches: boolean;
  tangkisMatches: boolean;
  serangSlot: ActionCardSlot;
  defenseSlot: ActionCardSlot;
  activeDisruptions: ActiveDisruption[];
  activeArtisans: ArtisanItem[];
  flushesLeft: number;
  popTargetId: string | null;
  isLan?: boolean;
  emotesMuted?: boolean;
  emoteCooldownMs?: number;
  isTouchDevice?: boolean;
  isMobileKeyboardActive?: boolean;
  isVirtualKeyboardOpen?: boolean;
  hasQuickbuy?: boolean;
  quickbuyAffordable?: boolean;
  quickbuyPrice?: number;
  preventBlurProps?: Pick<
    React.HTMLAttributes<HTMLElement>,
    'onPointerDown' | 'onMouseDown'
  >;
  onFocusMobileKeyboard?: () => void;
  onBlurMobileKeyboard?: () => void;
  onQuickbuy?: () => void;
  onPause?: () => void;
  onSendEmote?: (emoteId: LanEmoteId) => void;
  onToggleEmotesMute?: () => void;
  onInspectSkill: (skill: InspectableSkill) => void;
  onFlushDeck: () => void;
  onFocusAction: (kind: 'SERANG' | 'TANGKIS') => void;
  onActivateJurus: () => void;
  renderHighlightedWord: (word: string, isActiveMatch: boolean) => React.ReactNode;
}

export const BottomActionDock: React.FC<BottomActionDockProps> = ({
  lang,
  overdrive,
  defenseCooldownUntil,
  defenseCooldownDurationMs,
  jurusCooldownUntil,
  serangCooldownUntil,
  serangCooldownDurationMs,
  nowTick,
  activeBossBlind,
  catBlockedCard,
  typedBuffer,
  typoShake,
  manualFocus,
  matchCount,
  serangMatches,
  tangkisMatches,
  serangSlot,
  defenseSlot,
  activeDisruptions,
  activeArtisans,
  flushesLeft,
  popTargetId,
  isLan = false,
  emotesMuted = false,
  emoteCooldownMs = 0,
  isTouchDevice = false,
  isMobileKeyboardActive = false,
  isVirtualKeyboardOpen = false,
  hasQuickbuy = false,
  quickbuyAffordable = false,
  quickbuyPrice,
  preventBlurProps = {},
  onFocusMobileKeyboard,
  onBlurMobileKeyboard,
  onQuickbuy,
  onPause,
  onSendEmote,
  onToggleEmotesMute,
  onInspectSkill,
  onFlushDeck,
  onFocusAction,
  onActivateJurus,
  renderHighlightedWord,
}) => {
  const jurusRemMs = Math.max(0, jurusCooldownUntil - nowTick);
  const jurusCooling = jurusRemMs > 0;
  const jurusCoolRatio = jurusCooling ? Math.min(1, jurusRemMs / JURUS_COOLDOWN_MS) : 0;
  const comboReady = overdrive >= 100 && !jurusCooling;

  const defRemMs = Math.max(0, defenseCooldownUntil - nowTick);
  const defReady = defRemMs <= 0;
  const defDurMs = Math.max(1000, defenseCooldownDurationMs || TANGKIS_COOLDOWN_MS);
  const defCoolRatio = defReady ? 0 : Math.min(1, defRemMs / defDurMs);

  const serangRemMs = Math.max(0, serangCooldownUntil - nowTick);
  const serangReady = serangRemMs <= 0;
  const serangDurMs = Math.max(1000, serangCooldownDurationMs || SERANG_COOLDOWN_MS);
  const serangCoolRatio = serangReady ? 0 : Math.min(1, serangRemMs / serangDurMs);
  const serangRingDash = 88;
  const serangRingOffset = serangReady
    ? 0
    : serangRingDash * (1 - serangRemMs / serangDurMs);
  const catBlocksSerang = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'SERANG';
  const catBlocksTangkis = activeBossBlind === 'cat_on_keeb' && catBlockedCard === 'TANGKIS';

  const arenaText = ARENA_I18N[lang];

  const getEnhancementBadge = (id: KeycapEnhancementId) => {
    const info = KEYCAP_ENHANCEMENTS.find((e) => e.id === id);
    return {
      label: info?.shortTag || id.toUpperCase(),
      color: info?.color || '#A98BEF',
    };
  };

  const getClipBadge = (id: ORingClipId) => {
    const info = ORING_CLIPS.find((c) => c.id === id);
    return {
      label: info ? `${arenaText.clipTag} ${info.shortTag}` : `${arenaText.clipTag} ${id.toUpperCase()}`,
      color: info?.color || '#F5C84C',
    };
  };

  const handleToggleMobileKeyboard = () => {
    if (isMobileKeyboardActive && onBlurMobileKeyboard) {
      onBlurMobileKeyboard();
    } else {
      onFocusMobileKeyboard?.();
    }
  };

  return (
    <section
      className={`shrink-0 w-full max-w-[1360px] mx-auto rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#181822] bg-[#1D202E]/95 keeb-shadow ${
        isVirtualKeyboardOpen
          ? 'p-1.5 space-y-1'
          : 'p-2 sm:p-3 space-y-1.5 sm:space-y-2'
      }`}
    >
      {/* Top Row: Live Typed Buffer + Mobile Keyboard Focus Pill + 4-Slot Skill Cards + [SPACE] Reroll */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleToggleMobileKeyboard}
            {...preventBlurProps}
            title={
              isTouchDevice
                ? isMobileKeyboardActive
                  ? lang === 'id'
                    ? 'Ketuk untuk tutup keyboard HP'
                    : 'Tap to hide phone keyboard'
                  : lang === 'id'
                  ? 'Ketuk untuk buka keyboard HP'
                  : 'Tap to open phone keyboard'
                : undefined
            }
            className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border-2 bg-[#121622] px-2.5 sm:px-3 py-1 font-mono-keeb text-xs sm:text-base font-extrabold transition-colors ${
              onFocusMobileKeyboard ? 'cursor-pointer' : 'cursor-default'
            } ${
              typoShake
                ? 'border-[#FF5559] text-[#FF5559]'
                : 'border-[#57DCE0] text-[#57DCE0]'
            }`}
          >
            <span className="text-[#F5C84C]">&gt;</span>
            <span className="tracking-widest min-w-[46px] sm:min-w-[68px] text-left">
              {typedBuffer ? `${typedBuffer.split('').join(' ')} _` : '_'}
            </span>
            {manualFocus && (
              <span className="text-[10px] sm:text-[11px] text-[#F5C84C]">
                [{manualFocus === 'SERANG' ? arenaText.serangBtn : arenaText.tangkisBtn}]
              </span>
            )}
            {typedBuffer && (
              <span className="text-[10px] sm:text-[11px] text-[#8CCF8A]">({matchCount})</span>
            )}
            {isTouchDevice && (
              <span
                className={`ml-0.5 rounded px-1 py-0.5 font-pixel text-[7px] ${
                  isMobileKeyboardActive
                    ? 'bg-[#153624] text-[#8CCF8A]'
                    : 'bg-[#312814] text-[#F5C84C]'
                }`}
              >
                {isMobileKeyboardActive ? 'KB ON' : 'KB'}
              </span>
            )}
          </button>

          {onFocusMobileKeyboard && (
            <button
              type="button"
              onClick={handleToggleMobileKeyboard}
              {...preventBlurProps}
              className={`${
                isTouchDevice ? 'inline-flex' : 'inline-flex md:hidden'
              } items-center gap-1 rounded-xl border-2 px-2 py-1 font-pixel text-[9px] min-h-[32px] sm:min-h-[36px] cursor-pointer transition-colors ${
                isMobileKeyboardActive
                  ? 'border-[#8CCF8A] bg-[#153624] text-[#8CCF8A]'
                  : 'border-[#F5C84C] bg-[#312814] text-[#F5C84C] animate-pulse'
              }`}
            >
              <span>
                {isMobileKeyboardActive
                  ? lang === 'id'
                    ? '⌨️ AKTIF (TUTUP)'
                    : '⌨️ KB ON (HIDE)'
                  : lang === 'id'
                  ? '⌨️ BUKA KEYBOARD HP'
                  : '⌨️ PHONE KEYBOARD'}
              </span>
            </button>
          )}

          {activeDisruptions.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#181822] bg-[#462135] px-2 py-1 font-pixel text-[9px] text-[#FF5559]">
              <Zap className="w-3 h-3" />
              {DISRUPTION_INFO[activeDisruptions[0].type].badge}
            </span>
          )}

          {/* 4-Slot Active Skill Cards HUD with clickable [i] Merge Inspector */}
          <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-[#343B52] bg-[#131622] px-2 py-1">
            <span className="font-pixel text-[8px] text-[#F4EBDD]/55 mr-0.5">
              {activeArtisans.length}/{MAX_SKILL_SLOTS}
            </span>
            {Array.from({ length: MAX_SKILL_SLOTS }).map((_, idx) => {
              const art = activeArtisans[idx];
              return art ? (
                <button
                  key={art.id}
                  type="button"
                  {...preventBlurProps}
                  onClick={() => {
                    soundEngine.playKeystroke(2);
                    onInspectSkill({
                      id: art.id,
                      artId: art.id,
                      name: art.name,
                      category: art.category,
                      rarity: art.rarity,
                      cost: art.cost,
                      description: art.description,
                    });
                  }}
                  title={`${art.name}: ${art.description[lang]} (${
                    lang === 'id' ? 'Klik untuk info [i] Gabungan' : 'Click for [i] Merge Info'
                  })`}
                  className="relative rounded border border-[#181822] bg-[#242432] p-0.5 hover:border-[#57DCE0] cursor-pointer"
                >
                  <SkillCardArt id={art.id} size={22} />
                  <span className="absolute -top-1 -right-1 inline-flex h-3 w-3 items-center justify-center rounded-full bg-[#57DCE0] text-[#181822]">
                    <Info className="w-2 h-2" />
                  </span>
                </button>
              ) : (
                <div
                  key={`empty_${idx}`}
                  className="w-[24px] h-[24px] rounded border border-dashed border-[#343B52] bg-[#181B26]"
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
          {isLan && onSendEmote && (
            <div className="flex items-center gap-1 rounded-xl border border-[#343B52] bg-[#131622] px-1.5 py-1">
              {LAN_EMOTES.map((em) => (
                <button
                  key={em.id}
                  type="button"
                  {...preventBlurProps}
                  disabled={emoteCooldownMs > 0}
                  onClick={() => onSendEmote(em.id)}
                  title={`[${em.hotkey}] ${em.label[lang]}`}
                  className="rounded border border-[#181822] bg-[#222738] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold hover:brightness-110 disabled:opacity-45 cursor-pointer"
                  style={{ color: em.color }}
                >
                  <span className="hidden md:inline">[{em.hotkey}] </span>
                  {em.label[lang]}
                </button>
              ))}
              {onToggleEmotesMute && (
                <button
                  type="button"
                  {...preventBlurProps}
                  onClick={onToggleEmotesMute}
                  title={lang === 'id' ? 'Bisukan Emote' : 'Mute Emotes'}
                  className={`rounded border border-[#181822] p-1 cursor-pointer ${
                    emotesMuted ? 'bg-[#3A2029] text-[#FF5559]' : 'bg-[#222738] text-[#8CCF8A]'
                  }`}
                >
                  {emotesMuted ? (
                    <BellOff className="w-3 h-3" />
                  ) : (
                    <MessageSquare className="w-3 h-3" />
                  )}
                </button>
              )}
            </div>
          )}

          {onQuickbuy && hasQuickbuy && (
            <button
              type="button"
              {...preventBlurProps}
              onClick={onQuickbuy}
              disabled={!quickbuyAffordable}
              className={`md:hidden inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] px-2 py-1 font-pixel text-[9px] min-h-[32px] cursor-pointer disabled:opacity-45 shrink-0 ${
                quickbuyAffordable
                  ? 'bg-[#8CCF8A] text-[#181822]'
                  : 'bg-[#292D3E] text-[#F5C84C]'
              }`}
            >
              <span>
                {lang === 'id' ? 'BELI' : 'BUY'}
                {typeof quickbuyPrice === 'number' ? ` $${quickbuyPrice}` : ''}
              </span>
            </button>
          )}

          {onPause && (
            <button
              type="button"
              onClick={onPause}
              className="md:hidden inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-2 py-1 font-pixel text-[9px] text-[#F5C84C] min-h-[32px] cursor-pointer shrink-0"
            >
              <span>{lang === 'id' ? 'JEDA' : 'PAUSE'}</span>
            </button>
          )}

          <button
            type="button"
            {...preventBlurProps}
            onClick={onFlushDeck}
            disabled={flushesLeft <= 0}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#F4EBDD] px-2.5 sm:px-3 py-1 sm:py-1.5 font-mono-keeb text-[11px] sm:text-xs font-extrabold text-[#181822] disabled:opacity-40 cursor-pointer shrink-0 min-h-[32px] sm:min-h-[36px]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="md:hidden">
              {lang === 'id' ? `ACAK (${flushesLeft})` : `REROLL (${flushesLeft})`}
              {activeBossBlind === 'rattling_spacebar' ? ' (-$2)' : ''}
            </span>
            <span className="hidden md:inline">
              {lang === 'id'
                ? `ACAK [SPASI] (${flushesLeft})`
                : `REROLL [SPACE] (${flushesLeft})`}
              {activeBossBlind === 'rattling_spacebar' ? ' (-$2)' : ''}
            </span>
          </button>
        </div>
      </div>

      {/* 3 Full-Color Action Cards Side-by-Side (3-column compact on mobile too so stage stays visible!) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
        {/* [1] SERANG */}
        <button
          type="button"
          {...preventBlurProps}
          disabled={!serangReady || catBlocksSerang}
          onClick={() => onFocusAction('SERANG')}
          style={{
            transform: popTargetId === 'SERANG' ? 'translateY(-2px)' : undefined,
          }}
          className={`relative ${
            isVirtualKeyboardOpen ? 'min-h-[42px] py-1' : 'min-h-[48px] py-1.5'
          } sm:min-h-[58px] rounded-xl border-[2px] sm:border-[3px] border-[#57DCE0] bg-[#123444] px-2 sm:px-3 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2.5 text-left transition-transform cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed overflow-hidden ${
            manualFocus === 'SERANG' || serangMatches
              ? 'ring-2 ring-white brightness-110'
              : 'hover:-translate-y-0.5'
          }`}
        >
          {!serangReady && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 bg-[#08131A]/70 border-r border-[#57DCE0]/60 transition-[width] duration-75"
              style={{ width: `${Math.round(serangCoolRatio * 100)}%` }}
            />
          )}
          {catBlocksSerang && (
            <div className="absolute inset-0 z-20 bg-[#181822]/75 flex items-center justify-center gap-2 px-2">
              <CatPawSprite size={38} />
              <span className="font-pixel text-[9px] text-[#FF9159]">
                {lang === 'id' ? 'MEONG! BERSIHKAN PAKET!' : 'MEOW! CLEAR A PACKET!'}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="hidden sm:flex relative w-9 h-9 rounded-lg border-2 border-[#181822] bg-[#57DCE0] text-[#181822] items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
              {!serangReady && (
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#181822"
                    strokeWidth="3.5"
                    strokeDasharray={serangRingDash}
                    strokeDashoffset={serangRingOffset}
                  />
                </svg>
              )}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1 font-pixel text-[8px] sm:text-[10px] text-[#57DCE0] flex-wrap">
                <span className="hidden md:inline">{lang === 'en' ? '[1] ATTACK' : '[1] SERANG'}</span>
                <span className="md:hidden">{lang === 'en' ? 'ATTACK' : 'SERANG'}</span>
                {serangSlot.card.enhancement && (() => {
                  const badge = getEnhancementBadge(serangSlot.card.enhancement);
                  return (
                    <span
                      className="hidden sm:inline rounded border border-[#181822] bg-[#181822]/90 px-1.5 py-0.5 font-mono-keeb text-[8px] font-extrabold"
                      style={{ color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  );
                })()}
                {serangSlot.card.clip && (() => {
                  const clip = getClipBadge(serangSlot.card.clip);
                  return (
                    <span
                      className="hidden sm:inline rounded border border-[#181822] bg-[#181822]/90 px-1.5 py-0.5 font-mono-keeb text-[8px] font-extrabold"
                      style={{ color: clip.color }}
                    >
                      {clip.label}
                    </span>
                  );
                })()}
              </div>
              {serangReady ? (
                renderHighlightedWord(
                  serangSlot.card.word,
                  serangMatches || manualFocus === 'SERANG'
                )
              ) : (
                <div className="font-mono-keeb text-xs sm:text-lg font-extrabold text-[#F4EBDD]/75">
                  {lang === 'id' ? 'JEDA' : 'CD'} {(serangRemMs / 1000).toFixed(1)}s
                </div>
              )}
            </div>
          </div>
          <span className="hidden sm:inline rounded-lg border border-[#181822] bg-[#0B202B] px-2 py-1 font-mono-keeb text-xs font-extrabold text-[#57DCE0] shrink-0">
            {lang === 'en' ? 'ATK' : 'SRG'}
          </span>
        </button>

        {/* [2] TANGKIS */}
        <button
          type="button"
          {...preventBlurProps}
          onClick={() => onFocusAction('TANGKIS')}
          disabled={!defReady || catBlocksTangkis}
          style={{
            transform: popTargetId === 'TANGKIS' ? 'translateY(-2px)' : undefined,
          }}
          className={`relative ${
            isVirtualKeyboardOpen ? 'min-h-[42px] py-1' : 'min-h-[48px] py-1.5'
          } sm:min-h-[58px] rounded-xl border-[2px] sm:border-[3px] border-[#8CCF8A] bg-[#153826] px-2 sm:px-3 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2.5 text-left transition-transform cursor-pointer disabled:opacity-55 overflow-hidden ${
            manualFocus === 'TANGKIS' || tangkisMatches
              ? 'ring-2 ring-white brightness-110'
              : 'hover:-translate-y-0.5'
          }`}
        >
          {!defReady && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 bg-[#07160E]/78 border-r-2 border-[#8CCF8A]/75 transition-[width] duration-75"
              style={{ width: `${Math.round(defCoolRatio * 100)}%` }}
            />
          )}
          {catBlocksTangkis && (
            <div className="absolute inset-0 z-20 bg-[#181822]/75 flex items-center justify-center gap-2 px-2">
              <CatPawSprite size={38} />
              <span className="font-pixel text-[9px] text-[#FF9159]">
                {lang === 'id' ? 'MEONG! BERSIHKAN PAKET!' : 'MEOW! CLEAR A PACKET!'}
              </span>
            </div>
          )}
          <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="hidden sm:flex w-9 h-9 rounded-lg border-2 border-[#181822] bg-[#8CCF8A] text-[#181822] items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1 font-pixel text-[8px] sm:text-[10px] text-[#8CCF8A] flex-wrap">
                <span className="hidden md:inline">{lang === 'en' ? '[2] SHIELD' : '[2] TANGKIS'}</span>
                <span className="md:hidden">{lang === 'en' ? 'PARRY' : 'TANGKIS'}</span>
                {defenseSlot.card.enhancement && (() => {
                  const badge = getEnhancementBadge(defenseSlot.card.enhancement);
                  return (
                    <span
                      className="hidden sm:inline rounded border border-[#181822] bg-[#181822]/90 px-1.5 py-0.5 font-mono-keeb text-[8px] font-extrabold"
                      style={{ color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  );
                })()}
                {defenseSlot.card.clip && (() => {
                  const clip = getClipBadge(defenseSlot.card.clip);
                  return (
                    <span
                      className="hidden sm:inline rounded border border-[#181822] bg-[#181822]/90 px-1.5 py-0.5 font-mono-keeb text-[8px] font-extrabold"
                      style={{ color: clip.color }}
                    >
                      {clip.label}
                    </span>
                  );
                })()}
              </div>
              {defReady ? (
                renderHighlightedWord(
                  defenseSlot.card.word,
                  tangkisMatches || manualFocus === 'TANGKIS'
                )
              ) : (
                <div className="font-mono-keeb text-xs sm:text-lg font-extrabold text-[#F4EBDD]/85">
                  {lang === 'id' ? 'JEDA' : 'CD'} {(defRemMs / 1000).toFixed(1)}s
                </div>
              )}
            </div>
          </div>
          <span className="hidden sm:inline relative z-10 rounded-lg border border-[#181822] bg-[#0E2418] px-2 py-1 font-mono-keeb text-xs font-extrabold text-[#8CCF8A] shrink-0">
            {lang === 'en' ? 'SHLD' : 'TMG'}
          </span>
        </button>

        {/* JURUS [ENTER] */}
        <button
          type="button"
          {...preventBlurProps}
          onClick={() => {
            if (comboReady) onActivateJurus();
          }}
          disabled={!comboReady}
          style={{
            transform: popTargetId === 'JURUS' ? 'translateY(-2px)' : undefined,
          }}
          className={`relative ${
            isVirtualKeyboardOpen ? 'min-h-[42px] py-1' : 'min-h-[48px] py-1.5'
          } sm:min-h-[58px] rounded-xl border-[2px] sm:border-[3px] px-2 sm:px-3 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2.5 text-left transition-transform overflow-hidden ${
            jurusCooling
              ? 'border-[#FF6A3D] bg-[#3B1714] opacity-90 cursor-not-allowed'
              : comboReady
              ? 'border-[#F5C84C] bg-[#3D2D0F] cursor-pointer hover:-translate-y-0.5 ring-2 ring-[#F5C84C] animate-pulse'
              : 'border-[#F5C84C] bg-[#3D2D0F] opacity-85'
          }`}
        >
          {jurusCooling && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#FF5559]/45 to-[#FF9159]/30 border-r-2 border-[#FF6A3D] transition-[width] duration-75"
              style={{ width: `${Math.round(jurusCoolRatio * 100)}%` }}
            />
          )}
          <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
            <span
              className={`hidden sm:flex w-9 h-9 rounded-lg border-2 border-[#181822] items-center justify-center shrink-0 ${
                jurusCooling ? 'bg-[#FF6A3D] text-white' : 'bg-[#F5C84C] text-[#181822]'
              }`}
            >
              <Flame className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div
                className={`flex items-center justify-between gap-1 font-pixel text-[8px] sm:text-[10px] ${
                  jurusCooling ? 'text-[#FF9159]' : 'text-[#F5C84C]'
                }`}
              >
                <span className="truncate hidden md:inline">
                  {lang === 'en' ? 'ULT [ENTER]' : 'JURUS [ENTER]'}
                </span>
                <span className="truncate md:hidden">
                  {lang === 'en' ? 'ULT' : 'JURUS'}
                </span>
                <span className="font-mono-keeb font-extrabold shrink-0">
                  {jurusCooling
                    ? `${(jurusRemMs / 1000).toFixed(1)}s`
                    : `${Math.min(100, overdrive)}%`}
                </span>
              </div>
              {jurusCooling ? (
                <div className="font-pixel text-[9px] sm:text-[11px] text-[#FF9159] mt-1">
                  {lang === 'id'
                    ? `PENDINGINAN ${Math.ceil(jurusRemMs / 1000)}s`
                    : `COOLING ${Math.ceil(jurusRemMs / 1000)}s`}
                </div>
              ) : comboReady ? (
                <div className="font-pixel text-[10px] sm:text-xs text-[#F5C84C] mt-1">
                  <span className="hidden md:inline">
                    {lang === 'id' ? '[ENTER] LEPASKAN JURUS!' : '[ENTER] UNLEASH ULTIMATE!'}
                  </span>
                  <span className="md:hidden">
                    {lang === 'id' ? 'JURUS!' : 'ULT!'}
                  </span>
                </div>
              ) : (
                <div className="mt-1 sm:mt-1.5 h-2.5 sm:h-3 w-full rounded bg-[#1A1408] border border-[#181822] overflow-hidden">
                  <div
                    className="h-full bg-[#F5C84C] transition-all duration-150"
                    style={{ width: `${Math.min(100, overdrive)}%` }}
                  />
                </div>
              )}
            </div>
          </div>
          {comboReady && (
            <span className="hidden md:inline relative z-10 rounded-lg border border-[#181822] bg-[#F5C84C] px-2 py-1 font-pixel text-[9px] text-[#181822] shrink-0">
              ENTER
            </span>
          )}
        </button>
      </div>
    </section>
  );
};
