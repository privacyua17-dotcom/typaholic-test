import React, { useEffect } from 'react';
import {
  ALL_CATALOG_SKILLS,
  CATEGORY_LABELS,
  MERGE_RECIPES,
  RARITY_STYLES,
} from '../data/catalog';
import { soundEngine } from '../engine/audio';
import { Language, SkillCategory, SkillRarity } from '../types/game';
import { SkillCardArt } from './SkillCardArt';
import { isTopModal, popModal, pushModal } from '../utils/inputGuard';
import { Check, GitMerge, Info, Lock, Sparkles, X } from 'lucide-react';

export interface InspectableSkill {
  id: string;
  artId?: string;
  name: string;
  category: SkillCategory;
  rarity: SkillRarity;
  cost?: number;
  description: Record<Language, string>;
}

interface SkillMergePopoverProps {
  skill: InspectableSkill;
  lang: Language;
  ownedIds?: string[];
  discoveredMerges?: string[];
  onClose: () => void;
}

export const SkillMergePopover: React.FC<SkillMergePopoverProps> = ({
  skill,
  lang,
  ownedIds = [],
  discoveredMerges = [],
  onClose,
}) => {
  useEffect(() => {
    pushModal('skill-merge-popover');
    const onKey = (e: KeyboardEvent) => {
      if (!isTopModal('skill-merge-popover')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playKeystroke(0);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      popModal('skill-merge-popover');
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose]);

  const ownedSet = new Set(ownedIds);
  const unlockedMergeSet = new Set(discoveredMerges);
  const rarityStyle = RARITY_STYLES[skill.rarity] || RARITY_STYLES.BIASA;
  const catStyle = CATEGORY_LABELS[skill.category] || CATEGORY_LABELS.AKSESORI;

  const partnerRecipes = MERGE_RECIPES.filter(
    (r) => r.ingredientA === skill.id || r.ingredientB === skill.id
  );
  const sourceRecipe = MERGE_RECIPES.find((r) => r.resultId === skill.id);

  const findSkill = (id: string) => ALL_CATALOG_SKILLS.find((s) => s.id === id);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm sm:max-w-[540px] max-h-[88vh] overflow-y-auto pixel-panel"
      >
        {/* Top Bar */}
        <div
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 border-b-2 border-[#0D0E17] sticky top-0 z-10"
          style={rarityStyle.cardStyle}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Info className="w-4 h-4 text-[#F0B93C] shrink-0" />
            <span className="font-mono-keeb text-xs font-extrabold text-[#EFEAD8] truncate">
              {lang === 'id' ? 'Detail Kartu & Merge' : 'Card Info & Merge'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(0);
              onClose();
            }}
            className="pixel-btn inline-flex items-center justify-center gap-1 rounded-lg bg-[#1A1C2E]/90 px-2.5 py-1 font-mono-keeb text-[11px] font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer min-h-[38px] shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">[ESC]</span>
          </button>
        </div>

        {/* Main Card Showcase (88px Sprite + Category + Rarity + Description) */}
        <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
          <div className="flex items-start gap-3 rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-3">
            <SkillCardArt id={skill.artId || skill.id} size={88} />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                  style={{ backgroundColor: catStyle.color }}
                >
                  [{lang === 'id' ? catStyle.tag : catStyle.tagEn}]
                </span>
                <span
                  className="rounded border border-[#181822] px-1.5 py-0.5 font-pixel text-[10px]"
                  style={{ backgroundColor: rarityStyle.pillBg, color: rarityStyle.pillText }}
                >
                  {lang === 'id' ? rarityStyle.label : rarityStyle.labelEn}
                </span>
                {typeof skill.cost === 'number' && skill.cost > 0 && (
                  <span className="ml-auto font-mono-keeb text-xs font-extrabold text-[#F5C84C]">
                    ${skill.cost}
                  </span>
                )}
              </div>
              <h3 className="font-display text-lg font-extrabold text-white leading-tight">
                {skill.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#F4EBDD]/90 leading-snug">
                {skill.description[lang]}
              </p>
            </div>
          </div>

          {/* Merge Relationships */}
          {partnerRecipes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#57DCE0]">
                <GitMerge className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id' ? 'BISA DI-MERGE DENGAN:' : 'CAN MERGE WITH:'}
                </span>
              </div>

              {partnerRecipes.map((recipe) => {
                const partnerId =
                  recipe.ingredientA === skill.id ? recipe.ingredientB : recipe.ingredientA;
                const partner = findSkill(partnerId);
                const partnerOwned = ownedSet.has(partnerId);
                const mergeUnlocked = unlockedMergeSet.has(recipe.id);
                const resStyle = RARITY_STYLES[recipe.result.rarity];

                return (
                  <div
                    key={recipe.id}
                    className="rounded-xl border-2 border-[#181822] bg-[#171923] p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SkillCardArt id={partnerId} size={44} />
                        <div className="min-w-0">
                          <div className="font-display text-sm font-extrabold text-white truncate">
                            + {partner?.name || partnerId}
                          </div>
                          <div className="text-[11px] text-[#F4EBDD]/70 truncate">
                            {partner?.description[lang]}
                          </div>
                        </div>
                      </div>

                      {partnerOwned && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#181822] bg-[#8CCF8A] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#14261C] shadow-[0_0_12px_rgba(140,207,138,0.55)] shrink-0">
                          <Check className="w-3 h-3" />
                          {lang === 'id' ? 'Sudah ada di Skuad!' : 'Owned in Squad!'}
                        </span>
                      )}
                    </div>

                    {/* Resulting Hybrid Card */}
                    <div
                      className="rounded-xl border-2 p-2.5 flex items-center gap-3"
                      style={
                        mergeUnlocked
                          ? resStyle.cardStyle
                          : { background: '#12131C', borderColor: '#2E3446' }
                      }
                    >
                      <SkillCardArt
                        id={recipe.result.id}
                        size={48}
                        locked={!mergeUnlocked}
                      />
                      <div className="min-w-0 flex-1">
                        {mergeUnlocked ? (
                          <>
                            <div className="flex items-center gap-1.5">
                              <span
                                className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                                style={{ backgroundColor: resStyle.pillBg }}
                              >
                                [HYBRID]
                              </span>
                              <span className="font-display text-sm font-extrabold text-[#F5C84C] truncate">
                                {recipe.result.name}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#F4EBDD]/85 leading-snug mt-0.5">
                              {recipe.result.description[lang]}
                            </p>
                          </>
                        ) : (
                          <>
                            <div className="inline-flex items-center gap-1 font-pixel text-xs text-[#64748B]">
                              <Lock className="w-3 h-3" /> ??? (HYBRID)
                            </div>
                            <p className="text-[11px] text-[#94A3B8]/85 mt-0.5">
                              {lang === 'id'
                                ? 'Pegang kedua kartu ini di Squad saat Fase Belanja untuk membuka!'
                                : 'Hold both cards in Squad during Buy Phase to reveal!'}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {sourceRecipe && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#F5C84C]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id' ? 'BAHAN GABUNGAN HYBRID:' : 'HYBRID RECIPE INGREDIENTS:'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[sourceRecipe.ingredientA, sourceRecipe.ingredientB].map((ingId) => {
                  const ing = findSkill(ingId);
                  const ingOwned = ownedSet.has(ingId);
                  return (
                    <div
                      key={ingId}
                      className="rounded-xl border-2 border-[#181822] bg-[#171923] p-2.5 flex items-center gap-2.5"
                    >
                      <SkillCardArt id={ingId} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xs font-extrabold text-white truncate">
                          {ing?.name || ingId}
                        </div>
                        {ingOwned && (
                          <span className="inline-block mt-0.5 rounded bg-[#8CCF8A] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#14261C]">
                            {lang === 'id' ? 'Sudah ada di Skuad!' : 'In Squad!'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {partnerRecipes.length === 0 && !sourceRecipe && (
            <div className="rounded-xl border-2 border-dashed border-[#343B52] bg-[#181A24] px-3.5 py-2.5 text-xs font-mono-keeb text-[#F4EBDD]/75">
              {lang === 'id'
                ? 'Kartu ini adalah efek langsung/modifikasi aktif tanpa resep Merge — langsung memperkuat build keyboard kamu!'
                : 'Standalone card/mod without a Merge recipe — directly empowers your keyboard build!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
