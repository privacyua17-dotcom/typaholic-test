import React from 'react';

interface SkillCardArtProps {
  id?: string;
  artId?: string;
  size?: number;
  locked?: boolean;
}

/**
 * Self-contained 16x16 crisp pixel-art SVG sprites for Artisans, Enhancements & Skills.
 */
export const SkillCardArt: React.FC<SkillCardArtProps> = ({
  id,
  artId,
  size = 44,
  locked = false,
}) => {
  const resolvedId = artId || id || 'default';

  const renderPixels = () => {
    if (locked) {
      return (
        <>
          <rect x="2" y="2" width="12" height="12" fill="#13141E" />
          <rect x="6" y="3" width="4" height="2" fill="#3B4254" />
          <rect x="9" y="5" width="2" height="2" fill="#3B4254" />
          <rect x="7" y="7" width="2" height="2" fill="#3B4254" />
          <rect x="7" y="11" width="2" height="2" fill="#3B4254" />
        </>
      );
    }

    switch (resolvedId) {
      case 'krytox_205g0':
        return (
          <>
            <rect x="4" y="5" width="6" height="9" fill="#0D0E17" />
            <rect x="5" y="6" width="4" height="7" fill="#F4EBDD" />
            <rect x="5" y="9" width="4" height="4" fill="#57DCE0" />
            <rect x="5" y="3" width="4" height="2" fill="#292936" />
            <rect x="11" y="3" width="2" height="9" fill="#D4A838" />
            <rect x="11" y="12" width="2" height="2" fill="#57DCE0" />
          </>
        );
      case 'brass_plate':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#0D0E17" />
            <rect x="3" y="4" width="10" height="8" fill="#F5C84C" />
            <rect x="4" y="5" width="2" height="2" fill="#0D0E17" />
            <rect x="7" y="5" width="2" height="2" fill="#0D0E17" />
            <rect x="10" y="5" width="2" height="2" fill="#0D0E17" />
            <rect x="4" y="8" width="2" height="2" fill="#0D0E17" />
            <rect x="7" y="8" width="2" height="2" fill="#0D0E17" />
            <rect x="10" y="8" width="2" height="2" fill="#0D0E17" />
          </>
        );
      case 'tempest_tape':
        return (
          <>
            <rect x="3" y="4" width="10" height="8" fill="#0D0E17" />
            <rect x="4" y="5" width="8" height="6" fill="#F5C84C" />
            <rect x="6" y="6" width="4" height="4" fill="#7C6447" />
            <rect x="11" y="2" width="2" height="3" fill="#FF5559" />
          </>
        );
      case 'poron_foam':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#0D0E17" />
            <rect x="3" y="4" width="10" height="8" fill="#1F4A37" />
            <rect x="4" y="5" width="8" height="2" fill="#8CCF8A" />
            <rect x="4" y="8" width="8" height="1" fill="#57DCE0" />
            <rect x="4" y="10" width="8" height="1" fill="#8CCF8A" />
          </>
        );
      case 'pe_foam':
        return (
          <>
            <rect x="2" y="4" width="12" height="8" fill="#0D0E17" />
            <rect x="3" y="5" width="10" height="6" fill="#F4EBDD" />
            <rect x="4" y="6" width="8" height="2" fill="#FFFFFF" />
            <rect x="4" y="9" width="8" height="1" fill="#8CCF8A" />
          </>
        );
      case 'holee_mod':
        return (
          <>
            <rect x="2" y="6" width="12" height="4" fill="#0D0E17" />
            <rect x="3" y="7" width="10" height="2" fill="#C4B7A6" />
            <rect x="5" y="4" width="6" height="8" fill="#FF91B5" />
            <rect x="6" y="5" width="4" height="6" fill="#F4EBDD" />
          </>
        );
      case 'lucky_cat':
        return (
          <>
            <rect x="4" y="3" width="2" height="2" fill="#FF9159" />
            <rect x="10" y="3" width="2" height="2" fill="#FF9159" />
            <rect x="4" y="5" width="8" height="8" fill="#F4EBDD" />
            <rect x="5" y="7" width="1" height="1" fill="#0D0E17" />
            <rect x="10" y="7" width="1" height="1" fill="#0D0E17" />
            <rect x="6" y="10" width="4" height="2" fill="#F5C84C" />
          </>
        );
      case 'kopi_susu':
      case 'kopi_tumpah':
        return (
          <>
            <rect x="5" y="4" width="6" height="10" fill="#0D0E17" />
            <rect x="6" y="5" width="4" height="4" fill="#F4EBDD" />
            <rect x="6" y="9" width="4" height="4" fill="#7C4E2D" />
            <rect x="8" y="1" width="1" height="4" fill="#8CCF8A" />
          </>
        );
      case 'gateron_oil_king':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#2A2E39" />
            <rect x="4" y="5" width="8" height="7" fill="#111218" />
            <rect x="5" y="6" width="6" height="5" fill="#242732" />
            <rect x="7" y="7" width="2" height="3" fill="#F5C84C" />
            <rect x="5" y="12" width="1" height="2" fill="#F5C84C" />
            <rect x="10" y="12" width="1" height="2" fill="#F5C84C" />
          </>
        );
      case 'linear_red_card':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#FF5559" />
            <rect x="4" y="5" width="8" height="7" fill="#0D0E17" />
            <rect x="5" y="6" width="6" height="5" fill="#F4EBDD" />
            <rect x="7" y="7" width="2" height="3" fill="#FF5559" />
            <rect x="5" y="12" width="1" height="2" fill="#F5C84C" />
            <rect x="10" y="12" width="1" height="2" fill="#F5C84C" />
          </>
        );
      case 'silent_clicky_hybrid':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#57DCE0" />
            <rect x="5" y="4" width="6" height="1" fill="#8CCF8A" />
            <rect x="4" y="5" width="8" height="7" fill="#143A42" />
            <rect x="5" y="6" width="6" height="5" fill="#F5C84C" />
            <rect x="6" y="8" width="1" height="1" fill="#0D0E17" />
            <rect x="9" y="8" width="1" height="1" fill="#0D0E17" />
            <rect x="5" y="12" width="1" height="2" fill="#57DCE0" />
            <rect x="10" y="12" width="1" height="2" fill="#57DCE0" />
          </>
        );
      case 'creamy_butter_linear':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#F5C84C" />
            <rect x="4" y="5" width="8" height="7" fill="#5C2026" />
            <rect x="5" y="6" width="6" height="5" fill="#FFF3C4" />
            <rect x="6" y="7" width="4" height="2" fill="#FF5559" />
            <rect x="5" y="12" width="1" height="2" fill="#F5C84C" />
            <rect x="10" y="12" width="1" height="2" fill="#F5C84C" />
          </>
        );
      case 'poppy_acoustic_board':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#143A42" />
            <rect x="3" y="4" width="10" height="3" fill="#F5C84C" />
            <rect x="3" y="7" width="10" height="3" fill="#F4EBDD" />
            <rect x="3" y="10" width="10" height="2" fill="#57DCE0" />
            <rect x="5" y="5" width="2" height="1" fill="#0D0E17" />
            <rect x="9" y="5" width="2" height="1" fill="#0D0E17" />
          </>
        );
      case 'tanker_brass_build':
        return (
          <>
            <rect x="2" y="2" width="12" height="12" fill="#3D2F10" />
            <rect x="3" y="3" width="10" height="10" fill="#F5C84C" />
            <rect x="5" y="5" width="6" height="6" fill="#FF91B5" />
            <rect x="6" y="6" width="4" height="4" fill="#F4EBDD" />
            <rect x="3" y="3" width="1" height="1" fill="#FFFFFF" />
            <rect x="12" y="3" width="1" height="1" fill="#FFFFFF" />
          </>
        );
      case 'kucing_begadang':
        return (
          <>
            <rect x="3" y="2" width="2" height="2" fill="#F5C84C" />
            <rect x="11" y="2" width="2" height="2" fill="#F5C84C" />
            <rect x="3" y="4" width="10" height="8" fill="#FF9159" />
            <rect x="4" y="6" width="3" height="2" fill="#0D0E17" />
            <rect x="9" y="6" width="3" height="2" fill="#0D0E17" />
            <rect x="7" y="6" width="2" height="1" fill="#0D0E17" />
            <rect x="6" y="9" width="4" height="2" fill="#F4EBDD" />
            <rect x="11" y="10" width="3" height="4" fill="#7C4E2D" />
            <rect x="11" y="9" width="3" height="1" fill="#FFFFFF" />
          </>
        );
      case 'pita_save':
      case 'solderan_konslet':
        return (
          <>
            <rect x="2" y="4" width="12" height="8" fill="#0D0E17" />
            <rect x="3" y="5" width="4" height="6" fill="#292936" />
            <rect x="9" y="5" width="4" height="6" fill="#FF5559" />
            <rect x="4" y="7" width="2" height="2" fill="#F4EBDD" />
            <rect x="10" y="7" width="2" height="2" fill="#F4EBDD" />
          </>
        );
      case 'kabel_konslet':
        return (
          <>
            <rect x="2" y="6" width="5" height="4" fill="#FF5559" />
            <rect x="9" y="6" width="5" height="4" fill="#57DCE0" />
            <rect x="6" y="4" width="4" height="2" fill="#F5C84C" />
            <rect x="7" y="6" width="2" height="4" fill="#FFFFFF" />
            <rect x="6" y="10" width="4" height="2" fill="#F5C84C" />
          </>
        );
      case 'black_cherry_pie':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#FF5559" />
            <rect x="4" y="5" width="8" height="4" fill="#0D0E17" />
            <rect x="5" y="6" width="6" height="2" fill="#323442" />
            <rect x="4" y="9" width="8" height="3" fill="#F4EBDD" />
            <rect x="6" y="7" width="1" height="1" fill="#FF5559" />
            <rect x="9" y="7" width="1" height="1" fill="#FF5559" />
            <rect x="5" y="12" width="1" height="2" fill="#F5C84C" />
            <rect x="10" y="12" width="1" height="2" fill="#F5C84C" />
          </>
        );
      case 'holy_panda':
      case 'outemu_blue':
      case 'thock_master':
        return (
          <>
            <rect
              x="6"
              y="2"
              width="4"
              height="3"
              fill={
                resolvedId === 'holy_panda'
                  ? '#FF9159'
                  : resolvedId === 'thock_master'
                  ? '#8CCF8A'
                  : '#57DCE0'
              }
            />
            <rect x="4" y="5" width="8" height="7" fill="#0D0E17" />
            <rect
              x="5"
              y="6"
              width="6"
              height="5"
              fill={
                resolvedId === 'holy_panda'
                  ? '#F4EBDD'
                  : resolvedId === 'thock_master'
                  ? '#525866'
                  : '#169DB6'
              }
            />
            <rect x="6" y="8" width="1" height="1" fill="#FFFFFF" />
            <rect x="9" y="8" width="1" height="1" fill="#FFFFFF" />
            <rect x="5" y="12" width="1" height="2" fill="#F5C84C" />
            <rect x="10" y="12" width="1" height="2" fill="#F5C84C" />
          </>
        );
      case 'aviator_cable':
      case 'coiled_aviator':
        return (
          <>
            <rect x="2" y="5" width="12" height="6" fill="#0D0E17" />
            <rect x="3" y="6" width="2" height="4" fill="#A98BEF" />
            <rect x="6" y="6" width="2" height="4" fill="#57DCE0" />
            <rect x="9" y="6" width="2" height="4" fill="#FF91B5" />
            <rect x="12" y="6" width="1" height="4" fill="#F5C84C" />
          </>
        );
      case 'double_shot_pbt':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#0D0E17" />
            <rect x="3" y="4" width="10" height="8" fill="#169DB6" />
            <rect x="4" y="4" width="8" height="5" fill="#52D6DE" />
            <rect x="4" y="4" width="3" height="1" fill="#D4F9FC" />
            <rect x="6" y="5" width="4" height="3" fill="#EFEAD8" />
          </>
        );
      case 'bandaged':
        return (
          <>
            <rect x="3" y="2" width="10" height="3" fill="#0D0E17" />
            <rect x="2" y="4" width="12" height="10" fill="#0D0E17" />
            <rect x="4" y="3" width="8" height="2" fill="#EB5358" />
            <rect x="3" y="5" width="10" height="8" fill="#EFEAD8" />
            <rect x="3" y="5" width="3" height="2" fill="#FFFFFF" />
            <rect x="7" y="7" width="2" height="4" fill="#78C87A" />
            <rect x="6" y="8" width="4" height="2" fill="#78C87A" />
          </>
        );
      case 'gold':
        return (
          <>
            <rect x="1" y="3" width="14" height="10" fill="#0D0E17" />
            <rect x="2" y="2" width="12" height="10" fill="#0D0E17" />
            <rect x="2" y="4" width="12" height="8" fill="#B5891C" />
            <rect x="3" y="3" width="10" height="7" fill="#F0B93C" />
            <rect x="3" y="3" width="4" height="2" fill="#FFF8D6" />
            <rect x="7" y="6" width="2" height="2" fill="#242740" />
          </>
        );
      case 'glass':
        return (
          <>
            <rect x="1" y="3" width="14" height="10" fill="#0D0E17" />
            <rect x="2" y="2" width="12" height="10" fill="#0D0E17" />
            <rect x="2" y="4" width="12" height="8" fill="#169DB6" />
            <rect x="3" y="3" width="10" height="7" fill="#9EEEF2" />
            <rect x="4" y="4" width="2" height="4" fill="#FFFFFF" />
            <rect x="9" y="6" width="2" height="2" fill="#FFFFFF" />
          </>
        );
      case 'steel':
        return (
          <>
            <rect x="1" y="3" width="14" height="10" fill="#0D0E17" />
            <rect x="2" y="2" width="12" height="10" fill="#0D0E17" />
            <rect x="2" y="4" width="12" height="8" fill="#475569" />
            <rect x="3" y="3" width="10" height="7" fill="#94A3B8" />
            <rect x="4" y="4" width="8" height="2" fill="#CBD5E1" />
            <rect x="4" y="3" width="4" height="1" fill="#F1F5F9" />
            <rect x="6" y="7" width="4" height="2" fill="#1E293B" />
          </>
        );
      case 'ceramic':
        return (
          <>
            <rect x="1" y="3" width="14" height="10" fill="#0D0E17" />
            <rect x="2" y="2" width="12" height="10" fill="#0D0E17" />
            <rect x="2" y="4" width="12" height="8" fill="#C4B7A6" />
            <rect x="3" y="3" width="10" height="7" fill="#EFEAD8" />
            <rect x="3" y="3" width="3" height="1" fill="#FFFFFF" />
            <rect x="5" y="5" width="6" height="3" fill="#52D6DE" />
            <rect x="8" y="4" width="1" height="4" fill="#242740" />
          </>
        );
      case 'soaked':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#0D0E17" />
            <rect x="3" y="4" width="10" height="8" fill="#169DB6" />
            <rect x="4" y="4" width="8" height="5" fill="#52D6DE" />
            <rect x="4" y="4" width="3" height="1" fill="#D4F9FC" />
            <rect x="7" y="2" width="2" height="2" fill="#52D6DE" />
            <rect x="5" y="10" width="2" height="3" fill="#9EEEF2" />
            <rect x="10" y="9" width="2" height="4" fill="#9EEEF2" />
          </>
        );
      case 'gateron_speed_silver':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#E2E8F0" />
            <rect x="4" y="5" width="8" height="7" fill="#1E293B" />
            <rect x="5" y="6" width="6" height="5" fill="#57DCE0" />
            <rect x="7" y="7" width="2" height="3" fill="#FFFFFF" />
            <rect x="5" y="12" width="1" height="2" fill="#57DCE0" />
            <rect x="10" y="12" width="1" height="2" fill="#57DCE0" />
          </>
        );
      case 'gasket_mount_poron':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#0D0E17" />
            <rect x="3" y="4" width="10" height="2" fill="#8CCF8A" />
            <rect x="3" y="7" width="10" height="2" fill="#57DCE0" />
            <rect x="3" y="10" width="10" height="2" fill="#8CCF8A" />
            <rect x="2" y="6" width="1" height="4" fill="#F5C84C" />
            <rect x="13" y="6" width="1" height="4" fill="#F5C84C" />
          </>
        );
      case 'tactile_panda_raw':
        return (
          <>
            <rect x="4" y="2" width="2" height="2" fill="#0D0E17" />
            <rect x="10" y="2" width="2" height="2" fill="#0D0E17" />
            <rect x="4" y="4" width="8" height="8" fill="#F4EBDD" />
            <rect x="5" y="6" width="2" height="2" fill="#0D0E17" />
            <rect x="9" y="6" width="2" height="2" fill="#0D0E17" />
            <rect x="7" y="9" width="2" height="2" fill="#FF9159" />
          </>
        );
      case 'spring_67g':
        return (
          <>
            <rect x="5" y="2" width="6" height="2" fill="#F5C84C" />
            <rect x="4" y="4" width="8" height="1" fill="#FFF3C4" />
            <rect x="5" y="6" width="6" height="1" fill="#D4A838" />
            <rect x="4" y="8" width="8" height="1" fill="#FFF3C4" />
            <rect x="5" y="10" width="6" height="1" fill="#D4A838" />
            <rect x="4" y="12" width="8" height="2" fill="#F5C84C" />
          </>
        );
      case 'cherry_mx_black':
        return (
          <>
            <rect x="6" y="2" width="4" height="3" fill="#475569" />
            <rect x="4" y="5" width="8" height="7" fill="#0F1118" />
            <rect x="5" y="6" width="6" height="5" fill="#1E293B" />
            <rect x="7" y="7" width="2" height="3" fill="#FF5559" />
            <rect x="5" y="12" width="1" height="2" fill="#F5C84C" />
            <rect x="10" y="12" width="1" height="2" fill="#F5C84C" />
          </>
        );
      case 'macro_pad_usb':
        return (
          <>
            <rect x="2" y="3" width="12" height="10" fill="#0D0E17" />
            <rect x="3" y="4" width="4" height="4" fill="#57DCE0" />
            <rect x="9" y="4" width="4" height="4" fill="#F5C84C" />
            <rect x="3" y="9" width="4" height="3" fill="#A98BEF" />
            <rect x="9" y="9" width="4" height="3" fill="#8CCF8A" />
          </>
        );
      case 'command_deck_overdrive':
        return (
          <>
            <rect x="1" y="3" width="14" height="10" fill="#0F172A" />
            <rect x="2" y="4" width="4" height="4" fill="#57DCE0" />
            <rect x="7" y="4" width="4" height="4" fill="#F5C84C" />
            <rect x="12" y="4" width="2" height="8" fill="#FF5559" />
            <rect x="2" y="9" width="9" height="3" fill="#8CCF8A" />
          </>
        );
      case 'artisan_koi':
        return (
          <>
            <rect x="3" y="4" width="10" height="8" fill="#143A42" />
            <rect x="4" y="5" width="8" height="6" fill="#57DCE0" />
            <rect x="5" y="6" width="5" height="3" fill="#FF9159" />
            <rect x="9" y="7" width="2" height="2" fill="#FFFFFF" />
            <rect x="5" y="9" width="2" height="1" fill="#F5C84C" />
          </>
        );
      case 'stabilizer_krytox':
        return (
          <>
            <rect x="2" y="6" width="12" height="3" fill="#CBD5E1" />
            <rect x="3" y="4" width="3" height="8" fill="#8CCF8A" />
            <rect x="10" y="4" width="3" height="8" fill="#8CCF8A" />
            <rect x="4" y="5" width="1" height="5" fill="#FFFFFF" />
            <rect x="11" y="5" width="1" height="5" fill="#FFFFFF" />
          </>
        );
      case 'obsidian':
        return (
          <>
            <rect x="2" y="4" width="12" height="8" fill="#1A1229" />
            <rect x="3" y="3" width="10" height="7" fill="#3B2561" />
            <rect x="5" y="4" width="3" height="4" fill="#A98BEF" />
            <rect x="9" y="5" width="2" height="3" fill="#57DCE0" />
          </>
        );
      case 'vampire':
        return (
          <>
            <rect x="2" y="4" width="12" height="8" fill="#3A0F1A" />
            <rect x="3" y="3" width="10" height="7" fill="#7F1D1D" />
            <rect x="5" y="6" width="1" height="3" fill="#FFFFFF" />
            <rect x="10" y="6" width="1" height="3" fill="#FFFFFF" />
            <rect x="10" y="9" width="1" height="2" fill="#FF5559" />
          </>
        );
      case 'red':
      case 'blue':
      case 'black':
      case 'gold_clip':
      case 'violet':
      case 'emerald':
      case 'clip_red':
      case 'clip_blue':
      case 'clip_black':
      case 'clip_gold':
      case 'clip_violet':
      case 'clip_emerald': {
        const ringColor =
          resolvedId === 'red' || resolvedId === 'clip_red'
            ? '#FF5559'
            : resolvedId === 'blue' || resolvedId === 'clip_blue'
            ? '#57DCE0'
            : resolvedId === 'black' || resolvedId === 'clip_black'
            ? '#525866'
            : resolvedId === 'violet' || resolvedId === 'clip_violet'
            ? '#A98BEF'
            : resolvedId === 'emerald' || resolvedId === 'clip_emerald'
            ? '#8CCF8A'
            : '#F5C84C';
        return (
          <>
            <rect x="4" y="2" width="8" height="4" fill="#0D0E17" />
            <rect x="2" y="4" width="4" height="8" fill="#0D0E17" />
            <rect x="10" y="4" width="4" height="8" fill="#0D0E17" />
            <rect x="4" y="10" width="8" height="4" fill="#0D0E17" />
            <rect x="5" y="3" width="6" height="2" fill={ringColor} />
            <rect x="3" y="5" width="2" height="6" fill={ringColor} />
            <rect x="11" y="5" width="2" height="6" fill={ringColor} />
            <rect x="5" y="11" width="6" height="2" fill={ringColor} />
            <rect x="5" y="3" width="3" height="1" fill="#FFFFFF" />
          </>
        );
      }
      case 'trim':
        return (
          <>
            <rect x="3" y="3" width="3" height="4" fill="#FF5559" />
            <rect x="10" y="3" width="3" height="4" fill="#FF5559" />
            <rect x="6" y="7" width="4" height="3" fill="#94A3B8" />
            <rect x="5" y="10" width="2" height="3" fill="#F4EBDD" />
            <rect x="9" y="10" width="2" height="3" fill="#F4EBDD" />
          </>
        );
      default:
        return (
          <>
            <rect x="2" y="5" width="12" height="6" fill="#0D0E17" />
            <rect x="3" y="6" width="2" height="4" fill="#A98BEF" />
            <rect x="6" y="6" width="2" height="4" fill="#57DCE0" />
            <rect x="9" y="6" width="2" height="4" fill="#FF91B5" />
            <rect x="12" y="6" width="1" height="4" fill="#F5C84C" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="pixelated shrink-0 rounded-lg border-2 border-[#0D0E17] bg-[#11121F] drop-shadow-[2px_2px_0_#0D0E17]"
      aria-hidden="true"
    >
      {renderPixels()}
    </svg>
  );
};
