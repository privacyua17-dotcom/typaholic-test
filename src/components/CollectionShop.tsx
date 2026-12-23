import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ARENA_BACKGROUNDS,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
  PROMO_CODES,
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
import { ActiveUltSweepBeam } from './arena/arenaTypes';
import { UltimateVfxOverlay } from './arena/UltimateVfxOverlay';
import { ProjectilePixelArt } from './BrandAndVfxAssets';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { ArrowLeft, Check, Gift, Lock, Palette, Sparkles, Volume2, Zap } from 'lucide-react';

interface CollectionShopProps {
  lang: Language;
  profile: PlayerProfile;
  equippedCharacterId: KeyboardCharacterId;
  equippedSkinId: SkinId;
  equippedBgId: ArenaBackgroundId;
  initialTab?: 'characters' | 'backgrounds' | 'promo';
  onEquipCharacter: (id: KeyboardCharacterId) => void;
  onPurchaseCharacter: (id: KeyboardCharacterId, cost: number) => void;
  onEquipSkin: (id: SkinId) => void;
  onEquipBackground: (id: ArenaBackgroundId) => void;
  onPurchaseSkin: (id: SkinId, cost: number) => void;
  onPurchaseBackground: (id: ArenaBackgroundId, cost: number) => void;
  onClaimCode: (
    code: string,
    skinId: SkinId,
    bonusCoins: number,
    characterId?: KeyboardCharacterId
  ) => void;
  onBack: () => void;
}

const SHAPE_SHORT_LABELS: Record<string, string> = {
  office_tkl: 'TKL KLASIK',
  laptop_chiclet: 'LAPTOP 75%',
  full_104: 'FULL 104',
  oled_65: '65% OLED',
  true_split: 'TRUE SPLIT',
  ergo_wave: 'ERGO WAVE',
  maltron_3d: 'MALTRON 3D',
  typewriter_vintage: 'RETRO 1985',
  typewriter_mansion: 'ANTIK 1910',
  calculator: 'KASIR 2005',
};

const DESKMAT_RARITY_FILTERS: Array<'all' | DeskmatRarity> = [
  'all',
  'BIASA',
  'JARANG',
  'LANGKA',
  'LEGENDARIS',
];

export const CollectionShop: React.FC<CollectionShopProps> = ({
  lang,
  profile,
  equippedCharacterId,
  equippedSkinId,
  equippedBgId,
  initialTab = 'characters',
  onEquipCharacter,
  onPurchaseCharacter,
  onEquipSkin,
  onEquipBackground,
  onPurchaseSkin,
  onPurchaseBackground,
  onClaimCode,
  onBack,
}) => {
  const [tab, setTab] = useState<'characters' | 'backgrounds' | 'promo'>(
    initialTab
  );
  const [matFilter, setMatFilter] = useState<'all' | DeskmatMaterialArchetype>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | DeskmatRarity>('all');
  const [selectedCharId, setSelectedCharId] = useState<KeyboardCharacterId>(
    equippedCharacterId
  );
  const [previewSkinId, setPreviewSkinId] = useState<SkinId>(equippedSkinId);
  const [pressedTestKeys, setPressedTestKeys] = useState<Set<string>>(new Set());
  const [previewUltBeam, setPreviewUltBeam] = useState<ActiveUltSweepBeam | null>(null);
  const [ultBannerTitle, setUltBannerTitle] = useState<string | null>(null);
  const [autoUltPreview, setAutoUltPreview] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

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

  useEffect(() => {
    const ch =
      KEYBOARD_CHARACTERS.find((c) => c.id === selectedCharId) || KEYBOARD_CHARACTERS[0];
    const savedForChar = profile.equippedSkinByCharacter?.[ch.id];
    const desiredId =
      selectedCharId === equippedCharacterId
        ? equippedSkinId
        : savedForChar || ch.skinId;
    const valid = KEYBOARD_SKINS.find(
      (s) => s.id === desiredId && s.ownerCharacterId === ch.id
    );
    setPreviewSkinId(valid ? valid.id : ch.skinId);
  }, [equippedCharacterId, equippedSkinId, profile.equippedSkinByCharacter, selectedCharId]);

  useEffect(() => {
    setSelectedCharId(equippedCharacterId);
  }, [equippedCharacterId]);

  const inspectedChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === selectedCharId) || KEYBOARD_CHARACTERS[0];
  const inspectedCharUnlocked = profile.unlockedCharacters.includes(inspectedChar.id);
  const inspectedCharEquipped = equippedCharacterId === inspectedChar.id;
  const inspectedCharCanBuy =
    !inspectedCharUnlocked && profile.keebCoins >= inspectedChar.cost;

  const charExclusiveSkins = KEYBOARD_SKINS.filter(
    (s) => s.ownerCharacterId === inspectedChar.id
  );
  const drawerSkin =
    charExclusiveSkins.find((s) => s.id === previewSkinId) ||
    charExclusiveSkins.find((s) => s.id === inspectedChar.skinId) ||
    charExclusiveSkins[0];
  const drawerSkinUnlocked = profile.unlockedSkins.includes(drawerSkin.id);
  const charSavedSkinId =
    inspectedCharEquipped
      ? equippedSkinId
      : profile.equippedSkinByCharacter?.[inspectedChar.id] || inspectedChar.skinId;
  const drawerSkinEquipped = charSavedSkinId === drawerSkin.id && inspectedCharEquipped;
  const activeEquippedSkin =
    KEYBOARD_SKINS.find(
      (s) => s.id === equippedSkinId && s.ownerCharacterId === equippedCharacterId
    ) ||
    KEYBOARD_SKINS.find((s) => s.ownerCharacterId === equippedCharacterId) ||
    KEYBOARD_SKINS[0];

  const triggerUltPreview = useCallback(
    (targetChar: KeyboardCharacter = inspectedChar, targetSkin: KeyboardSkin = drawerSkin) => {
      if (ultBeamTimerRef.current) window.clearTimeout(ultBeamTimerRef.current);
      if (ultBannerTimerRef.current) window.clearTimeout(ultBannerTimerRef.current);
      if (ultKeysTimerRef.current) window.clearTimeout(ultKeysTimerRef.current);

      soundEngine.unlock();
      soundEngine.playUltimateSfx(targetChar.shape);
      setPressedTestKeys(new Set(['A', 'S', 'D']));
      setPreviewUltBeam({
        id: `preview-ult-${Date.now()}`,
        shape: targetChar.shape,
        skinId: targetSkin.id,
        color: targetSkin.vfx.accentColor,
        isDuo: false,
        team: 'player',
      });
      const sigName =
        SIGNATURE_JURUS_NAMES[targetChar.id]?.[lang] || targetChar.traitTitle[lang];
      setUltBannerTitle(sigName);

      ultKeysTimerRef.current = window.setTimeout(() => {
        setPressedTestKeys(new Set());
      }, 150);
      ultBeamTimerRef.current = window.setTimeout(() => {
        setPreviewUltBeam(null);
      }, 720);
      ultBannerTimerRef.current = window.setTimeout(() => {
        setUltBannerTitle(null);
      }, 1100);
    },
    [drawerSkin, inspectedChar, lang]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1') {
        soundEngine.playKeystroke(1);
        setTab('characters');
      } else if (e.key === '2') {
        soundEngine.playKeystroke(2);
        setTab('backgrounds');
      } else if (e.key === '3') {
        soundEngine.playKeystroke(3);
        setTab('promo');
      } else if ((e.key === 'u' || e.key === 'U') && tab === 'characters') {
        e.preventDefault();
        triggerUltPreview();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, tab, triggerUltPreview]);

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    if (profile.claimedCodes.includes(clean)) {
      soundEngine.playTypo();
      setCodeFeedback({
        ok: false,
        msg:
          lang === 'id'
            ? 'Kode bengkel ini sudah pernah diklaim.'
            : 'This code has already been claimed.',
      });
      return;
    }

    const reward = PROMO_CODES[clean];
    if (!reward) {
      soundEngine.playTypo();
      setCodeFeedback({
        ok: false,
        msg:
          lang === 'id'
            ? 'Kode tidak valid. Coba SAVEROOM-96, MALTRON-3D, NOIR-KEEB, KEYCHRON-88, atau WARNET-05.'
            : 'Invalid code. Try SAVEROOM-96, MALTRON-3D, NOIR-KEEB, KEYCHRON-88, or WARNET-05.',
      });
      return;
    }

    soundEngine.playCashChime();
    onClaimCode(clean, reward.skinId, reward.bonusCoins, reward.characterId);
    setCodeInput('');
    const rewardSkin = reward.skinId
      ? KEYBOARD_SKINS.find((s) => s.id === reward.skinId)
      : undefined;
    const ownerChar = rewardSkin
      ? KEYBOARD_CHARACTERS.find((c) => c.id === rewardSkin.ownerCharacterId)
      : undefined;
    const needsCharacterUnlock = Boolean(
      ownerChar &&
        !reward.characterId &&
        !profile.unlockedCharacters.includes(ownerChar.id)
    );
    const ownerHint =
      needsCharacterUnlock && ownerChar
        ? lang === 'id'
          ? ` (Skin untuk ${ownerChar.name} — buka karakter ${ownerChar.name} dulu untuk memakainya)`
          : ` (Skin for ${ownerChar.name} — unlock ${ownerChar.name} first to equip it)`
        : '';
    setCodeFeedback({
      ok: true,
      msg:
        lang === 'id'
          ? `Berhasil klaim: ${reward.label}!${ownerHint}`
          : `Claimed: ${reward.label}!${ownerHint}`,
    });
  };

  const triggerPreviewKey = (key: string) => {
    soundEngine.unlock();
    if (inspectedChar.switchProfile === 'typewriter_classic' && key === ' ') {
      soundEngine.playCarriageDing();
    } else {
      soundEngine.playKeystroke(Math.floor(Math.random() * 6), inspectedChar.switchProfile);
    }
    setPressedTestKeys(new Set([key.toUpperCase()]));
    window.setTimeout(() => setPressedTestKeys(new Set()), 120);
  };

  const activeDeskmat = getDeskmatById(equippedBgId);
  const activeDeskmatRarity = DESKMAT_RARITY_STYLES[activeDeskmat.rarity];
  const filteredDeskmats = ARENA_BACKGROUNDS.filter(
    (bg) =>
      (matFilter === 'all' || bg.material === matFilter) &&
      (rarityFilter === 'all' || bg.rarity === rarityFilter)
  );

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-4 pt-6 pb-20 sm:px-8 lg:pb-6 overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        <div className="absolute inset-0 bg-black/25" />
      </div>
      <div className="relative z-10 mx-auto max-w-[1160px] space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#3A3A4E] pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-3.5 py-2 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kembali [ESC]' : 'Back [ESC]'}</span>
            </button>
            <div>
              <h1 className="font-pixel text-xl sm:text-2xl text-white">
                {lang === 'id' ? 'TOKO & KOLEKSI BENGKEL' : 'WORKSHOP & COLLECTION'}
              </h1>
              <p className="text-xs text-[#F4EBDD]/70">
                {lang === 'id'
                  ? 'Pilih Karakter Keyboard, skin eksklusif & preview jurus Ulti secara langsung.'
                  : 'Pick any Keyboard Character, customize exclusive skins, and preview Ult VFX live.'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#181822] bg-[#20202C] px-4 py-2 font-mono-keeb text-base font-extrabold text-[#F5C84C] tabular-nums">
            🪙 {profile.keebCoins} {lang === 'id' ? 'Koin Bengkel' : 'Workshop Coins'}
          </div>
        </div>

        {/* Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: 'characters' as const,
              label:
                lang === 'id'
                  ? '[1] 10 Karakter & Skin Eksklusif'
                  : '[1] 10 Characters & Exclusive Skins',
            },
            {
              id: 'backgrounds' as const,
              label:
                lang === 'id'
                  ? `[2] ${ARENA_BACKGROUNDS.length} Latar Deskmat`
                  : `[2] ${ARENA_BACKGROUNDS.length} Arena Deskmats`,
            },
            {
              id: 'promo' as const,
              label: lang === 'id' ? '[3] Klaim Kode Bengkel' : '[3] Redeem Code',
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl border-2 border-[#181822] px-4 py-2 font-pixel text-xs cursor-pointer transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#57DCE0] text-[#181822]'
                  : 'bg-[#2F2F40] text-[#F4EBDD] hover:bg-[#3A3A50]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: MOBA Character Selector + Interactive Skin/Colorway Drawer + Live Ult VFX */}
        {tab === 'characters' && (
          <div className="space-y-5">
            {/* Step 1 + Step 2 Live Skin/Colorway Drawer */}
            <section className="rounded-2xl border-[3px] border-[#181822] bg-[#20202C] p-5 keeb-shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Live SVG Preview + Full Canvas Ultimate VFX Stage */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded border border-[#181822] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold"
                      style={{
                        backgroundColor: drawerSkin.accentKeyBg,
                        color: drawerSkin.accentKeyText,
                      }}
                    >
                      {SHAPE_SHORT_LABELS[inspectedChar.shape] || inspectedChar.shape}
                    </span>
                    <span className="font-mono-keeb text-xs font-bold text-[#57DCE0]">
                      {drawerSkin.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    <span
                      className="rounded border border-[#181822] px-1.5 py-0.5 font-pixel text-[8px]"
                      style={{
                        backgroundColor: activeDeskmatRarity.pillBg,
                        color: activeDeskmatRarity.pillText,
                      }}
                    >
                      {activeDeskmatRarity.hasSparkle ? '✦ ' : ''}
                      {lang === 'id' ? activeDeskmatRarity.label : activeDeskmatRarity.labelEn}
                    </span>
                    <span
                      className="rounded border px-2 py-0.5 font-pixel text-[9px]"
                      style={{
                        backgroundColor: getDeskmatMaterialBadgeStyle(activeDeskmat.material).bg,
                        color: getDeskmatMaterialBadgeStyle(activeDeskmat.material).text,
                        borderColor: getDeskmatMaterialBadgeStyle(activeDeskmat.material).border,
                      }}
                    >
                      {activeDeskmat.name[lang]} · {activeDeskmat.materialLabel[lang]}
                    </span>
                  </div>
                </div>

                <div
                  className={`relative min-h-[195px] sm:min-h-[225px] rounded-2xl border-2 border-[#181822] ${activeDeskmat.cssClass} p-4 flex items-center justify-center overflow-hidden`}
                  style={{ boxShadow: `inset 0 0 0 2px ${activeDeskmat.stitchColor}` }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                    <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="card" />
                  </div>
                  <div className="relative z-10 w-full max-w-[380px] mx-auto">
                    <KeyboardVisual
                      shape={inspectedChar.shape}
                      skin={drawerSkin}
                      pressedKeys={pressedTestKeys}
                      wpm={profile.bestWpm || 78}
                      combo={previewUltBeam ? 12 : 1}
                      flowIntensity={previewUltBeam ? 1.65 : 1.25}
                      isUltSweeping={Boolean(previewUltBeam)}
                      onVirtualKeyClick={triggerPreviewKey}
                    />
                  </div>
                  <UltimateVfxOverlay beam={previewUltBeam} lang={lang} />
                  {ultBannerTitle && (
                    <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-40 rounded-lg border-2 border-[#181822] bg-[#141622]/92 px-3 py-1 font-pixel text-[9px] sm:text-[10px] text-[#F5C84C] shadow-lg whitespace-nowrap">
                      ⚡ {ultBannerTitle}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-keeb">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#181822] bg-[#161620] px-2.5 py-1 text-[#F4EBDD]/85">
                      <Sparkles className="w-3.5 h-3.5" style={{ color: drawerSkin.vfx.accentColor }} />
                      <span>
                        VFX:{' '}
                        <strong style={{ color: drawerSkin.vfx.accentColor }}>
                          {drawerSkin.vfx.trailStyle.toUpperCase()}
                        </strong>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setAutoUltPreview((prev) => !prev);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg border border-[#181822] px-2.5 py-1 font-pixel text-[9px] cursor-pointer transition-colors ${
                        autoUltPreview
                          ? 'bg-[#8CCF8A] text-[#181822]'
                          : 'bg-[#161620] text-[#F4EBDD]/70 hover:text-white'
                      }`}
                      title={
                        lang === 'id'
                          ? 'Otomatis putar animasi Ulti saat memilih board/skin'
                          : 'Auto-trigger Ulti animation when picking board/skin'
                      }
                    >
                      <Zap className="w-3 h-3" />
                      <span>{lang === 'id' ? 'Auto-Ulti' : 'Auto-Ult'}: {autoUltPreview ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => triggerUltPreview()}
                    className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#F5C84C] hover:brightness-105 px-3 py-1 font-pixel text-[10px] text-[#181822] cursor-pointer whitespace-nowrap"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Preview Ulti [U]' : 'Preview Ult [U]'}</span>
                  </button>
                </div>
              </div>

              {/* Character Metadata + Skin Colorway Swatches */}
              <div className="lg:col-span-6 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-pixel text-[10px] text-[#57DCE0]">
                      {lang === 'id' ? 'KARAKTER & WARNA TERPILIH' : 'SELECTED BUILD'}
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-[#F5C84C] leading-tight mt-0.5">
                      {inspectedChar.name}
                    </h2>
                    <div className="font-mono-keeb text-xs text-[#F4EBDD]/80 mt-0.5">
                      {inspectedChar.switchName} · {inspectedChar.switchFreqLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      if (inspectedChar.switchProfile === 'typewriter_classic') {
                        soundEngine.playCarriageDing();
                      } else {
                        soundEngine.playKeystroke(3, inspectedChar.switchProfile);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-3 py-1.5 font-mono-keeb text-xs font-bold text-[#F5C84C] hover:bg-[#3B3B50] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Tes Switch' : 'Test Sound'}</span>
                  </button>
                </div>

                <div className="rounded-xl border-2 border-[#181822] bg-[#2A2A3B] p-3 space-y-2 text-xs">
                  <div className="font-bold text-white">{inspectedChar.traitTitle[lang]}</div>
                  <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                    <div className="rounded-lg border border-[#8CCF8A]/45 bg-[#15281F] px-2.5 py-1.5 text-[#8CCF8A]">
                      <span className="font-extrabold">+ {lang === 'id' ? 'Kelebihan:' : 'Pros:'} </span>
                      {inspectedChar.pros[lang]}
                    </div>
                    <div className="rounded-lg border border-[#FF9159]/45 bg-[#2C1F1A] px-2.5 py-1.5 text-[#FF9159]">
                      <span className="font-extrabold">- {lang === 'id' ? 'Kekurangan:' : 'Cons:'} </span>
                      {inspectedChar.cons[lang]}
                    </div>
                  </div>
                  <div className="pt-1 border-t border-[#3B3B50] font-mono-keeb text-[10px] text-[#F4EBDD]/70 flex flex-wrap gap-3">
                    <span>
                      {lang === 'id' ? 'Proyektil:' : 'Shot:'} {inspectedChar.shotStyle[lang]}
                    </span>
                    <span>·</span>
                    <span>
                      {lang === 'id' ? 'Tameng:' : 'Shield:'} {inspectedChar.shieldName[lang]}
                    </span>
                  </div>
                </div>

                {/* Exclusive Character Skin Swatches (with non-nested ⚡ Preview button) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#A98BEF]">
                      <Palette className="w-3.5 h-3.5" />
                      {lang === 'id'
                        ? `SKIN EKSKLUSIF ${inspectedChar.name.toUpperCase()}:`
                        : `EXCLUSIVE ${inspectedChar.name.toUpperCase()} SKINS:`}
                    </span>
                    {profile.unlockedSkins.includes(inspectedChar.skinId) && inspectedCharEquipped && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(2);
                          setPreviewSkinId(inspectedChar.skinId);
                          onEquipSkin(inspectedChar.skinId);
                        }}
                        className="font-mono-keeb text-[10px] font-bold text-[#57DCE0] hover:underline cursor-pointer"
                      >
                        {lang === 'id' ? 'Pakai Skin Bawaan' : 'Reset Default Skin'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {charExclusiveSkins.map((sk) => {
                      const skUnlocked = profile.unlockedSkins.includes(sk.id);
                      const isPreviewed = drawerSkin.id === sk.id;
                      const isEquippedForChar = charSavedSkinId === sk.id;
                      return (
                        <div
                          key={sk.id}
                          className={`flex items-center justify-between gap-1 rounded-xl border-2 px-2 py-1.5 transition-transform ${
                            isPreviewed
                              ? 'border-[#57DCE0] bg-[#181822] text-white -translate-y-0.5'
                              : 'border-[#F5C84C]/45 bg-[#2B2B3C] text-white hover:bg-[#34344A]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.unlock();
                              soundEngine.playKeystroke(2, inspectedChar.switchProfile);
                              setPreviewSkinId(sk.id);
                              if (skUnlocked && inspectedCharEquipped) {
                                onEquipSkin(sk.id);
                              }
                              if (autoUltPreview) {
                                triggerUltPreview(inspectedChar, sk);
                              }
                            }}
                            title={`${sk.name} · VFX ${sk.vfx.trailStyle.toUpperCase()}${!skUnlocked ? (sk.cost < 0 ? ' (Promo Code)' : ` (🪙 ${sk.cost})`) : ''}`}
                            className="flex-1 min-w-0 flex items-center justify-between gap-1.5 font-mono-keeb text-[10px] font-bold cursor-pointer text-left"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="inline-block w-3 h-3 rounded-sm border border-[#181822] shrink-0"
                                style={{ backgroundColor: sk.caseBg }}
                              />
                              <span
                                className="inline-block w-2.5 h-2.5 rounded-sm border border-[#181822] shrink-0"
                                style={{ backgroundColor: sk.vfx.accentColor }}
                              />
                              <span className="truncate">{sk.name}</span>
                            </div>
                            {!skUnlocked && <Lock className="w-3 h-3 text-[#F5C84C] shrink-0" />}
                            {isEquippedForChar && skUnlocked && (
                              <Check className="w-3.5 h-3.5 text-[#8CCF8A] shrink-0" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setPreviewSkinId(sk.id);
                              triggerUltPreview(inspectedChar, sk);
                            }}
                            title={lang === 'id' ? `Preview Ulti ${sk.name}` : `Preview Ult for ${sk.name}`}
                            className="shrink-0 rounded-md border border-[#181822] bg-[#141622] hover:bg-[#F5C84C] hover:text-[#181822] text-[#F5C84C] p-1 cursor-pointer transition-colors"
                          >
                            <Zap className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Actions in Drawer */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {inspectedCharUnlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playKeystroke(3, inspectedChar.switchProfile);
                        onEquipCharacter(inspectedChar.id);
                      }}
                      className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] py-2.5 px-4 font-pixel text-xs cursor-pointer ${
                        inspectedCharEquipped
                          ? 'bg-[#8CCF8A] text-[#181822]'
                          : 'bg-[#57DCE0] text-[#181822] hover:brightness-105'
                      }`}
                    >
                      {inspectedCharEquipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{lang === 'id' ? 'BENTUK DIPAKAI' : 'CHARACTER EQUIPPED'}</span>
                        </>
                      ) : (
                        <span>{lang === 'id' ? 'PAKAI BENTUK INI' : 'EQUIP CHARACTER'}</span>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!inspectedCharCanBuy}
                      onClick={() => {
                        soundEngine.playCashChime();
                        onPurchaseCharacter(inspectedChar.id, inspectedChar.cost);
                      }}
                      className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] py-2.5 px-4 font-pixel text-xs text-[#181822] disabled:bg-[#2A2A3B] disabled:text-[#F4EBDD]/40 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'id'
                          ? `BELI KARAKTER · 🪙 ${inspectedChar.cost}`
                          : `BUY CHARACTER · 🪙 ${inspectedChar.cost}`}
                      </span>
                    </button>
                  )}

                  {!drawerSkinUnlocked && (
                    drawerSkin.cost < 0 ? (
                      <button
                        type="button"
                        onClick={() => setTab('promo')}
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#A98BEF] px-4 py-2.5 font-pixel text-xs text-[#181822] cursor-pointer"
                      >
                        <Gift className="w-4 h-4" />
                        <span>{lang === 'id' ? 'KLAIM KODE' : 'REDEEM CODE'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={profile.keebCoins < drawerSkin.cost}
                        onClick={() => {
                          soundEngine.playCashChime();
                          onPurchaseSkin(drawerSkin.id, drawerSkin.cost);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-4 py-2.5 font-pixel text-xs text-[#181822] disabled:bg-[#2A2A3B] disabled:text-[#F4EBDD]/40 cursor-pointer"
                      >
                        <Palette className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'id'
                            ? `BELI WARNA · 🪙 ${drawerSkin.cost}`
                            : `BUY SKIN · 🪙 ${drawerSkin.cost}`}
                        </span>
                      </button>
                    )
                  )}

                  {drawerSkinUnlocked && !drawerSkinEquipped && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(2);
                        onEquipSkin(drawerSkin.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F4EBDD] px-4 py-2.5 font-pixel text-xs text-[#181822] cursor-pointer"
                    >
                      <span>{lang === 'id' ? 'PAKAI WARNA INI' : 'EQUIP SKIN'}</span>
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Step 1: 10 Keyboard Character Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {KEYBOARD_CHARACTERS.map((char) => {
                const unlocked = profile.unlockedCharacters.includes(char.id);
                const equipped = equippedCharacterId === char.id;
                const isInspected = selectedCharId === char.id;
                const canBuy = !unlocked && profile.keebCoins >= char.cost;
                const savedSkinForCard = profile.equippedSkinByCharacter?.[char.id];
                const cardPalette = equipped
                  ? activeEquippedSkin
                  : KEYBOARD_SKINS.find(
                      (s) => s.id === savedSkinForCard && s.ownerCharacterId === char.id
                    ) ||
                    KEYBOARD_SKINS.find((s) => s.id === char.skinId) ||
                    KEYBOARD_SKINS[0];

                return (
                  <div
                    key={char.id}
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playKeystroke(2, char.switchProfile);
                      setSelectedCharId(char.id);
                      if (unlocked) {
                        onEquipCharacter(char.id);
                      }
                      if (autoUltPreview) {
                        triggerUltPreview(char, cardPalette);
                      }
                    }}
                    className={`rounded-2xl border-[3px] border-[#181822] p-4 keeb-shadow flex flex-col justify-between gap-3 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                      equipped
                        ? 'bg-[#1F2D36] ring-2 ring-[#57DCE0]'
                        : isInspected
                        ? 'bg-[#2A2D42] ring-2 ring-[#F5C84C]'
                        : 'bg-[#2F2F40]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div
                        className={`relative overflow-hidden rounded-xl border-2 border-[#181822] ${activeDeskmat.cssClass} p-3 flex flex-col gap-2`}
                        style={{ boxShadow: `inset 0 0 0 1px ${activeDeskmat.stitchColor}88` }}
                      >
                        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="preview" />
                          <div className="absolute inset-0 bg-black/25" />
                        </div>

                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <div
                            className="font-mono-keeb text-[10px] font-extrabold px-2 py-0.5 rounded border border-[#181822]"
                            style={{
                              backgroundColor: cardPalette.accentKeyBg,
                              color: cardPalette.accentKeyText,
                            }}
                          >
                            {SHAPE_SHORT_LABELS[char.shape] || char.shape}
                          </div>
                          <div className="rounded border border-[#181822] bg-[#181822] px-1.5 py-0.5">
                            <ProjectilePixelArt
                              shape={char.shape}
                              color={cardPalette.underglowColor}
                            />
                          </div>
                        </div>

                        <div className="relative z-10 w-full max-w-[230px] mx-auto">
                          <KeyboardVisual shape={char.shape} skin={cardPalette} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-base font-extrabold text-white">
                            {char.name}
                          </h2>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.unlock();
                              if (char.switchProfile === 'typewriter_classic') {
                                soundEngine.playCarriageDing();
                              } else {
                                soundEngine.playKeystroke(3, char.switchProfile);
                              }
                            }}
                            title={lang === 'id' ? 'Tes Bunyi Switch' : 'Audition Switch Sound'}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#181822] bg-[#20202C] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#F5C84C] hover:bg-[#2A2A3B] cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>{lang === 'id' ? 'Tes' : 'Test'}</span>
                          </button>
                        </div>
                        <div className="font-mono-keeb text-[11px] text-[#57DCE0] mt-0.5">
                          {char.switchName} · {char.switchFreqLabel}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#181822] bg-[#20202C] p-3 space-y-1.5 text-xs">
                        <div className="font-bold text-[#F5C84C]">{char.traitTitle[lang]}</div>
                        <div className="rounded-lg border border-[#8CCF8A]/35 bg-[#15281F] px-2 py-1 text-[11px] text-[#8CCF8A] leading-snug">
                          <span className="font-extrabold">+ </span>
                          {char.pros[lang]}
                        </div>
                        <div className="rounded-lg border border-[#FF9159]/35 bg-[#2C1F1A] px-2 py-1 text-[11px] text-[#FF9159] leading-snug">
                          <span className="font-extrabold">- </span>
                          {char.cons[lang]}
                        </div>
                      </div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.unlock();
                          soundEngine.playKeystroke(3, char.switchProfile);
                          setSelectedCharId(char.id);
                          onEquipCharacter(char.id);
                        }}
                        className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] py-2.5 font-pixel text-xs cursor-pointer ${
                          equipped
                            ? 'bg-[#8CCF8A] text-[#181822]'
                            : 'bg-[#F4EBDD] text-[#181822] hover:bg-white'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>{lang === 'id' ? 'DIPAKAI' : 'EQUIPPED'}</span>
                          </>
                        ) : (
                          <span>{lang === 'id' ? 'PAKAI KARAKTER' : 'EQUIP CHARACTER'}</span>
                        )}
                      </button>
                    ) : (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.playCashChime();
                            onPurchaseCharacter(char.id, char.cost);
                            setSelectedCharId(char.id);
                          }}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] py-2.5 font-pixel text-xs text-[#181822] disabled:bg-[#20202C] disabled:text-[#F4EBDD]/40 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'id' ? `BELI · 🪙 ${char.cost}` : `BUY · 🪙 ${char.cost}`}
                          </span>
                        </button>
                        {char.promoCode && (
                          <div className="text-center font-mono-keeb text-[10px] text-[#A98BEF]">
                            {lang === 'id'
                              ? `Atau klaim kode: ${char.promoCode}`
                              : `Or redeem code: ${char.promoCode}`}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: 32 Arena Deskmats + 4-Tier Rarity + Fair Material Archetypes */}
        {tab === 'backgrounds' && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-[#181822] bg-[#20202C]/95 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono-keeb text-[#F4EBDD]/85">
                  {lang === 'id'
                    ? '0% Pay-to-Win · 4 Tipe Material sudah tersedia di Tier BIASA/JARANG, Rarity mencerminkan detail seni.'
                    : '0% Pay-to-Win · All 4 Material Archetypes exist at BIASA/JARANG; Rarity signifies artistic craftsmanship.'}
                </div>
                <span className="font-mono-keeb text-[11px] font-bold text-[#57DCE0] tabular-nums">
                  {filteredDeskmats.length}/{ARENA_BACKGROUNDS.length}{' '}
                  {lang === 'id' ? 'ditampilkan' : 'shown'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#32364A]">
                {/* Rarity Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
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
                        className={`rounded-lg border px-2.5 py-1 font-pixel text-[9px] cursor-pointer transition-colors ${
                          active
                            ? rStyle
                              ? ''
                              : 'border-[#181822] bg-[#57DCE0] text-[#181822]'
                            : 'border-[#181822] bg-[#2B2B3C] text-[#F4EBDD]/80 hover:bg-[#35354B]'
                        }`}
                      >
                        {rar === 'all'
                          ? lang === 'id'
                            ? `SEMUA RARITY (${ARENA_BACKGROUNDS.length})`
                            : `ALL RARITY (${ARENA_BACKGROUNDS.length})`
                          : `${rStyle?.hasSparkle ? '✦ ' : ''}${lang === 'id' ? rStyle?.label : rStyle?.labelEn}`}
                      </button>
                    );
                  })}
                </div>

                {/* Archetype Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'balanced', 'speed', 'control', 'heavy'] as const).map((arch) => {
                    const active = matFilter === arch;
                    return (
                      <button
                        key={arch}
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(1);
                          setMatFilter(arch);
                        }}
                        className={`rounded-lg border border-[#181822] px-2.5 py-1 font-pixel text-[9px] cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#F5C84C] text-[#181822]'
                            : 'bg-[#2B2B3C] text-[#F4EBDD]/80 hover:bg-[#35354B]'
                        }`}
                      >
                        {arch === 'all' ? (lang === 'id' ? 'SEMUA TIPE' : 'ALL TYPES') : arch.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredDeskmats.map((bg) => {
                const unlocked = profile.unlockedBackgrounds.includes(bg.id);
                const equipped = equippedBgId === bg.id;
                const canBuy = !unlocked && profile.keebCoins >= bg.cost;
                const matBadge = getDeskmatMaterialBadgeStyle(bg.material);
                const rStyle = DESKMAT_RARITY_STYLES[bg.rarity];

                return (
                  <div
                    key={bg.id}
                    style={{
                      borderColor: equipped ? '#57DCE0' : rStyle.borderColor,
                    }}
                    className={`relative overflow-hidden rounded-2xl border-[3px] p-3.5 keeb-shadow flex flex-col justify-between gap-3 ${
                      equipped ? 'bg-[#1F2D36] ring-2 ring-[#57DCE0]' : 'bg-[#2F2F40]'
                    }`}
                  >
                    {rStyle.hasSheen && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rotate-45 bg-white/10"
                      />
                    )}
                    <div className="relative z-10">
                      <div
                        className={`relative overflow-hidden h-24 rounded-xl border-2 border-[#181822] mb-2.5 flex flex-col justify-between p-2 ${bg.cssClass}`}
                      >
                        <DeskmatArtOverlay deskmatId={bg.id} variant="preview" />
                        <div className="relative z-10 flex items-center justify-between gap-1">
                          <span
                            className="rounded border border-[#181822] px-1.5 py-0.5 font-pixel text-[8px]"
                            style={{
                              backgroundColor: rStyle.pillBg,
                              color: rStyle.pillText,
                            }}
                          >
                            {rStyle.hasSparkle ? '✦ ' : ''}
                            {lang === 'id' ? rStyle.label : rStyle.labelEn}
                          </span>
                        </div>
                        <div className="relative z-10 flex items-end justify-between gap-1.5">
                          <span
                            className="rounded border border-[#181822] px-2 py-0.5 font-pixel text-[9px] text-[#181822]"
                            style={{ backgroundColor: bg.accentColor }}
                          >
                            {bg.materialLabel[lang]}
                          </span>
                          <span
                            className="rounded border px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold"
                            style={{
                              backgroundColor: matBadge.bg,
                              color: matBadge.text,
                              borderColor: matBadge.border,
                            }}
                          >
                            {bg.cost === 0 ? (lang === 'id' ? 'STARTER' : 'FREE') : `🪙 ${bg.cost}`}
                          </span>
                        </div>
                      </div>
                      <div className="font-display text-base font-extrabold text-white flex items-center justify-between gap-1.5">
                        <span className="truncate">{bg.name[lang]}</span>
                        {rStyle.hasSparkle && (
                          <span className="font-pixel text-[10px] text-[#F5C84C] animate-pulse shrink-0">
                            ✦
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#F4EBDD]/75 mt-0.5 leading-snug">
                        {bg.tagline[lang]}
                      </p>
                      <div
                        className="mt-2 rounded-lg border px-2 py-1 font-mono-keeb text-[10px] font-bold leading-snug"
                        style={{
                          backgroundColor: matBadge.bg,
                          color: matBadge.text,
                          borderColor: matBadge.border,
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
                        className={`relative z-10 w-full rounded-xl border-2 border-[#181822] py-2 font-pixel text-xs cursor-pointer ${
                          equipped
                            ? 'bg-[#8CCF8A] text-[#181822]'
                            : 'bg-[#F4EBDD] text-[#181822]'
                        }`}
                      >
                        {equipped
                          ? lang === 'id'
                            ? 'DIPAKAI'
                            : 'EQUIPPED'
                          : lang === 'id'
                          ? 'PAKAI DESKMAT'
                          : 'EQUIP MAT'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          soundEngine.playCashChime();
                          onPurchaseBackground(bg.id, bg.cost);
                        }}
                        className="relative z-10 w-full rounded-xl border-2 border-[#181822] bg-[#F5C84C] py-2 font-pixel text-xs text-[#181822] disabled:bg-[#20202C] disabled:text-[#F4EBDD]/40 cursor-pointer"
                      >
                        {lang === 'id' ? `BELI · 🪙 ${bg.cost}` : `BUY · 🪙 ${bg.cost}`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Redeem Codes */}
        {tab === 'promo' && (
          <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40] p-6 keeb-shadow max-w-[640px] space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#F5C84C]" />
              <h2 className="font-pixel text-base text-white">
                {lang === 'id' ? 'KLAIM KODE BENGKEL & KOLEKSI' : 'REDEEM WORKSHOP CODES'}
              </h2>
            </div>
            <p className="text-sm text-[#F4EBDD]/80">
              {lang === 'id'
                ? 'Masukkan kode untuk membuka Karakter Keyboard / edisi spesial dan bonus Koin Bengkel.'
                : 'Enter a workshop code to unlock special Keyboard Characters, skins, and bonus Workshop Coins.'}
            </p>

            <form onSubmit={handleClaim} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="SAVEROOM-96"
                className="flex-1 rounded-xl border-2 border-[#181822] bg-[#20202C] px-4 py-2.5 font-mono-keeb text-sm font-bold text-white uppercase focus:outline-none focus:border-[#57DCE0]"
              />
              <button
                type="submit"
                className="rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-5 py-2.5 font-pixel text-xs text-[#181822] cursor-pointer"
              >
                {lang === 'id' ? 'KLAIM' : 'REDEEM'}
              </button>
            </form>

            {codeFeedback && (
              <div
                className={`rounded-xl border-2 border-[#181822] px-4 py-2 text-xs font-bold ${
                  codeFeedback.ok
                    ? 'bg-[#203326] text-[#8CCF8A]'
                    : 'bg-[#36232B] text-[#FF5559]'
                }`}
              >
                {codeFeedback.msg}
              </div>
            )}

            <div className="pt-2 border-t border-[#3E3E54] text-xs text-[#F4EBDD]/70 space-y-1">
              <div className="font-bold text-[#F5C84C]">
                {lang === 'id' ? 'Daftar Kode Aktif:' : 'Available Codes:'}
              </div>
              <div className="font-mono-keeb">
                SAVEROOM-96 · NOIR-KEEB · MALTRON-3D · WARNET-05 · KEYCHRON-88
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
