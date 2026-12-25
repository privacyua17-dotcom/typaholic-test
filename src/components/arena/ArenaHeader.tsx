import React from 'react';
import { Monitor, Pause, Pin, Volume2, VolumeX, X } from 'lucide-react';
import { ARENA_I18N } from '../../data/i18n';
import { AvatarFrameId, AvatarId, BossBlind, Language, QuickbuyItem } from '../../types/game';
import { AvatarWithFrame } from '../AvatarWithFrame';
import { KeyboardBlocksHp } from '../KeyboardVisual';
import { TactileHpBar } from './TactileHpBar';

interface ArenaHeaderProps {
  lang: Language;
  is2v2: boolean;
  isLan: boolean;
  isRanked?: boolean;
  hasHumanRival: boolean;
  playerName: string;
  playerCharacterName?: string;
  rivalName: string;
  rivalCharacterName?: string;
  rival2Name: string;
  playerMood: 'cat_happy' | 'cat_cool' | 'cat_sad';
  playerAvatarId?: AvatarId;
  playerAvatarFrameId?: AvatarFrameId;
  playerAvatarBgColor?: string;
  playerCustomAvatarDataUrl?: string | null;
  playerRankPoints?: number;
  rivalAvatarId?: AvatarId;
  rivalAvatarFrameId?: AvatarFrameId;
  rivalAvatarBgColor?: string;
  rivalCustomAvatarDataUrl?: string | null;
  rivalRankPoints?: number;
  playerBlocks: KeyboardBlocksHp;
  rivalBlocks: KeyboardBlocksHp;
  playerGuard: number;
  playerGuardCap: number;
  rivalGuard: number;
  rivalGuardCap: number;
  pinnedQuickbuy: QuickbuyItem | null;
  quickbuyLabel: string | null;
  quickbuyAffordable: boolean;
  matchCash: number;
  liveWpm: number;
  stageTitle: string;
  phase: number;
  timeLeft: number;
  overtimeSpeedMult: number;
  isMuted: boolean;
  bossInfo: BossBlind | null;
  showViewportNotice: boolean;
  isTouchDevice?: boolean;
  lanReconnectNotice?: { playerName: string; secondsLeft: number } | null;
  onDismissViewportNotice: () => void;
  onExecuteQuickbuy: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}

export const ArenaHeader: React.FC<ArenaHeaderProps> = ({
  lang,
  is2v2,
  isRanked = false,
  playerName,
  playerCharacterName,
  rivalName,
  rivalCharacterName,
  rival2Name,
  playerMood,
  playerAvatarId,
  playerAvatarFrameId,
  playerAvatarBgColor,
  playerCustomAvatarDataUrl,
  playerRankPoints,
  rivalAvatarId,
  rivalAvatarFrameId,
  rivalAvatarBgColor,
  rivalCustomAvatarDataUrl,
  rivalRankPoints,
  playerBlocks,
  rivalBlocks,
  playerGuard,
  playerGuardCap,
  rivalGuard,
  rivalGuardCap,
  pinnedQuickbuy,
  quickbuyLabel,
  quickbuyAffordable,
  matchCash,
  liveWpm,
  stageTitle,
  phase,
  timeLeft,
  overtimeSpeedMult,
  isMuted,
  bossInfo,
  showViewportNotice,
  isTouchDevice = false,
  lanReconnectNotice = null,
  onDismissViewportNotice,
  onExecuteQuickbuy,
  onToggleMute,
  onPause,
}) => {
  const arenaText = ARENA_I18N[lang];
  const mobilePBlocks = [
    { k: 'L', v: playerBlocks.left, max: playerBlocks.leftMax },
    { k: 'PCB', v: playerBlocks.main, max: playerBlocks.mainMax },
    { k: 'R', v: playerBlocks.right, max: playerBlocks.rightMax },
  ];
  const mobileRBlocks = [
    { k: 'L', v: rivalBlocks.left, max: rivalBlocks.leftMax },
    { k: 'PCB', v: rivalBlocks.main, max: rivalBlocks.mainMax },
    { k: 'R', v: rivalBlocks.right, max: rivalBlocks.rightMax },
  ];

  const trimmedPlayer = playerName.trim().toLowerCase();
  const trimmedRival = rivalName.trim().toLowerCase();
  const safeRivalLabel =
    !rivalName.trim() || (trimmedRival === trimmedPlayer && !is2v2)
      ? rivalCharacterName || (lang === 'id' ? 'Lawan' : 'Rival')
      : rivalName.trim();

  const renderMobileBlockPill = (
    b: { k: string; v: number; max: number },
    side: 'player' | 'rival'
  ) => {
    const ratio = b.v / Math.max(1, b.max);
    const isCrit = b.v > 0 && ratio <= 0.3;
    const isDead = b.v <= 0;
    const isPcb = b.k === 'PCB';
    const baseColor = side === 'player' ? '#57DCE0' : '#FF5559';
    const numColor = isDead
      ? '#64748B'
      : isCrit
      ? '#FF3B4E'
      : side === 'player' && ratio < 0.65
      ? '#F5C84C'
      : baseColor;
    return (
      <div
        key={`${side}_${b.k}`}
        aria-label={`${side === 'player' ? 'KAMU' : 'LAWAN'} ${b.k}: ${b.v}/${b.max}`}
        className={`flex flex-col gap-[2px] min-w-[29px] sm:min-w-[36px] rounded border px-1 py-[2px] leading-none transition-colors ${
          isCrit
            ? 'border-[#FF3B4E] bg-[#301119] animate-pulse'
            : isPcb
            ? side === 'player'
              ? 'border-[#57DCE0]/65 bg-[#0F1E2A]'
              : 'border-[#FF5559]/65 bg-[#2A141A]'
            : 'border-[#252A3C] bg-[#111520]'
        }`}
      >
        <div
          className="flex items-center justify-center gap-[1px] font-mono-keeb text-[10px] sm:text-[10.5px] font-extrabold tabular-nums leading-none"
          style={{ color: numColor }}
        >
          <span>{b.v}</span>
          {isCrit && (
            <span aria-hidden="true" className="text-[10px] leading-none">
              ⚠️
            </span>
          )}
        </div>
        <TactileHpBar
          val={b.v}
          max={b.max}
          baseColor={baseColor}
          heightClass="h-[3.5px]"
          borderClass="border border-[#181822]"
          isMainPcb={isPcb}
          lang={lang}
          compactPopup
        />
      </div>
    );
  };

  return (
    <>
      {/* Crisp 2-Row Mobile Duel Header (~42px, < 1024px) */}
      <header className="lg:hidden shrink-0 w-full rounded-xl border-2 border-[#181822] bg-[#1E2130]/96 px-1.5 sm:px-2 py-0.5 keeb-shadow flex flex-col gap-[2px]">
        {/* Row 1: KAMU [L][PCB][R] + 🛡️ | 00:45 Timer | LAWAN [L][PCB][R] */}
        <div className="flex items-center justify-between gap-1 min-w-0 h-[19px]">
          {/* Left: KAMU */}
          <div className="flex items-center gap-[3px] min-w-0">
            <span className="hidden min-[400px]:inline font-pixel text-[10px] text-[#57DCE0] leading-none shrink-0 mr-0.5">
              {lang === 'id' ? 'KAMU' : 'YOU'}
            </span>
            {mobilePBlocks.map((b) => renderMobileBlockPill(b, 'player'))}
            <span
              className="rounded border border-[#181822] bg-[#111520] px-1 py-[2px] font-mono-keeb text-[10px] font-extrabold leading-none text-[#8CCF8A] tabular-nums shrink-0"
              aria-label={`${lang === 'id' ? 'Tameng' : 'Shield'} ${playerGuard}`}
            >
              🛡️{playerGuard}
            </span>
          </div>

          {/* Center: Bold Timer */}
          <div
            className={`shrink-0 rounded-md border-[1.5px] border-[#181822] px-1.5 py-[2px] font-pixel text-[10px] font-bold tabular-nums leading-none ${
              timeLeft <= 10 ? 'bg-[#FF5559] text-white animate-pulse' : 'bg-[#12141E] text-[#57DCE0]'
            }`}
          >
            00:{String(timeLeft).padStart(2, '0')}
          </div>

          {/* Right: LAWAN */}
          <div className="flex items-center gap-[3px] min-w-0 justify-end">
            {mobileRBlocks.map((b) => renderMobileBlockPill(b, 'rival'))}
            <span className="hidden min-[410px]:inline font-pixel text-[10px] text-[#FF5559] leading-none shrink-0 ml-0.5">
              {lang === 'id' ? 'LAWAN' : 'FOE'}
            </span>
          </div>
        </div>

        {/* Row 2: $10 · 98 WPM · Stage | [🔊] [⏸️] | vs Opponent */}
        <div className="flex items-center justify-between gap-1.5 border-t border-[#2A2F42] pt-[2px] h-[17px] font-mono-keeb text-[10px] font-extrabold tabular-nums leading-none min-w-0">
          <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden whitespace-nowrap">
            <span className="text-[#F5C84C] shrink-0">${matchCash}</span>
            <span className="text-[#F4EBDD]/35 shrink-0">·</span>
            <span className="text-[#57DCE0] shrink-0">{liveWpm} WPM</span>
            <span className="text-[#F4EBDD]/35 shrink-0">·</span>
            <span className="text-[#F4EBDD]/80 truncate">{stageTitle}</span>
            {overtimeSpeedMult > 1 && (
              <span className="text-[#FF5559] animate-pulse shrink-0">
                OT×{overtimeSpeedMult.toFixed(1)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex items-center justify-center w-[20px] h-[15px] rounded border border-[#181822] bg-[#2F2F40] text-white cursor-pointer"
              aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            >
              {isMuted ? (
                <VolumeX className="w-2.5 h-2.5 text-[#FF5559]" />
              ) : (
                <Volume2 className="w-2.5 h-2.5 text-[#8CCF8A]" />
              )}
            </button>
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center justify-center w-[20px] h-[15px] rounded border border-[#181822] bg-[#2F2F40] text-[#F5C84C] cursor-pointer"
              aria-label={lang === 'id' ? 'Jeda' : 'Pause'}
            >
              <Pause className="w-2.5 h-2.5" />
            </button>
          </div>

          <span className="text-[10px] font-mono-keeb font-bold text-[#FF91B5] truncate max-w-[92px] sm:max-w-[140px] text-right shrink-0">
            vs {safeRivalLabel}
          </span>
        </div>
      </header>

      {/* Desktop 3-Zone Header (>= 1024px) */}
      <header className="hidden lg:grid shrink-0 w-full max-w-[1440px] mx-auto lg:h-[64px] rounded-2xl border-[3px] border-[#181822] bg-[#1E2130] px-3 py-1 keeb-shadow grid-cols-12 gap-2 items-center overflow-visible">
        {/* P1 Block Status + Mini-Keyboard Frame (KIRI | PCB UTAMA | KANAN) + TAMENG + Quickbuy/Cash */}
        <div className="lg:col-span-5 flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <AvatarWithFrame
              avatarId={
                playerCustomAvatarDataUrl ? playerAvatarId || 'cat_cool' : playerAvatarId || playerMood
              }
              customPhotoUrl={playerCustomAvatarDataUrl}
              frameId={playerAvatarFrameId}
              bgColor={playerAvatarBgColor}
              rankPoints={playerRankPoints}
              size={34}
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 min-w-0 whitespace-nowrap">
                <div className="font-pixel text-[10px] text-[#57DCE0] truncate leading-tight">
                  {is2v2 ? `${arenaText.teamAqua} · ${playerName}` : playerName}
                </div>
                {playerCharacterName && (
                  <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/65 truncate leading-none">
                    · {playerCharacterName}
                  </div>
                )}
              </div>
              <div className="flex items-stretch gap-1 pt-0.5">
                {/* 3-Block Mini-Keyboard Frame */}
                <div
                  className="flex-1 grid grid-cols-3 gap-1 rounded-lg border border-[#2D354C] bg-[#0E111B] p-1"
                  title={
                    lang === 'id'
                      ? 'Status 3 Blok Keyboard-mu: jika PCB Utama mencapai 0 HP, kamu kalah!'
                      : 'Your 3 Keyboard Blocks: if Main PCB hits 0 HP, you lose!'
                  }
                >
                  {[
                    {
                      tag: lang === 'id' ? 'KIRI' : 'LEFT',
                      val: playerBlocks.left,
                      max: playerBlocks.leftMax,
                      isPcb: false,
                      tip:
                        lang === 'id'
                          ? 'Blok Kiri (Jalur Atas)'
                          : 'Left Block (Top Lane)',
                    },
                    {
                      tag: lang === 'id' ? 'PCB UTAMA' : 'MAIN PCB',
                      val: playerBlocks.main,
                      max: playerBlocks.mainMax,
                      isPcb: true,
                      tip:
                        lang === 'id'
                          ? 'PCB Utama — Jantung keyboard (0 HP = Kalah!)'
                          : 'Main PCB — Core block (0 HP = Defeat!)',
                    },
                    {
                      tag: lang === 'id' ? 'KANAN' : 'RIGHT',
                      val: playerBlocks.right,
                      max: playerBlocks.rightMax,
                      isPcb: false,
                      tip:
                        lang === 'id'
                          ? 'Blok Kanan (Jalur Bawah)'
                          : 'Right Block (Bottom Lane)',
                    },
                  ].map((bar) => (
                    <div
                      key={bar.tag}
                      title={`${bar.tip}: ${bar.val}/${bar.max} HP`}
                      className={`space-y-0.5 rounded px-0.5 ${
                        bar.isPcb ? 'bg-[#12202E]/70 ring-1 ring-[#57DCE0]/30' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-0.5 font-mono-keeb text-[10px] xl:text-[10px] font-bold text-[#F4EBDD]/85 leading-none tabular-nums">
                        <span className="truncate">{bar.tag}</span>
                        <span>{bar.val}</span>
                      </div>
                      <TactileHpBar
                        val={bar.val}
                        max={bar.max}
                        baseColor="#57DCE0"
                        heightClass="h-3"
                        borderClass="border-2 border-[#181822]"
                        isMainPcb={bar.isPcb}
                        lang={lang}
                      />
                    </div>
                  ))}
                </div>
                {/* TAMENG Side Pod */}
                <div
                  title={
                    lang === 'id'
                      ? `Tameng (${playerGuard}/${playerGuardCap}): Menyerap serangan masuk sebelum HP berkurang`
                      : `Shield (${playerGuard}/${playerGuardCap}): Absorbs incoming damage before HP drops`
                  }
                  className="w-[56px] xl:w-[64px] shrink-0 rounded-lg border border-[#2D354C] bg-[#0E111B] p-1 space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-0.5 font-mono-keeb text-[10px] xl:text-[10px] font-bold text-[#8CCF8A] leading-none tabular-nums">
                    <span className="truncate">{lang === 'id' ? 'TAMENG' : 'SHIELD'}</span>
                    <span>{playerGuard}</span>
                  </div>
                  <TactileHpBar
                    val={playerGuard}
                    max={playerGuardCap}
                    baseColor="#8CCF8A"
                    heightClass="h-3"
                    borderClass="border-2 border-[#181822]"
                    isShield
                    lang={lang}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-0.5 shrink-0">
            <button
              type="button"
              onClick={onExecuteQuickbuy}
              disabled={!pinnedQuickbuy}
              title={
                pinnedQuickbuy
                  ? `${quickbuyLabel} ($${pinnedQuickbuy.price}) — TAB`
                  : lang === 'id'
                  ? 'Sematkan item di Bengkel untuk Quickbuy [TAB]'
                  : 'Pin an item in Workshop for [TAB] Quickbuy'
              }
              className={`inline-flex items-center gap-1 rounded-md border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold transition ${
                pinnedQuickbuy
                  ? quickbuyAffordable
                    ? 'bg-[#8CCF8A] text-[#181822] cursor-pointer animate-pulse'
                    : 'bg-[#292D3E] text-[#F5C84C] cursor-pointer'
                  : 'bg-[#141722] text-[#F4EBDD]/40 cursor-default'
              }`}
            >
              <Pin className="w-2.5 h-2.5" />
              <span className="max-w-[110px] truncate">
                {pinnedQuickbuy
                  ? `[TAB] ${quickbuyLabel} $${pinnedQuickbuy.price}`
                  : arenaText.tabEmpty}
              </span>
            </button>
            <div className="flex items-center gap-2 font-mono-keeb text-xs font-extrabold tabular-nums">
              <span
                className="rounded bg-[#2A2210] border border-[#F5C84C]/40 px-1.5 py-0.5 text-[#F5C84C]"
                title={lang === 'id' ? 'Dana Bengkel untuk belanja item' : 'Workshop Cash for buying upgrades'}
              >
                {lang === 'id' ? `$${matchCash} Dana` : `$${matchCash} Cash`}
              </span>
              <span
                className="text-[#57DCE0]"
                title={lang === 'id' ? 'Kecepatan mengetik saat ini (Words Per Minute)' : 'Current typing speed (Words Per Minute)'}
              >
                {liveWpm} WPM
              </span>
            </div>
          </div>
        </div>

        {/* Center Timer + Phase + Overtime + Controls */}
        <div className="lg:col-span-3 flex items-center justify-center gap-1 flex-nowrap min-w-0">
          <span
            className="rounded-lg border border-[#181822] bg-[#F5C84C] px-1.5 py-1 font-pixel text-[10px] xl:text-[10px] text-[#181822] whitespace-nowrap truncate max-w-[140px]"
            title={lang === 'id' ? 'Tahap / Ronde & Fase pertempuran saat ini' : 'Current Stage / Round & Combat Phase'}
          >
            {stageTitle} · {lang === 'id' ? `F${phase}` : `P${phase}`}
          </span>
          {isRanked && (
            <span
              className="hidden xl:inline-block rounded-lg border border-[#8CCF8A]/50 bg-[#15281F] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#8CCF8A] whitespace-nowrap shrink-0"
              title={
                lang === 'id'
                  ? 'Mode Ranked: 0% Efek Skin & Deskmat (Adil!)'
                  : 'Ranked Mode: 0% Skin & Deskmat Effects (Fair!)'
              }
            >
              {lang === 'id' ? '0% Efek' : '0% Fx'}
            </span>
          )}
          <div
            title={lang === 'id' ? 'Sisa waktu fase pertempuran' : 'Remaining phase combat timer'}
            className={`rounded-xl border-2 border-[#181822] px-2 py-0.5 font-pixel text-sm xl:text-base tabular-nums whitespace-nowrap shrink-0 ${
              timeLeft <= 15
                ? 'bg-[#FF5559] text-white animate-pulse'
                : 'bg-[#12141E] text-[#57DCE0]'
            }`}
          >
            00:{String(timeLeft).padStart(2, '0')}
          </div>
          {overtimeSpeedMult > 1 && (
            <span
              title={lang === 'id' ? 'Overtime: Paket melaju lebih cepat!' : 'Overtime: Packets move faster!'}
              className="rounded-lg border border-[#181822] bg-[#FF5559] px-1 py-0.5 font-pixel text-[10px] text-white whitespace-nowrap shrink-0 animate-pulse"
            >
              OT ×{overtimeSpeedMult.toFixed(1)}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? (lang === 'id' ? 'Nyalakan Suara' : 'Unmute Audio') : (lang === 'id' ? 'Bisukan Suara' : 'Mute Audio')}
            className="rounded-lg border-2 border-[#181822] bg-[#2F2F40] p-1.5 text-white cursor-pointer"
            aria-label="Toggle Sound"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#FF5559]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#8CCF8A]" />
            )}
          </button>
          <button
            type="button"
            onClick={onPause}
            title={lang === 'id' ? 'Jeda Pertarungan [ESC]' : 'Pause Duel [ESC]'}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-[#181822] bg-[#2F2F40] px-2 py-1 font-mono-keeb text-[11px] font-bold text-white cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5 text-[#F5C84C]" />
            <span>[ESC]</span>
          </button>
        </div>

        {/* P2 / Rival Squad Block Status + Mini-Keyboard Frame (KIRI | PCB UTAMA | KANAN) + TAMENG */}
        <div className="lg:col-span-4 flex items-center justify-end gap-2 min-w-0">
          {bossInfo && (
            <span
              title={bossInfo.description[lang]}
              className="rounded border border-[#181822] bg-[#3A2029] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#FF91B5] truncate shrink-0 max-w-[95px]"
            >
              {bossInfo.name[lang]}
            </span>
          )}
          <div className="min-w-0 flex-1 text-right space-y-0.5">
            <div className="flex items-center justify-end gap-1.5 min-w-0 whitespace-nowrap">
              {rivalCharacterName && (
                <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/65 truncate leading-none">
                  {rivalCharacterName} ·
                </div>
              )}
              <div className="font-pixel text-[10px] text-[#FF5559] truncate leading-tight">
                {is2v2 ? `${arenaText.teamCoral} · ${rivalName} & ${rival2Name}` : rivalName}
              </div>
            </div>
            <div className="flex items-stretch gap-1 pt-0.5">
              {/* 3-Block Rival Mini-Keyboard Frame */}
              <div
                className="flex-1 grid grid-cols-3 gap-1 rounded-lg border border-[#3B262D] bg-[#0E111B] p-1 text-left"
                title={
                  lang === 'id'
                    ? 'Status 3 Blok Keyboard Lawan: hancurkan PCB Utama lawan untuk menang!'
                    : 'Rival 3 Keyboard Blocks: destroy Rival Main PCB to win!'
                }
              >
                {[
                  {
                    tag: lang === 'id' ? 'KIRI' : 'LEFT',
                    val: rivalBlocks.left,
                    max: rivalBlocks.leftMax,
                    isPcb: false,
                    tip: lang === 'id' ? 'Blok Kiri Lawan' : 'Rival Left Block',
                  },
                  {
                    tag: lang === 'id' ? 'PCB UTAMA' : 'MAIN PCB',
                    val: rivalBlocks.main,
                    max: rivalBlocks.mainMax,
                    isPcb: true,
                    tip: lang === 'id' ? 'PCB Utama Lawan (0 HP = Lawan Kalah)' : 'Rival Main PCB (0 HP = Rival KO)',
                  },
                  {
                    tag: lang === 'id' ? 'KANAN' : 'RIGHT',
                    val: rivalBlocks.right,
                    max: rivalBlocks.rightMax,
                    isPcb: false,
                    tip: lang === 'id' ? 'Blok Kanan Lawan' : 'Rival Right Block',
                  },
                ].map((bar) => (
                  <div
                    key={bar.tag}
                    title={`${bar.tip}: ${bar.val}/${bar.max} HP`}
                    className={`space-y-0.5 rounded px-0.5 ${
                      bar.isPcb ? 'bg-[#2A141A]/70 ring-1 ring-[#FF5559]/35' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-0.5 font-mono-keeb text-[10px] xl:text-[10px] font-bold text-[#F4EBDD]/85 leading-none tabular-nums">
                      <span className="truncate">{bar.tag}</span>
                      <span>{bar.val}</span>
                    </div>
                    <TactileHpBar
                      val={bar.val}
                      max={bar.max}
                      baseColor="#FF5559"
                      heightClass="h-3"
                      borderClass="border-2 border-[#181822]"
                      isMainPcb={bar.isPcb}
                      lang={lang}
                    />
                  </div>
                ))}
              </div>
              {/* Rival TAMENG Pod */}
              <div
                title={
                  lang === 'id'
                    ? `Tameng Lawan (${rivalGuard}/${rivalGuardCap}): menyerap kerusakan sebelum HP lawan berkurang`
                    : `Rival Shield (${rivalGuard}/${rivalGuardCap}): absorbs incoming damage before Rival HP drops`
                }
                className="w-[56px] xl:w-[64px] shrink-0 rounded-lg border border-[#3B262D] bg-[#0E111B] p-1 space-y-0.5 text-left"
              >
                <div className="flex items-center justify-between gap-0.5 font-mono-keeb text-[10px] xl:text-[10px] font-bold text-[#F5C84C] leading-none tabular-nums">
                  <span className="truncate">{lang === 'id' ? 'TAMENG' : 'SHIELD'}</span>
                  <span>{rivalGuard}</span>
                </div>
                <TactileHpBar
                  val={rivalGuard}
                  max={rivalGuardCap}
                  baseColor="#F5C84C"
                  heightClass="h-3"
                  borderClass="border-2 border-[#181822]"
                  isShield
                  lang={lang}
                />
              </div>
            </div>
          </div>
          <AvatarWithFrame
            avatarId={rivalAvatarId || 'penguin_king'}
            customPhotoUrl={rivalCustomAvatarDataUrl}
            frameId={rivalAvatarFrameId}
            bgColor={rivalAvatarBgColor}
            rankPoints={rivalRankPoints}
            size={34}
          />
        </div>
      </header>

      {lanReconnectNotice && (
        <div className="shrink-0 w-full max-w-[1360px] mx-auto rounded-xl border-2 border-[#F5C84C] bg-[#382714] px-3 py-1.5 flex items-center justify-between gap-2 text-xs font-mono-keeb font-bold text-[#F5C84C] animate-pulse">
          <span>
            {lang === 'id'
              ? `JEDA OTOMATIS: ${lanReconnectNotice.playerName} terputus — menunggu sambung ulang (${lanReconnectNotice.secondsLeft}d)...`
              : `AUTO-PAUSED: ${lanReconnectNotice.playerName} disconnected — waiting reconnect (${lanReconnectNotice.secondsLeft}s)...`}
          </span>
          <span className="font-pixel text-[10px]">
            {lang === 'id' ? 'JEDA SINKRON' : 'SYNC PAUSE'}
          </span>
        </div>
      )}

      {showViewportNotice && !isTouchDevice && (
        <div className="shrink-0 w-full max-w-[1360px] mx-auto rounded-xl border-2 border-[#181822] bg-[#2D2414] px-3 py-1 flex items-center justify-between gap-2 text-[11px] font-mono-keeb text-[#F5C84C]">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Monitor className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'id'
                ? 'Layar sempit terdeteksi (<900px). Untuk tampilan arena terbaik, lebarkan jendela atau gunakan layar desktop.'
                : 'Narrow viewport (<900px) detected. Widen window or switch to desktop for best visibility.'}
            </span>
          </span>
          <button
            type="button"
            onClick={onDismissViewportNotice}
            className="rounded border border-[#F5C84C]/40 px-1.5 py-0.5 text-[10px] hover:bg-[#3F331C] cursor-pointer shrink-0"
            aria-label="Dismiss notice"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </>
  );
};
