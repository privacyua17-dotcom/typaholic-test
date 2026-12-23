import React, { useEffect, useState } from 'react';
import {
  BellOff,
  Crosshair,
  Delete,
  Info,
  MessageSquare,
  RefreshCw,
  Shield,
  ShoppingCart,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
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
import { getComboTierInfo } from '../../engine/scoring';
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
import {
  ActionCardSlot,
  ComboShatterEvent,
  DamageBreakdownToast,
  ManualActionFocus,
} from './arenaTypes';

function getArtisanEffectTag(id: string, lang: Language): string {
  switch (id) {
    case 'krytox_205g0':
      return lang === 'id' ? '+1.5× K3-4' : '+1.5× 3-4L';
    case 'brass_plate':
      return lang === 'id' ? '+4 VOKAL' : '+4 VOWEL';
    case 'tempest_tape':
      return 'PCB ×1.15';
    case 'linear_red_card':
      return '+10 DMG';
    case 'outemu_blue':
      return '+1.5× DMG';
    case 'poron_foam':
      return lang === 'id' ? '2× AMAN' : '2× SAFE';
    case 'pe_foam':
      return lang === 'id' ? '+30% JRS' : '+30% ULT';
    case 'holee_mod':
      return lang === 'id' ? '+10 TMG' : '+10 SHLD';
    case 'coiled_aviator':
      return 'KSPC +1.5×';
    case 'lucky_cat':
      return 'MAX ×1.6';
    case 'thock_master':
      return lang === 'id' ? '+18 K7+' : '+18 7+L';
    case 'kopi_susu':
      return '×1.45';
    case 'gateron_oil_king':
      return '×1.35';
    case 'double_shot_pbt':
      return '45% SPLASH';
    case 'solderan_konslet':
      return '1UP PCB';
    case 'kabel_konslet':
      return '×1.6 DMG';
    case 'silent_clicky_hybrid':
      return lang === 'id' ? '+22 · 2×AMAN' : '+22 · 2×SAFE';
    case 'creamy_butter_linear':
      return lang === 'id' ? '×1.2 · +15%' : '×1.2 · +15%';
    case 'poppy_acoustic_board':
      return '+22 · +20%';
    case 'tanker_brass_build':
      return lang === 'id' ? '+30% TMG' : '+30% SHLD';
    case 'kucing_begadang':
      return '×1.6 · +$2';
    case 'gateron_speed_silver':
      return lang === 'id' ? '+4%/kata' : '+4%/word';
    case 'gasket_mount_poron':
      return lang === 'id' ? '+25 K6+' : '+25 6+L';
    case 'tactile_panda_raw':
      return '+1.5× DMG';
    case 'spring_67g':
      return '≥60WPM ×1.45';
    case 'cherry_mx_black':
      return lang === 'id' ? '+14 TEMBUS' : '+14 PIERCE';
    case 'macro_pad_usb':
      return lang === 'id' ? '-0.5s/+JRS' : '-0.5s/+ULT';
    case 'artisan_koi':
      return lang === 'id' ? 'PULIH +3' : 'HEAL +3';
    case 'stabilizer_krytox':
      return lang === 'id' ? '+1 ACAK' : '+1 FLUSH';
    case 'holy_panda':
      return lang === 'id' ? '+2.5×/TGS' : '+2.5×/PRY';
    case 'black_cherry_pie':
      return lang === 'id' ? '×1.65 TMBS' : '×1.65 PRC';
    case 'command_deck_overdrive':
      return '-0.7s/+40%';
    default:
      return 'MOD';
  }
}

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
  lastTypoChar?: string | null;
  typoShake: boolean;
  manualFocus: ManualActionFocus;
  matchCount: number;
  targetLockLabel?: string | null;
  hasCriticalPacket?: boolean;
  serangMatches: boolean;
  tangkisMatches: boolean;
  serangSlot: ActionCardSlot;
  defenseSlot: ActionCardSlot;
  activeDisruptions: ActiveDisruption[];
  activeArtisans: ArtisanItem[];
  flushesLeft: number;
  popTargetId: string | null;
  cleanStreak?: number;
  comboShatter?: ComboShatterEvent | null;
  cleanSweepCallout?: string | null;
  damageBreakdown?: DamageBreakdownToast | null;
  isLan?: boolean;
  emotesMuted?: boolean;
  emoteCooldownMs?: number;
  isTouchDevice?: boolean;
  isMobileKeyboardActive?: boolean;
  isVirtualKeyboardOpen?: boolean;
  mobileInputMode?: 'arcade' | 'os';
  hideActionCardsOnMobileArcade?: boolean;
  skillPulseEvent?: { id: number; indices: number[] } | null;
  hasQuickbuy?: boolean;
  quickbuyAffordable?: boolean;
  quickbuyPrice?: number;
  preventBlurProps?: Pick<
    React.HTMLAttributes<HTMLElement>,
    'onPointerDown' | 'onMouseDown'
  >;
  onFocusMobileKeyboard?: () => void;
  onBlurMobileKeyboard?: () => void;
  onToggleMobileInputMode?: () => void;
  onClearBuffer?: () => void;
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
  lastTypoChar = null,
  typoShake,
  manualFocus,
  matchCount,
  targetLockLabel = null,
  hasCriticalPacket = false,
  serangMatches,
  tangkisMatches,
  serangSlot,
  defenseSlot,
  activeDisruptions,
  activeArtisans,
  flushesLeft,
  popTargetId,
  cleanStreak = 0,
  comboShatter = null,
  cleanSweepCallout = null,
  damageBreakdown = null,
  isLan = false,
  emotesMuted = false,
  emoteCooldownMs = 0,
  isTouchDevice = false,
  isMobileKeyboardActive = false,
  isVirtualKeyboardOpen = false,
  mobileInputMode = 'arcade',
  hideActionCardsOnMobileArcade = false,
  skillPulseEvent = null,
  hasQuickbuy = false,
  quickbuyAffordable = false,
  quickbuyPrice,
  preventBlurProps = {},
  onFocusMobileKeyboard,
  onBlurMobileKeyboard,
  onToggleMobileInputMode,
  onClearBuffer,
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
  const [pulsingSkillIdxSet, setPulsingSkillIdxSet] = useState<Set<number>>(() => new Set());
  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [skillPopoverOpen, setSkillPopoverOpen] = useState(false);

  useEffect(() => {
    if (!skillPulseEvent || skillPulseEvent.indices.length === 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    skillPulseEvent.indices.forEach((slotIdx, order) => {
      const startT = setTimeout(() => {
        setPulsingSkillIdxSet((prev) => {
          const next = new Set(prev);
          next.add(slotIdx);
          return next;
        });
      }, order * 65);
      const endT = setTimeout(() => {
        setPulsingSkillIdxSet((prev) => {
          const next = new Set(prev);
          next.delete(slotIdx);
          return next;
        });
      }, order * 65 + 320);
      timers.push(startT, endT);
    });
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [skillPulseEvent]);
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

  const hasTypingFilter = typedBuffer.length > 0 || manualFocus !== null;
  const serangDimmed =
    hasTypingFilter && !serangMatches && manualFocus !== 'SERANG';
  const tangkisDimmed =
    hasTypingFilter && !tangkisMatches && manualFocus !== 'TANGKIS';

  const arenaText = ARENA_I18N[lang];
  const comboInfo = getComboTierInfo(cleanStreak);
  const comboPct =
    comboInfo.nextMin === null
      ? 100
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((cleanStreak - comboInfo.min) / (comboInfo.nextMin - comboInfo.min)) * 100
            )
          )
        );
  const ultPctBonus = Math.round((comboInfo.ultChargeMult - 1) * 100);
  const shatterShards = [
    { x: '-44px', y: '-18px', r: '-210deg', w: 6, h: 6, c: '#FF5559' },
    { x: '-28px', y: '22px', r: '-145deg', w: 5, h: 7, c: '#F5C84C' },
    { x: '-14px', y: '-26px', r: '185deg', w: 5, h: 5, c: '#57DCE0' },
    { x: '8px', y: '-28px', r: '230deg', w: 6, h: 5, c: '#FF9159' },
    { x: '26px', y: '-22px', r: '-190deg', w: 5, h: 6, c: '#FFFFFF' },
    { x: '46px', y: '-14px', r: '205deg', w: 7, h: 5, c: '#FF5559' },
    { x: '52px', y: '10px', r: '155deg', w: 5, h: 6, c: '#F5C84C' },
    { x: '28px', y: '24px', r: '-175deg', w: 6, h: 5, c: '#57DCE0' },
    { x: '4px', y: '26px', r: '195deg', w: 5, h: 7, c: '#FF9159' },
    { x: '-50px', y: '8px', r: '-225deg', w: 6, h: 5, c: '#FFFFFF' },
  ];
  const tierSegments = [
    { min: 3, max: 6, color: '#57DCE0', label: '3' },
    { min: 6, max: 10, color: '#FF9159', label: '6' },
    { min: 10, max: 15, color: '#FF70A6', label: '10' },
    { min: 15, max: 15, color: '#F5C84C', label: '15' },
  ];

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

  const typoBorderActive = typoShake || Boolean(lastTypoChar);

  return (
    <section
      className={`relative shrink-0 w-full max-w-[1440px] mx-auto rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#181822] bg-[#1D202E]/95 keeb-shadow ${
        isVirtualKeyboardOpen || isTouchDevice
          ? 'p-1.5 space-y-1.5'
          : 'p-1.5 lg:p-2.5 space-y-1.5'
      }`}
    >
      {/* Floating Mobile Emote Popover (above dock) */}
      {emoteMenuOpen && isLan && onSendEmote && (
        <div
          {...preventBlurProps}
          className="lg:hidden absolute bottom-full right-2 mb-1.5 z-50 rounded-xl border-2 border-[#181822] bg-[#151826]/98 p-1.5 shadow-2xl flex items-center gap-1"
        >
          {LAN_EMOTES.map((em) => (
            <button
              key={`mob_em_${em.id}`}
              type="button"
              {...preventBlurProps}
              disabled={emoteCooldownMs > 0}
              onClick={() => {
                onSendEmote(em.id);
                setEmoteMenuOpen(false);
              }}
              className="rounded-lg border border-[#181822] bg-[#222738] px-2 py-1.5 font-mono-keeb text-[10px] font-extrabold hover:brightness-110 disabled:opacity-45 cursor-pointer whitespace-nowrap"
              style={{ color: em.color }}
            >
              {em.label[lang]}
            </button>
          ))}
          {onToggleEmotesMute && (
            <button
              type="button"
              {...preventBlurProps}
              onClick={() => {
                onToggleEmotesMute();
                setEmoteMenuOpen(false);
              }}
              title={lang === 'id' ? 'Bisukan Emote' : 'Mute Emotes'}
              className={`rounded-lg border border-[#181822] p-1.5 cursor-pointer ${
                emotesMuted ? 'bg-[#3A2029] text-[#FF5559]' : 'bg-[#222738] text-[#8CCF8A]'
              }`}
            >
              {emotesMuted ? (
                <BellOff className="w-3.5 h-3.5" />
              ) : (
                <MessageSquare className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      )}

      {/* Floating Mobile Active Skills Popover (above dock) */}
      {skillPopoverOpen && (
        <div
          {...preventBlurProps}
          className="lg:hidden absolute bottom-full left-2 right-2 mb-1.5 z-50 rounded-xl border-2 border-[#57DCE0]/75 bg-[#151826]/98 p-2 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-pixel text-[8px] text-[#57DCE0]">
              {lang === 'id' ? `SKILL AKTIF (${activeArtisans.length}/${MAX_SKILL_SLOTS})` : `ACTIVE SKILLS (${activeArtisans.length}/${MAX_SKILL_SLOTS})`}
            </span>
            <button
              type="button"
              {...preventBlurProps}
              onClick={() => setSkillPopoverOpen(false)}
              className="font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/70 px-1.5 py-0.5 rounded bg-[#23283B] cursor-pointer"
            >
              ✕
            </button>
          </div>
          {activeArtisans.length === 0 ? (
            <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/55">
              {lang === 'id'
                ? 'Belum ada skill aktif. Beli di Bengkel antar ronde!'
                : 'No active skills yet. Buy upgrades in the Workshop between rounds!'}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {activeArtisans.map((art, idx) => (
                <button
                  key={`mob_art_${art.id}_${idx}`}
                  type="button"
                  {...preventBlurProps}
                  onClick={() => {
                    setSkillPopoverOpen(false);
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
                  className="flex items-center gap-1.5 rounded-lg border border-[#2D344C] bg-[#1E2235] px-1.5 py-1 text-left cursor-pointer"
                >
                  <SkillCardArt id={art.id} size={20} />
                  <div className="min-w-0">
                    <div className="font-mono-keeb text-[9.5px] font-extrabold text-white truncate">
                      {art.isFoil ? '✨ ' : ''}
                      {art.name}
                    </div>
                    <div
                      className="font-mono-keeb text-[8.5px] font-bold leading-none"
                      style={{ color: art.accentColor }}
                    >
                      {getArtisanEffectTag(art.id, lang)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* === COMPACT 2-ROW MOBILE / TOUCH DOCK (< 1024px) === */}
      <div className="lg:hidden relative flex flex-col gap-1.5">
        {/* Compact floating DMG & PECAH! feedback chips (non-shifting) */}
        {(damageBreakdown || comboShatter) && (
          <div className="pointer-events-none absolute -top-7 left-1 right-1 z-30 flex items-center justify-between gap-1.5">
            {comboShatter ? (
              <span
                key={`mob_shat_${comboShatter.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-[#FF5559] bg-[#3A1622]/95 px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#FF5559] shadow-md animate-pulse whitespace-nowrap"
              >
                {lang === 'id'
                  ? `PECAH! -${comboShatter.count}x`
                  : `SHATTER! -${comboShatter.count}x`}
              </span>
            ) : (
              <span />
            )}
            {damageBreakdown && (
              <span
                key={`mob_dmg_${damageBreakdown.id}`}
                className="inline-flex items-center gap-1 rounded-md border bg-[#121521]/95 px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold shadow-md whitespace-nowrap tabular-nums"
                style={{ borderColor: damageBreakdown.color, color: damageBreakdown.color }}
              >
                <span>{damageBreakdown.finalDamage} DMG</span>
                {damageBreakdown.sourceTag && (
                  <span className="text-[#F5C84C]">· {damageBreakdown.sourceTag}</span>
                )}
              </span>
            )}
          </div>
        )}

        {/* Row 1 (36px): [Typing Pill w/ Target + ⚡Skills + ×Combo] [🔀2] [💬] [⌨️ Pad/HP] [🛒] */}
        <div className="flex items-center gap-1 w-full min-w-0 h-[36px]">
          {/* Live Typing Pill */}
          <div
            onClick={() => {
              if (isTouchDevice && onFocusMobileKeyboard && mobileInputMode === 'os') {
                handleToggleMobileKeyboard();
              } else if (onFocusMobileKeyboard && !isTouchDevice) {
                handleToggleMobileKeyboard();
              }
            }}
            {...preventBlurProps}
            className={`flex-1 min-w-0 h-[36px] flex items-center justify-between gap-1 rounded-xl border-2 bg-[#0E111B] px-2 overflow-hidden transition-colors cursor-pointer ${
              typoBorderActive
                ? 'border-[#FF5559] shadow-[0_0_10px_rgba(255,85,89,0.35)]'
                : comboShatter
                ? 'border-[#FF5559] bg-[#261119]'
                : mobileInputMode === 'os' && isTouchDevice && !isMobileKeyboardActive
                ? 'border-[#F5C84C] animate-pulse'
                : typedBuffer || manualFocus
                ? 'border-[#57DCE0]'
                : 'border-[#323A52]'
            }`}
          >
            <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
              <span className="font-mono-keeb text-sm font-extrabold text-[#F5C84C] shrink-0">
                &gt;
              </span>
              <span
                className={`font-mono-keeb font-extrabold tracking-wider truncate ${
                  typedBuffer
                    ? 'text-sm text-[#57DCE0]'
                    : targetLockLabel
                    ? 'text-[10px] text-[#57DCE0]'
                    : 'text-[10.5px] text-[#F4EBDD]/50'
                }`}
              >
                {typedBuffer
                  ? `${typedBuffer.split('').join(' ')}_`
                  : mobileInputMode === 'os' && isTouchDevice && !isMobileKeyboardActive
                  ? lang === 'id'
                    ? 'KETUK KEYBOARD...'
                    : 'TAP KEYBOARD...'
                  : targetLockLabel
                  ? `🎯 ${targetLockLabel}`
                  : lang === 'id'
                  ? 'KETIK...'
                  : 'TYPE...'}
              </span>
              {lastTypoChar && (
                <span className="inline-flex items-center rounded border border-[#FF5559] bg-[#4A1821] px-1 py-[1px] font-mono-keeb text-[10px] font-extrabold text-[#FF5559] shrink-0">
                  ×{lastTypoChar}
                </span>
              )}
              {typedBuffer && (
                <button
                  type="button"
                  {...preventBlurProps}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearBuffer?.();
                  }}
                  className="inline-flex items-center justify-center rounded bg-[#1C2132] p-0.5 text-[#F4EBDD]/80 shrink-0 cursor-pointer"
                  aria-label="Backspace"
                >
                  <Delete className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {activeDisruptions.length > 0 && (
                <span
                  aria-label={DISRUPTION_INFO[activeDisruptions[0].type].badge}
                  className="inline-flex items-center rounded bg-[#462135] px-1 py-[1px] font-mono-keeb text-[9px] text-[#FF5559]"
                >
                  ⚡
                </span>
              )}

              {/* Compact Skill Count Badge */}
              <button
                type="button"
                {...preventBlurProps}
                onClick={(e) => {
                  e.stopPropagation();
                  setEmoteMenuOpen(false);
                  setSkillPopoverOpen((o) => !o);
                }}
                className="inline-flex items-center rounded-md border border-[#343B52] bg-[#181D2C] px-1 py-[2px] font-mono-keeb text-[9px] font-extrabold text-[#57DCE0] leading-none cursor-pointer"
                aria-label={lang === 'id' ? 'Lihat Skill Aktif' : 'View Active Skills'}
              >
                ⚡{activeArtisans.length}
              </button>

              {/* Inline Compact Combo Pill */}
              <span
                className={`inline-flex items-center rounded-md border px-1.5 py-[2px] font-mono-keeb text-[10px] font-extrabold leading-none tabular-nums whitespace-nowrap ${
                  comboShatter
                    ? 'border-[#FF5559] bg-[#3A1622] text-[#FF5559] animate-pulse'
                    : cleanStreak > 0
                    ? 'animate-combo-bump'
                    : ''
                }`}
                style={
                  comboShatter
                    ? undefined
                    : {
                        borderColor: comboInfo.color,
                        color: comboInfo.tier >= 4 ? '#181822' : comboInfo.color,
                        backgroundColor:
                          comboInfo.tier >= 4 ? '#F5C84C' : `${comboInfo.color}20`,
                      }
                }
              >
                {comboShatter ? `-${comboShatter.count}×` : `×${cleanStreak}`}
              </span>
            </div>
          </div>

          {/* Compact Flush Button */}
          <button
            type="button"
            {...preventBlurProps}
            onClick={onFlushDeck}
            disabled={flushesLeft <= 0}
            aria-label={lang === 'id' ? 'Acak Kata' : 'Reroll Words'}
            className="inline-flex items-center justify-center gap-0.5 h-[36px] min-w-[38px] px-1.5 rounded-xl border-2 border-[#181822] bg-[#F4EBDD] font-mono-keeb text-[11px] font-extrabold text-[#181822] disabled:opacity-40 cursor-pointer shrink-0 tabular-nums"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>{flushesLeft}</span>
          </button>

          {/* Single Emote Popover Toggle (LAN/Online only) */}
          {isLan && onSendEmote && (
            <button
              type="button"
              {...preventBlurProps}
              onClick={() => {
                setSkillPopoverOpen(false);
                setEmoteMenuOpen((o) => !o);
              }}
              aria-label={lang === 'id' ? 'Emote' : 'Emotes'}
              className={`inline-flex items-center justify-center h-[36px] w-[34px] rounded-xl border-2 cursor-pointer shrink-0 transition-colors ${
                emoteMenuOpen
                  ? 'border-[#57DCE0] bg-[#122936] text-[#57DCE0]'
                  : emotesMuted
                  ? 'border-[#181822] bg-[#3A2029] text-[#FF5559]'
                  : 'border-[#181822] bg-[#222738] text-[#F4EBDD]'
              }`}
            >
              {emotesMuted ? (
                <BellOff className="w-3.5 h-3.5" />
              ) : (
                <MessageSquare className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          {/* Single Compact Pad / HP Keyboard Toggle */}
          {isTouchDevice && onToggleMobileInputMode && (
            <button
              type="button"
              {...preventBlurProps}
              onClick={() => {
                soundEngine.playKeystroke(1);
                onToggleMobileInputMode();
              }}
              aria-label={
                mobileInputMode === 'os'
                  ? lang === 'id'
                    ? 'Pindah ke Pad Web'
                    : 'Switch to Web Pad'
                  : lang === 'id'
                  ? 'Pindah ke Keyboard HP'
                  : 'Switch to Phone Keyboard'
              }
              className={`inline-flex items-center justify-center gap-0.5 h-[36px] px-1.5 rounded-xl border-2 font-pixel text-[8px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                mobileInputMode === 'os'
                  ? 'border-[#57DCE0] bg-[#122936] text-[#57DCE0]'
                  : 'border-[#F5C84C] bg-[#312814] text-[#F5C84C]'
              }`}
            >
              <span>{mobileInputMode === 'os' ? '⌨️Pad' : '⌨️HP'}</span>
            </button>
          )}

          {/* Compact Quickbuy Icon (if pinned) */}
          {onQuickbuy && hasQuickbuy && (
            <button
              type="button"
              {...preventBlurProps}
              onClick={onQuickbuy}
              disabled={!quickbuyAffordable}
              aria-label={
                typeof quickbuyPrice === 'number'
                  ? `Quickbuy $${quickbuyPrice}`
                  : 'Quickbuy'
              }
              className={`inline-flex items-center justify-center h-[36px] min-w-[34px] px-1 rounded-xl border-2 border-[#181822] font-mono-keeb text-[9.5px] font-extrabold cursor-pointer disabled:opacity-45 shrink-0 ${
                quickbuyAffordable
                  ? 'bg-[#8CCF8A] text-[#181822] animate-pulse'
                  : 'bg-[#292D3E] text-[#F5C84C]'
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>

        {/* Row 2 (50px): 3 Crisp Action Cards — SERANG | TANGKIS | JURUS */}
        {!hideActionCardsOnMobileArcade && (
          <div className="grid grid-cols-3 gap-1.5 h-[50px]">
            {/* SERANG */}
            <button
              type="button"
              {...preventBlurProps}
              disabled={!serangReady || catBlocksSerang}
              onClick={() => onFocusAction('SERANG')}
              style={{
                transform: popTargetId === 'SERANG' ? 'translateY(-1px)' : undefined,
              }}
              className={`relative h-[50px] rounded-xl border-2 border-[#57DCE0] bg-[#123444] px-2 py-1 flex flex-col justify-center text-left transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed overflow-hidden ${
                manualFocus === 'SERANG' || serangMatches
                  ? 'ring-2 ring-white brightness-110'
                  : serangDimmed
                  ? 'opacity-50'
                  : ''
              }`}
            >
              {!serangReady && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-[#08131A]/75 border-r border-[#57DCE0]/60 transition-[width] duration-75"
                  style={{ width: `${Math.round(serangCoolRatio * 100)}%` }}
                />
              )}
              {catBlocksSerang && (
                <div className="absolute inset-0 z-20 bg-[#181822]/80 flex items-center justify-center gap-1 px-1">
                  <CatPawSprite size={22} />
                  <span className="font-pixel text-[7px] text-[#FF9159]">MEONG!</span>
                </div>
              )}
              <div className="relative z-10 flex items-center justify-between gap-1 font-pixel text-[7.5px] text-[#57DCE0] leading-none">
                <span>{lang === 'en' ? 'ATTACK' : 'SERANG'}</span>
                <Swords className="w-2.5 h-2.5 shrink-0 opacity-80" />
              </div>
              <div className="relative z-10 mt-0.5 truncate">
                {serangReady ? (
                  renderHighlightedWord(
                    serangSlot.card.word,
                    serangMatches || manualFocus === 'SERANG'
                  )
                ) : (
                  <div className="font-mono-keeb text-xs font-extrabold text-[#F4EBDD]/80 text-center">
                    {(serangRemMs / 1000).toFixed(1)}s
                  </div>
                )}
              </div>
            </button>

            {/* TANGKIS */}
            <button
              type="button"
              {...preventBlurProps}
              onClick={() => onFocusAction('TANGKIS')}
              disabled={!defReady || catBlocksTangkis}
              style={{
                transform: popTargetId === 'TANGKIS' ? 'translateY(-1px)' : undefined,
              }}
              className={`relative h-[50px] rounded-xl border-2 px-2 py-1 flex flex-col justify-center text-left transition-all cursor-pointer disabled:opacity-55 overflow-hidden ${
                hasCriticalPacket && defReady
                  ? 'border-[#34D399] bg-[#124B36] shadow-[0_0_16px_rgba(52,211,153,0.6)] animate-pulse'
                  : 'border-[#8CCF8A] bg-[#153826]'
              } ${
                manualFocus === 'TANGKIS' || tangkisMatches
                  ? 'ring-2 ring-white brightness-110'
                  : tangkisDimmed
                  ? 'opacity-50'
                  : ''
              }`}
            >
              {!defReady && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-[#07160E]/80 border-r-2 border-[#8CCF8A]/75 transition-[width] duration-75"
                  style={{ width: `${Math.round(defCoolRatio * 100)}%` }}
                />
              )}
              {catBlocksTangkis && (
                <div className="absolute inset-0 z-20 bg-[#181822]/80 flex items-center justify-center gap-1 px-1">
                  <CatPawSprite size={22} />
                  <span className="font-pixel text-[7px] text-[#FF9159]">MEONG!</span>
                </div>
              )}
              <div className="relative z-10 flex items-center justify-between gap-1 font-pixel text-[7.5px] leading-none">
                <span className={hasCriticalPacket && defReady ? 'text-[#6EE7B7]' : 'text-[#8CCF8A]'}>
                  {hasCriticalPacket && defReady
                    ? lang === 'en'
                      ? '⚡ PARRY!'
                      : '⚡ BALIK!'
                    : lang === 'en'
                    ? 'PARRY'
                    : 'TANGKIS'}
                </span>
                <Shield
                  className={`w-2.5 h-2.5 shrink-0 ${
                    hasCriticalPacket && defReady ? 'text-[#6EE7B7]' : 'text-[#8CCF8A]/80'
                  }`}
                />
              </div>
              <div className="relative z-10 mt-0.5 truncate">
                {defReady ? (
                  renderHighlightedWord(
                    defenseSlot.card.word,
                    tangkisMatches || manualFocus === 'TANGKIS'
                  )
                ) : (
                  <div className="font-mono-keeb text-xs font-extrabold text-[#F4EBDD]/80 text-center">
                    {(defRemMs / 1000).toFixed(1)}s
                  </div>
                )}
              </div>
            </button>

            {/* JURUS */}
            <button
              type="button"
              {...preventBlurProps}
              onClick={() => {
                if (comboReady) onActivateJurus();
              }}
              disabled={!comboReady}
              style={{
                transform: popTargetId === 'JURUS' ? 'translateY(-1px)' : undefined,
              }}
              className={`relative h-[50px] rounded-xl border-2 px-2 py-1 flex flex-col justify-center text-left transition-transform overflow-hidden ${
                jurusCooling
                  ? 'border-[#FF6A3D] bg-[#3B1714] opacity-90 cursor-not-allowed'
                  : comboReady
                  ? 'border-[#F5C84C] bg-[#4A360D] cursor-pointer ring-2 ring-[#F5C84C] shadow-[0_0_16px_rgba(245,200,76,0.55)] animate-pulse'
                  : 'border-[#F5C84C] bg-[#3D2D0F] opacity-90'
              }`}
            >
              {jurusCooling && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#FF5559]/45 to-[#FF9159]/30 border-r-2 border-[#FF6A3D] transition-[width] duration-75"
                  style={{ width: `${Math.round(jurusCoolRatio * 100)}%` }}
                />
              )}
              <div
                className={`relative z-10 flex items-center justify-between gap-1 font-pixel text-[7.5px] leading-none ${
                  jurusCooling ? 'text-[#FF9159]' : 'text-[#F5C84C]'
                }`}
              >
                <span>{lang === 'en' ? 'ULT' : 'JURUS'}</span>
                <span className="font-mono-keeb font-extrabold tabular-nums">
                  {jurusCooling
                    ? `${(jurusRemMs / 1000).toFixed(1)}s`
                    : `${Math.min(100, overdrive)}%`}
                </span>
              </div>
              {jurusCooling ? (
                <div className="relative z-10 font-pixel text-[8.5px] text-[#FF9159] text-center mt-1">
                  {Math.ceil(jurusRemMs / 1000)}s
                </div>
              ) : comboReady ? (
                <div className="relative z-10 font-pixel text-[10px] text-[#F5C84C] text-center mt-1 tracking-wide">
                  💥 TAP!
                </div>
              ) : (
                <div className="relative z-10 mt-1.5 h-2.5 w-full rounded bg-[#1A1408] border border-[#181822] overflow-hidden">
                  <div
                    className="h-full bg-[#F5C84C] transition-all duration-150"
                    style={{ width: `${Math.min(100, overdrive)}%` }}
                  />
                </div>
              )}
            </button>
          </div>
        )}
      </div>

      {/* === DESKTOP FULL MULTI-ROW DOCK (>= 1024px) === */}
      <div className="hidden lg:block space-y-1.5">
      {/* Aligned 1-Row Top Bar: [Left Skill Slots] · [Center Live Typing Spotlight + Combo/Hit Readout] · [Right Reroll/Controls] */}
      <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
        {/* LEFT: Skill Slots (desktop) + Mobile KB / Disruptions */}
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          {onFocusMobileKeyboard && (!isTouchDevice || mobileInputMode === 'os') && (
            <button
              type="button"
              onClick={handleToggleMobileKeyboard}
              {...preventBlurProps}
              className={`${
                isTouchDevice ? 'inline-flex' : 'inline-flex md:hidden'
              } items-center gap-1 rounded-xl border-2 px-2 py-1 font-pixel text-[9px] min-h-[30px] sm:min-h-[34px] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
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

          {isTouchDevice && onToggleMobileInputMode && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(1);
                onToggleMobileInputMode();
              }}
              {...preventBlurProps}
              className={`inline-flex items-center gap-1 rounded-xl border-2 px-2 py-1 font-pixel text-[9px] min-h-[30px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                mobileInputMode === 'os'
                  ? 'border-[#57DCE0] bg-[#122936] text-[#57DCE0]'
                  : 'border-[#F5C84C] bg-[#312814] text-[#F5C84C]'
              }`}
            >
              <span>
                {mobileInputMode === 'os'
                  ? lang === 'id'
                    ? '⌨️ Pad Web'
                    : '⌨️ Web Pad'
                  : lang === 'id'
                  ? '⌨️ Keyboard Sendiri (HP)'
                  : '⌨️ Phone Keyboard'}
              </span>
            </button>
          )}

          {activeDisruptions.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#181822] bg-[#462135] px-2 py-1 font-pixel text-[9px] text-[#FF5559] whitespace-nowrap shrink-0">
              <Zap className="w-3 h-3 shrink-0" />
              {DISRUPTION_INFO[activeDisruptions[0].type].badge}
            </span>
          )}

          {/* 4-Slot Active Skill Cards HUD with readable effect tags + clickable [i] Merge Inspector + Trigger Pulse & FOIL */}
          <div className="hidden md:flex items-center gap-1 rounded-xl border border-[#343B52] bg-[#131622] px-1.5 py-1">
            <span className="font-pixel text-[8px] text-[#F4EBDD]/55 mr-0.5 tabular-nums">
              {activeArtisans.length}/{MAX_SKILL_SLOTS}
            </span>
            {Array.from({ length: MAX_SKILL_SLOTS }).map((_, idx) => {
              const art = activeArtisans[idx];
              const isPulsing = pulsingSkillIdxSet.has(idx);
              return art ? (
                <button
                  key={`${art.id}_${idx}`}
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
                  title={`${art.isFoil ? '✨ FOIL · ' : ''}${art.name}: ${art.description[lang]} (${
                    lang === 'id' ? 'Klik untuk info [i] Gabungan' : 'Click for [i] Merge Info'
                  })`}
                  className={`relative flex flex-col items-center rounded border px-1 pt-0.5 pb-0.5 hover:border-[#57DCE0] cursor-pointer min-w-[38px] transition-all duration-150 ${
                    isPulsing
                      ? 'scale-115 -translate-y-1 border-[#F5C84C] bg-[#362E18] shadow-[0_0_12px_rgba(245,200,76,0.75)] z-10'
                      : art.isFoil
                      ? 'border-[#F5C84C] bg-gradient-to-br from-[#2B2440] via-[#1E313E] to-[#3A2F19] shadow-[0_0_8px_rgba(245,200,76,0.35)]'
                      : 'border-[#181822] bg-[#242432]'
                  }`}
                >
                  <SkillCardArt id={art.id} size={18} />
                  <span
                    className="mt-0.5 font-mono-keeb text-[7px] font-extrabold leading-none tracking-tight whitespace-nowrap"
                    style={{ color: art.accentColor }}
                  >
                    {getArtisanEffectTag(art.id, lang)}
                  </span>
                  {art.isFoil && (
                    <span
                      title="FOIL +25% DMG"
                      className="absolute -top-1 -left-1 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#F5C84C] text-[#181822]"
                    >
                      <Sparkles className="w-1.5 h-1.5" />
                    </span>
                  )}
                  <span className="absolute -top-1 -right-1 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#57DCE0] text-[#181822]">
                    <Info className="w-1.5 h-1.5" />
                  </span>
                </button>
              ) : (
                <div
                  key={`empty_${idx}`}
                  className="w-[38px] h-[30px] rounded border border-dashed border-[#343B52] bg-[#181B26] flex items-center justify-center font-pixel text-[7px] text-[#F4EBDD]/20"
                >
                  —
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER: Aligned Prominent Live Typing Spotlight + Target Lock + Combo/Simplified Hit Readout */}
        <div
          onClick={() => {
            if (isTouchDevice && onFocusMobileKeyboard) {
              handleToggleMobileKeyboard();
            }
          }}
          {...preventBlurProps}
          className={`order-last lg:order-none w-full lg:w-auto lg:flex-1 min-w-0 flex items-center justify-between gap-2 rounded-xl border-2 bg-[#0E111B] px-2.5 ${
            isVirtualKeyboardOpen ? 'h-[36px]' : 'h-[40px] sm:h-[42px]'
          } transition-colors overflow-hidden ${
            typoBorderActive
              ? 'border-[#FF5559] shadow-[0_0_14px_rgba(255,85,89,0.35)]'
              : typedBuffer || manualFocus
              ? 'border-[#57DCE0] shadow-[0_0_14px_rgba(87,220,224,0.22)]'
              : 'border-[#323A52]'
          } ${isTouchDevice && onFocusMobileKeyboard ? 'cursor-pointer' : ''}`}
        >
          {/* Left side of typing box: Prompt + Typed Letters + Brief Red Ghost Typo Tag */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="font-mono-keeb text-base sm:text-xl font-extrabold text-[#F5C84C] shrink-0">
              &gt;
            </span>
            <span
              className={`font-mono-keeb font-extrabold tracking-widest truncate ${
                typedBuffer
                  ? 'text-base sm:text-xl text-[#57DCE0]'
                  : 'text-xs sm:text-sm text-[#F4EBDD]/40'
              }`}
            >
              {typedBuffer
                ? `${typedBuffer.split('').join(' ')} _`
                : isTouchDevice
                ? lang === 'id'
                  ? 'KETIK ATAU KETUK KATA...'
                  : 'TAP KEYBOARD TO TYPE...'
                : lang === 'id'
                ? 'KETIK KATA SASARAN...'
                : 'TYPE TARGET WORD...'}
            </span>
            {lastTypoChar && (
              <span
                aria-live="polite"
                className="inline-flex items-center gap-0.5 rounded-md border border-[#FF5559] bg-[#4A1821] px-1.5 py-0.5 font-mono-keeb text-xs font-extrabold text-[#FF5559] shrink-0 animate-pulse"
              >
                × {lastTypoChar}
              </span>
            )}
          </div>

          {/* Right side of typing box: Simplified Hit Toast, Combo Counter, Target Lock Pill, [⌫] Clear */}
          <div className="flex items-center gap-1.5 shrink-0">
            {cleanSweepCallout && (
              <span className="rounded-md border border-[#181822] bg-[#F5C84C] px-2 py-0.5 font-pixel text-[9px] text-[#181822] whitespace-nowrap animate-pulse">
                ⚡ {cleanSweepCallout}
              </span>
            )}

            {damageBreakdown && (
              <span
                key={damageBreakdown.id}
                className="hidden sm:inline-flex items-center gap-1 rounded-md border border-[#181822] bg-[#151B2B] px-2 py-0.5 font-mono-keeb text-[11px] font-extrabold whitespace-nowrap"
                style={{ borderColor: damageBreakdown.color }}
              >
                <span className="text-white">{damageBreakdown.word}:</span>
                <span style={{ color: damageBreakdown.color }}>
                  {damageBreakdown.finalDamage} DMG
                </span>
                {damageBreakdown.sourceTag && (
                  <span className="text-[#F5C84C]">· {damageBreakdown.sourceTag}</span>
                )}
              </span>
            )}

            {targetLockLabel && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#57DCE0]/65 bg-[#122936] px-2 py-0.5 font-mono-keeb text-[10px] sm:text-xs font-extrabold text-[#57DCE0] max-w-[140px] sm:max-w-[200px] whitespace-nowrap overflow-hidden">
                <Crosshair className="w-3 h-3 shrink-0 text-[#8CCF8A]" />
                <span className="truncate">{targetLockLabel}</span>
                {typedBuffer && matchCount > 1 && (
                  <span className="text-[#8CCF8A] shrink-0">({matchCount})</span>
                )}
              </span>
            )}

            <button
              type="button"
              {...preventBlurProps}
              onClick={(e) => {
                e.stopPropagation();
                onClearBuffer?.();
              }}
              disabled={!typedBuffer && !manualFocus}
              title={
                lang === 'id'
                  ? 'Hapus 1 huruf terakhir [Backspace]'
                  : 'Delete last letter [Backspace]'
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#343B52] bg-[#181D2B] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/75 hover:border-[#F5C84C] hover:text-[#F5C84C] disabled:opacity-30 disabled:cursor-default cursor-pointer"
            >
              <Delete className="w-3 h-3" />
              <span className="hidden sm:inline">[⌫]</span>
            </button>
          </div>
        </div>

        {/* RIGHT: Concise Reroll Hint + ACAK [SPASI] + LAN Emotes / Mobile Actions */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto lg:ml-0">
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
                  <span className="hidden xl:inline">[{em.hotkey}] </span>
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
              className={`md:hidden inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] px-2 py-1 font-pixel text-[9px] min-h-[30px] cursor-pointer disabled:opacity-45 shrink-0 ${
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
              className="md:hidden inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-2 py-1 font-pixel text-[9px] text-[#F5C84C] min-h-[30px] cursor-pointer shrink-0"
            >
              <span>{lang === 'id' ? 'JEDA' : 'PAUSE'}</span>
            </button>
          )}

          <span className="hidden xl:inline font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/55 whitespace-nowrap">
            {lang === 'id' ? 'Acak kata' : 'Reroll'}
          </span>
          <button
            type="button"
            {...preventBlurProps}
            onClick={onFlushDeck}
            disabled={flushesLeft <= 0}
            title={
              lang === 'id'
                ? 'Acak ulang kata SERANG & TANGKIS [SPASI]'
                : 'Reroll ATTACK & PARRY words [SPACE]'
            }
            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#F4EBDD] px-2.5 py-1 sm:py-1.5 font-mono-keeb text-[11px] sm:text-xs font-extrabold text-[#181822] disabled:opacity-40 cursor-pointer shrink-0 min-h-[30px] sm:min-h-[34px] whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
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

      {/* Fixed-Height 5-Tier Combo Momentum Widget (Zero Layout Shift) */}
      <div
        aria-live="polite"
        className={`relative h-[30px] sm:h-[32px] shrink-0 rounded-xl border px-2.5 flex items-center justify-between gap-2 overflow-visible transition-colors ${
          comboShatter
            ? 'border-[#FF5559] bg-[#261119]/95'
            : comboInfo.tier >= 4
            ? 'border-[#F5C84C]/90 bg-[#1E170A]/95'
            : comboInfo.tier === 3
            ? 'border-[#FF70A6]/80 bg-[#1F101A]/95'
            : comboInfo.tier === 2
            ? 'border-[#FF9159]/75 bg-[#1E130D]/95'
            : comboInfo.tier === 1
            ? 'border-[#57DCE0]/70 bg-[#0D1A22]/95'
            : 'border-[#2E344A] bg-[#0E111B]/95'
        }`}
        style={
          !comboShatter && comboInfo.tier >= 2
            ? {
                boxShadow: `0 0 ${comboInfo.tier >= 4 ? 14 : 9}px ${comboInfo.color}38`,
              }
            : undefined
        }
      >
        {/* LEFT: Multiplier Badge or Split Shatter Badge + 10 Flying Shards */}
        <div className="relative flex items-center gap-2 min-w-0 shrink-0">
          {comboShatter ? (
            <div key={comboShatter.id} className="relative flex items-center gap-2">
              <div className="relative h-[22px] min-w-[66px] select-none pointer-events-none">
                {/* Left Shattered Half */}
                <span
                  className="absolute inset-0 inline-flex items-center justify-center rounded-md border border-[#FF5559] bg-[#3A1622] px-2 font-pixel text-[10px] text-[#FF5559] tabular-nums animate-combo-shatter-left"
                  style={{ clipPath: 'polygon(0 0, 54% 0, 44% 100%, 0 100%)' }}
                >
                  ×{comboShatter.count}
                </span>
                {/* Right Shattered Half */}
                <span
                  className="absolute inset-0 inline-flex items-center justify-center rounded-md border border-[#FF5559] bg-[#3A1622] px-2 font-pixel text-[10px] text-[#FF5559] tabular-nums animate-combo-shatter-right"
                  style={{ clipPath: 'polygon(54% 0, 100% 0, 100% 100%, 44% 100%)' }}
                >
                  ×{comboShatter.count}
                </span>
                {/* 10 Crystal / Keycap Shards */}
                {shatterShards.map((shard, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 rounded-[1px] pointer-events-none z-30 animate-combo-shard"
                    style={
                      {
                        width: `${shard.w}px`,
                        height: `${shard.h}px`,
                        backgroundColor: shard.c,
                        boxShadow: `0 0 6px ${shard.c}`,
                        '--shard-x': shard.x,
                        '--shard-y': shard.y,
                        '--shard-r': shard.r,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              <span className="font-pixel text-[9px] sm:text-[10px] text-[#FF5559] tracking-wide whitespace-nowrap">
                {lang === 'id'
                  ? `PECAH! -${comboShatter.count}x`
                  : `SHATTER! -${comboShatter.count}x`}
              </span>
            </div>
          ) : (
            <>
              <span
                key={`cb_${cleanStreak}`}
                className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 font-pixel text-[10px] sm:text-[11px] tabular-nums leading-none whitespace-nowrap ${
                  cleanStreak > 0 ? 'animate-combo-bump' : ''
                }`}
                style={{
                  borderColor: comboInfo.color,
                  color: comboInfo.tier >= 4 ? '#181822' : comboInfo.color,
                  backgroundColor:
                    comboInfo.tier >= 4 ? '#F5C84C' : `${comboInfo.color}1F`,
                }}
              >
                ×{cleanStreak}
              </span>
              <span
                className="font-pixel text-[8px] sm:text-[9px] tracking-wider whitespace-nowrap"
                style={{ color: comboInfo.color }}
              >
                {comboInfo.label[lang]}
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 font-mono-keeb text-[10px] font-extrabold text-[#F4EBDD]/85 whitespace-nowrap">
                <span style={{ color: comboInfo.color }}>
                  ×{comboInfo.dmgMult.toFixed(2)} DMG
                </span>
                <span className="text-[#F4EBDD]/35">·</span>
                <span className="text-[#57DCE0]">+{ultPctBonus}% ULT</span>
                {comboInfo.cashEveryThree && (
                  <span className="rounded border border-[#F5C84C]/70 bg-[#3B2E12] px-1 py-[1px] font-pixel text-[7px] text-[#F5C84C]">
                    +$1/3K
                  </span>
                )}
              </span>
              <span
                className="md:hidden font-mono-keeb text-[10px] font-extrabold whitespace-nowrap"
                style={{ color: comboInfo.color }}
              >
                ×{comboInfo.dmgMult.toFixed(2)}
                {comboInfo.cashEveryThree ? ' +$' : ''}
              </span>
            </>
          )}
        </div>

        {/* RIGHT: Glowing Segmented Progress Bar Toward Next Tier (3 -> 6 -> 10 -> 15) */}
        <div className="flex items-center gap-2 shrink-0 min-w-[100px] sm:min-w-[180px] md:min-w-[210px]">
          <div className="flex items-center gap-1 flex-1 h-[9px]">
            {tierSegments.map((seg, i) => {
              const prevMin = i === 0 ? 0 : tierSegments[i - 1].min;
              const segFill = comboShatter
                ? 0
                : seg.min === 15 && i === 3
                ? cleanStreak >= 15
                  ? 100
                  : 0
                : cleanStreak >= seg.min
                ? 100
                : cleanStreak <= prevMin
                ? 0
                : Math.round(((cleanStreak - prevMin) / (seg.min - prevMin)) * 100);
              return (
                <div
                  key={seg.label}
                  className="relative h-full flex-1 rounded-sm bg-[#1A2033] border border-[#2D354D] overflow-hidden"
                >
                  <div
                    className={`h-full transition-[width] duration-150 ${
                      comboInfo.tier >= 4 && !comboShatter ? 'animate-pulse' : ''
                    }`}
                    style={{
                      width: `${segFill}%`,
                      background:
                        seg.min === 15 && i === 3
                          ? 'linear-gradient(90deg, #FF70A6, #F5C84C, #57DCE0)'
                          : seg.color,
                      boxShadow: segFill > 0 ? `0 0 8px ${seg.color}88` : undefined,
                    }}
                  />
                </div>
              );
            })}
          </div>
          <span
            className="font-mono-keeb text-[10px] font-extrabold tabular-nums w-[32px] text-right whitespace-nowrap"
            style={{
              color: comboShatter ? '#FF5559' : comboInfo.color,
            }}
          >
            {comboShatter
              ? `${comboPct}%`
              : comboInfo.nextMin === null
              ? 'MAX'
              : `${cleanStreak}/${comboInfo.nextMin}`}
          </span>
        </div>
      </div>

      {/* 3 Full-Color Action Cards Side-by-Side (hidden on touch Arcade Deck where SERANG/TANGKIS/JURUS are docked inside the deck) */}
      {!hideActionCardsOnMobileArcade && (
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
        {/* [1] SERANG — Swords + Cyan #57DCE0 */}
        <button
          type="button"
          {...preventBlurProps}
          disabled={!serangReady || catBlocksSerang}
          onClick={() => onFocusAction('SERANG')}
          style={{
            transform: popTargetId === 'SERANG' ? 'translateY(-2px)' : undefined,
          }}
          className={`relative ${
            isVirtualKeyboardOpen ? 'h-[42px] py-1' : 'h-[48px] py-1'
          } sm:h-[58px] rounded-xl border-[2px] sm:border-[3px] border-[#57DCE0] bg-[#123444] px-2 sm:px-3 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-2.5 text-left transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed overflow-hidden ${
            manualFocus === 'SERANG' || serangMatches
              ? 'ring-2 ring-white brightness-110'
              : serangDimmed
              ? 'opacity-50'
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
              <Swords className="w-5 h-5" />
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
              <div className="flex items-center gap-1 font-pixel text-[8px] sm:text-[10px] text-[#57DCE0] flex-nowrap whitespace-nowrap overflow-hidden">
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
              {!isVirtualKeyboardOpen && (
                <div className="hidden sm:block font-mono-keeb text-[10px] font-bold text-[#57DCE0]/75 leading-tight mt-0.5 truncate">
                  {lang === 'id' ? 'Tembak Lawan' : 'Fire at Rival'}
                </div>
              )}
            </div>
          </div>
          <span className="hidden sm:inline rounded-lg border border-[#181822] bg-[#0B202B] px-2 py-1 font-mono-keeb text-xs font-extrabold text-[#57DCE0] shrink-0">
            {lang === 'en' ? 'ATK' : 'SRG'}
          </span>
        </button>

        {/* [2] TANGKIS — Shield + Mint Green #8CCF8A */}
        <button
          type="button"
          {...preventBlurProps}
          onClick={() => onFocusAction('TANGKIS')}
          disabled={!defReady || catBlocksTangkis}
          style={{
            transform: popTargetId === 'TANGKIS' ? 'translateY(-2px)' : undefined,
          }}
          className={`relative ${
            isVirtualKeyboardOpen ? 'h-[42px] py-1' : 'h-[48px] py-1'
          } sm:h-[58px] rounded-xl border-[2px] sm:border-[3px] px-2 sm:px-3 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-2.5 text-left transition-all cursor-pointer disabled:opacity-55 overflow-hidden ${
            hasCriticalPacket && defReady
              ? 'border-[#F5C84C] bg-[#16422C] shadow-[0_0_16px_rgba(245,200,76,0.35)]'
              : 'border-[#8CCF8A] bg-[#153826]'
          } ${
            manualFocus === 'TANGKIS' || tangkisMatches
              ? 'ring-2 ring-white brightness-110'
              : tangkisDimmed
              ? 'opacity-50'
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
              <div className="flex items-center gap-1 font-pixel text-[8px] sm:text-[10px] text-[#8CCF8A] flex-nowrap whitespace-nowrap overflow-hidden">
                <span className="hidden md:inline">{lang === 'en' ? '[2] PARRY' : '[2] TANGKIS'}</span>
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
              {!isVirtualKeyboardOpen && (
                <div
                  className={`hidden sm:block font-mono-keeb text-[10px] leading-tight mt-0.5 truncate ${
                    hasCriticalPacket && defReady
                      ? 'font-extrabold text-[#F5C84C] animate-pulse'
                      : 'font-bold text-[#8CCF8A]/75'
                  }`}
                >
                  {hasCriticalPacket && defReady
                    ? lang === 'id'
                      ? '⚡ TANGKIS BALIK SIAP!'
                      : '⚡ COUNTER PARRY READY!'
                    : lang === 'id'
                    ? '+Tameng & Mundur'
                    : '+Shield & Push Back'}
                </div>
              )}
            </div>
          </div>
          <span className="hidden sm:inline relative z-10 rounded-lg border border-[#181822] bg-[#0E2418] px-2 py-1 font-mono-keeb text-xs font-extrabold text-[#8CCF8A] shrink-0">
            {lang === 'en' ? 'PRY' : 'TMG'}
          </span>
        </button>

        {/* [ENTER] JURUS — Zap + Gold #F5C84C */}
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
            isVirtualKeyboardOpen ? 'h-[42px] py-1' : 'h-[48px] py-1'
          } sm:h-[58px] rounded-xl border-[2px] sm:border-[3px] px-2 sm:px-3 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-2.5 text-left transition-transform overflow-hidden ${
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
              <Zap className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div
                className={`flex items-center justify-between gap-1 font-pixel text-[8px] sm:text-[10px] ${
                  jurusCooling ? 'text-[#FF9159]' : 'text-[#F5C84C]'
                }`}
              >
                <span className="truncate hidden md:inline">
                  {lang === 'en' ? 'ULTIMATE [ENTER]' : 'JURUS [ENTER]'}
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
                <>
                  <div className="mt-1 sm:mt-1.5 h-2.5 sm:h-3 w-full rounded bg-[#1A1408] border border-[#181822] overflow-hidden">
                    <div
                      className="h-full bg-[#F5C84C] transition-all duration-150"
                      style={{ width: `${Math.min(100, overdrive)}%` }}
                    />
                  </div>
                  {!isVirtualKeyboardOpen && (
                    <div className="hidden sm:block font-mono-keeb text-[10px] font-bold text-[#F5C84C]/75 leading-tight mt-0.5 truncate">
                      {lang === 'id' ? 'Isi 100% -> ENTER' : 'Fill 100% -> ENTER'}
                    </div>
                  )}
                </>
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
      )}
      </div>
    </section>
  );
};
