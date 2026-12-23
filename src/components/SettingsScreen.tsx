import React, { useEffect, useState } from 'react';
import { getDeskmatById } from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import { ArenaBackgroundId, BgmPreset, Language } from '../types/game';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import {
  ArrowLeft,
  HelpCircle,
  Volume2,
  VolumeX,
  Music,
  Sliders,
  Smartphone,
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
    sub: { id: 'Hangat & santai temani ketikan', en: 'Warm & relaxed workshop groove' },
  },
  {
    id: 'arcade_16bit',
    label: '16-Bit Arcade',
    bpm: '120',
    sub: { id: 'Chiptune klasik penuh energi', en: 'Energetic 16-bit chiptune pulse' },
  },
  {
    id: 'synthwave_cyber',
    label: 'Synthwave',
    bpm: '122',
    sub: { id: 'Synth retro berirama cepat', en: 'Driving retro synth pulse' },
  },
  {
    id: 'cyber_breakbeat',
    label: 'Breakbeat Bengkel',
    bpm: '134',
    sub: { id: 'Breakbeat sinkopasi & sub-bass FM', en: 'Syncopated breakbeat & FM lead' },
  },
  {
    id: 'bossa_workshop',
    label: 'Bossa Kafe Santai',
    bpm: '96',
    sub: { id: 'Kord Bossa Nova & bass akustik', en: 'Warm Bossa chords & walking bass' },
  },
  {
    id: 'chiptune_jazz',
    label: 'Jazz Fusion 8-Bit',
    bpm: '118',
    sub: { id: 'Bass slap 8-bit & riff kord 7th/9th', en: 'Slap-triangle bass & 7th/9th riffs' },
  },
  {
    id: 'asmr_only',
    label: 'ASMR Switch Only',
    bpm: '—',
    sub: { id: 'Matikan BGM, fokus bunyi switch', en: 'No BGM, pure mechanical switches' },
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
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-4 py-6 sm:px-8 flex items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        <div className="absolute inset-0 bg-black/25" />
      </div>
      <div className="relative z-10 w-full max-w-[880px] space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#3A3A4E] pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                onBack();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2F2F40] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#3A3A50] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kembali [ESC]' : 'Back [ESC]'}</span>
            </button>
            <div>
              <h1 className="font-pixel text-xl text-white">
                {lang === 'id' ? 'PENGATURAN ARENA' : 'GAME SETTINGS'}
              </h1>
              <p className="text-xs text-[#F4EBDD]/70">
                {lang === 'id'
                  ? 'Pilih bahasa, preset musik BGM, serta volume BGM dan efek switch terpisah.'
                  : 'Choose language, BGM preset, and independent BGM/SFX volume sliders.'}
              </p>
            </div>
          </div>
          {onOpenWelcome && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(1);
                onOpenWelcome();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#202334] px-3 py-2 text-xs font-bold text-[#57DCE0] hover:border-[#57DCE0] cursor-pointer shrink-0"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{lang === 'id' ? 'Info Awal & Akun' : 'Welcome & Account'}</span>
            </button>
          )}
        </div>

        {/* Settings Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* [1] Language & [3] Separate Volumes + Mute */}
          <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40] p-5 keeb-shadow space-y-4">
            <div className="space-y-2">
              <div className="font-pixel text-xs text-[#57DCE0]">
                {lang === 'id' ? '[1] PILIHAN BAHASA' : '[1] LANGUAGE'}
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
                    className={`rounded-xl border-2 border-[#181822] py-2.5 font-pixel text-xs cursor-pointer ${
                      lang === l
                        ? 'bg-[#57DCE0] text-[#181822]'
                        : 'bg-[#20202C] text-[#F4EBDD] hover:bg-[#272736]'
                    }`}
                  >
                    {l === 'id' ? 'INDONESIA (ID)' : 'ENGLISH (EN)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#3E3E54]">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-xs text-[#F5C84C] inline-flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'VOLUME BGM & SWITCH' : 'BGM & SWITCH VOLUME'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    soundEngine.setMuted(next);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] px-2.5 py-1 font-mono-keeb text-[11px] font-bold cursor-pointer ${
                    muted ? 'bg-[#36232B] text-[#FF5559]' : 'bg-[#20202C] text-[#8CCF8A]'
                  }`}
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>
                    {muted
                      ? lang === 'id'
                        ? 'BISU [3]'
                        : 'MUTE [3]'
                      : lang === 'id'
                      ? 'AKTIF [3]'
                      : 'ON [3]'}
                  </span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between font-mono-keeb text-xs">
                  <span className="text-[#F4EBDD]/80">
                    {lang === 'id' ? 'Volume Musik BGM' : 'BGM Volume'}
                  </span>
                  <span className="font-bold text-[#57DCE0] tabular-nums">{bgmVolume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={bgmVolume}
                  onChange={(e) => onChangeBgmVolume(Number(e.target.value))}
                  className="w-full accent-[#57DCE0] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between font-mono-keeb text-xs">
                  <span className="text-[#F4EBDD]/80">
                    {lang === 'id' ? 'Volume Efek Switch' : 'Switch SFX Volume'}
                  </span>
                  <span className="font-bold text-[#F5C84C] tabular-nums">{sfxVolume}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sfxVolume}
                    onChange={(e) => onChangeSfxVolume(Number(e.target.value))}
                    className="flex-1 accent-[#F5C84C] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playKeystroke(3);
                    }}
                    className="rounded-lg border-2 border-[#181822] bg-[#20202C] px-2.5 py-1 font-mono-keeb text-[11px] font-bold text-[#F5C84C] hover:bg-[#272736] cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'id' ? 'Tes' : 'Test'}
                  </button>
                </div>
              </div>
            </div>

            {onChangeMobileKeyboardMode && (
              <div className="space-y-2 pt-3 border-t border-[#3E3E54]">
                <div className="font-pixel text-xs text-[#8CCF8A] inline-flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'id' ? 'KEYBOARD HP / SENTUH' : 'MOBILE / TOUCH KEYBOARD'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onChangeMobileKeyboardMode('web_pad');
                    }}
                    className={`rounded-xl border-2 border-[#181822] px-2.5 py-2 text-left cursor-pointer transition-colors ${
                      mobileKeyboardMode === 'web_pad'
                        ? 'bg-[#57DCE0] text-[#181822]'
                        : 'bg-[#20202C] text-[#F4EBDD] hover:bg-[#272736]'
                    }`}
                  >
                    <div className="font-pixel text-[10px]">
                      {lang === 'id' ? 'Pad Web' : 'Web Pad'}
                    </div>
                    <div className="font-mono-keeb text-[9px] opacity-80 mt-0.5 leading-snug">
                      {lang === 'id'
                        ? 'Keycap arcade bawaan'
                        : 'Built-in arcade keycaps'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onChangeMobileKeyboardMode('device_keyboard');
                    }}
                    className={`rounded-xl border-2 border-[#181822] px-2.5 py-2 text-left cursor-pointer transition-colors ${
                      mobileKeyboardMode === 'device_keyboard'
                        ? 'bg-[#F5C84C] text-[#181822]'
                        : 'bg-[#20202C] text-[#F4EBDD] hover:bg-[#272736]'
                    }`}
                  >
                    <div className="font-pixel text-[10px]">
                      {lang === 'id' ? 'Keyboard HP' : 'Device Keyboard'}
                    </div>
                    <div className="font-mono-keeb text-[9px] opacity-80 mt-0.5 leading-snug">
                      {lang === 'id'
                        ? 'Gboard / Samsung / iOS'
                        : 'Gboard / Samsung / iOS'}
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* [2] BGM Preset Selector */}
          <div className="rounded-2xl border-[3px] border-[#181822] bg-[#2F2F40] p-5 keeb-shadow space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-xs text-[#A98BEF] inline-flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? '[2] PRESET MUSIK BGM' : '[2] BGM PRESET'}</span>
              </span>
              <span className="text-[11px] font-mono-keeb text-[#F4EBDD]/65">
                {lang === 'id' ? 'Tekan 2' : 'Press 2'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BGM_PRESETS.map((preset) => {
                const active = preset.id === bgmPreset;
                const isAuditioning = auditioningPreset === preset.id && !muted;
                const isFullSpan = preset.id === 'asmr_only';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => auditionBgmPreset(preset.id)}
                    className={`rounded-xl border-2 border-[#181822] p-2.5 text-left cursor-pointer transition-colors ${
                      isFullSpan ? 'sm:col-span-2' : ''
                    } ${
                      active
                        ? 'bg-[#A98BEF] text-[#181822]'
                        : 'bg-[#20202C] text-white hover:bg-[#272736]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-xs sm:text-[13px] font-extrabold leading-tight">
                        {preset.label}
                      </span>
                      <span
                        className={`rounded border px-1 py-[1px] font-mono-keeb text-[8px] font-extrabold shrink-0 ${
                          active
                            ? 'border-[#181822] bg-[#181822]/90 text-[#57DCE0]'
                            : 'border-[#39415A] bg-[#171A26] text-[#F4EBDD]/65'
                        }`}
                      >
                        {preset.id === 'asmr_only'
                          ? lang === 'id'
                            ? 'TANPA BGM'
                            : 'NO BGM'
                          : isAuditioning
                          ? '● LIVE'
                          : `${preset.bpm} BPM`}
                      </span>
                    </div>
                    <div
                      className={`font-mono-keeb text-[10px] mt-0.5 leading-snug ${
                        active ? 'text-[#181822]/85 font-semibold' : 'text-[#F4EBDD]/68'
                      }`}
                    >
                      {preset.sub[lang]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(2);
              onBack();
            }}
            className="rounded-xl border-[3px] border-[#181822] bg-[#57DCE0] px-6 py-3 font-pixel text-xs text-[#181822] keeb-shadow-sm cursor-pointer whitespace-nowrap"
          >
            {lang === 'id' ? 'SIMPAN & KEMBALI [ENTER]' : 'DONE [ENTER]'}
          </button>
        </div>
      </div>
    </div>
  );
};
