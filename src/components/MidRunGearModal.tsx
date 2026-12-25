import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARENA_BACKGROUNDS,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
} from '../data/catalog';
import { SIGNATURE_JURUS_NAMES } from '../data/balance';
import {
  DESKMAT_RARITY_STYLES,
  getDeskmatById,
  getDeskmatMaterialBadgeStyle,
} from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import {
  ArenaBackgroundId,
  DeskmatMaterialArchetype,
  DeskmatRarity,
  KeyboardCharacter,
  KeyboardCharacterId,
  KeyboardSkin,
  Language,
  PlayerProfile,
  SkinId,
} from '../types/game';
import { isTextInputElement, isTopModal, popModal, pushModal } from '../utils/inputGuard';
import { ActiveUltSweepBeam } from './arena/arenaTypes';
import { UltimateVfxOverlay } from './arena/UltimateVfxOverlay';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { Check, Gift, Lock, Palette, Sparkles, Volume2, X, Zap } from 'lucide-react';

interface MidRunGearModalProps {
  lang: Language;
  profile: PlayerProfile;
  skinId: SkinId;
  onEquipCharacter: (id: KeyboardCharacterId) => void;
  onEquipSkin: (id: SkinId) => void;
  onEquipBackground: (id: ArenaBackgroundId) => void;
  onPurchaseCharacter?: (id: KeyboardCharacterId, cost: number) => void;
  onPurchaseSkin?: (id: SkinId, cost: number) => void;
  onPurchaseBackground?: (id: ArenaBackgroundId, cost: number) => void;
  onClose: () => void;
}

type GearTab = 'characters' | 'skins' | 'deskmats';

const DESKMAT_RARITY_FILTERS: Array<'all' | DeskmatRarity> = [
  'all',
  'BIASA',
  'JARANG',
  'LANGKA',
  'LEGENDARIS',
];

export const MidRunGearModal: React.FC<MidRunGearModalProps> = ({
  lang,
  profile,
  skinId,
  onEquipCharacter,
  onEquipSkin,
  onEquipBackground,
  onPurchaseCharacter,
  onPurchaseSkin,
  onPurchaseBackground,
  onClose,
}) => {
  const [tab, setTab] = useState<GearTab>('characters');
  const [matFilter, setMatFilter] = useState<'all' | DeskmatMaterialArchetype>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | DeskmatRarity>('all');
  const [pressedTestKeys, setPressedTestKeys] = useState<Set<string>>(new Set());
  const [previewUltBeam, setPreviewUltBeam] = useState<ActiveUltSweepBeam | null>(null);
  const [ultBannerTitle, setUltBannerTitle] = useState<string | null>(null);

  const ultBeamTimerRef = useRef<number | null>(null);
  const ultBannerTimerRef = useRef<number | null>(null);
  const ultKeysTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (ultBeamTimerRef.current) window.clearTimeout(ultBeamTimerRef.current);
      if (ultBannerTimerRef.current) window.clearTimeout(ultBannerTimerRef.current);
      if (ultKeysTimerRef.current) window.clearTimeout(ultKeysTimerRef.current);
    };
  }, []);

  const activeChar = useMemo(
    () =>
      KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
      KEYBOARD_CHARACTERS[0],
    [profile.equippedCharacter]
  );

  const charExclusiveSkins = useMemo(
    () => KEYBOARD_SKINS.filter((s) => s.ownerCharacterId === activeChar.id),
    [activeChar.id]
  );

  const activeSkin = useMemo(
    () =>
      charExclusiveSkins.find((s) => s.id === skinId) ||
      charExclusiveSkins.find((s) => s.id === activeChar.skinId) ||
      charExclusiveSkins[0] ||
      KEYBOARD_SKINS[0],
    [activeChar.skinId, charExclusiveSkins, skinId]
  );

  const activeDeskmat = useMemo(
    () => getDeskmatById(profile.equippedBackgroundId),
    [profile.equippedBackgroundId]
  );

  const triggerUltPreview = useCallback(
    (targetChar: KeyboardCharacter = activeChar, targetSkin: KeyboardSkin = activeSkin) => {
      if (ultBeamTimerRef.current) window.clearTimeout(ultBeamTimerRef.current);
      if (ultBannerTimerRef.current) window.clearTimeout(ultBannerTimerRef.current);
      if (ultKeysTimerRef.current) window.clearTimeout(ultKeysTimerRef.current);

      soundEngine.unlock();
      soundEngine.playUltimateSfx(targetChar.shape);
      setPressedTestKeys(new Set(['A', 'S', 'D']));
      setPreviewUltBeam({
        id: `midrun-ult-${Date.now()}`,
        shape: targetChar.shape,
        skinId: targetSkin.id,
        color: targetSkin.vfx.accentColor,
        isDuo: false,
        team: 'player',
      });
      const sigName =
        SIGNATURE_JURUS_NAMES[targetChar.id]?.[lang] || targetChar.traitTitle[lang];
      setUltBannerTitle(sigName);

      ultKeysTimerRef.current = window.setTimeout(() => setPressedTestKeys(new Set()), 150);
      ultBeamTimerRef.current = window.setTimeout(() => setPreviewUltBeam(null), 720);
      ultBannerTimerRef.current = window.setTimeout(() => setUltBannerTitle(null), 1100);
    },
    [activeChar, activeSkin, lang]
  );

  useEffect(() => {
    pushModal('midrun-gear-modal');
    return () => popModal('midrun-gear-modal');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isTopModal('midrun-gear-modal')) return;
      if (isTextInputElement(document.activeElement)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playKeystroke(0);
        onClose();
        return;
      }
      if (e.key === '1') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playKeystroke(1);
        setTab('characters');
      } else if (e.key === '2') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playKeystroke(2);
        setTab('skins');
      } else if (e.key === '3') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playKeystroke(3);
        setTab('deskmats');
      } else if (e.key === 'u' || e.key === 'U') {
        e.preventDefault();
        e.stopPropagation();
        triggerUltPreview();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose, triggerUltPreview]);

  const triggerTestSwitch = (keyChar?: string) => {
    soundEngine.unlock();
    if (activeChar.switchProfile === 'typewriter_classic' && keyChar === ' ') {
      soundEngine.playCarriageDing();
    } else {
      soundEngine.playKeystroke(2, activeChar.switchProfile);
    }
    const keys = keyChar ? [keyChar.toUpperCase()] : ['A', 'S', 'D'];
    setPressedTestKeys(new Set(keys));
    window.setTimeout(() => setPressedTestKeys(new Set()), 140);
  };

  const matBadge = getDeskmatMaterialBadgeStyle(activeDeskmat.material);
  const activeRarity = DESKMAT_RARITY_STYLES[activeDeskmat.rarity];
  const filteredDeskmats = ARENA_BACKGROUNDS.filter(
    (bg) =>
      (matFilter === 'all' || bg.material === matFilter) &&
      (rarityFilter === 'all' || bg.rarity === rarityFilter)
  );

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm overflow-y-auto px-3 py-4 sm:px-6 sm:py-6 flex items-start justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          soundEngine.playKeystroke(0);
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'id' ? 'Ganti Gear & Skin Mid-Run' : 'Mid-Run Gear & Skin Switcher'}
        className="w-full max-w-md sm:max-w-[960px] pixel-panel p-3 sm:p-5 space-y-3 sm:space-y-4 my-auto max-h-[92vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#2F3454] pb-2.5 sm:pb-3">
          <div className="min-w-0">
            <div className="font-mono-keeb text-[11px] font-bold text-[#52D6DE]">
              {lang === 'id' ? 'GANTI GEAR SOLO (MID-RUN)' : 'SOLO GEAR SWITCHER (MID-RUN)'}
            </div>
            <h3 className="font-display text-base sm:text-xl font-extrabold text-[#EFEAD8] leading-tight mt-0.5">
              {lang === 'id'
                ? 'Ubah Karakter, Skin & Deskmat'
                : 'Swap Character, Skin & Deskmat'}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-2.5 py-1.5 font-mono-keeb text-xs font-extrabold text-[#F0B93C] tabular-nums whitespace-nowrap min-h-[38px] inline-flex items-center">
              🪙 {profile.keebCoins}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                onClose();
              }}
              className="pixel-btn inline-flex items-center justify-center gap-1 rounded-xl bg-[#242740] hover:bg-[#2F3454] px-3 py-1.5 font-mono-keeb text-[11px] font-bold text-[#EFEAD8] cursor-pointer whitespace-nowrap min-h-[38px]"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">[ESC]</span>
            </button>
          </div>
        </div>

        {/* Live Preview Banner + Ultimate VFX Overlay */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 rounded-2xl border-2 border-[#181822] bg-[#1B1D29] p-3 sm:p-4 items-center">
          <div
            className={`md:col-span-6 relative min-h-[168px] sm:min-h-[185px] rounded-xl border-2 border-[#181822] ${activeDeskmat.cssClass} p-3 flex items-center justify-center overflow-hidden`}
            style={{ boxShadow: `inset 0 0 0 2px ${activeDeskmat.stitchColor}` }}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
              <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="card" />
            </div>
            <div className="relative z-10 w-full max-w-[310px] mx-auto">
              <KeyboardVisual
                shape={activeChar.shape}
                skin={activeSkin}
                pressedKeys={pressedTestKeys}
                wpm={profile.bestWpm || 78}
                combo={previewUltBeam ? 12 : 1}
                flowIntensity={previewUltBeam ? 1.65 : 1.25}
                isUltSweeping={Boolean(previewUltBeam)}
                onVirtualKeyClick={(k) => triggerTestSwitch(k)}
              />
            </div>
            <UltimateVfxOverlay beam={previewUltBeam} lang={lang} />
            {ultBannerTitle && (
              <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-40 rounded-lg border border-[#181822] bg-[#141622]/92 px-2.5 py-0.5 font-pixel text-[10px] text-[#F5C84C] shadow-lg whitespace-nowrap">
                ⚡ {ultBannerTitle}
              </div>
            )}
          </div>

          <div className="md:col-span-6 space-y-2.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display text-lg font-extrabold text-[#F5C84C] truncate">
                  {activeChar.name}
                </div>
                <div className="font-mono-keeb text-xs text-[#57DCE0] truncate">
                  {activeSkin.name} · {activeChar.switchName}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => triggerTestSwitch()}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#2F2F40] hover:bg-[#3A3A50] px-2.5 py-1.5 font-mono-keeb text-xs font-bold text-[#F5C84C] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Switch' : 'Switch'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerUltPreview()}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#F5C84C] hover:brightness-105 px-2.5 py-1.5 font-pixel text-[10px] text-[#181822] cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Ulti [U]' : 'Ult [U]'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#343B52] bg-[#141620] p-2.5 space-y-1.5 text-[11px] font-mono-keeb">
              <div className="font-bold text-white">{activeChar.traitTitle[lang]}</div>
              <div className="text-[#8CCF8A]">+ {activeChar.pros[lang]}</div>
              <div className="text-[#FF9159]">- {activeChar.cons[lang]}</div>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 font-mono-keeb text-[11px]"
              style={{
                backgroundColor: matBadge.bg,
                color: matBadge.text,
                borderColor: matBadge.border,
              }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="rounded border border-[#181822] px-1.5 py-0.5 font-pixel text-[10px] shrink-0"
                  style={{
                    backgroundColor: activeRarity.pillBg,
                    color: activeRarity.pillText,
                  }}
                >
                  {activeRarity.hasSparkle ? '✦ ' : ''}
                  {lang === 'id' ? activeRarity.label : activeRarity.labelEn}
                </span>
                <span className="font-extrabold truncate">
                  {activeDeskmat.name[lang]} ({activeDeskmat.materialLabel[lang]})
                </span>
              </div>
              <span className="opacity-90">{activeDeskmat.materialEffect[lang]}</span>
            </div>
          </div>
        </div>

        {/* 3 Segmented Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {[
            {
              id: 'characters' as const,
              label: lang === 'id' ? 'Karakter' : 'Characters',
              hotkey: '1',
            },
            {
              id: 'skins' as const,
              label: lang === 'id' ? 'Skin Warna' : 'Color Skins',
              hotkey: '2',
            },
            {
              id: 'deskmats' as const,
              label: lang === 'id' ? `Deskmat (${ARENA_BACKGROUNDS.length})` : `Deskmats (${ARENA_BACKGROUNDS.length})`,
              hotkey: '3',
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(1);
                setTab(t.id);
              }}
              className={`pixel-btn rounded-xl px-3.5 py-2 font-mono-keeb text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] transition-colors ${
                tab === t.id
                  ? 'bg-[#52D6DE] text-[#0D0E17]'
                  : 'bg-[#242740] text-[#9BA3C2] hover:bg-[#2F3454]'
              }`}
            >
              <span className="hidden sm:inline">[{t.hotkey}] </span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Characters */}
        {tab === 'characters' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
            {KEYBOARD_CHARACTERS.map((char) => {
              const unlocked = profile.unlockedCharacters.includes(char.id);
              const equipped = profile.equippedCharacter === char.id;
              const canBuy = !unlocked && profile.keebCoins >= char.cost;
              const savedSkinId = profile.equippedSkinByCharacter?.[char.id];
              const cardSkin =
                KEYBOARD_SKINS.find(
                  (s) => s.id === (equipped ? skinId : savedSkinId) && s.ownerCharacterId === char.id
                ) ||
                KEYBOARD_SKINS.find((s) => s.id === char.skinId) ||
                KEYBOARD_SKINS[0];

              return (
                <div
                  key={char.id}
                  className={`rounded-xl border-2 border-[#181822] p-3 flex flex-col justify-between gap-2.5 ${
                    equipped ? 'bg-[#1F2D36] ring-2 ring-[#57DCE0]' : 'bg-[#2C2C3E]'
                  }`}
                >
                  <div className="space-y-2">
                    <div
                      className={`relative rounded-lg border border-[#181822] ${activeDeskmat.cssClass} p-2 overflow-hidden`}
                    >
                      <div className="relative z-10 w-full max-w-[190px] mx-auto">
                        <KeyboardVisual shape={char.shape} skin={cardSkin} />
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-sm font-extrabold text-white truncate">
                        {char.name}
                      </div>
                      <div className="font-mono-keeb text-[10px] text-[#57DCE0] truncate">
                        {char.switchName} · {char.traitTitle[lang]}
                      </div>
                      <p className="font-mono-keeb text-[10px] text-[#8CCF8A] mt-1 leading-snug">
                        + {char.pros[lang]}
                      </p>
                      <p className="font-mono-keeb text-[10px] text-[#FF9159] leading-snug">
                        - {char.cons[lang]}
                      </p>
                    </div>
                  </div>

                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(3, char.switchProfile);
                        onEquipCharacter(char.id);
                      }}
                      className={`w-full inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] py-1.5 font-pixel text-[10px] cursor-pointer whitespace-nowrap ${
                        equipped
                          ? 'bg-[#8CCF8A] text-[#181822]'
                          : 'bg-[#F4EBDD] text-[#181822] hover:bg-white'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{lang === 'id' ? 'DIPAKAI' : 'EQUIPPED'}</span>
                        </>
                      ) : (
                        <span>{lang === 'id' ? 'PAKAI' : 'EQUIP'}</span>
                      )}
                    </button>
                  ) : onPurchaseCharacter ? (
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => {
                        soundEngine.playCashChime();
                        onPurchaseCharacter(char.id, char.cost);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] bg-[#F5C84C] py-1.5 font-pixel text-[10px] text-[#181822] disabled:bg-[#20202C] disabled:text-[#F4EBDD]/40 cursor-pointer whitespace-nowrap"
                    >
                      <Lock className="w-3 h-3" />
                      <span>
                        {lang === 'id' ? `BELI · 🪙 ${char.cost}` : `BUY · 🪙 ${char.cost}`}
                      </span>
                    </button>
                  ) : (
                    <div className="text-center font-pixel text-[10px] text-[#F4EBDD]/50 py-1">
                      {lang === 'id' ? 'TERKUNCI' : 'LOCKED'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Exclusive Skins for Equipped Character */}
        {tab === 'skins' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-mono-keeb text-[#F4EBDD]/80">
              <span className="inline-flex items-center gap-1.5 text-[#A98BEF] font-bold">
                <Palette className="w-3.5 h-3.5" />
                {lang === 'id'
                  ? `Skin Eksklusif untuk ${activeChar.name}:`
                  : `Exclusive Skins for ${activeChar.name}:`}
              </span>
              <span className="text-[11px] text-[#F4EBDD]/60">
                {lang === 'id'
                  ? 'Klik ⚡ pada kartu untuk preview Ulti'
                  : 'Click ⚡ on any skin card to preview Ult'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {charExclusiveSkins.map((sk) => {
                const unlocked = profile.unlockedSkins.includes(sk.id);
                const equipped = activeSkin.id === sk.id;
                const canBuy = !unlocked && sk.cost >= 0 && profile.keebCoins >= sk.cost;

                return (
                  <div
                    key={sk.id}
                    className={`rounded-xl border-2 border-[#181822] p-3 flex flex-col justify-between gap-2.5 ${
                      equipped ? 'bg-[#1F2D36] ring-2 ring-[#57DCE0]' : 'bg-[#2C2C3E]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div
                        className={`relative rounded-lg border border-[#181822] ${activeDeskmat.cssClass} p-2 overflow-hidden`}
                      >
                        <div className="relative z-10 w-full max-w-[190px] mx-auto">
                          <KeyboardVisual shape={activeChar.shape} skin={sk} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-display text-sm font-extrabold text-white truncate">
                          {sk.name}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className="inline-flex items-center gap-1 rounded border border-[#181822] bg-[#161620] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold"
                            style={{ color: sk.vfx.accentColor }}
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            {sk.vfx.trailStyle.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            onClick={() => triggerUltPreview(activeChar, sk)}
                            title={lang === 'id' ? `Preview Ulti ${sk.name}` : `Preview Ult ${sk.name}`}
                            className="rounded border border-[#181822] bg-[#141622] hover:bg-[#F5C84C] hover:text-[#181822] text-[#F5C84C] p-1 cursor-pointer"
                          >
                            <Zap className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[sk.caseBg, sk.alphaKeyBg, sk.accentKeyBg, sk.underglowColor].map(
                          (swatch, idx) => (
                            <span
                              key={idx}
                              className="w-4 h-4 rounded border border-[#181822]"
                              style={{ backgroundColor: swatch }}
                            />
                          )
                        )}
                      </div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(2, activeChar.switchProfile);
                          onEquipSkin(sk.id);
                        }}
                        className={`w-full inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] py-1.5 font-pixel text-[10px] cursor-pointer whitespace-nowrap ${
                          equipped
                            ? 'bg-[#8CCF8A] text-[#181822]'
                            : 'bg-[#F4EBDD] text-[#181822] hover:bg-white'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{lang === 'id' ? 'DIPAKAI' : 'EQUIPPED'}</span>
                          </>
                        ) : (
                          <span>{lang === 'id' ? 'PAKAI SKIN' : 'EQUIP SKIN'}</span>
                        )}
                      </button>
                    ) : sk.cost < 0 ? (
                      <div className="w-full inline-flex items-center justify-center gap-1 rounded-lg border border-[#A98BEF]/50 bg-[#251E38] py-1.5 font-pixel text-[10px] text-[#A98BEF]">
                        <Gift className="w-3 h-3" />
                        <span>{lang === 'id' ? 'KHUSUS KODE PROMO' : 'PROMO CODE ONLY'}</span>
                      </div>
                    ) : onPurchaseSkin ? (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          soundEngine.playCashChime();
                          onPurchaseSkin(sk.id, sk.cost);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] bg-[#F5C84C] py-1.5 font-pixel text-[10px] text-[#181822] disabled:bg-[#20202C] disabled:text-[#F4EBDD]/40 cursor-pointer whitespace-nowrap"
                      >
                        <Lock className="w-3 h-3" />
                        <span>
                          {lang === 'id' ? `BELI · 🪙 ${sk.cost}` : `BUY · 🪙 ${sk.cost}`}
                        </span>
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Deskmats (with 4-Tier Rarity + Material Filters) */}
        {tab === 'deskmats' && (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                {DESKMAT_RARITY_FILTERS.map((rar) => {
                  const active = rarityFilter === rar;
                  const rStyle = rar === 'all' ? null : DESKMAT_RARITY_STYLES[rar];
                  return (
                    <button
                      key={rar}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setRarityFilter(rar);
                      }}
                      style={
                        active && rStyle
                          ? {
                              backgroundColor: rStyle.pillBg,
                              color: rStyle.pillText,
                              borderColor: rStyle.borderColor,
                            }
                          : undefined
                      }
                      className={`rounded-lg border px-2 py-1 font-pixel text-[10px] cursor-pointer whitespace-nowrap ${
                        active
                          ? rStyle
                            ? ''
                            : 'border-[#181822] bg-[#57DCE0] text-[#181822]'
                          : 'border-[#181822] bg-[#2B2B3C] text-[#F4EBDD]/80 hover:bg-[#35354B]'
                      }`}
                    >
                      {rar === 'all'
                        ? lang === 'id'
                          ? 'SEMUA RARITY'
                          : 'ALL RARITY'
                        : `${rStyle?.hasSparkle ? '✦ ' : ''}${lang === 'id' ? rStyle?.label : rStyle?.labelEn}`}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                {(['all', 'balanced', 'speed', 'control', 'heavy'] as const).map((arch) => (
                  <button
                    key={arch}
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(1);
                      setMatFilter(arch);
                    }}
                    className={`rounded-lg border border-[#181822] px-2 py-1 font-pixel text-[10px] cursor-pointer whitespace-nowrap ${
                      matFilter === arch
                        ? 'bg-[#F5C84C] text-[#181822]'
                        : 'bg-[#2B2B3C] text-[#F4EBDD]/80 hover:bg-[#35354B]'
                    }`}
                  >
                    {arch === 'all' ? (lang === 'id' ? 'SEMUA TIPE' : 'ALL TYPES') : arch.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
              {filteredDeskmats.map((bg) => {
                const unlocked = profile.unlockedBackgrounds.includes(bg.id);
                const equipped = profile.equippedBackgroundId === bg.id;
                const canBuy = !unlocked && profile.keebCoins >= bg.cost;
                const badge = getDeskmatMaterialBadgeStyle(bg.material);
                const rStyle = DESKMAT_RARITY_STYLES[bg.rarity];

                return (
                  <div
                    key={bg.id}
                    style={{
                      borderColor: equipped ? '#57DCE0' : rStyle.borderColor,
                    }}
                    className={`relative overflow-hidden rounded-xl border-2 p-2.5 flex flex-col justify-between gap-2 ${
                      equipped ? 'bg-[#1F2D36] ring-2 ring-[#57DCE0]' : 'bg-[#2C2C3E]'
                    }`}
                  >
                    {rStyle.hasSheen && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rotate-45 bg-white/10"
                      />
                    )}
                    <div className="relative z-10">
                      <div
                        className={`relative overflow-hidden h-16 rounded-lg border border-[#181822] mb-2 flex flex-col justify-between p-1.5 ${bg.cssClass}`}
                      >
                        <DeskmatArtOverlay deskmatId={bg.id} variant="preview" />
                        <div className="relative z-10 flex items-center justify-between gap-1">
                          <span
                            className="rounded border border-[#181822] px-1 py-0.5 font-pixel text-[10px]"
                            style={{
                              backgroundColor: rStyle.pillBg,
                              color: rStyle.pillText,
                            }}
                          >
                            {rStyle.hasSparkle ? '✦ ' : ''}
                            {lang === 'id' ? rStyle.label : rStyle.labelEn}
                          </span>
                        </div>
                        <div className="relative z-10 flex items-end justify-between gap-1">
                          <span
                            className="rounded border border-[#181822] px-1.5 py-0.5 font-pixel text-[10px] text-[#181822]"
                            style={{ backgroundColor: bg.accentColor }}
                          >
                            {bg.materialLabel[lang]}
                          </span>
                        </div>
                      </div>
                      <div className="font-display text-xs font-extrabold text-white flex items-center justify-between gap-1">
                        <span className="truncate">{bg.name[lang]}</span>
                        {rStyle.hasSparkle && (
                          <span className="font-pixel text-[10px] text-[#F5C84C] animate-pulse shrink-0">
                            ✦
                          </span>
                        )}
                      </div>
                      <div
                        className="mt-1 rounded border px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold leading-snug"
                        style={{
                          backgroundColor: badge.bg,
                          color: badge.text,
                          borderColor: badge.border,
                        }}
                      >
                        {bg.materialEffect[lang]}
                      </div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(4);
                          onEquipBackground(bg.id);
                        }}
                        className={`relative z-10 w-full inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] py-1.5 font-pixel text-[10px] cursor-pointer whitespace-nowrap ${
                          equipped
                            ? 'bg-[#8CCF8A] text-[#181822]'
                            : 'bg-[#F4EBDD] text-[#181822] hover:bg-white'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>{lang === 'id' ? 'DIPAKAI' : 'EQUIPPED'}</span>
                          </>
                        ) : (
                          <span>{lang === 'id' ? 'PAKAI MAT' : 'EQUIP MAT'}</span>
                        )}
                      </button>
                    ) : onPurchaseBackground ? (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          soundEngine.playCashChime();
                          onPurchaseBackground(bg.id, bg.cost);
                        }}
                        className="relative z-10 w-full inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#181822] bg-[#F5C84C] py-1.5 font-pixel text-[10px] text-[#181822] disabled:bg-[#20202C] disabled:text-[#F4EBDD]/40 cursor-pointer whitespace-nowrap"
                      >
                        <Lock className="w-3 h-3" />
                        <span>
                          {lang === 'id' ? `BELI · 🪙 ${bg.cost}` : `BUY · 🪙 ${bg.cost}`}
                        </span>
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
