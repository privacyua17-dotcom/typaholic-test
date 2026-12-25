import React, { useEffect, useState } from 'react';
import { getDeskmatById } from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import { ArenaBackgroundId, BgmPreset, Language } from '../types/game';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import {
  ArrowLeft,
  Download,
  Globe,
  HelpCircle,
  Music,
  Share,
  Sliders,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface SettingsScreenProps {
  lang: Language;
  backgroundId?: ArenaBackgroundId;
  onChangeLang: (l: Language) => void;
  bgmPreset: BgmPreset;
  onChangeBgmPreset: (p: BgmPreset) => void;
  bgmVolume: number;
  onChangeBgmVolume: (v: number) => void;
  sfxVolume: number;
  onChangeSfxVolume: (v: number) => void;
  mobileKeyboardMode?: 'web_pad' | 'device_keyboard';
  onChangeMobileKeyboardMode?: (mode: 'web_pad' | 'device_keyboard') => void;
  onOpenWelcome?: () => void;
  onBack: () => void;
}

const BGM_PRESETS: { id: BgmPreset; label: string; bpm: string; sub: Record<Language, string> }[] = [
  {
    id: 'lofi_warnet',
    label: 'Lo-Fi Warnet',
    bpm: '96',
    sub: { id: 'Hangat & santai', en: 'Warm workshop groove' },
  },
  {
    id: 'arcade_16bit',
    label: '16-Bit Arcade',
    bpm: '120',
    sub: { id: 'Chiptune energik', en: 'Energetic chiptune' },
  },
  {
    id: 'synthwave_cyber',
    label: 'Synthwave',
    bpm: '122',
    sub: { id: 'Synth retro cepat', en: 'Driving retro synth' },
  },
  {
    id: 'cyber_breakbeat',
    label: 'Breakbeat',
    bpm: '134',
    sub: { id: 'Breakbeat & FM bass', en: 'Syncopated breakbeat' },
  },
  {
    id: 'bossa_workshop',
    label: 'Bossa Kafe',
    bpm: '96',
    sub: { id: 'Bossa Nova santai', en: 'Warm Bossa chords' },
  },
  {
    id: 'chiptune_jazz',
    label: 'Jazz 8-Bit',
    bpm: '118',
    sub: { id: 'Bass slap & 7th/9th', en: 'Slap bass & 7th riffs' },
  },
  {
    id: 'asmr_only',
    label: 'ASMR Switch',
    bpm: '—',
    sub: { id: 'Fokus suara switch', en: 'Switches only' },
  },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  lang,
  backgroundId = 'cutting_mat_senja',
  onChangeLang,
  bgmPreset,
  onChangeBgmPreset,
  bgmVolume,
  onChangeBgmVolume,
  sfxVolume,
  onChangeSfxVolume,
  mobileKeyboardMode = 'web_pad',
  onChangeMobileKeyboardMode,
  onOpenWelcome,
  onBack,
}) => {
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [auditioningPreset, setAuditioningPreset] = useState<BgmPreset | null>(null);
  const install = useInstallPrompt();
  const activeDeskmat = getDeskmatById(backgroundId);

  const auditionBgmPreset = React.useCallback(
    (presetId: BgmPreset) => {
      onChangeBgmPreset(presetId);
      soundEngine.unlock();
      soundEngine.setBgmPreset(presetId);
      if (presetId !== 'asmr_only') {
        soundEngine.startBgm('battle_elite', 0.45);
        setAuditioningPreset(presetId);
      } else {
        setAuditioningPreset(null);
      }
      soundEngine.playKeystroke(2);
    },
    [onChangeBgmPreset]
  );

  useEffect(() => {
    return () => {
      soundEngine.startBgm('menu', 0.25);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '1') {
        soundEngine.playKeystroke(1);
        onChangeLang(lang === 'id' ? 'en' : 'id');
      } else if (e.key === '2') {
        const idx = BGM_PRESETS.findIndex((p) => p.id === bgmPreset);
        const next = BGM_PRESETS[(idx + 1) % BGM_PRESETS.length];
        auditionBgmPreset(next.id);
      } else if (e.key === '3') {
        const next = !muted;
        setMuted(next);
        soundEngine.setMuted(next);
      } else if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 pt-2.5 pb-20 sm:px-8 sm:py-6 flex items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/78 lg:bg-black/25" />
      </div>

      <div className="relative z-10 w-full max-w-[880px] space-y-3 sm:space-y-4">
        {/* Compact Header */}
        <header className="flex items-center justify-between gap-2 border-b-2 border-[#2F3454] pb-2.5 sm:pb-3.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                onBack();
              }}
              className="pixel-btn inline-flex items-center gap-1.5 rounded-xl bg-[#242740] px-2.5 py-2 sm:px-3.5 text-xs font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'id' ? 'Kembali [ESC]' : 'Back [ESC]'}</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-mono-keeb font-extrabold text-[15px] sm:font-pixel sm:text-xl text-[#EFEAD8] truncate">
                {lang === 'id' ? 'Pengaturan Arena' : 'Game Settings'}
              </h1>
              <p className="hidden sm:block text-xs text-[#9BA3C2]">
                {lang === 'id'
                  ? 'Pilih bahasa, preset musik BGM, kontrol HP, serta volume terpisah.'
                  : 'Choose language, BGM preset, mobile input mode, and independent volumes.'}
              </p>
            </div>
          </div>
        </header>

        {/* 3 Compact .pixel-panel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-stretch">
          {/* Card 1: Audio & 7 Genre BGM */}
          <section className="md:col-span-7 pixel-panel p-3 sm:p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-[11px] sm:text-xs text-[#9F7AEA] inline-flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'AUDIO & 7 GENRE BGM' : 'AUDIO & 7 BGM GENRES'}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  soundEngine.setMuted(next);
                }}
                className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#0D0E17] px-2.5 py-1 font-mono-keeb text-[11px] font-bold cursor-pointer ${
                  muted ? 'bg-[#36232B] text-[#EB5358]' : 'bg-[#11121F] text-[#78C87A]'
                }`}
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{muted ? (lang === 'id' ? 'BISU' : 'MUTE') : (lang === 'id' ? 'AKTIF' : 'ON')}</span>
              </button>
            </div>

            {/* Volume Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-[#0D0E17] bg-[#11121F]/70 p-2.5">
              <div className="space-y-1">
                <div className="flex justify-between font-mono-keeb text-[11px] sm:text-xs">
                  <span className="text-[#9BA3C2] inline-flex items-center gap-1">
                    <Sliders className="w-3 h-3" /> BGM
                  </span>
                  <span className="font-bold text-[#52D6DE] tabular-nums">{bgmVolume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={bgmVolume}
                  onChange={(e) => onChangeBgmVolume(Number(e.target.value))}
                  className="w-full accent-[#52D6DE] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono-keeb text-[11px] sm:text-xs">
                  <span className="text-[#9BA3C2]">Switch SFX</span>
                  <span className="font-bold text-[#F0B93C] tabular-nums">{sfxVolume}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sfxVolume}
                    onChange={(e) => onChangeSfxVolume(Number(e.target.value))}
                    className="flex-1 accent-[#F0B93C] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playKeystroke(3);
                    }}
                    className="rounded-lg border border-[#0D0E17] bg-[#242740] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F0B93C] hover:bg-[#2F3454] cursor-pointer shrink-0"
                  >
                    {lang === 'id' ? 'Tes' : 'Test'}
                  </button>
                </div>
              </div>
            </div>

            {/* Sleek 2-Col BGM Preset Pills */}
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              {BGM_PRESETS.map((preset) => {
                const active = preset.id === bgmPreset;
                const isAuditioning = auditioningPreset === preset.id && !muted;
                const isFullSpan = preset.id === 'asmr_only';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => auditionBgmPreset(preset.id)}
                    className={`rounded-xl border-2 border-[#0D0E17] p-2 text-left cursor-pointer transition-colors ${
                      isFullSpan ? 'col-span-2' : ''
                    } ${
                      active
                        ? 'bg-[#9F7AEA] text-[#0D0E17]'
                        : 'bg-[#242740] text-[#EFEAD8] hover:bg-[#2F3454]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-[11px] sm:text-xs font-extrabold leading-tight truncate">
                        {preset.label}
                      </span>
                      <span
                        className={`rounded border px-1 py-0.5 font-mono-keeb text-[10px] font-extrabold shrink-0 ${
                          active
                            ? 'border-[#0D0E17] bg-[#11121F] text-[#52D6DE]'
                            : 'border-[#2F3454] bg-[#11121F] text-[#9BA3C2]'
                        }`}
                      >
                        {preset.id === 'asmr_only'
                          ? lang === 'id'
                            ? 'OFF'
                            : 'OFF'
                          : isAuditioning
                          ? '● LIVE'
                          : `${preset.bpm}`}
                      </span>
                    </div>
                    <div
                      className={`font-sans text-[10px] mt-0.5 leading-snug truncate ${
                        active ? 'text-[#0D0E17]/80 font-semibold' : 'text-[#9BA3C2]'
                      }`}
                    >
                      {preset.sub[lang]}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Column: Card 2 (Kontrol & Keyboard HP) + Card 3 (Info Awal & Bahasa) */}
          <div className="md:col-span-5 flex flex-col gap-3 sm:gap-4">
            {/* Card 2: Kontrol & Keyboard HP */}
            <section className="pixel-panel p-3 sm:p-4 space-y-2.5">
              <div className="font-pixel text-[11px] sm:text-xs text-[#78C87A] inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'KONTROL & KEYBOARD HP' : 'CONTROLS & MOBILE PAD'}</span>
              </div>
              {onChangeMobileKeyboardMode ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onChangeMobileKeyboardMode('web_pad');
                    }}
                    className={`rounded-xl border-2 border-[#0D0E17] p-2.5 text-left cursor-pointer transition-colors ${
                      mobileKeyboardMode === 'web_pad'
                        ? 'bg-[#52D6DE] text-[#0D0E17]'
                        : 'bg-[#242740] text-[#EFEAD8] hover:bg-[#2F3454]'
                    }`}
                  >
                    <div className="font-display text-xs font-extrabold">
                      {lang === 'id' ? 'Pad Web' : 'Web Pad'}
                    </div>
                    <div className={`text-[10px] mt-0.5 leading-snug ${mobileKeyboardMode === 'web_pad' ? 'text-[#0D0E17]/80' : 'text-[#9BA3C2]'}`}>
                      {lang === 'id' ? 'Keycap arcade bawaan' : 'Built-in arcade keys'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onChangeMobileKeyboardMode('device_keyboard');
                    }}
                    className={`rounded-xl border-2 border-[#0D0E17] p-2.5 text-left cursor-pointer transition-colors ${
                      mobileKeyboardMode === 'device_keyboard'
                        ? 'bg-[#F0B93C] text-[#0D0E17]'
                        : 'bg-[#242740] text-[#EFEAD8] hover:bg-[#2F3454]'
                    }`}
                  >
                    <div className="font-display text-xs font-extrabold">
                      {lang === 'id' ? 'Keyboard HP' : 'Phone Keys'}
                    </div>
                    <div className={`text-[10px] mt-0.5 leading-snug ${mobileKeyboardMode === 'device_keyboard' ? 'text-[#0D0E17]/80' : 'text-[#9BA3C2]'}`}>
                      Gboard / Samsung / iOS
                    </div>
                  </button>
                </div>
              ) : (
                <p className="text-[11px] sm:text-xs text-[#9BA3C2] leading-snug">
                  {lang === 'id'
                    ? 'Pintasan PC: [1] Bahasa · [2] Ganti BGM · [3] Bisu · [ESC] Kembali.'
                    : 'PC keys: [1] Language · [2] Cycle BGM · [3] Mute · [ESC] Back.'}
                </p>
              )}
              <div className="rounded-lg border border-[#0D0E17] bg-[#11121F]/70 px-2.5 py-1.5 font-mono-keeb text-[10px] text-[#9BA3C2]">
                {lang === 'id'
                  ? 'Pintasan: [1] Bahasa · [2] BGM · [3] Bisu · [ENTER] Selesai'
                  : 'Shortcuts: [1] Lang · [2] BGM · [3] Mute · [ENTER] Done'}
              </div>
            </section>

            {/* Card 3: Info Awal & Bahasa */}
            <section className="pixel-panel p-3 sm:p-4 space-y-2.5">
              <div className="font-pixel text-[11px] sm:text-xs text-[#52D6DE] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'INFO AWAL & BAHASA' : 'LANGUAGE & WELCOME'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['id', 'en'] as Language[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(1);
                      onChangeLang(l);
                    }}
                    className={`rounded-xl border-2 border-[#0D0E17] py-2 font-mono-keeb text-[11px] sm:text-xs font-extrabold cursor-pointer ${
                      lang === l
                        ? 'bg-[#52D6DE] text-[#0D0E17]'
                        : 'bg-[#242740] text-[#EFEAD8] hover:bg-[#2F3454]'
                    }`}
                  >
                    {l === 'id' ? 'Indonesia (ID)' : 'English (EN)'}
                  </button>
                ))}
              </div>
              {onOpenWelcome && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(1);
                    onOpenWelcome();
                  }}
                  className="pixel-btn w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#242740] px-3 py-2 text-[11px] sm:text-xs font-bold text-[#52D6DE] hover:bg-[#2F3454] cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  <span>{lang === 'id' ? 'Buka Info Awal & Akun' : 'Open Welcome & Account'}</span>
                </button>
              )}
              {!install.isInstalled && (
                <div className="pt-2 border-t border-[#2F3454]">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      void install.promptInstall();
                    }}
                    className="pixel-btn w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F0B93C] px-3 py-2 font-mono-keeb text-[11px] sm:text-xs font-extrabold text-[#0D0E17] hover:brightness-105 cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>
                      {install.isIos
                        ? lang === 'id'
                          ? '📲 Install App (iOS Safari)'
                          : '📲 Install App (iOS Safari)'
                        : lang === 'id'
                        ? '📲 Install App (Layar Utama)'
                        : '📲 Install App (Home Screen)'}
                    </span>
                  </button>
                  {!install.canInstall && (
                    <p className="mt-1.5 font-mono-keeb text-[10px] text-[#9BA3C2] text-center leading-snug">
                      {lang === 'id'
                        ? 'Gunakan menu browser → Tambah ke Layar Utama / Install App.'
                        : 'Use browser menu → Add to Home Screen / Install App.'}
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(2);
              onBack();
            }}
            className="pixel-btn rounded-xl bg-[#52D6DE] px-6 py-2.5 font-pixel text-xs text-[#0D0E17] cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            {lang === 'id' ? 'SIMPAN & KEMBALI' : 'SAVE & DONE'}
          </button>
        </div>
      </div>

      {install.showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => install.setShowIosGuide(false)}
        >
          <div
            className="pixel-panel w-full max-w-sm rounded-2xl p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-xs text-[#F0B93C]">
                {lang === 'id' ? 'INSTALL DI SAFARI iOS' : 'INSTALL ON iOS SAFARI'}
              </span>
              <button
                type="button"
                onClick={() => install.setShowIosGuide(false)}
                className="rounded-lg border-2 border-[#0D0E17] bg-[#242740] p-1 text-[#EFEAD8] cursor-pointer"
                aria-label={lang === 'id' ? 'Tutup' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 font-mono-keeb text-xs text-[#EFEAD8]">
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-2.5 flex items-center gap-2.5">
                <Share className="w-4 h-4 text-[#52D6DE] shrink-0" />
                <span>
                  {lang === 'id'
                    ? '1. Ketuk tombol Bagikan (Share) di bar bawah Safari.'
                    : '1. Tap the Share button in Safari bottom bar.'}
                </span>
              </div>
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-2.5 flex items-center gap-2.5">
                <Download className="w-4 h-4 text-[#78C87A] shrink-0" />
                <span>
                  {lang === 'id'
                    ? '2. Pilih "Tambah ke Layar Utama" (Add to Home Screen).'
                    : '2. Select "Add to Home Screen".'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => install.setShowIosGuide(false)}
              className="pixel-btn w-full rounded-xl bg-[#52D6DE] py-2 font-pixel text-xs text-[#0D0E17] cursor-pointer"
            >
              {lang === 'id' ? 'MENGERTI' : 'GOT IT'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
