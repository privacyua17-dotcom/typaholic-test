import React from 'react';
import { sanitizeAvatarBgColor, sanitizeCustomAvatarDataUrl } from '../data/avatars';
import { getRankedTier } from '../data/ranked';
import { AvatarFrameId, AvatarId } from '../types/game';
import { MascotPixel } from './BrandAndVfxAssets';
import { RankEmblemArt } from './assets/RankEmblemArt';

export interface AvatarWithFrameProps {
  avatarId: AvatarId | 'cat_sad';
  customPhotoUrl?: string | null;
  frameId?: AvatarFrameId;
  bgColor?: string;
  rankPoints?: number;
  size?: number;
  showRankEmblem?: boolean;
  className?: string;
}

export const AvatarWithFrame: React.FC<AvatarWithFrameProps> = ({
  avatarId,
  customPhotoUrl,
  frameId = 'frame_basic',
  bgColor = '#1B2030',
  rankPoints = 0,
  size = 44,
  showRankEmblem = false,
  className = '',
}) => {
  const safePhoto = sanitizeCustomAvatarDataUrl(customPhotoUrl);
  const safeBg = sanitizeAvatarBgColor(bgColor);
  const tier = getRankedTier(rankPoints);
  const borderWidth = size >= 64 ? 3 : 2;
  const innerSize = Math.max(18, size - borderWidth * 2 - 2);
  const rankBadgeSize = Math.max(12, Math.round(size * 0.28));

  let borderColor = '#3A435E';
  let glowShadow = 'none';
  let wrapperBg = safeBg;

  switch (frameId) {
    case 'frame_cyan_led':
      borderColor = '#57DCE0';
      glowShadow = '0 0 10px rgba(87, 220, 224, 0.55)';
      break;
    case 'frame_brass_pcb':
      borderColor = '#F5C84C';
      glowShadow = '0 0 8px rgba(245, 200, 76, 0.45)';
      break;
    case 'frame_cat_ears':
      borderColor = '#FF9159';
      glowShadow = '0 0 6px rgba(255, 145, 89, 0.38)';
      break;
    case 'frame_sakura_blossom':
      borderColor = '#FF91B5';
      glowShadow = '0 0 10px rgba(255, 145, 181, 0.5)';
      break;
    case 'frame_cyber_glitch':
      borderColor = '#A98BEF';
      glowShadow = '-2px 0 0 rgba(87, 220, 224, 0.7), 2px 0 0 rgba(255, 112, 166, 0.7)';
      break;
    case 'frame_rank_sync':
      borderColor = tier.color;
      glowShadow = `0 0 11px ${tier.color}66`;
      break;
    case 'frame_endgame_prismatic':
      borderColor = '#F5C84C';
      glowShadow = '0 0 14px rgba(245, 200, 76, 0.65), 0 0 22px rgba(87, 220, 224, 0.35)';
      wrapperBg = '#141724';
      break;
    default:
      break;
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Frame decoration: Pixel Cat Ears */}
      {frameId === 'frame_cat_ears' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 40 14"
          className="pointer-events-none absolute -top-[22%] inset-x-[6%] w-[88%] z-20"
          shapeRendering="crispEdges"
        >
          <polygon points="2,14 2,2 14,14" fill="#181822" />
          <polygon points="4,13 4,5 11,13" fill="#FF9159" />
          <polygon points="5,12 5,8 9,12" fill="#FF91B5" />
          <polygon points="38,14 38,2 26,14" fill="#181822" />
          <polygon points="36,13 36,5 29,13" fill="#FF9159" />
          <polygon points="35,12 35,8 31,12" fill="#FF91B5" />
        </svg>
      )}

      {/* Frame decoration: Gold PCB Traces */}
      {frameId === 'frame_brass_pcb' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="pointer-events-none absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] z-20"
          shapeRendering="crispEdges"
        >
          <rect x="0" y="0" width="6" height="2" fill="#F5C84C" />
          <rect x="0" y="0" width="2" height="6" fill="#F5C84C" />
          <rect x="42" y="0" width="6" height="2" fill="#F5C84C" />
          <rect x="46" y="0" width="2" height="6" fill="#F5C84C" />
          <rect x="0" y="46" width="6" height="2" fill="#F5C84C" />
          <rect x="0" y="42" width="2" height="6" fill="#F5C84C" />
          <rect x="42" y="46" width="6" height="2" fill="#F5C84C" />
          <rect x="46" y="42" width="2" height="6" fill="#F5C84C" />
        </svg>
      )}

      {/* Core Avatar Container */}
      <div
        className={`relative w-full h-full rounded-xl overflow-hidden flex items-center justify-center ${
          frameId === 'frame_endgame_prismatic' ? 'ring-1 ring-[#57DCE0]/60' : ''
        }`}
        style={{
          backgroundColor: wrapperBg,
          border: `${borderWidth}px solid ${borderColor}`,
          boxShadow: glowShadow,
        }}
      >
        {safePhoto ? (
          <img
            src={safePhoto}
            alt="Player avatar"
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <MascotPixel variant={avatarId} size={innerSize} />
        )}
      </div>

      {/* Frame decoration: Sakura Petals */}
      {frameId === 'frame_sakura_blossom' && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 z-20 rounded-full bg-[#FF91B5] border border-[#181822]"
            style={{ width: Math.max(7, size * 0.2), height: Math.max(7, size * 0.2) }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -left-1 z-20 rounded-full bg-[#FFC2D8] border border-[#181822]"
            style={{ width: Math.max(6, size * 0.16), height: Math.max(6, size * 0.16) }}
          />
        </>
      )}

      {/* Frame decoration: Endgame Prismatic Sparkle */}
      {frameId === 'frame_endgame_prismatic' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 -right-1.5 z-30 font-pixel leading-none text-[#F5C84C] drop-shadow-[0_0_4px_#57DCE0] animate-pulse"
          style={{ fontSize: Math.max(10, Math.round(size * 0.26)) }}
        >
          ✦
        </span>
      )}

      {/* Mini Rank Emblem Corner Badge (for frame_rank_sync or explicit showRankEmblem) */}
      {(frameId === 'frame_rank_sync' || showRankEmblem) && (
        <div
          className="pointer-events-none absolute -bottom-1 -right-1 z-30 rounded-md border border-[#181822] bg-[#121624] p-[1px] flex items-center justify-center"
          style={{ width: rankBadgeSize + 4, height: rankBadgeSize + 4 }}
        >
          <RankEmblemArt tierId={tier.id} size={rankBadgeSize} />
        </div>
      )}
    </div>
  );
};
