import React, { useEffect, useRef } from 'react';
import { Coins, Flame, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { SiegeLaneId } from '../../engine/rivalAI';
import { ARENA_I18N } from '../../data/i18n';
import {
  ActiveDisruption,
  KeyboardShapeId,
  KeyboardSkin,
  LAN_EMOTES,
  Language,
} from '../../types/game';
import { CatPawSprite, MascotPixel, ProjectilePixelArt } from '../BrandAndVfxAssets';
import { KeyboardBlocksHp } from '../KeyboardVisual';
import {
  ActiveEmoteBubble,
  ActiveUltSweepBeam,
  ComboShatterEvent,
  CounterSiegeProjectile,
  DamageBreakdownToast,
  EnemySiegePacket,
  KeyLaserBeam,
  LANE_LABEL,
  LANE_ORDER,
  SuperFlashBannerData,
} from './arenaTypes';
import { UltimateVfxOverlay } from './UltimateVfxOverlay';

interface BattleTrackStageProps {
  lang: Language;
  is2v2: boolean;
  playerShape: KeyboardShapeId;
  rivalShape?: KeyboardShapeId;
  skin: KeyboardSkin;
  playerBlocks: KeyboardBlocksHp;
  rivalBlocks: KeyboardBlocksHp;
  enemyPackets: EnemySiegePacket[];
  counterShots: CounterSiegeProjectile[];
  activeDisruptions: ActiveDisruption[];
  matchingPacketIds: Set<string>;
  hasTypedPrefix?: boolean;
  popTargetId: string | null;
  squashedId: string | null;
  lampDimmed: boolean;
  stageBannerText: string | null;
  duoOverclockActive: boolean;
  streakBanner: { text: string; tier: number } | null;
  streakPulseActive: boolean;
  stageHitFlash: boolean;
  damageBreakdown: DamageBreakdownToast | null;
  keyLasers: KeyLaserBeam[];
  cleanStreak: number;
  comboShatter?: ComboShatterEvent | null;
  comboColdShatter?: boolean;
  catPawLane?: SiegeLaneId | null;
  activeEmotes?: ActiveEmoteBubble[];
  superFlashBanner?: SuperFlashBannerData | null;
  activeUltSweep?: ActiveUltSweepBeam | null;
  cleanSweepCallout?: string | null;
  timeLeft?: number;
  readyCountdownText?: string | null;
  shopTransitionBanner?: string | null;
  stageContainerRef: React.RefObject<HTMLDivElement | null>;
  packetNodeRefs: React.MutableRefObject<Map<string, HTMLDivElement>>;
  shotNodeRefs: React.MutableRefObject<Map<string, HTMLDivElement>>;
  trackWidthsRef: React.MutableRefObject<Record<SiegeLaneId, number>>;
  trackHeightsRef: React.MutableRefObject<Record<SiegeLaneId, number>>;
  packetWidthsRef: React.MutableRefObject<Map<string, number>>;
  packetHeightsRef: React.MutableRefObject<Map<string, number>>;
  renderHighlightedWord: (
    word: string,
    isActiveMatch: boolean,
    opts?: {
      blindIndices?: number[];
      jamMaskIdx?: number;
      showPrefixLen?: number;
      spawnedAt?: number;
    }
  ) => React.ReactNode;
}

export function computePacketXPx(progress: number, trackW: number, cardW: number): number {
  const clampedProg = Math.min(1.0, Math.max(-0.04, progress));
  const minLeft = 8;
  const maxRight = Math.max(16, trackW - cardW - 8);
  const xPx = minLeft + (1 - clampedProg) * (maxRight - minLeft);
  return Math.max(minLeft, Math.min(maxRight, xPx));
}

export function computePacketYPx(progress: number, trackH: number, cardH: number): number {
  const clampedProg = Math.min(1.0, Math.max(-0.04, progress));
  const centerY = (0.16 + clampedProg * 0.68) * trackH;
  const maxBottom = Math.max(8, trackH - cardH - 8);
  return Math.max(8, Math.min(maxBottom, centerY - cardH / 2));
}

export function computeShotXPx(progress: number, trackW: number): number {
  const clampedProg = Math.min(1.0, Math.max(0, progress));
  const minLeft = 8;
  const maxRight = Math.max(16, trackW - 76 - 8);
  return Math.min(maxRight, Math.max(minLeft, minLeft + clampedProg * (maxRight - minLeft)));
}

export function computeShotYPx(progress: number, trackH: number): number {
  return Math.min(Math.max(8, trackH - 36), Math.max(8, (0.86 - progress * 0.74) * trackH));
}

export const BattleTrackStage: React.FC<BattleTrackStageProps> = ({
  lang,
  is2v2,
  playerShape,
  skin,
  playerBlocks,
  rivalBlocks,
  enemyPackets,
  counterShots,
  activeDisruptions,
  matchingPacketIds,
  hasTypedPrefix = false,
  popTargetId,
  squashedId,
  lampDimmed,
  stageBannerText,
  duoOverclockActive,
  streakBanner,
  streakPulseActive,
  stageHitFlash,
  damageBreakdown,
  keyLasers,
  cleanStreak,
  comboShatter = null,
  comboColdShatter = false,
  catPawLane = null,
  activeEmotes = [],
  superFlashBanner = null,
  activeUltSweep = null,
  cleanSweepCallout = null,
  timeLeft,
  readyCountdownText = null,
  shopTransitionBanner = null,
  stageContainerRef,
  packetNodeRefs,
  shotNodeRefs,
  trackWidthsRef,
  trackHeightsRef,
  packetWidthsRef,
  packetHeightsRef,
  renderHighlightedWord,
}) => {
  const trackRefs = useRef<Record<SiegeLaneId, HTMLDivElement | null>>({
    left: null,
    main: null,
    right: null,
  });

  useEffect(() => {
    const syncAll = () => {
      for (const lane of LANE_ORDER) {
        const el = trackRefs.current[lane];
        if (el) {
          if (el.clientWidth > 0) trackWidthsRef.current[lane] = el.clientWidth;
          if (el.clientHeight > 0) trackHeightsRef.current[lane] = el.clientHeight;
        }
      }
      packetNodeRefs.current.forEach((node, id) => {
        if (node) {
          if (node.offsetWidth > 0) packetWidthsRef.current.set(id, node.offsetWidth);
          if (node.offsetHeight > 0) packetHeightsRef.current.set(id, node.offsetHeight);
        }
      });
    };
    syncAll();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncAll);
    for (const lane of LANE_ORDER) {
      const el = trackRefs.current[lane];
      if (el) ro.observe(el);
    }
    return () => ro.disconnect();
  }, [
    enemyPackets.length,
    packetHeightsRef,
    packetNodeRefs,
    packetWidthsRef,
    trackHeightsRef,
    trackWidthsRef,
  ]);

  const vfxTrailLabel = skin.vfx.trailStyle.toUpperCase();
  const feverClass = comboColdShatter
    ? 'ring-2 ring-slate-500/60 saturate-50'
    : cleanStreak >= 10
    ? 'fever-edge-rainbow ring-2 ring-[#F5C84C]'
    : cleanStreak >= 6
    ? 'fever-edge-membara ring-2 ring-[#FF9159]'
    : cleanStreak >= 3
    ? 'fever-edge-5x ring-1 ring-[#F5C84C]/60'
    : '';

  const arenaText = ARENA_I18N[lang];
  const comboTierLabel =
    cleanStreak >= 10
      ? lang === 'id'
        ? 'DEWA KETIK!'
        : 'TYPING GOD!'
      : cleanStreak >= 6
      ? lang === 'id'
        ? 'MEMBARA! +20% JRS'
        : 'BLAZING! +20% ULT'
      : cleanStreak >= 3
      ? lang === 'id'
        ? 'HANGAT!'
        : 'WARMING UP!'
      : arenaText.comboWord;

  return (
    <div
      ref={stageContainerRef}
      className={`relative flex-1 min-h-0 flex flex-col gap-1 sm:gap-2 rounded-xl sm:rounded-2xl transition-all duration-300 ${feverClass} ${
        streakPulseActive ? 'animate-streak-pulse ring-2 ring-[#F5C84C]' : ''
      } ${stageHitFlash ? 'brightness-125' : ''}`}
    >
      {/* Escalating Combo Stage Corner Widget + 450ms Corner-Only Combo Shatter */}
      {(cleanStreak >= 1 || comboShatter) && (
        <div className="pointer-events-none absolute top-2 right-2.5 z-40 flex items-center gap-1.5">
          {comboShatter ? (
            <div key={comboShatter.id} className="relative flex items-center justify-center">
              <div className="animate-combo-shatter-left rounded-l-lg border-2 border-r-0 border-[#181822] bg-[#2B1822]/95 px-2 py-0.5 font-pixel text-[10px] text-[#FF5559] shadow-lg">
                {comboShatter.count}x
              </div>
              <div className="animate-combo-shatter-right rounded-r-lg border-2 border-l-0 border-[#181822] bg-[#1E2333]/95 px-2 py-0.5 font-pixel text-[10px] text-[#94A3B8] shadow-lg">
                {arenaText.comboBroken}
              </div>
              {[
                { x: '-14px', y: '18px', r: '-85deg', c: '#FF5559' },
                { x: '14px', y: '20px', r: '95deg', c: '#94A3B8' },
                { x: '-6px', y: '24px', r: '-130deg', c: '#F5C84C' },
                { x: '8px', y: '22px', r: '75deg', c: '#FF5559' },
              ].map((sh, i) => (
                <span
                  key={i}
                  style={
                    {
                      backgroundColor: sh.c,
                      '--shard-x': sh.x,
                      '--shard-y': sh.y,
                      '--shard-r': sh.r,
                    } as React.CSSProperties
                  }
                  className="animate-combo-shard absolute top-1/2 left-1/2 w-1.5 h-1.5 rotate-45 border border-[#181822]"
                />
              ))}
            </div>
          ) : cleanStreak >= 10 ? (
            <div className="relative -rotate-2 rounded-xl border-[3px] border-[#181822] bg-gradient-to-r from-[#F5C84C] via-[#FF91B5] to-[#57DCE0] px-3 py-1 shadow-[0_0_22px_rgba(245,200,76,0.65),3px_3px_0_#181822]">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#181822] shrink-0" />
                <span className="font-pixel text-sm text-[#181822] tabular-nums">
                  ×{cleanStreak} {arenaText.comboWord}
                </span>
              </div>
              <div className="font-pixel text-[8px] text-[#181822] text-right tracking-wider">
                {comboTierLabel}
              </div>
            </div>
          ) : cleanStreak >= 6 ? (
            <div className="relative -rotate-3 rounded-xl border-[3px] border-[#181822] bg-gradient-to-r from-[#FF7A33] to-[#F5C84C] px-3 py-1 shadow-[0_0_18px_rgba(255,122,51,0.55),3px_3px_0_#181822]">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#181822] shrink-0" />
                <span className="font-pixel text-sm text-[#181822] tabular-nums">
                  ×{cleanStreak} {arenaText.comboWord}
                </span>
              </div>
              <div className="font-pixel text-[8px] text-[#181822] text-right">
                {comboTierLabel}
              </div>
            </div>
          ) : cleanStreak >= 3 ? (
            <div className="relative rounded-xl border-2 border-[#181822] bg-[#3B2E12]/95 px-2.5 py-1 shadow-[0_0_12px_rgba(245,200,76,0.4)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5C84C] animate-ping" />
              <span className="font-pixel text-xs text-[#F5C84C] tabular-nums">
                ×{cleanStreak}
              </span>
              <span className="font-pixel text-[8px] text-[#FF9159]">{comboTierLabel}</span>
            </div>
          ) : (
            <div className="rounded-lg border-2 border-[#181822] bg-[#132930]/95 px-2 py-0.5 flex items-center gap-1">
              <span className="font-pixel text-[11px] text-[#57DCE0] tabular-nums">
                ×{cleanStreak}
              </span>
              <span className="font-pixel text-[8px] text-[#57DCE0]/80">{comboTierLabel}</span>
            </div>
          )}
        </div>
      )}

      {/* 120ms Keycap-to-Packet Pixel Laser Beam Overlay */}
      {keyLasers.length > 0 && (
        <svg
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {keyLasers.map((beam) => (
            <g key={beam.id} className="animate-key-laser">
              <line
                x1={beam.x1}
                y1={beam.y1}
                x2={beam.x2}
                y2={beam.y2}
                stroke={beam.color}
                strokeWidth={7}
                strokeOpacity={0.34}
                strokeLinecap="round"
              />
              <line
                x1={beam.x1}
                y1={beam.y1}
                x2={beam.x2}
                y2={beam.y2}
                stroke={beam.color}
                strokeWidth={2.5}
                strokeDasharray="8 4"
                strokeLinecap="round"
              />
              <circle cx={beam.x2} cy={beam.y2} r={5} fill="#FFFFFF" opacity={0.95} />
              <circle
                cx={beam.x2}
                cy={beam.y2}
                r={10}
                fill="none"
                stroke={beam.color}
                strokeWidth={2.2}
                style={{ transformOrigin: `${beam.x2}px ${beam.y2}px` }}
                className="animate-laser-ripple"
              />
            </g>
          ))}
        </svg>
      )}

      {(stageBannerText ||
        duoOverclockActive ||
        streakBanner ||
        (typeof timeLeft === 'number' &&
          timeLeft <= 10 &&
          timeLeft >= 1 &&
          !readyCountdownText &&
          !shopTransitionBanner)) &&
        !shopTransitionBanner && (
          <div className="pointer-events-none absolute top-1.5 inset-x-3 z-40 flex flex-col items-center gap-1">
            {stageBannerText && (
              <div className="rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-4 py-1 font-pixel text-xs text-[#181822] keeb-shadow animate-bounce">
                {stageBannerText}
              </div>
            )}
            {typeof timeLeft === 'number' &&
              timeLeft <= 10 &&
              timeLeft >= 1 &&
              !readyCountdownText && (
                <div className="w-full max-w-[340px] relative overflow-hidden rounded-lg border-2 border-[#181822] bg-[#1D1418]/92 px-2.5 py-0.5 flex items-center justify-between gap-2 shadow">
                  <div
                    className="absolute inset-y-0 left-0 transition-[width] duration-700 ease-linear opacity-35"
                    style={{
                      width: `${Math.max(0, Math.min(100, (timeLeft / 10) * 100))}%`,
                      backgroundColor: timeLeft <= 5 ? '#FF5559' : '#F5C84C',
                    }}
                  />
                  <span
                    className={`relative z-10 font-pixel text-[8px] sm:text-[9px] tracking-wide whitespace-nowrap ${
                      timeLeft <= 5 ? 'text-[#FF5559] animate-pulse' : 'text-[#F5C84C]'
                    }`}
                  >
                    {lang === 'id' ? '⏱️ 10 DETIK TERAKHIR!' : '⏱️ FINAL 10 SECONDS!'}
                  </span>
                  <span
                    className={`relative z-10 font-pixel text-[9px] sm:text-[10px] tabular-nums ${
                      timeLeft <= 5 ? 'text-white' : 'text-[#F5C84C]'
                    }`}
                  >
                    {timeLeft}s
                  </span>
                </div>
              )}
            {duoOverclockActive && (
              <div className="rounded-xl border-2 border-[#F5C84C] bg-[#3D2D0F]/95 px-3 py-0.5 flex items-center justify-center gap-2 text-[#F5C84C] shadow animate-pulse">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span className="font-pixel text-[9px] sm:text-[10px] whitespace-nowrap">
                  {lang === 'id'
                    ? 'OVERCLOCK DUO! (+25% KERUSAKAN TIM)'
                    : 'DUO OVERCLOCK! (+25% TEAM DAMAGE)'}
                </span>
              </div>
            )}
            {streakBanner && (
              <div className="rounded-xl border-2 border-[#F5C84C] bg-gradient-to-r from-[#2A2010]/95 via-[#4A3512]/95 to-[#2A2010]/95 px-3 py-0.5 flex items-center justify-center gap-2 text-[#F5C84C] shadow animate-bounce">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span className="font-pixel text-[9px] sm:text-[10px] tracking-wide whitespace-nowrap">
                  {streakBanner.text}
                </span>
              </div>
            )}
          </div>
        )}

      {/* Large Translucent Watermark Countdown (5..1) Behind Packet Cards */}
      {typeof timeLeft === 'number' &&
        timeLeft <= 5 &&
        timeLeft >= 1 &&
        !readyCountdownText &&
        !shopTransitionBanner && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          >
            <span
              key={`wm_${timeLeft}`}
              className="font-pixel text-[76px] sm:text-[112px] text-[#FF5559] opacity-25 select-none animate-pulse drop-shadow-[0_4px_0_#181822]"
            >
              {timeLeft}
            </span>
          </div>
        )}

      {/* Seamless Shop Transition Overlay Banner */}
      {shopTransitionBanner && (
        <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-[#0C0E16]/45 backdrop-blur-[1px] px-3">
          <div className="animate-shop-enter rounded-2xl border-[3px] border-[#F5C84C] bg-[#161925]/95 px-5 py-3 text-center shadow-[0_0_26px_rgba(245,200,76,0.45),4px_4px_0_#181822]">
            <div className="font-pixel text-xs sm:text-sm text-[#F5C84C] tracking-wide">
              {shopTransitionBanner}
            </div>
          </div>
        </div>
      )}

      {/* Stage / Phase Entry Ready Countdown (3.. 2.. 1.. KETIK!) */}
      {readyCountdownText && (
        <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/35 px-3">
          <div
            key={`rc_${readyCountdownText}`}
            className={`animate-shop-enter rounded-2xl border-[3px] border-[#181822] px-6 py-3 keeb-shadow-lg text-center ${
              readyCountdownText === 'KETIK!' || readyCountdownText === 'TYPE!'
                ? 'bg-[#8CCF8A] text-[#181822]'
                : 'bg-[#161925]/95 text-[#57DCE0]'
            }`}
          >
            <div className="font-pixel text-2xl sm:text-4xl tracking-wider">
              {readyCountdownText === 'KETIK!' || readyCountdownText === 'TYPE!'
                ? `⚡ ${readyCountdownText}`
                : readyCountdownText}
            </div>
          </div>
        </div>
      )}

      {/* 1.4s Fighting-Game Super Flash Caster Banner */}
      {superFlashBanner && (
        <div
          key={superFlashBanner.id}
          className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-50 w-[min(94%,460px)]"
        >
          <div
            className="animate-ult-banner rounded-2xl border-[3px] border-[#181822] bg-[#141724]/95 px-3.5 py-2 shadow-2xl flex items-center gap-3"
            style={{
              borderColor: superFlashBanner.isDuo ? '#F5C84C' : superFlashBanner.teamColor,
              boxShadow: `0 0 24px ${superFlashBanner.teamColor}66, 4px 4px 0 #181822`,
            }}
          >
            <div
              className="w-10 h-10 rounded-xl border-2 border-[#181822] flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${superFlashBanner.teamColor}26` }}
            >
              <MascotPixel variant={superFlashBanner.variant} size={32} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="rounded px-1.5 py-0.5 font-pixel text-[8px] text-[#181822] font-extrabold"
                  style={{ backgroundColor: superFlashBanner.teamColor }}
                >
                  {superFlashBanner.casterTag}
                </span>
                <span className="font-mono-keeb text-xs font-extrabold text-white truncate">
                  {superFlashBanner.casterName}
                </span>
                {superFlashBanner.isDuo && (
                  <span className="rounded bg-[#F5C84C] px-1.5 py-0.5 font-pixel text-[8px] text-[#181822]">
                    DUO ×1.25
                  </span>
                )}
              </div>
              <div
                className="font-pixel text-xs sm:text-sm tracking-wide mt-0.5 flex items-center gap-2 min-w-0"
                style={{ color: superFlashBanner.isDuo ? '#F5C84C' : superFlashBanner.teamColor }}
              >
                <span className="truncate">⚡ {superFlashBanner.signatureName}</span>
                <span className="ml-auto shrink-0 text-[10px] sm:text-xs opacity-95">
                  {superFlashBanner.team === 'rival' ? '◄◄◄' : '►►►'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 720ms 60fps Canvas Character x Skin Ultimate VFX Overlay */}
      <UltimateVfxOverlay beam={activeUltSweep} lang={lang} />

      {/* SAPU BERSIH! Callout after 380ms sweep */}
      {cleanSweepCallout && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 rounded-2xl border-[3px] border-[#181822] bg-[#F5C84C] px-5 py-2 font-pixel text-sm sm:text-base text-[#181822] keeb-shadow-lg animate-bounce">
          ⚡ {cleanSweepCallout}
        </div>
      )}

      {/* Quick Cat Emote Bubbles (LAN F1-F4) */}
      {activeEmotes.length > 0 && (
        <div className="pointer-events-none absolute top-2 inset-x-3 z-40 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1">
            {activeEmotes
              .filter((em) => em.side === 'player')
              .map((em) => {
                const def = LAN_EMOTES.find((d) => d.id === em.emoteId) || LAN_EMOTES[0];
                return (
                  <div
                    key={em.id}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#161925]/95 px-2.5 py-1 shadow-lg animate-bounce"
                    style={{ borderColor: def.color }}
                  >
                    <MascotPixel
                      variant={def.variant === 'cat_stretch' ? 'cat_cool' : def.variant}
                      size={22}
                    />
                    <span className="font-pixel text-[9px]" style={{ color: def.color }}>
                      {em.senderName}: {def.label[lang]}
                    </span>
                  </div>
                );
              })}
          </div>
          <div className="flex flex-col items-end gap-1">
            {activeEmotes
              .filter((em) => em.side === 'rival')
              .map((em) => {
                const def = LAN_EMOTES.find((d) => d.id === em.emoteId) || LAN_EMOTES[0];
                return (
                  <div
                    key={em.id}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#161925]/95 px-2.5 py-1 shadow-lg animate-bounce"
                    style={{ borderColor: def.color }}
                  >
                    <MascotPixel
                      variant={def.variant === 'cat_stretch' ? 'cat_cool' : def.variant}
                      size={22}
                    />
                    <span className="font-pixel text-[9px]" style={{ color: def.color }}>
                      {em.senderName}: {def.label[lang]}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 1s Damage Breakdown Tag */}
      {damageBreakdown && (
        <div
          key={damageBreakdown.id}
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-40 rounded-xl border-2 border-[#181822] bg-[#121622]/95 px-3 py-1 font-mono-keeb text-[11px] font-extrabold shadow-lg flex items-center gap-1.5 whitespace-nowrap"
          style={{ borderColor: damageBreakdown.color }}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: damageBreakdown.color }} />
          <span className="text-white">{damageBreakdown.word}:</span>
          <span className="text-[#57DCE0]">{damageBreakdown.baseChips}</span>
          <span className="text-[#F4EBDD]/60">×</span>
          <span className="text-[#F5C84C]">{damageBreakdown.mult.toFixed(1)}×</span>
          {damageBreakdown.speedBonus > 0 && (
            <span className="text-[#8CCF8A]">+{damageBreakdown.speedBonus}</span>
          )}
          <span className="text-[#F4EBDD]/60">=</span>
          <span style={{ color: damageBreakdown.color }}>{damageBreakdown.finalDamage} DMG</span>
          {damageBreakdown.sourceTag && (
            <span className="text-[#F5C84C]">· {damageBreakdown.sourceTag}</span>
          )}
          <span className="text-[10px] text-[#F4EBDD]/60">({damageBreakdown.wpm} WPM)</span>
        </div>
      )}

      {/* Top status banners rendered via absolute overlay above to prevent track shifts */}

      <div className="flex-1 min-h-0 flex flex-col gap-1 sm:gap-2">
        {LANE_ORDER.map((lane) => {
          const rowPackets = enemyPackets.filter((p) => p.lane === lane);
          const rowShots = counterShots.filter((c) => c.lane === lane);
          const pHp =
            lane === 'left'
              ? playerBlocks.left
              : lane === 'right'
              ? playerBlocks.right
              : playerBlocks.main;
          const pMax =
            lane === 'left'
              ? playerBlocks.leftMax
              : lane === 'right'
              ? playerBlocks.rightMax
              : playerBlocks.mainMax;
          const rHp =
            lane === 'left'
              ? rivalBlocks.left
              : lane === 'right'
              ? rivalBlocks.right
              : rivalBlocks.main;
          const rMax =
            lane === 'left'
              ? rivalBlocks.leftMax
              : lane === 'right'
              ? rivalBlocks.rightMax
              : rivalBlocks.mainMax;
          const maxLaneProgress = rowPackets.reduce(
            (max, p) => (p.kind === 'gold_keycap' ? max : Math.max(max, p.progress)),
            0
          );
          const dangerTier: 'cool' | 'amber' | 'critical' =
            maxLaneProgress >= 0.75 ? 'critical' : maxLaneProgress >= 0.5 ? 'amber' : 'cool';
          const hasCritical = dangerTier === 'critical';

          const trackLabel = is2v2
            ? lane === 'left'
              ? arenaText.yourLane
              : lane === 'right'
              ? arenaText.partnerLane
              : arenaText.teamCenterPcb(pHp)
            : LANE_LABEL[lane][lang];

          const trackW = trackWidthsRef.current[lane] || 680;
          const railTintClass =
            dangerTier === 'critical'
              ? 'border-[#FF5559] bg-[#2D161E]/92'
              : dangerTier === 'amber'
              ? 'border-[#F5C84C]/85 bg-[#231E18]/92'
              : 'border-[#25324B] bg-[#111520]/94';

          const rowIdentityBorder = is2v2
            ? lane === 'left'
              ? 'border-[#57DCE0]/85 bg-[#121F28]/92'
              : lane === 'right'
              ? 'border-[#8CCF8A]/85 bg-[#12241E]/92'
              : 'border-[#F5C84C]/80 bg-[#1B1B28]/92'
            : hasCritical
            ? 'border-[#FF5559] bg-[#2D1A22]/90'
            : dangerTier === 'amber'
            ? 'border-[#F5C84C]/75 bg-[#211E1A]/90'
            : 'border-[#181822] bg-[#161925]/92';

          return (
            <div
              key={lane}
              className={`relative flex-1 min-h-[56px] sm:min-h-[78px] rounded-xl sm:rounded-2xl border-2 sm:border-[3px] ${rowIdentityBorder} px-1.5 sm:px-2.5 py-1 sm:py-1.5 flex flex-col justify-between overflow-hidden transition-colors duration-200`}
            >
              {/* Horizontal Side-vs-Side Track Header */}
              <div className="relative z-10 flex items-center justify-between gap-1.5 sm:gap-2 text-[9px] sm:text-[11px] font-mono-keeb whitespace-nowrap">
                <span
                  className={`rounded px-1.5 sm:px-2 py-0.5 font-extrabold whitespace-nowrap ${
                    is2v2
                      ? lane === 'left'
                        ? 'bg-[#123444] text-[#57DCE0] border border-[#57DCE0]/60'
                        : lane === 'right'
                        ? 'bg-[#163628] text-[#8CCF8A] border border-[#8CCF8A]/60'
                        : 'bg-gradient-to-r from-[#123444] to-[#163628] text-[#F4EBDD] border border-[#57DCE0]/50'
                      : pHp <= 0
                      ? 'bg-[#3A2025] text-[#FF5559]'
                      : pHp < pMax * 0.35
                      ? 'bg-[#402820] text-[#F5C84C]'
                      : 'bg-[#1D3228] text-[#8CCF8A]'
                  }`}
                >
                  {is2v2 && lane === 'main' ? trackLabel : `${trackLabel}: ${pHp}/${pMax}`}
                </span>

                {catPawLane === lane ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181822] bg-[#3B261C] px-2 sm:px-2.5 py-0.5 font-pixel text-[8px] sm:text-[9px] text-[#FF9159] shadow animate-pulse">
                    <CatPawSprite size={20} />
                    <span>
                      {lang === 'id'
                        ? 'CAKAR MEONG! SELESAIKAN 1 KATA!'
                        : 'CAT PAW! CLEAR 1 WORD!'}
                    </span>
                  </span>
                ) : (
                  <span
                    className={`font-pixel text-[9px] hidden sm:inline ${
                      dangerTier === 'critical'
                        ? 'text-[#FF5559] animate-pulse'
                        : dangerTier === 'amber'
                        ? 'text-[#F5C84C]'
                        : 'text-[#F4EBDD]/55'
                    }`}
                  >
                    {rowPackets.length === 0
                      ? lang === 'id'
                        ? 'JALUR AMAN'
                        : 'CLEAR TRACK'
                      : dangerTier === 'critical'
                      ? arenaText.criticalParry
                      : `${rowPackets.length} ${lang === 'id' ? 'PAKET MASUK' : 'INCOMING'}`}
                  </span>
                )}

                <span
                  className={`rounded px-1.5 sm:px-2 py-0.5 font-extrabold whitespace-nowrap ${
                    rHp <= 0 ? 'bg-[#382329] text-[#FF5559]' : 'bg-[#252A3A] text-[#F4EBDD]/85'
                  }`}
                >
                  {is2v2
                    ? lang === 'id'
                      ? 'Tim Lawan'
                      : 'Rivals'
                    : lang === 'id'
                    ? 'Lawan'
                    : 'Rival'}
                  : {rHp}/{rMax}
                </span>
              </div>

              {/* Animated PCB Conveyor Rail Canvas */}
              <div
                ref={(el) => {
                  trackRefs.current[lane] = el;
                  if (el) {
                    if (el.clientWidth > 0) trackWidthsRef.current[lane] = el.clientWidth;
                    if (el.clientHeight > 0) trackHeightsRef.current[lane] = el.clientHeight;
                  }
                }}
                className={`relative flex-1 min-h-[42px] sm:min-h-[60px] mt-0.5 sm:mt-1 rounded-lg sm:rounded-xl border sm:border-2 ${railTintClass} overflow-hidden transition-colors duration-200`}
              >
                {/* Copper PCB Edge Trace Lines */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-1 h-[1.5px] ${
                    dangerTier === 'critical'
                      ? 'bg-[#FF5559]/55'
                      : dangerTier === 'amber'
                      ? 'bg-[#F5C84C]/45'
                      : 'bg-[#57DCE0]/30'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-1 h-[1.5px] ${
                    dangerTier === 'critical'
                      ? 'bg-[#FF5559]/55'
                      : dangerTier === 'amber'
                      ? 'bg-[#F5C84C]/45'
                      : 'bg-[#57DCE0]/30'
                  }`}
                />

                {/* Lamp Flicker Boss: dims backdrop while keeping z-20 packet pills bright */}
                {lampDimmed && (
                  <div className="pointer-events-none absolute inset-0 z-15 bg-black/82 transition-opacity duration-150" />
                )}

                {/* Left Defense Shield Gate + 25% Critical Parry Zone */}
                <div
                  className={`absolute inset-y-0 left-0 w-[25%] pointer-events-none flex flex-col justify-between py-1 pl-2.5 pr-1 border-r-2 ${
                    hasCritical
                      ? 'hazard-stripes-crimson border-[#FF5559] animate-pulse'
                      : 'bg-[#8CCF8A]/10 border-[#8CCF8A]/45'
                  }`}
                >
                  {/* Glowing Vertical Shield Gate Anchor */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1.5 ${
                      hasCritical
                        ? 'bg-[#FF5559] shadow-[0_0_12px_rgba(255,85,89,0.85)]'
                        : 'bg-[#57DCE0] shadow-[0_0_12px_rgba(87,220,224,0.75)]'
                    }`}
                  />
                  <span
                    className={`font-pixel text-[6.5px] sm:text-[7px] leading-none tracking-wide ${
                      hasCritical ? 'text-[#FF9159]' : 'text-[#57DCE0]/85'
                    }`}
                  >
                    {LANE_LABEL[lane][lang]}
                  </span>
                  <span
                    className={`font-pixel text-[6.5px] sm:text-[7px] leading-none ${
                      hasCritical ? 'text-[#FF5559]' : 'text-[#8CCF8A]/85'
                    }`}
                  >
                    {hasCritical
                      ? arenaText.criticalParry
                      : lang === 'id'
                      ? 'TANGKIS 25%'
                      : 'PARRY 25%'}
                  </span>
                </div>

                {/* Subtle Right Edge Rival Launch Emitter */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#FF5559]/22 to-transparent flex justify-end"
                >
                  <div className="h-full w-1 bg-[#FF5559]/75 shadow-[0_0_10px_rgba(255,85,89,0.6)]" />
                </div>

                {/* Approaching Full-Color Packet Cards */}
                {rowPackets.map((pkt) => {
                  if (pkt.progress < -0.05) return null;
                  const isGold = pkt.kind === 'gold_keycap';
                  const isDoubleshot = pkt.kind === 'doubleshot';
                  const isMatch = matchingPacketIds.has(pkt.id);
                  const isPopped = popTargetId === pkt.id;
                  const isSquashed = squashedId === pkt.id;
                  const isJamMasked = pkt.kind === 'jammer' && pkt.progress >= 0.5;
                  const jamMaskIdx = isJamMasked ? Math.floor(pkt.word.length / 2) : undefined;
                  const hasGlare = activeDisruptions.some((d) => d.type === 'glare');
                  const cardW = packetWidthsRef.current.get(pkt.id) ?? 150;
                  const xPx = computePacketXPx(pkt.progress, trackW, cardW);

                  const outerTransformStr = `translate3d(${xPx}px, -50%, 0)`;

                  return (
                    <div
                      key={pkt.id}
                      ref={(el) => {
                        if (el) {
                          packetNodeRefs.current.set(pkt.id, el);
                          if (el.offsetWidth > 0) packetWidthsRef.current.set(pkt.id, el.offsetWidth);
                          if (el.offsetHeight > 0) packetHeightsRef.current.set(pkt.id, el.offsetHeight);
                        } else {
                          packetNodeRefs.current.delete(pkt.id);
                          packetWidthsRef.current.delete(pkt.id);
                          packetHeightsRef.current.delete(pkt.id);
                        }
                      }}
                      style={{
                        left: 0,
                        top: '50%',
                        willChange: 'transform',
                        transform: outerTransformStr,
                      }}
                      className={`absolute z-20 transition-opacity duration-300 ${
                        shopTransitionBanner ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <div className="relative">
                        {isDoubleshot && pkt.layer === 1 && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-1.5 inset-x-2 h-3 rounded-b-lg border-2 border-[#181822] bg-[#1F1A30] -z-10 shadow-sm"
                          />
                        )}
                        <div
                          className={`min-h-[40px] sm:min-h-[54px] px-2 sm:px-3 py-1 sm:py-1.5 gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl border-2 sm:border-[3px] flex items-center shadow-lg transition-all duration-100 ${
                            isGold
                              ? 'bg-[#4B3910] border-[#F5C84C] shadow-[0_0_16px_rgba(245,200,76,0.45)]'
                              : isDoubleshot
                              ? 'bg-[#2C253F] border-[#A98BEF]'
                              : 'bg-[#4A1821] border-[#FF5559]'
                          } ${
                            hasGlare && !isMatch
                              ? 'opacity-35'
                              : hasTypedPrefix && !isMatch
                              ? 'opacity-50'
                              : ''
                          } ${isPopped ? '-translate-y-0.5 scale-[1.03]' : ''} ${
                            isSquashed ? 'animate-packet-squash' : ''
                          } ${
                            isMatch
                              ? 'ring-2 ring-white brightness-110'
                              : pkt.lockedBy === 'P1'
                              ? 'ring-2 ring-[#57DCE0]'
                              : pkt.lockedBy === 'P2'
                              ? `ring-2 ring-[#8CCF8A] ${!hasTypedPrefix ? 'opacity-85' : ''}`
                              : pkt.progress >= 0.75 && !isGold
                              ? 'ring-2 ring-[#FF5559]/70'
                              : ''
                          }`}
                        >
                          {(is2v2 && pkt.lockedBy) || pkt.claimedByName ? (
                            <span
                              className={`-ml-1 rounded-md border border-[#181822] px-1.5 py-0.5 font-pixel text-[8px] shrink-0 ${
                                pkt.lockedBy === 'P1'
                                  ? 'bg-[#57DCE0] text-[#181822]'
                                  : pkt.lockedBy === 'P2'
                                  ? 'bg-[#8CCF8A] text-[#181822]'
                                  : 'bg-[#F5C84C] text-[#181822]'
                              }`}
                            >
                              {pkt.lockedBy ? `[${pkt.lockedBy}]` : `[${pkt.claimedByName}]`}
                            </span>
                          ) : null}

                          <span
                            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg border sm:border-2 border-[#181822] flex items-center justify-center shrink-0 ${
                              isGold
                                ? 'bg-[#F5C84C] text-[#181822]'
                                : isDoubleshot
                                ? 'bg-[#A98BEF] text-[#181822]'
                                : 'bg-[#FF5559] text-white'
                            }`}
                          >
                            {isGold ? (
                              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            ) : isDoubleshot ? (
                              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            ) : (
                              <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            )}
                          </span>

                          <div className="flex flex-col items-center">
                            {renderHighlightedWord(pkt.word, isMatch, {
                              blindIndices: pkt.blindIndices,
                              jamMaskIdx,
                              spawnedAt: pkt.spawnedAt,
                            })}
                            {isDoubleshot && pkt.layer === 1 && (
                              <div className="mt-0.5 flex items-center gap-1 rounded border border-[#A98BEF]/45 bg-[#181526]/90 px-1 sm:px-1.5 py-0.5 leading-none">
                                <span className="font-pixel text-[6.5px] sm:text-[7px] text-[#A98BEF]">
                                  {lang === 'id' ? 'LAPIS 1/2' : 'LAYER 1/2'}
                                </span>
                                {pkt.nextWord && (
                                  <span className="font-mono-keeb text-[9px] sm:text-[11px] font-extrabold text-[#F4EBDD]/75 tracking-wider">
                                    · {pkt.nextWord}
                                  </span>
                                )}
                              </div>
                            )}
                            {isDoubleshot && pkt.layer === 2 && (
                              <span className="font-mono-keeb text-[8px] sm:text-[9px] font-bold text-[#F5C84C] leading-none mt-0.5">
                                {arenaText.coreReady(2)}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col items-end gap-0.5 shrink-0">
                            <span
                              className={`rounded-md sm:rounded-lg border border-[#181822] px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-mono-keeb font-extrabold whitespace-nowrap ${
                                isGold
                                  ? 'bg-[#F5C84C] text-[#181822]'
                                  : 'bg-[#181822] text-[#FF5559]'
                              }`}
                            >
                              {isGold ? '+$3 · +15 HP' : `-${pkt.damage} HP`}
                            </span>
                            {pkt.kind === 'jammer' && (
                              <span className="rounded border border-[#181822] bg-[#3C1C30] px-1 py-0.5 font-pixel text-[6.5px] text-[#FF91B5] leading-none">
                                {lang === 'id' ? 'GANGGUAN' : 'JAM'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Counter-Projectiles with multi-segment Skin VFX comet trails */}
                {rowShots.map((shot) => {
                  const botTyped = shot.botTypedCount || 0;
                  const shotX = computeShotXPx(shot.progress, trackW);
                  const shotTransform = `translate3d(${shotX}px, -50%, 0)`;

                  return (
                    <div
                      key={shot.id}
                      ref={(el) => {
                        if (el) {
                          shotNodeRefs.current.set(shot.id, el);
                        } else {
                          shotNodeRefs.current.delete(shot.id);
                        }
                      }}
                      style={{
                        left: 0,
                        top: '22%',
                        willChange: 'transform',
                        transform: shotTransform,
                      }}
                      className={`pointer-events-none absolute z-30 flex items-center gap-1.5 rounded-lg border-2 px-2 py-0.5 shadow ${
                        shot.botParriedTelegraph
                          ? 'border-[#F5C84C] bg-[#3D2D0F]'
                          : shot.source === 'serang'
                          ? 'border-[#57DCE0] bg-[#123444]'
                          : 'border-[#181822] bg-[#123444]'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="flex items-center gap-0.5 -ml-1"
                        title={vfxTrailLabel}
                      >
                        <span
                          className="h-1 w-2 rounded-full opacity-35"
                          style={{ backgroundColor: shot.color }}
                        />
                        <span
                          className="h-1.5 w-3 rounded-full opacity-60"
                          style={{ backgroundColor: shot.color }}
                        />
                        <span
                          className="h-2 w-4 rounded-full opacity-90 shadow-[0_0_8px_currentColor]"
                          style={{ backgroundColor: shot.color, color: shot.color }}
                        />
                      </div>
                      <ProjectilePixelArt shape={playerShape} color={shot.color} />
                      {shot.source === 'serang' && (
                        <span className="font-mono-keeb text-[10px] font-extrabold tracking-wider">
                          {shot.word.split('').map((c, idx) => (
                            <span
                              key={idx}
                              className={idx < botTyped ? 'text-[#FF5559]' : 'text-white/90'}
                            >
                              {c}
                            </span>
                          ))}
                        </span>
                      )}
                      {shot.botParriedTelegraph && (
                        <span className="inline-flex items-center gap-0.5 font-pixel text-[8px] text-[#F5C84C]">
                          <Shield className="w-3 h-3" /> -60%
                        </span>
                      )}
                      <span
                        className="font-mono-keeb text-xs font-extrabold"
                        style={{ color: shot.color }}
                      >
                        {shot.damage}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
