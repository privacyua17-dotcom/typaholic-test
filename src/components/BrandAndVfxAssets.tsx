import React from 'react';
import { Language } from '../types/game';
import { AnyKeyboardShapeId } from './KeyboardVisual';

export type ProjectileShapeInput = AnyKeyboardShapeId;

export const TypaholicLogoPixel: React.FC<{ version?: string; lang?: Language }> = ({
  version = 'v0.7.0 // KEYCAP SIEGE',
  lang = 'id',
}) => (
  <div className="inline-flex flex-col items-start select-none">
    <div className="relative flex items-center gap-3 rounded-xl border-[3px] border-[#181822] bg-[#20202C] px-5 py-2.5 shadow-[5px_5px_0_#181822]">
      {/* Ikon Keycap Pixel di Kiri Logo */}
      <svg width="42" height="42" viewBox="0 0 16 16" shapeRendering="crispEdges">
        <rect x="1" y="2" width="14" height="12" fill="#181822" />
        <rect x="2" y="3" width="12" height="9" fill="#57DCE0" />
        <rect x="3" y="4" width="10" height="6" fill="#F4EBDD" />
        <rect x="6" y="5" width="4" height="1" fill="#181822" />
        <rect x="7" y="6" width="2" height="3" fill="#181822" />
        <rect x="12" y="1" width="3" height="3" fill="#F5C84C" />
      </svg>

      <div className="text-left">
        <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
          <span className="text-[#F5C84C] drop-shadow-[2px_2px_0_#181822]">TYPA</span>
          <span className="text-[#57DCE0] drop-shadow-[2px_2px_0_#181822]">HOLIC</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#FF5559] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-white border border-[#181822]">
            {version}
          </span>
          <span className="font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/75">
            {lang === 'id' ? 'KETIK CEPAT · KOMBO SAKIT' : 'TYPE FAST · BIG COMBO'}
          </span>
        </div>
      </div>
    </div>
  </div>
);

export const MascotPixel: React.FC<{
  variant: 'cat_happy' | 'cat_cool' | 'cat_sad' | 'penguin_king';
  size?: number;
}> = ({ variant, size = 48 }) => {
  if (variant === 'penguin_king') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
        {/* Mahkota emas kecil */}
        <rect x="5" y="1" width="6" height="2" fill="#F5C84C" />
        <rect x="5" y="0" width="1" height="1" fill="#F5C84C" />
        <rect x="7" y="0" width="2" height="1" fill="#F5C84C" />
        <rect x="10" y="0" width="1" height="1" fill="#F5C84C" />
        {/* Kepala Penguin */}
        <rect x="4" y="3" width="8" height="11" fill="#181822" />
        <rect x="5" y="4" width="6" height="9" fill="#3B4B75" />
        <rect x="6" y="5" width="4" height="4" fill="#F4EBDD" />
        <rect x="6" y="10" width="4" height="3" fill="#F4EBDD" />
        {/* Mata & Paruh */}
        <rect x="6" y="6" width="1" height="1" fill="#181822" />
        <rect x="9" y="6" width="1" height="1" fill="#181822" />
        <rect x="7" y="7" width="2" height="1" fill="#F5C84C" />
        {/* Headphone Merah */}
        <rect x="3" y="5" width="1" height="4" fill="#FF5559" />
        <rect x="12" y="5" width="1" height="4" fill="#FF5559" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
      {/* Telinga Kucing */}
      <rect x="3" y="2" width="2" height="2" fill="#181822" />
      <rect x="11" y="2" width="2" height="2" fill="#181822" />
      <rect x="4" y="3" width="1" height="1" fill="#FF91B5" />
      <rect x="11" y="3" width="1" height="1" fill="#FF91B5" />
      {/* Kepala */}
      <rect x="3" y="4" width="10" height="9" fill="#181822" />
      <rect x="4" y="5" width="8" height="7" fill="#F4EBDD" />
      <rect x="4" y="5" width="3" height="2" fill="#FF9159" />
      {/* Mata */}
      {variant === 'cat_cool' ? (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#181822" />
          <rect x="9" y="7" width="3" height="2" fill="#181822" />
          <rect x="7" y="7" width="2" height="1" fill="#181822" />
        </>
      ) : variant === 'cat_sad' ? (
        <>
          <rect x="5" y="7" width="1" height="2" fill="#57DCE0" />
          <rect x="10" y="7" width="1" height="2" fill="#57DCE0" />
          <rect x="7" y="10" width="2" height="1" fill="#FF5559" />
        </>
      ) : (
        <>
          <rect x="5" y="7" width="1" height="1" fill="#181822" />
          <rect x="10" y="7" width="1" height="1" fill="#181822" />
          <rect x="7" y="9" width="2" height="1" fill="#FF91B5" />
        </>
      )}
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
          <rect x="2" y="3" width="10" height="6" fill="#181822" />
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
          <rect x="2" y="2" width="8" height="8" fill="#FFFFFF" stroke="#181822" strokeWidth="1" />
          <rect x="4" y="4" width="4" height="2" fill="#E12D39" />
          <rect x="10" y="5" width="3" height="2" fill="#181822" />
        </svg>
      </span>
    );
  }
  if (shape === 'maltron_3d') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 12 12" shapeRendering="crispEdges">
          <rect x="2" y="2" width="8" height="8" fill="#181822" />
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
          <rect x="1" y="1" width="14" height="8" fill="#F4EBDD" stroke="#181822" strokeWidth="1" />
          <rect x="3" y="3" width="10" height="1" fill="#181822" />
          <rect x="3" y="5" width="7" height="1" fill="#8CCF8A" />
        </svg>
      </span>
    );
  }
  if (shape === 'classic_office_tkl' || shape === 'office_tkl') {
    return (
      <span className={wrapClass} aria-hidden="true">
        <svg width="24" height="18" viewBox="0 0 14 10" shapeRendering="crispEdges">
          <rect x="2" y="2" width="10" height="7" fill="#181822" />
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
          <rect x="1" y="3" width="13" height="3" fill="#181822" />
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
          <rect x="1" y="1" width="12" height="8" fill="#181822" />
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
        <rect x="1" y="3" width="11" height="4" fill="#181822" />
        <rect x="2" y="4" width="9" height="2" fill={color} />
        <rect x="11" y="2" width="4" height="6" fill="#F5C84C" />
      </svg>
    </span>
  );
};

export const CatPawSprite: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
    {/* Lengan bulu kucing oranye */}
    <rect x="4" y="0" width="8" height="6" fill="#181822" />
    <rect x="5" y="0" width="6" height="6" fill="#FF9159" />
    <rect x="6" y="1" width="2" height="2" fill="#D96B38" />
    {/* Telapak cakar membulat */}
    <rect x="2" y="5" width="12" height="9" fill="#181822" />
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
    <rect x="2" y="3" width="2" height="6" fill="#181822" />
    <rect x="3" y="4" width="1" height="4" fill="#FF9159" />
    {/* Badan melengkung menggeliat */}
    <rect x="4" y="8" width="11" height="5" fill="#181822" />
    <rect x="5" y="9" width="9" height="3" fill="#FF9159" />
    <rect x="7" y="9" width="2" height="2" fill="#D96B38" />
    <rect x="10" y="9" width="2" height="2" fill="#D96B38" />
    {/* Kaki depan lurus meregang */}
    <rect x="13" y="12" width="5" height="2" fill="#181822" />
    <rect x="14" y="12" width="4" height="1" fill="#F4EBDD" />
    {/* Kaki belakang */}
    <rect x="4" y="12" width="3" height="2" fill="#181822" />
    <rect x="5" y="12" width="1" height="2" fill="#F4EBDD" />
    {/* Kepala & kuping */}
    <rect x="13" y="5" width="5" height="5" fill="#181822" />
    <rect x="14" y="6" width="3" height="3" fill="#FF9159" />
    <rect x="13" y="4" width="1" height="2" fill="#FF91B5" />
    <rect x="17" y="4" width="1" height="2" fill="#FF91B5" />
    <rect x="16" y="7" width="1" height="1" fill="#181822" />
  </svg>
);

