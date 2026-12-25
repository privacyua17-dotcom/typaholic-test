import React, { useEffect, useState } from 'react';
import { Keyboard, ShoppingBag, Swords, Trophy, User, type LucideIcon } from 'lucide-react';
import { soundEngine } from '../engine/audio';
import { GameState, Language } from '../types/game';
import { anyModalOpen } from '../utils/inputGuard';

interface MobileBottomNavProps {
  lang: Language;
  activeState: GameState;
  onNavigate: (target: 'STATE_MENU' | 'STATE_COLLECTION' | 'STATE_TYPING_PRACTICE' | 'STATE_LEADERBOARD' | 'STATE_PROFILE') => void;
}

const HUB_VISIBLE_STATES = new Set<GameState>([
  'STATE_MENU',
  'STATE_COLLECTION',
  'STATE_TYPING_PRACTICE',
  'STATE_MATCH_HISTORY',
  'STATE_LEADERBOARD',
  'STATE_PROFILE',
]);

const TABS: Array<{
  id: 'STATE_MENU' | 'STATE_COLLECTION' | 'STATE_TYPING_PRACTICE' | 'STATE_LEADERBOARD' | 'STATE_PROFILE';
  label: Record<Language, string>;
  icon: LucideIcon;
  accent: string;
  isCenter?: boolean;
}> = [
  { id: 'STATE_COLLECTION', label: { id: 'Toko', en: 'Shop' }, icon: ShoppingBag, accent: '#9F7AEA' },
  { id: 'STATE_TYPING_PRACTICE', label: { id: 'Latihan', en: 'Drill' }, icon: Keyboard, accent: '#78C87A' },
  { id: 'STATE_MENU', label: { id: 'ARENA', en: 'ARENA' }, icon: Swords, accent: '#52D6DE', isCenter: true },
  { id: 'STATE_LEADERBOARD', label: { id: 'Rank', en: 'Rank' }, icon: Trophy, accent: '#F0B93C' },
  { id: 'STATE_PROFILE', label: { id: 'Profil', en: 'Profile' }, icon: User, accent: '#FF70A6' },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  lang,
  activeState,
  onNavigate,
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const check = () => setModalOpen(anyModalOpen());
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-modal'],
    });
    return () => observer.disconnect();
  }, []);

  if (!HUB_VISIBLE_STATES.has(activeState) || modalOpen) {
    return null;
  }

  return (
    <nav
      aria-label={lang === 'id' ? 'Navigasi Utama Mobile' : 'Mobile Main Navigation'}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t-[3px] border-[#0D0E17] bg-[#1A1C2E]/96 backdrop-blur-md px-1.5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-6px_22px_rgba(13,14,23,0.65)] overflow-visible"
    >
      <div className="mx-auto grid max-w-[540px] grid-cols-5 items-end gap-1 overflow-visible">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            activeState === tab.id ||
            (tab.id === 'STATE_PROFILE' && activeState === 'STATE_MATCH_HISTORY');
          if (tab.isCenter) {
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (activeState === tab.id) return;
                  soundEngine.unlock();
                  soundEngine.playKeystroke(3);
                  onNavigate(tab.id);
                }}
                className="relative -mt-4 flex min-h-[54px] flex-col items-center justify-end gap-0.5 cursor-pointer group"
              >
                <span
                  className={`pixel-btn flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] transition-transform duration-150 group-active:scale-95 ${
                    active
                      ? 'border-[#52D6DE] bg-gradient-to-b from-[#1E5066] to-[#112A38] text-[#52D6DE] ring-2 ring-[#52D6DE]/55 shadow-[0_0_14px_rgba(82,214,222,0.4),0_4px_0_#0D0E17]'
                      : 'border-[#0D0E17] bg-gradient-to-b from-[#2F3454] to-[#242740] text-[#EFEAD8]'
                  }`}
                >
                  <Icon className="w-6 h-6 shrink-0" />
                </span>
                <span
                  className={`font-pixel text-[10px] leading-none tracking-tight ${
                    active ? 'text-[#52D6DE]' : 'text-[#EFEAD8]/80'
                  }`}
                >
                  {tab.label[lang]}
                </span>
              </button>
            );
          }
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (activeState === tab.id) return;
                soundEngine.unlock();
                soundEngine.playKeystroke(2);
                onNavigate(tab.id);
              }}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-1 transition-all cursor-pointer ${
                active
                  ? 'bg-[#242740] text-[#EFEAD8] border border-[#0D0E17]'
                  : 'text-[#9BA3C2] hover:text-[#EFEAD8]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-[3px] rounded-full"
                  style={{ backgroundColor: tab.accent }}
                />
              )}
              <Icon
                className="w-5 h-5 shrink-0"
                style={{ color: active ? tab.accent : undefined }}
              />
              <span
                className={`font-pixel text-[10px] leading-none tracking-tight ${
                  active ? 'text-[#EFEAD8]' : 'text-[#9BA3C2]'
                }`}
              >
                {tab.label[lang]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
