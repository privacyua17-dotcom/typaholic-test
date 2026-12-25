import React from 'react';
import { Language } from '../types/game';
import { AnyKeyboardShapeId } from './KeyboardVisual';

export type ProjectileShapeInput = AnyKeyboardShapeId;

export const TypaholicLogoPixel: React.FC<{ version?: string; lang?: Language }> = ({
  version = 'v0.7.0 // KEYCAP SIEGE',
  lang = 'id',
}) => (
  <div className="inline-flex flex-col items-start select-none">
    <div className="relative flex items-center gap-2 sm:gap-3 rounded-xl border-2 sm:border-[3px] border-[#0D0E17] bg-[#1A1C2E] px-3 py-1.5 sm:px-5 sm:py-2.5 shadow-[3px_3px_0_#0D0E17] sm:shadow-[5px_5px_0_#0D0E17]">
      {/* Ikon Keycap Pixel di Kiri Logo */}
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="w-7 h-7 sm:w-[42px] sm:h-[42px] shrink-0"
      >
        <rect x="1" y="2" width="14" height="12" fill="#0D0E17" />
        <rect x="2" y="3" width="12" height="9" fill="#52D6DE" />
        <rect x="3" y="4" width="10" height="6" fill="#EFEAD8" />
        <rect x="3" y="4" width="3" height="1" fill="#FFFFFF" />
        <rect x="6" y="5" width="4" height="1" fill="#0D0E17" />
        <rect x="7" y="6" width="2" height="3" fill="#0D0E17" />
        <rect x="11" y="0" width="4" height="4" fill="#0D0E17" />
        <rect x="12" y="1" width="2" height="2" fill="#F0B93C" />
        <rect x="12" y="1" width="1" height="1" fill="#FFF3B0" />
      </svg>

      <div className="text-left">
        <div className="font-display text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-none">
          <span className="text-[#F0B93C] drop-shadow-[2px_2px_0_#0D0E17]">TYPA</span>
          <span className="text-[#52D6DE] drop-shadow-[2px_2px_0_#0D0E17]">HOLIC</span>
        </div>
        <div className="mt-1 sm:mt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="rounded bg-[#EB5358] px-1 sm:px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-white border border-[#0D0E17] leading-none">
            {version}
          </span>
          <span className="hidden sm:inline font-mono-keeb text-[10px] font-bold text-[#EFEAD8]/75">
            {lang === 'id' ? 'KETIK CEPAT · KOMBO SAKIT' : 'TYPE FAST · BIG COMBO'}
          </span>
        </div>
      </div>
    </div>
  </div>
);

export const MascotPixel: React.FC<{
  variant:
    | 'cat_cool'
    | 'cat_happy'
    | 'penguin_king'
    | 'cat_sad'
    | 'duck_code'
    | 'shiba_thock'
    | 'fox_cyber'
    | 'owl_night'
    | 'bot_solder'
    | 'cat_glitch'
    | 'dragon_switch'
    | 'knight_cherry'
    | 'crown_endgame';
  size?: number;
}> = ({ variant, size = 48 }) => {
  // All 12 avatars + legacy cat_sad rendered on crisp 24x24 multi-tone pixel grid
  if (variant === 'penguin_king') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Golden Crown */}
        <rect x="7" y="1" width="2" height="2" fill="#F5C84C" />
        <rect x="11" y="0" width="2" height="3" fill="#F5C84C" />
        <rect x="15" y="1" width="2" height="2" fill="#F5C84C" />
        <rect x="7" y="3" width="10" height="2" fill="#D99B26" />
        <rect x="8" y="3" width="8" height="1" fill="#FFE07D" />
        <rect x="11" y="3" width="2" height="1" fill="#FF5559" />
        {/* Headphones */}
        <rect x="3" y="8" width="2" height="7" fill="#0D0E17" />
        <rect x="4" y="9" width="2" height="5" fill="#FF5559" />
        <rect x="4" y="10" width="1" height="2" fill="#FF9198" />
        <rect x="19" y="8" width="2" height="7" fill="#0D0E17" />
        <rect x="18" y="9" width="2" height="5" fill="#FF5559" />
        <rect x="19" y="10" width="1" height="2" fill="#FF9198" />
        {/* Body & Outline */}
        <rect x="6" y="5" width="12" height="17" fill="#0D0E17" />
        <rect x="5" y="7" width="14" height="13" fill="#0D0E17" />
        <rect x="7" y="6" width="10" height="15" fill="#2F3E68" />
        <rect x="6" y="8" width="12" height="11" fill="#3B4F82" />
        {/* Highlight */}
        <rect x="8" y="6" width="4" height="2" fill="#5269A6" />
        {/* Face & Belly */}
        <rect x="8" y="8" width="8" height="6" fill="#F4EBDD" />
        <rect x="9" y="9" width="6" height="4" fill="#FFFFFF" />
        <rect x="8" y="15" width="8" height="6" fill="#F4EBDD" />
        <rect x="9" y="16" width="6" height="4" fill="#FFFFFF" />
        {/* Eyes & Beak */}
        <rect x="8" y="9" width="2" height="2" fill="#0D0E17" />
        <rect x="8" y="9" width="1" height="1" fill="#FFFFFF" />
        <rect x="14" y="9" width="2" height="2" fill="#0D0E17" />
        <rect x="14" y="9" width="1" height="1" fill="#FFFFFF" />
        <rect x="10" y="11" width="4" height="2" fill="#F5C84C" />
        <rect x="11" y="12" width="2" height="1" fill="#D99B26" />
        {/* Blush */}
        <rect x="7" y="11" width="1" height="1" fill="#FF91B5" />
        <rect x="16" y="11" width="1" height="1" fill="#FF91B5" />
      </svg>
    );
  }

  if (variant === 'duck_code') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Hair tuft */}
        <rect x="10" y="2" width="2" height="2" fill="#F5C84C" />
        <rect x="12" y="3" width="2" height="1" fill="#FFE07D" />
        {/* Head */}
        <rect x="5" y="5" width="14" height="12" fill="#0D0E17" />
        <rect x="6" y="4" width="12" height="14" fill="#0D0E17" />
        <rect x="6" y="6" width="12" height="10" fill="#F5C84C" />
        <rect x="7" y="5" width="10" height="11" fill="#FFE07D" />
        <rect x="7" y="13" width="10" height="4" fill="#E8B432" />
        {/* Coding Glasses */}
        <rect x="5" y="8" width="14" height="4" fill="#0D0E17" />
        <rect x="6" y="9" width="5" height="2" fill="#57DCE0" />
        <rect x="7" y="9" width="2" height="1" fill="#FFFFFF" />
        <rect x="13" y="9" width="5" height="2" fill="#57DCE0" />
        <rect x="14" y="9" width="2" height="1" fill="#FFFFFF" />
        {/* Beak */}
        <rect x="8" y="12" width="8" height="3" fill="#FF9159" />
        <rect x="9" y="12" width="6" height="1" fill="#FFB285" />
        <rect x="10" y="14" width="4" height="1" fill="#D96B38" />
        {/* Shirt & code badge */}
        <rect x="6" y="17" width="12" height="5" fill="#0D0E17" />
        <rect x="7" y="18" width="10" height="4" fill="#2A3655" />
        <rect x="9" y="19" width="2" height="1" fill="#8CCF8A" />
        <rect x="12" y="19" width="3" height="1" fill="#57DCE0" />
      </svg>
    );
  }

  if (variant === 'shiba_thock') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Shiba Ears */}
        <rect x="3" y="3" width="5" height="5" fill="#0D0E17" />
        <rect x="4" y="4" width="3" height="4" fill="#D98A3E" />
        <rect x="5" y="5" width="1" height="2" fill="#F4EBDD" />
        <rect x="16" y="3" width="5" height="5" fill="#0D0E17" />
        <rect x="17" y="4" width="3" height="4" fill="#D98A3E" />
        <rect x="18" y="5" width="1" height="2" fill="#F4EBDD" />
        {/* Head */}
        <rect x="4" y="6" width="16" height="13" fill="#0D0E17" />
        <rect x="5" y="7" width="14" height="11" fill="#E69A4D" />
        <rect x="6" y="7" width="12" height="5" fill="#F2B168" />
        {/* Cream Shiba Cheeks & Snout */}
        <rect x="5" y="12" width="14" height="6" fill="#F4EBDD" />
        <rect x="6" y="13" width="12" height="4" fill="#FFFFFF" />
        <rect x="9" y="10" width="6" height="3" fill="#F4EBDD" />
        {/* Eyebrows & Eyes */}
        <rect x="7" y="8" width="2" height="1" fill="#FFFFFF" />
        <rect x="15" y="8" width="2" height="1" fill="#FFFFFF" />
        <rect x="7" y="10" width="2" height="2" fill="#0D0E17" />
        <rect x="7" y="10" width="1" height="1" fill="#FFFFFF" />
        <rect x="15" y="10" width="2" height="2" fill="#0D0E17" />
        <rect x="15" y="10" width="1" height="1" fill="#FFFFFF" />
        {/* Nose & Smile */}
        <rect x="11" y="12" width="2" height="2" fill="#0D0E17" />
        <rect x="10" y="15" width="4" height="1" fill="#0D0E17" />
        <rect x="11" y="16" width="2" height="1" fill="#FF91B5" />
        {/* Keycap Collar */}
        <rect x="6" y="19" width="12" height="3" fill="#FF5559" />
        <rect x="10" y="19" width="4" height="3" fill="#F5C84C" />
        <rect x="11" y="20" width="2" height="1" fill="#0D0E17" />
      </svg>
    );
  }

  if (variant === 'fox_cyber') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Sharp Cyber Fox Ears */}
        <rect x="3" y="2" width="5" height="6" fill="#0D0E17" />
        <rect x="4" y="3" width="3" height="4" fill="#FF6E4A" />
        <rect x="5" y="4" width="1" height="2" fill="#57DCE0" />
        <rect x="16" y="2" width="5" height="6" fill="#0D0E17" />
        <rect x="17" y="3" width="3" height="4" fill="#FF6E4A" />
        <rect x="18" y="4" width="1" height="2" fill="#57DCE0" />
        {/* Head */}
        <rect x="4" y="7" width="16" height="11" fill="#0D0E17" />
        <rect x="5" y="8" width="14" height="9" fill="#FF6E4A" />
        <rect x="6" y="8" width="12" height="4" fill="#FF9159" />
        {/* White cheek tufts */}
        <rect x="4" y="13" width="5" height="4" fill="#F4EBDD" />
        <rect x="15" y="13" width="5" height="4" fill="#F4EBDD" />
        <rect x="9" y="14" width="6" height="4" fill="#FFFFFF" />
        {/* Neon Visor */}
        <rect x="5" y="9" width="14" height="4" fill="#0D0E17" />
        <rect x="6" y="10" width="12" height="2" fill="#57DCE0" />
        <rect x="7" y="10" width="3" height="1" fill="#FFFFFF" />
        <rect x="14" y="10" width="2" height="1" fill="#A98BEF" />
        {/* Nose & Cyber Scarf */}
        <rect x="11" y="14" width="2" height="2" fill="#0D0E17" />
        <rect x="6" y="18" width="12" height="4" fill="#0D0E17" />
        <rect x="7" y="19" width="10" height="2" fill="#A98BEF" />
        <rect x="9" y="19" width="6" height="1" fill="#57DCE0" />
      </svg>
    );
  }

  if (variant === 'owl_night') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Horn tufts */}
        <rect x="4" y="3" width="3" height="3" fill="#0D0E17" />
        <rect x="5" y="4" width="2" height="2" fill="#635A8C" />
        <rect x="17" y="3" width="3" height="3" fill="#0D0E17" />
        <rect x="17" y="4" width="2" height="2" fill="#635A8C" />
        {/* Body */}
        <rect x="4" y="5" width="16" height="16" fill="#0D0E17" />
        <rect x="5" y="6" width="14" height="14" fill="#463E68" />
        <rect x="6" y="7" width="12" height="12" fill="#5D5388" />
        {/* Facial disc */}
        <rect x="6" y="8" width="5" height="5" fill="#F4EBDD" />
        <rect x="13" y="8" width="5" height="5" fill="#F4EBDD" />
        {/* Big glowing golden eyes */}
        <rect x="7" y="9" width="3" height="3" fill="#F5C84C" />
        <rect x="8" y="10" width="2" height="2" fill="#0D0E17" />
        <rect x="8" y="10" width="1" height="1" fill="#FFFFFF" />
        <rect x="14" y="9" width="3" height="3" fill="#F5C84C" />
        <rect x="15" y="10" width="2" height="2" fill="#0D0E17" />
        <rect x="15" y="10" width="1" height="1" fill="#FFFFFF" />
        {/* Beak */}
        <rect x="11" y="11" width="2" height="3" fill="#FF9159" />
        {/* Chest feathers */}
        <rect x="8" y="15" width="8" height="5" fill="#E3DDD0" />
        <rect x="9" y="16" width="2" height="1" fill="#8C80BA" />
        <rect x="13" y="16" width="2" height="1" fill="#8C80BA" />
        <rect x="11" y="18" width="2" height="1" fill="#8C80BA" />
      </svg>
    );
  }

  if (variant === 'bot_solder') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Antenna */}
        <rect x="11" y="1" width="2" height="4" fill="#64748B" />
        <rect x="10" y="1" width="4" height="2" fill="#FF5559" />
        <rect x="11" y="1" width="1" height="1" fill="#FF91B5" />
        {/* Chassis */}
        <rect x="3" y="5" width="18" height="14" fill="#0D0E17" />
        <rect x="4" y="6" width="16" height="12" fill="#475569" />
        <rect x="5" y="7" width="14" height="10" fill="#64748B" />
        <rect x="5" y="7" width="4" height="1" fill="#CBD5E1" />
        {/* Side Bolts */}
        <rect x="2" y="10" width="2" height="4" fill="#F5C84C" />
        <rect x="20" y="10" width="2" height="4" fill="#F5C84C" />
        {/* CRT Visor */}
        <rect x="6" y="8" width="12" height="7" fill="#0E1525" />
        <rect x="7" y="9" width="10" height="5" fill="#16283B" />
        {/* LED Matrix Eyes */}
        <rect x="8" y="10" width="2" height="2" fill="#8CCF8A" />
        <rect x="14" y="10" width="2" height="2" fill="#8CCF8A" />
        <rect x="10" y="13" width="4" height="1" fill="#57DCE0" />
        {/* Base */}
        <rect x="7" y="19" width="10" height="3" fill="#334155" />
        <rect x="9" y="20" width="2" height="1" fill="#F5C84C" />
        <rect x="13" y="20" width="2" height="1" fill="#57DCE0" />
      </svg>
    );
  }

  if (variant === 'cat_glitch') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Chromatic Glitch Offset Ghosts */}
        <rect x="2" y="6" width="16" height="12" fill="#57DCE0" fillOpacity="0.45" />
        <rect x="6" y="6" width="16" height="12" fill="#FF70A6" fillOpacity="0.45" />
        {/* Cat Ears */}
        <rect x="4" y="2" width="4" height="5" fill="#0D0E17" />
        <rect x="5" y="3" width="2" height="3" fill="#57DCE0" />
        <rect x="16" y="2" width="4" height="5" fill="#0D0E17" />
        <rect x="17" y="3" width="2" height="3" fill="#FF70A6" />
        {/* Head */}
        <rect x="4" y="6" width="16" height="12" fill="#0D0E17" />
        <rect x="5" y="7" width="14" height="10" fill="#231D38" />
        {/* Glitch stripes */}
        <rect x="5" y="9" width="6" height="1" fill="#57DCE0" />
        <rect x="13" y="14" width="6" height="1" fill="#FF70A6" />
        {/* Heterochromia Glitch Eyes */}
        <rect x="7" y="10" width="3" height="3" fill="#57DCE0" />
        <rect x="8" y="11" width="1" height="1" fill="#FFFFFF" />
        <rect x="14" y="10" width="3" height="3" fill="#FF70A6" />
        <rect x="15" y="11" width="1" height="1" fill="#FFFFFF" />
        {/* Digital Mouth */}
        <rect x="10" y="14" width="4" height="1" fill="#F5C84C" />
        <rect x="9" y="15" width="1" height="1" fill="#F5C84C" />
        <rect x="14" y="15" width="1" height="1" fill="#F5C84C" />
      </svg>
    );
  }

  if (variant === 'dragon_switch') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Golden Horns */}
        <rect x="3" y="2" width="3" height="5" fill="#F5C84C" />
        <rect x="4" y="1" width="2" height="2" fill="#FFE07D" />
        <rect x="18" y="2" width="3" height="5" fill="#F5C84C" />
        <rect x="18" y="1" width="2" height="2" fill="#FFE07D" />
        {/* Dragon Head */}
        <rect x="4" y="6" width="16" height="13" fill="#0D0E17" />
        <rect x="5" y="7" width="14" height="11" fill="#1F8A6B" />
        <rect x="6" y="7" width="12" height="5" fill="#32B892" />
        <rect x="6" y="7" width="3" height="1" fill="#9CEAD3" />
        {/* Crest */}
        <rect x="10" y="3" width="4" height="4" fill="#FF5559" />
        <rect x="11" y="2" width="2" height="2" fill="#F5C84C" />
        {/* Fierce Amber Eyes */}
        <rect x="6" y="10" width="4" height="3" fill="#0D0E17" />
        <rect x="7" y="10" width="3" height="2" fill="#F5C84C" />
        <rect x="14" y="10" width="4" height="3" fill="#0D0E17" />
        <rect x="14" y="10" width="3" height="2" fill="#F5C84C" />
        {/* Snout & Flame */}
        <rect x="7" y="14" width="10" height="4" fill="#F4EBDD" />
        <rect x="9" y="15" width="1" height="1" fill="#0D0E17" />
        <rect x="14" y="15" width="1" height="1" fill="#0D0E17" />
        <rect x="10" y="17" width="4" height="2" fill="#FF5559" />
        <rect x="11" y="18" width="2" height="2" fill="#F5C84C" />
      </svg>
    );
  }

  if (variant === 'knight_cherry') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Crimson Plume */}
        <rect x="10" y="1" width="5" height="3" fill="#FF5559" />
        <rect x="13" y="2" width="4" height="2" fill="#FF91B5" />
        {/* Steel Helm */}
        <rect x="5" y="4" width="14" height="15" fill="#0D0E17" />
        <rect x="6" y="5" width="12" height="13" fill="#94A3B8" />
        <rect x="7" y="5" width="10" height="5" fill="#CBD5E1" />
        <rect x="7" y="5" width="3" height="1" fill="#F1F5F9" />
        <rect x="11" y="4" width="2" height="10" fill="#F5C84C" />
        {/* Visor Slit */}
        <rect x="7" y="10" width="10" height="4" fill="#0D0E17" />
        <rect x="8" y="11" width="3" height="2" fill="#57DCE0" />
        <rect x="13" y="11" width="3" height="2" fill="#57DCE0" />
        {/* Chin guard & Cherry Emblem */}
        <rect x="8" y="15" width="8" height="3" fill="#64748B" />
        <rect x="9" y="16" width="1" height="2" fill="#0D0E17" />
        <rect x="14" y="16" width="1" height="2" fill="#0D0E17" />
        <rect x="6" y="19" width="12" height="3" fill="#334155" />
        <rect x="10" y="19" width="4" height="2" fill="#FF5559" />
      </svg>
    );
  }

  if (variant === 'crown_endgame') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
        {/* Glow Backing */}
        <rect x="5" y="5" width="14" height="14" fill="#F5C84C" fillOpacity="0.18" />
        {/* Endgame Artisan Crown */}
        <rect x="3" y="8" width="18" height="11" fill="#0D0E17" />
        <rect x="3" y="5" width="3" height="5" fill="#0D0E17" />
        <rect x="10" y="3" width="4" height="6" fill="#0D0E17" />
        <rect x="18" y="5" width="3" height="5" fill="#0D0E17" />
        {/* Gold Body */}
        <rect x="4" y="6" width="2" height="11" fill="#F5C84C" />
        <rect x="11" y="4" width="2" height="13" fill="#FFE07D" />
        <rect x="18" y="6" width="2" height="11" fill="#F5C84C" />
        <rect x="4" y="9" width="16" height="8" fill="#F5C84C" />
        <rect x="5" y="10" width="14" height="3" fill="#FFE07D" />
        <rect x="4" y="16" width="16" height="2" fill="#C98A1A" />
        {/* Prismatic Gems */}
        <rect x="6" y="12" width="3" height="3" fill="#57DCE0" />
        <rect x="10" y="11" width="4" height="4" fill="#FF70A6" />
        <rect x="11" y="12" width="2" height="2" fill="#FFFFFF" />
        <rect x="15" y="12" width="3" height="3" fill="#8CCF8A" />
        {/* Sparkles */}
        <rect x="11" y="1" width="2" height="2" fill="#FFFFFF" />
        <rect x="1" y="11" width="2" height="2" fill="#57DCE0" />
        <rect x="21" y="11" width="2" height="2" fill="#FF70A6" />
      </svg>
    );
  }

  // cat_cool / cat_happy / cat_sad — Upgraded 24x24 multi-tone workshop cat
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges">
      {/* Ears */}
      <rect x="4" y="2" width="5" height="6" fill="#0D0E17" />
      <rect x="5" y="3" width="3" height="4" fill="#F4EBDD" />
      <rect x="5" y="4" width="2" height="2" fill="#FF91B5" />
      <rect x="15" y="2" width="5" height="6" fill="#0D0E17" />
      <rect x="16" y="3" width="3" height="4" fill="#F4EBDD" />
      <rect x="17" y="4" width="2" height="2" fill="#FF91B5" />
      {/* Head Outline & Multi-tone Fur */}
      <rect x="3" y="6" width="18" height="13" fill="#0D0E17" />
      <rect x="4" y="7" width="16" height="11" fill="#F4EBDD" />
      <rect x="5" y="8" width="14" height="9" fill="#FFFFFF" />
      {/* Calico Orange Patch */}
      <rect x="4" y="7" width="6" height="4" fill="#FF9159" />
      <rect x="5" y="8" width="4" height="2" fill="#FFB285" />
      {/* Gray Patch */}
      <rect x="16" y="12" width="4" height="4" fill="#94A3B8" />
      {/* Whiskers */}
      <rect x="2" y="13" width="2" height="1" fill="#CBD5E1" />
      <rect x="20" y="13" width="2" height="1" fill="#CBD5E1" />
      {/* Expression */}
      {variant === 'cat_cool' ? (
        <>
          <rect x="4" y="10" width="16" height="2" fill="#0D0E17" />
          <rect x="5" y="10" width="6" height="4" fill="#0D0E17" />
          <rect x="6" y="11" width="2" height="1" fill="#57DCE0" />
          <rect x="13" y="10" width="6" height="4" fill="#0D0E17" />
          <rect x="14" y="11" width="2" height="1" fill="#57DCE0" />
          <rect x="10" y="15" width="4" height="1" fill="#0D0E17" />
        </>
      ) : variant === 'cat_sad' ? (
        <>
          <rect x="7" y="11" width="2" height="3" fill="#57DCE0" />
          <rect x="15" y="11" width="2" height="3" fill="#57DCE0" />
          <rect x="10" y="15" width="4" height="1" fill="#FF5559" />
          <rect x="9" y="16" width="1" height="1" fill="#FF5559" />
          <rect x="14" y="16" width="1" height="1" fill="#FF5559" />
        </>
      ) : (
        <>
          <rect x="7" y="11" width="2" height="2" fill="#0D0E17" />
          <rect x="7" y="11" width="1" height="1" fill="#FFFFFF" />
          <rect x="15" y="11" width="2" height="2" fill="#0D0E17" />
          <rect x="15" y="11" width="1" height="1" fill="#FFFFFF" />
          <rect x="6" y="13" width="2" height="1" fill="#FF91B5" />
          <rect x="16" y="13" width="2" height="1" fill="#FF91B5" />
          <rect x="10" y="14" width="4" height="2" fill="#FF91B5" />
        </>
      )}
      {/* Little Collar */}
      <rect x="7" y="19" width="10" height="3" fill="#57DCE0" />
      <rect x="11" y="19" width="2" height="2" fill="#F5C84C" />
    </svg>
  );
};

export const ProjectilePixelArt: React.FC<{
  shape: ProjectileShapeInput;
  color?: string;
  direction?: 'right' | 'left';
}> = ({ shape, color = '#57DCE0', direction = 'right' }) => {
  const wrapClass = `inline-flex items-center justify-center shrink-0 ${
    direction === 'left' ? 'scale-x-[-1]' : ''
  }`;

  // Proyektil unik mengikuti bentuk keyboard pengirimnya!
  if (shape === 'antique_1910' || shape === 'typewriter_mansion') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="26" height="20" viewBox="0 0 16 12" shapeRendering="crispEdges">
          <rect x="2" y="3" width="10" height="6" fill="#0D0E17" />
          <rect x="3" y="4" width="8" height="4" fill="#D4A838" />
          <rect x="11" y="4" width="3" height="4" fill="#111111" />
        </svg>
      </span>
    );
  }
  if (shape === 'retro_1985' || shape === 'typewriter_vintage') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="24" height="20" viewBox="0 0 14 12" shapeRendering="crispEdges">
          <rect x="2" y="2" width="8" height="8" fill="#FFFFFF" stroke="#0D0E17" strokeWidth="1" />
          <rect x="4" y="4" width="4" height="2" fill="#E12D39" />
          <rect x="10" y="5" width="3" height="2" fill="#0D0E17" />
        </svg>
      </span>
    );
  }
  if (shape === 'maltron_3d') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 12 12" shapeRendering="crispEdges">
          <rect x="2" y="2" width="8" height="8" fill="#0D0E17" />
          <rect x="3" y="3" width="6" height="6" fill="#525866" />
          <rect x="4" y="4" width="2" height="2" fill="#F4EBDD" />
        </svg>
      </span>
    );
  }
  if (shape === 'calc_2005' || shape === 'calculator') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="26" height="18" viewBox="0 0 16 10" shapeRendering="crispEdges">
          <rect x="1" y="1" width="14" height="8" fill="#F4EBDD" stroke="#0D0E17" strokeWidth="1" />
          <rect x="3" y="3" width="10" height="1" fill="#0D0E17" />
          <rect x="3" y="5" width="7" height="1" fill="#8CCF8A" />
        </svg>
      </span>
    );
  }
  if (shape === 'classic_office_tkl' || shape === 'office_tkl') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="24" height="18" viewBox="0 0 14 10" shapeRendering="crispEdges">
          <rect x="2" y="2" width="10" height="7" fill="#0D0E17" />
          <rect x="3" y="3" width="8" height="5" fill={color || '#E2E8F0'} />
          <rect x="4" y="4" width="6" height="3" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
      </span>
    );
  }
  if (shape === 'laptop_chiclet_75' || shape === 'laptop_chiclet') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="28" height="16" viewBox="0 0 16 9" shapeRendering="crispEdges">
          <rect x="1" y="3" width="13" height="3" fill="#0D0E17" />
          <rect x="2" y="4" width="11" height="1" fill="#E2E8F0" />
          <rect x="10" y="2" width="4" height="5" fill={color || '#57DCE0'} />
        </svg>
      </span>
    );
  }
  if (shape === 'vintage_full_104' || shape === 'full_104') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="26" height="18" viewBox="0 0 14 10" shapeRendering="crispEdges">
          <rect x="1" y="1" width="12" height="8" fill="#0D0E17" />
          <rect x="2" y="2" width="10" height="6" fill="#E3DDD0" />
          <rect x="4" y="3" width="6" height="4" fill={color || '#8CCF8A'} />
        </svg>
      </span>
    );
  }
  // Gaming 65 OLED, Ergo Wave, True Split -> Peluru Laser/Panah Pixel
  return (
    <span className={wrapClass} aria-hidden="true">
      <svg width="28" height="18" viewBox="0 0 16 10" shapeRendering="crispEdges">
        <rect x="1" y="3" width="11" height="4" fill="#0D0E17" />
        <rect x="2" y="4" width="9" height="2" fill={color} />
        <rect x="11" y="2" width="4" height="6" fill="#F5C84C" />
      </svg>
    </span>
  );
};

export const CatPawSprite: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
    {/* Lengan bulu kucing oranye */}
    <rect x="4" y="0" width="8" height="6" fill="#0D0E17" />
    <rect x="5" y="0" width="6" height="6" fill="#FF9159" />
    <rect x="6" y="1" width="2" height="2" fill="#D96B38" />
    {/* Telapak cakar membulat */}
    <rect x="2" y="5" width="12" height="9" fill="#0D0E17" />
    <rect x="3" y="6" width="10" height="7" fill="#FF9159" />
    {/* Bantalan cakar merah muda */}
    <rect x="4" y="7" width="2" height="2" fill="#FF91B5" />
    <rect x="7" y="6" width="2" height="2" fill="#FF91B5" />
    <rect x="10" y="7" width="2" height="2" fill="#FF91B5" />
    <rect x="5" y="9" width="6" height="3" fill="#FF91B5" />
    {/* Kuku kecil */}
    <rect x="3" y="13" width="1" height="2" fill="#F4EBDD" />
    <rect x="7" y="13" width="2" height="2" fill="#F4EBDD" />
    <rect x="12" y="13" width="1" height="2" fill="#F4EBDD" />
  </svg>
);

export const CatStretchPixel: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 20 16" shapeRendering="crispEdges">
    {/* Ekor naik */}
    <rect x="2" y="3" width="2" height="6" fill="#0D0E17" />
    <rect x="3" y="4" width="1" height="4" fill="#FF9159" />
    {/* Badan melengkung menggeliat */}
    <rect x="4" y="8" width="11" height="5" fill="#0D0E17" />
    <rect x="5" y="9" width="9" height="3" fill="#FF9159" />
    <rect x="7" y="9" width="2" height="2" fill="#D96B38" />
    <rect x="10" y="9" width="2" height="2" fill="#D96B38" />
    {/* Kaki depan lurus meregang */}
    <rect x="13" y="12" width="5" height="2" fill="#0D0E17" />
    <rect x="14" y="12" width="4" height="1" fill="#F4EBDD" />
    {/* Kaki belakang */}
    <rect x="4" y="12" width="3" height="2" fill="#0D0E17" />
    <rect x="5" y="12" width="1" height="2" fill="#F4EBDD" />
    {/* Kepala & kuping */}
    <rect x="13" y="5" width="5" height="5" fill="#0D0E17" />
    <rect x="14" y="6" width="3" height="3" fill="#FF9159" />
    <rect x="13" y="4" width="1" height="2" fill="#FF91B5" />
    <rect x="17" y="4" width="1" height="2" fill="#FF91B5" />
    <rect x="16" y="7" width="1" height="1" fill="#0D0E17" />
  </svg>
);

