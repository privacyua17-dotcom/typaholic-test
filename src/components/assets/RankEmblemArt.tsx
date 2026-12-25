import React from 'react';
import { RankedTierId } from '../../data/ranked';

interface RankEmblemArtProps {
  tierId: RankedTierId;
  size?: number;
  className?: string;
}

/**
 * 6 crisp 32x32 pixel-art Ranked Tier Emblems grounded in mechanical keyboard hardware:
 * Membran -> Outemu Bronze -> Cherry Silver -> Gateron Gold -> Artisan Emerald -> Endgame Grandmaster.
 */
export const RankEmblemArt: React.FC<RankEmblemArtProps> = ({
  tierId,
  size = 32,
  className = '',
}) => {
  const renderArt = () => {
    switch (tierId) {
      case 'membran':
        return (
          <>
            {/* Dull iron octagon frame + simple gray rubber dome */}
            <rect x="8" y="3" width="16" height="26" fill="#0D0E17" />
            <rect x="3" y="8" width="26" height="16" fill="#0D0E17" />
            <rect x="5" y="5" width="22" height="22" fill="#0D0E17" />
            <rect x="9" y="5" width="14" height="22" fill="#3C4052" />
            <rect x="5" y="9" width="22" height="14" fill="#3C4052" />
            <rect x="7" y="7" width="18" height="18" fill="#5D6278" />
            <rect x="9" y="7" width="14" height="2" fill="#9FA4BA" />
            <rect x="9" y="7" width="5" height="1" fill="#E3E6F2" />
            <rect x="9" y="23" width="14" height="2" fill="#2A2D3D" />
            {/* Simple rubber dome center */}
            <rect x="11" y="10" width="10" height="12" fill="#232634" />
            <rect x="10" y="11" width="12" height="10" fill="#232634" />
            <rect x="12" y="12" width="8" height="8" fill="#7C8299" />
            <rect x="14" y="13" width="4" height="6" fill="#B5BACD" />
            <rect x="13" y="14" width="6" height="4" fill="#B5BACD" />
            <rect x="15" y="15" width="2" height="2" fill="#E3E6F2" />
          </>
        );

      case 'outemu_perunggu':
        return (
          <>
            {/* Copper-bronze cross-stem switch with small bronze side plates */}
            <rect x="2" y="12" width="4" height="8" fill="#0D0E17" />
            <rect x="26" y="12" width="4" height="8" fill="#0D0E17" />
            <rect x="3" y="13" width="3" height="6" fill="#C4713B" />
            <rect x="26" y="13" width="3" height="6" fill="#C4713B" />
            <rect x="5" y="4" width="22" height="24" fill="#0D0E17" />
            <rect x="7" y="6" width="18" height="20" fill="#4A2B1D" />
            <rect x="8" y="7" width="16" height="16" fill="#9E522B" />
            <rect x="9" y="8" width="14" height="2" fill="#F2AE79" />
            <rect x="9" y="8" width="5" height="1" fill="#FFE0C2" />
            {/* Dustproof [+] stem box */}
            <rect x="11" y="11" width="10" height="10" fill="#2A170E" />
            <rect x="12" y="12" width="8" height="8" fill="#E09257" />
            <rect x="15" y="13" width="2" height="6" fill="#3B1F11" />
            <rect x="13" y="15" width="6" height="2" fill="#3B1F11" />
            <rect x="15" y="15" width="2" height="2" fill="#FFE0C2" />
          </>
        );

      case 'cherry_perak':
        return (
          <>
            {/* Gleaming silver switch with symmetrical steel wings & ice-blue highlight */}
            <rect x="1" y="10" width="5" height="10" fill="#0D0E17" />
            <rect x="26" y="10" width="5" height="10" fill="#0D0E17" />
            <rect x="2" y="11" width="4" height="8" fill="#8FB2C9" />
            <rect x="26" y="11" width="4" height="8" fill="#8FB2C9" />
            <rect x="2" y="11" width="4" height="2" fill="#E6F4FC" />
            <rect x="26" y="11" width="4" height="2" fill="#E6F4FC" />
            <rect x="5" y="3" width="22" height="26" fill="#0D0E17" />
            <rect x="7" y="5" width="18" height="22" fill="#233040" />
            <rect x="8" y="6" width="16" height="18" fill="#6F90A8" />
            <rect x="9" y="7" width="14" height="2" fill="#E6F4FC" />
            {/* Cross stem */}
            <rect x="10" y="9" width="12" height="12" fill="#18222E" />
            <rect x="14" y="10" width="4" height="10" fill="#CBE1EC" />
            <rect x="11" y="13" width="10" height="4" fill="#CBE1EC" />
            <rect x="15" y="11" width="2" height="8" fill="#FFFFFF" />
            <rect x="12" y="14" width="8" height="2" fill="#FFFFFF" />
            {/* Ice-blue top indicator */}
            <rect x="14" y="2" width="4" height="2" fill="#57DCE0" />
          </>
        );

      case 'gateron_emas':
        return (
          <>
            {/* Layered golden wings + pure gold switch + top star crest */}
            <rect x="0" y="10" width="6" height="10" fill="#0D0E17" />
            <rect x="26" y="10" width="6" height="10" fill="#0D0E17" />
            <rect x="1" y="11" width="4" height="8" fill="#B87A14" />
            <rect x="27" y="11" width="4" height="8" fill="#B87A14" />
            <rect x="2" y="8" width="4" height="14" fill="#0D0E17" />
            <rect x="26" y="8" width="4" height="14" fill="#0D0E17" />
            <rect x="3" y="9" width="3" height="12" fill="#F5C84C" />
            <rect x="26" y="9" width="3" height="12" fill="#F5C84C" />
            <rect x="3" y="9" width="3" height="2" fill="#FFF7CC" />
            <rect x="26" y="9" width="3" height="2" fill="#FFF7CC" />

            <rect x="6" y="4" width="20" height="25" fill="#0D0E17" />
            <rect x="7" y="5" width="18" height="22" fill="#4B360C" />
            <rect x="8" y="6" width="16" height="18" fill="#E0A526" />
            <rect x="9" y="7" width="14" height="2" fill="#FFF5BA" />

            {/* Pure gold cross stem */}
            <rect x="10" y="9" width="12" height="12" fill="#2E1F05" />
            <rect x="14" y="10" width="4" height="10" fill="#F5C84C" />
            <rect x="11" y="13" width="10" height="4" fill="#F5C84C" />
            <rect x="15" y="12" width="2" height="6" fill="#FFF7CC" />
            <rect x="13" y="14" width="6" height="2" fill="#FFF7CC" />

            {/* Top star crest */}
            <rect x="14" y="0" width="4" height="5" fill="#F5C84C" />
            <rect x="12" y="2" width="8" height="2" fill="#F5C84C" />
            <rect x="15" y="1" width="2" height="3" fill="#FFFFFF" />
            {/* Bottom contact pins */}
            <rect x="11" y="27" width="2" height="4" fill="#F5C84C" />
            <rect x="19" y="27" width="2" height="4" fill="#F5C84C" />
          </>
        );

      case 'artisan_zamrud':
        return (
          <>
            {/* Wide obsidian-gold wings + glowing emerald crystal artisan keycap */}
            <rect x="0" y="8" width="6" height="15" fill="#0D0E17" />
            <rect x="26" y="8" width="6" height="15" fill="#0D0E17" />
            <rect x="1" y="9" width="4" height="13" fill="#0F2A20" />
            <rect x="27" y="9" width="4" height="13" fill="#0F2A20" />
            <rect x="1" y="9" width="4" height="2" fill="#F5C84C" />
            <rect x="27" y="9" width="4" height="2" fill="#F5C84C" />
            <rect x="2" y="13" width="3" height="6" fill="#24B57B" />
            <rect x="27" y="13" width="3" height="6" fill="#24B57B" />

            <rect x="5" y="2" width="22" height="27" fill="#0D0E17" />
            <rect x="6" y="3" width="20" height="25" fill="#F5C84C" />
            <rect x="8" y="5" width="16" height="21" fill="#0F3326" />
            <rect x="9" y="6" width="14" height="17" fill="#24B57B" />
            {/* Emerald faceted crystal core */}
            <rect x="11" y="8" width="10" height="12" fill="#5CE0A4" />
            <rect x="12" y="9" width="8" height="3" fill="#C9FFE5" />
            <rect x="14" y="12" width="4" height="6" fill="#0F3326" />
            <rect x="15" y="13" width="2" height="4" fill="#F5C84C" />
            {/* Gold filigree crest & pins */}
            <rect x="13" y="1" width="6" height="2" fill="#5CE0A4" />
            <rect x="15" y="0" width="2" height="2" fill="#F5C84C" />
            <rect x="10" y="26" width="3" height="4" fill="#F5C84C" />
            <rect x="19" y="26" width="3" height="4" fill="#F5C84C" />
          </>
        );

      case 'endgame_grandmaster':
      default:
        return (
          <>
            {/* Corner sparkles */}
            <rect x="2" y="2" width="2" height="2" fill="#57DCE0" />
            <rect x="28" y="2" width="2" height="2" fill="#F5C84C" />
            <rect x="2" y="26" width="2" height="2" fill="#FF70A6" />
            <rect x="28" y="26" width="2" height="2" fill="#57DCE0" />

            {/* Stacked grand wings */}
            <rect x="0" y="7" width="6" height="16" fill="#0D0E17" />
            <rect x="26" y="7" width="6" height="16" fill="#0D0E17" />
            <rect x="1" y="8" width="4" height="13" fill="#FF70A6" />
            <rect x="27" y="8" width="4" height="13" fill="#FF70A6" />
            <rect x="1" y="8" width="4" height="3" fill="#FFC2DB" />
            <rect x="27" y="8" width="4" height="3" fill="#FFC2DB" />
            <rect x="2" y="12" width="2" height="5" fill="#F5C84C" />
            <rect x="28" y="12" width="2" height="5" fill="#F5C84C" />
            <rect x="2" y="18" width="3" height="3" fill="#57DCE0" />
            <rect x="27" y="18" width="3" height="3" fill="#57DCE0" />

            {/* Outer gold-trimmed chassis */}
            <rect x="5" y="2" width="22" height="28" fill="#0D0E17" />
            <rect x="6" y="3" width="20" height="26" fill="#F5C84C" />
            <rect x="8" y="5" width="16" height="22" fill="#2A0F24" />
            <rect x="9" y="6" width="14" height="18" fill="#9E2B61" />
            <rect x="10" y="7" width="12" height="2" fill="#FF94C0" />

            {/* Prismatic crystal switch stem */}
            <rect x="11" y="9" width="10" height="12" fill="#0D0E17" />
            <rect x="14" y="10" width="4" height="10" fill="#57DCE0" />
            <rect x="12" y="13" width="8" height="4" fill="#57DCE0" />
            <rect x="15" y="11" width="2" height="8" fill="#FFFFFF" />
            <rect x="13" y="14" width="6" height="2" fill="#FFFFFF" />

            {/* Apex crest + gold/cyan PCB pins */}
            <rect x="12" y="0" width="8" height="3" fill="#57DCE0" />
            <rect x="14" y="0" width="4" height="2" fill="#FFFFFF" />
            <rect x="10" y="27" width="3" height="4" fill="#F5C84C" />
            <rect x="19" y="27" width="3" height="4" fill="#F5C84C" />
            <rect x="15" y="27" width="2" height="4" fill="#57DCE0" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
};
