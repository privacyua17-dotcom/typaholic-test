import React, { useEffect } from 'react';
import { soundEngine } from '../engine/audio';
import { Language, SoloContractDef } from '../types/game';
import { isTopModal, popModal, pushModal } from '../utils/inputGuard';
import { FileCheck2, ShieldAlert, Sparkles } from 'lucide-react';

interface ContractDraftModalProps {
  lang: Language;
  stageCleared: number;
  options: SoloContractDef[];
  onSelect: (contract: SoloContractDef) => void;
}

export const ContractDraftModal: React.FC<ContractDraftModalProps> = ({
  lang,
  stageCleared,
  options,
  onSelect,
}) => {
  useEffect(() => {
    pushModal('contract-draft-modal');
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isTopModal('contract-draft-modal')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1' && options[0]) {
        e.preventDefault();
        soundEngine.playCashChime();
        onSelect(options[0]);
      } else if (e.key === '2' && options[1]) {
        e.preventDefault();
        soundEngine.playCashChime();
        onSelect(options[1]);
      } else if (e.key === '3' && options[2]) {
        e.preventDefault();
        soundEngine.playCashChime();
        onSelect(options[2]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      popModal('contract-draft-modal');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onSelect, options]);

  return (
    <div className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-[960px] rounded-2xl border-[3px] border-[#F5C84C] bg-[#20202C] p-5 sm:p-6 keeb-shadow-lg space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#34344A] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl border-2 border-[#181822] bg-[#F5C84C] flex items-center justify-center text-[#181822]">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-pixel text-[11px] text-[#8CCF8A]">
                {lang === 'id'
                  ? `BOSS TAHAP ${stageCleared} DITAKLUKKAN · DRAFT KONTRAK SOLO`
                  : `STAGE ${stageCleared} BOSS CLEARED · SOLO CONTRACT DRAFT`}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                {lang === 'id'
                  ? 'Pilih 1 Kontrak Modifikasi Run [1–3]'
                  : 'Draft 1 Run Contract Modifier [1–3]'}
              </h2>
            </div>
          </div>

          <span className="rounded-lg border-2 border-[#181822] bg-[#161722] px-3 py-1 font-mono-keeb text-[11px] font-bold text-[#F5C84C]">
            {lang === 'id' ? 'Aktif permanen di run ini' : 'Active for remainder of run'}
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {options.map((contract, idx) => (
            <button
              key={contract.id}
              type="button"
              onClick={() => {
                soundEngine.playCashChime();
                onSelect(contract);
              }}
              className="group rounded-2xl border-[3px] border-[#181822] bg-[#292A3B] hover:bg-[#313347] p-4 text-left keeb-shadow hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between gap-3.5"
              style={{ borderColor: contract.accentColor }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-md border border-[#181822] px-2 py-0.5 font-pixel text-[10px] text-[#181822]"
                    style={{ backgroundColor: contract.accentColor }}
                  >
                    [{idx + 1}] {contract.tag[lang]}
                  </span>
                  <Sparkles className="w-4 h-4 text-[#F5C84C] opacity-80 group-hover:opacity-100" />
                </div>

                <div className="font-display text-lg font-extrabold text-white leading-tight">
                  {contract.name[lang]}
                </div>

                <div className="rounded-xl border border-[#8CCF8A]/40 bg-[#15281F] p-2.5 text-xs text-[#8CCF8A] leading-snug">
                  <div className="font-pixel text-[10px] mb-1">
                    + {lang === 'id' ? 'KEUNTUNGAN' : 'UPSIDE'}
                  </div>
                  {contract.upside[lang]}
                </div>

                <div className="rounded-xl border border-[#FF9159]/40 bg-[#2C1E1A] p-2.5 text-xs text-[#FF9159] leading-snug">
                  <div className="font-pixel text-[10px] mb-1 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    <span>{lang === 'id' ? 'RISIKO' : 'TRADEOFF'}</span>
                  </div>
                  {contract.tradeoff[lang]}
                </div>
              </div>

              <div
                className="w-full rounded-xl border-2 border-[#181822] py-2 text-center font-pixel text-[11px] text-[#181822]"
                style={{ backgroundColor: contract.accentColor }}
              >
                {lang === 'id' ? `PILIH [${idx + 1}]` : `SELECT [${idx + 1}]`}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
