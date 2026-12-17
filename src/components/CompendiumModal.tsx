import React, { useEffect, useState } from 'react';
import {
  ALL_CATALOG_SKILLS,
  ARTISANS,
  BOSS_BLINDS,
  BUILD_ARCHETYPES,
  CATEGORY_LABELS,
  KEYCAP_ENHANCEMENTS,
  MERGE_RECIPES,
  ORING_CLIPS,
  RARITY_STYLES,
} from '../data/catalog';
import { soundEngine } from '../engine/audio';
import {
  Language,
  PlayerProfile,
  SkillCategory,
  SkillRarity,
} from '../types/game';
import { SkillCardArt } from './SkillCardArt';
import { InspectableSkill, SkillMergePopover } from './SkillMergePopover';
import { isTopModal, popModal, pushModal } from '../utils/inputGuard';
import {
  BookOpen,
  GitMerge,
  HelpCircle,
  Info,
  Layers,
  Lock,
  Sparkles,
  Zap,
  X,
} from 'lucide-react';

interface CompendiumModalProps {
  lang: Language;
  profile: PlayerProfile;
  onClose: () => void;
}

type CompendiumTab = 'faq' | 'builds' | 'bosses' | 'items' | 'merges';
type ItemFilter = 'ALL' | SkillCategory;

interface CatalogDisplayItem {
  discoveryKey: string;
  artId: string;
  name: string;
  category: SkillCategory;
  rarity: SkillRarity;
  cost: number;
  description: Record<Language, string>;
}

const FAQ_ENTRIES: {
  q: Record<Language, string>;
  a: Record<Language, string>;
  badge: Record<Language, string>;
  color: string;
}[] = [
  {
    badge: { id: 'KETIKAN & KEMBAR', en: 'TYPING & DOUBLES' },
    color: '#8CCF8A',
    q: {
      id: 'Apakah huruf kembar (SAAT / COOL) perlu ditekan berkali-kali?',
      en: 'Do double letters (SAAT / COOL) require extra keystrokes?',
    },
    a: {
      id: 'Tidak! Semua kata memakai tepat 1 ketikan per huruf yang terlihat (SAAT = S-A-A-T, COOL = C-O-O-L). Khusus Paket Berlapis (Double-Shot), kartu menumpuk 2 kata normal berurutan: ketik kata atas dahulu, lalu kata inti di bawahnya!',
      en: 'No! Every word uses strictly 1 normal keystroke per visible letter (SAAT = S-A-A-T, COOL = C-O-O-L). Armored Double-Shot cards stack 2 normal words cleanly: clear the top word first, then the bottom core word!',
    },
  },
  {
    badge: { id: 'LIGA & KATA', en: 'LEAGUES & WORDS' },
    color: '#57DCE0',
    q: {
      id: 'Bagaimana cara kata dipilih di arena?',
      en: 'How are words selected for the 3 battle lanes?',
    },
    a: {
      id: 'Kamus disaring otomatis sesuai Liga: Pemula (3–6 huruf), Menengah (3–8 huruf), Pro (3–10 huruf). Tiga jalur aktif selalu memakai huruf awal yang berbeda agar pengetikan tidak pernah bentrok!',
      en: 'Words are filtered strictly by League: Beginner (3–6 letters), Standard (3–8), Pro (3–10). All active targets always start with unique first letters so targeting never collides.',
    },
  },
  {
    badge: { id: 'PANJANG vs LAJU', en: 'LENGTH vs SPEED' },
    color: '#F5C84C',
    q: {
      id: 'Apa bedanya kata pendek dan kata panjang?',
      en: 'What is the difference between short and long words?',
    },
    a: {
      id: 'Kata panjang melaju lebih pelan di lintasan dan menghasilkan kerusakan dasar serta tembus tameng lebih besar. Kata pendek cepat diselesaikan untuk menangkis atau menjaga kombo!',
      en: 'Longer words travel slower along the lane and deal heavier base damage + shield break. Shorter words fire faster for quick parries and clean streaks!',
    },
  },
  {
    badge: { id: 'JENIS PAKET', en: 'PACKET TYPES' },
    color: '#FF5559',
    q: {
      id: 'Apa arti warna & ikon di kartu lintasan?',
      en: 'What do the packet card colors and icons mean?',
    },
    a: {
      id: 'Merah Kirmizi (⚔️) = Serangan Lawan ke Blok Kiri/PCB/Kanan. Biru Elektrik (⚡) = Paket Kilat cepat. Baja (🛡️) = Paket Berlapis 2 kata berurutan. Ungu (☣️) = Pengganggu (Tinta Buta/Panas/Silau). Emas (🪙) = Keycap Emas (+$3 Dana)!',
      en: 'Crimson (⚔️) = Enemy Attack. Electric Blue (⚡) = Fast Blitz. Steel (🛡️) = 2-word Armored packet. Purple (☣️) = Disruption hazard (Blindspot/Overheat/Glare). Gold (🪙) = Golden Keycap (+$3 Cash)!',
    },
  },
  {
    badge: { id: 'JURUS & TANGKIS', en: 'ULTIMATE & PARRY' },
    color: '#8CCF8A',
    q: {
      id: 'Kapan menekan [ENTER] dan bagaimana cara Tangkis Balik?',
      en: 'When do I press [ENTER] and how does Counter-Parry work?',
    },
    a: {
      id: 'Saat Bar Jurus 100%, cukup tekan tombol [ENTER] untuk menyapu bersih semua paket lawan & menembakkan Mega Packet! Kartu SERANG memiliki jeda 2.5 detik setelah ditembakkan, dan TANGKIS memantulkan serangan jika paket lawan berada di 25% Zona Kritis!',
      en: 'When the Ultimate Bar hits 100%, press [ENTER] immediately to clear enemy packets and fire a Mega Packet! ATTACK has a 2.5s cooldown after firing, and PARRY reflects threats flashing inside the 25% Critical Zone!',
    },
  },
  {
    badge: { id: 'FASE BELANJA & TAB', en: 'BUY PHASE & TAB' },
    color: '#A98BEF',
    q: {
      id: 'Bagaimana cara kerja Fase Belanja 20s & Quickbuy [TAB]?',
      en: 'How do 20s Hover Buy Phases and [TAB] Quickbuy work?',
    },
    a: {
      id: 'Setiap 45 detik pertempuran, Bengkel Melayang terbuka 20 detik (plus Rehat Ngopi 15s di Solo agar jari istirahat sejenak). Kamu bisa Pin 1 item favorit dan tekan [TAB] untuk beli kilat di tengah duel!',
      en: 'Every 45s of combat opens a 20s Hover Shop (plus an optional 15s Coffee Break in Solo). Pin any card or repair and press [TAB] to Quickbuy mid-battle!',
    },
  },
  {
    badge: { id: 'KONTRAK & HARIAN', en: 'CONTRACTS & DAILY' },
    color: '#F5C84C',
    q: {
      id: 'Apa itu Draft Kontrak, Run Harian, dan Misi Bengkel?',
      en: 'What are Contract Drafts, Daily Runs, and Workshop Missions?',
    },
    a: {
      id: 'Setiap mengalahkan Boss Glitch (Tahap 3, 6, 9...) di Endless, kamu memilih 1 dari 3 Kontrak Modifikasi. Di Menu Utama tersedia 3 Misi Harian (dengan 1x Reroll gratis tanpa penalti absen) serta mode Run Harian ber-seed sama tiap hari!',
      en: 'After clearing each Boss Glitch (Stage 3, 6, 9...) in Endless, you draft 1 of 3 Contract Modifiers. Main Menu offers 3 Daily Missions (1 free daily reroll, zero missed-day penalty) plus a shared Daily Seeded Run!',
    },
  },
  {
    badge: { id: 'ONLINE / LAN', en: 'ONLINE / LAN' },
    color: '#57DCE0',
    q: {
      id: 'Bagaimana cara main berdua (1v1 / 2v2) lewat Online / LAN?',
      en: 'How do 2–4 players connect in Online / LAN?',
    },
    a: {
      id: 'Host & Guest harus membuka URL yang sama persis (atau link ?room=KODE dari tombol Copy Link). Pilih format 1v1 atau 2v2, klik Siap, dan semua kartu serangan tersinkronisasi real-time via WebSocket!',
      en: 'Host and Guests must open the exact same URL (or ?room=CODE invite link). Choose 1v1 or 2v2, ready up, and packets sync live over WebSocket!',
    },
  },
];

export const CompendiumModal: React.FC<CompendiumModalProps> = ({
  lang,
  profile,
  onClose,
}) => {
  const [tab, setTab] = useState<CompendiumTab>('faq');
  const [filter, setFilter] = useState<ItemFilter>('ALL');
  const [inspectedSkill, setInspectedSkill] = useState<InspectableSkill | null>(null);

  useEffect(() => {
    pushModal('compendium-modal');
    const onKey = (e: KeyboardEvent) => {
      if (!isTopModal('compendium-modal')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playKeystroke(0);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      popModal('compendium-modal');
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose]);

  const discoveredItemsSet = new Set(profile.discoveredItems || []);
  const discoveredMergesSet = new Set(profile.discoveredMerges || []);

  const allCatalogItems: CatalogDisplayItem[] = [
    ...ARTISANS.map((a) => ({
      discoveryKey: a.id,
      artId: a.id,
      name: a.name,
      category: a.category,
      rarity: a.rarity,
      cost: a.cost,
      description: a.description,
    })),
    ...KEYCAP_ENHANCEMENTS.map((e) => ({
      discoveryKey: e.id,
      artId: e.id,
      name: e.name,
      category: 'MOD_KEYCAP' as SkillCategory,
      rarity: (e.id === 'gold' || e.id === 'glass' ? 'JARANG' : 'BIASA') as SkillRarity,
      cost: e.cost,
      description: e.description,
    })),
    ...ORING_CLIPS.map((c) => ({
      discoveryKey: `clip_${c.id}`,
      artId: `clip_${c.id}`,
      name: c.name,
      category: 'MOD_KEYCAP' as SkillCategory,
      rarity: (c.id === 'gold' || c.id === 'black' ? 'LANGKA' : 'JARANG') as SkillRarity,
      cost: c.cost,
      description: c.description,
    })),
    ...MERGE_RECIPES.map((r) => ({
      discoveryKey: r.result.id,
      artId: r.result.id,
      name: r.result.name,
      category: r.result.category,
      rarity: r.result.rarity,
      cost: r.result.cost,
      description: r.result.description,
    })),
  ];

  const filteredItems =
    filter === 'ALL'
      ? allCatalogItems
      : allCatalogItems.filter((item) => item.category === filter);

  const unlockedItemCount = allCatalogItems.filter((i) =>
    discoveredItemsSet.has(i.discoveryKey)
  ).length;
  const unlockedMergeCount = MERGE_RECIPES.filter((r) =>
    discoveredMergesSet.has(r.id)
  ).length;

  const findSkillMeta = (id: string) =>
    ALL_CATALOG_SKILLS.find((s) => s.id === id);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1060px] max-h-[92vh] rounded-2xl border-[3px] border-[#181822] bg-[#20202C] keeb-shadow-lg flex flex-col overflow-hidden"
      >
        {/* Top Modal Header */}
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#34344A] bg-[#181822] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl border-2 border-[#181822] bg-[#57DCE0] flex items-center justify-center text-[#181822]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#F5C84C]">
                {lang === 'id' ? 'BUKU MONTIR & FAQ BENGKEL' : 'WORKSHOP COMPENDIUM & FAQ'}
              </h2>
              <div className="font-mono-keeb text-[11px] text-[#F4EBDD]/75 flex flex-wrap items-center gap-2.5 mt-0.5 tabular-nums">
                <span className="text-[#8CCF8A]">
                  {lang === 'id' ? 'Koleksi Terbuka:' : 'Items Discovered:'}{' '}
                  <strong>
                    {unlockedItemCount}/{allCatalogItems.length}
                  </strong>
                </span>
                <span className="text-[#F4EBDD]/30">·</span>
                <span className="text-[#57DCE0]">
                  {lang === 'id' ? 'Resep Merge:' : 'Merge Recipes:'}{' '}
                  <strong>
                    {unlockedMergeCount}/{MERGE_RECIPES.length}
                  </strong>
                </span>
                <span className="text-[#F4EBDD]/30">·</span>
                <span className="text-[#F5C84C]">
                  +15 🪙 {lang === 'id' ? 'per temuan baru!' : 'per new discovery!'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(0);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#34344A] bg-[#2F2F40] px-3 py-1.5 font-pixel text-[10px] text-white hover:bg-[#3B3B52] cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>[ESC]</span>
          </button>
        </header>

        {/* Tabs */}
        <div className="shrink-0 flex flex-wrap items-center gap-2 border-b-2 border-[#303044] bg-[#252534] px-5 py-2.5">
          {[
            {
              id: 'faq' as CompendiumTab,
              icon: HelpCircle,
              label: lang === 'id' ? 'Cara Kata & FAQ' : 'Word Rules & FAQ',
            },
            {
              id: 'builds' as CompendiumTab,
              icon: Layers,
              label: lang === 'id' ? 'Panduan Build & Kombo' : 'Build & Combo Guide',
            },
            {
              id: 'bosses' as CompendiumTab,
              icon: Zap,
              label: lang === 'id' ? `Boss Glitch (${BOSS_BLINDS.length})` : `Boss Glitches (${BOSS_BLINDS.length})`,
            },
            {
              id: 'items' as CompendiumTab,
              icon: Sparkles,
              label: `${lang === 'id' ? 'Koleksi Item & Tipe' : 'Item Catalog'} (${unlockedItemCount}/${allCatalogItems.length})`,
            },
            {
              id: 'merges' as CompendiumTab,
              icon: GitMerge,
              label: `${lang === 'id' ? 'Pedoman Merge' : 'Merge Guide'} (${unlockedMergeCount}/${MERGE_RECIPES.length})`,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  setTab(t.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] px-3.5 py-2 font-pixel text-[11px] cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#F5C84C] text-[#181822]'
                    : 'bg-[#2F2F40] text-[#F4EBDD] hover:bg-[#3A3A50]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* TAB 1: CARA KATA & FAQ */}
          {tab === 'faq' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FAQ_ENTRIES.map((entry, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border-2 border-[#181822] bg-[#2B2B3B] p-4 space-y-2 keeb-shadow-sm"
                >
                  <span
                    className="inline-block rounded border border-[#181822] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#181822]"
                    style={{ backgroundColor: entry.color }}
                  >
                    {entry.badge[lang]}
                  </span>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                    {entry.q[lang]}
                  </h3>
                  <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">
                    {entry.a[lang]}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB: PANDUAN BUILD & KOMBO */}
          {tab === 'builds' && (
            <div className="space-y-5">
              <div className="rounded-xl border-2 border-[#57DCE0] bg-[#142530] px-4 py-2.5 text-xs text-[#F4EBDD]">
                {lang === 'id'
                  ? 'Rakit 2+ atau 4+ kartu dari arketipe yang sama di Bengkel untuk mengaktifkan bonus Sinergi Build! Klik ikon item mana pun untuk melihat detail dan resep Merge-nya.'
                  : 'Equip 2+ or 4+ cards from the same archetype in the Shop to activate Build Synergy bonuses! Click any item art to inspect its Merge recipe.'}
              </div>

              {/* 4 Build Archetypes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {BUILD_ARCHETYPES.map((arch) => (
                  <div
                    key={arch.id}
                    className="rounded-2xl border-2 border-[#181822] bg-[#2B2B3B] p-4 space-y-3 keeb-shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-md border border-[#181822] px-2.5 py-0.5 font-pixel text-[10px]"
                        style={{ backgroundColor: arch.color, color: '#181822' }}
                      >
                        {arch.name[lang]}
                      </span>
                      <span className="font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                        2+ / 4+ {lang === 'id' ? 'Sinergi' : 'Synergy'}
                      </span>
                    </div>
                    <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">
                      {arch.summary[lang]}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {arch.cardIds.map((cardId) => {
                        const meta = findSkillMeta(cardId);
                        if (!meta) return null;
                        return (
                          <button
                            key={cardId}
                            type="button"
                            onClick={() => {
                              soundEngine.playKeystroke(2);
                              setInspectedSkill({
                                id: meta.id,
                                artId: meta.id,
                                name: meta.name,
                                category: meta.category,
                                rarity: meta.rarity,
                                cost: meta.cost,
                                description: meta.description,
                              });
                            }}
                            title={meta.name}
                            className="group rounded-xl border border-[#181822] bg-[#1C1E2B] p-1.5 flex items-center gap-2 hover:border-[#F5C84C] cursor-pointer text-left"
                          >
                            <SkillCardArt id={meta.id} size={36} />
                            <span className="font-mono-keeb text-[10px] font-bold text-white group-hover:text-[#F5C84C] pr-1 max-w-[115px] truncate">
                              {meta.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Mod Keycap & Klip O-Ring Quick Reference */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                <div className="rounded-2xl border-2 border-[#181822] bg-[#252636] p-4 space-y-2.5">
                  <div className="font-pixel text-xs text-[#F5C84C]">
                    {lang === 'id' ? 'MOD KEYCAP (8 TIPE)' : 'KEYCAP MODS (8 TYPES)'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {KEYCAP_ENHANCEMENTS.map((mod) => (
                      <div
                        key={mod.id}
                        className="rounded-xl border border-[#181822] bg-[#1A1C28] p-2 flex items-center gap-2.5"
                      >
                        <SkillCardArt id={mod.id} size={38} />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-white truncate">
                            {mod.name}{' '}
                            <span className="font-mono-keeb text-[10px] text-[#F5C84C]">${mod.cost}</span>
                          </div>
                          <div className="text-[10px] text-[#F4EBDD]/75 leading-snug">
                            {mod.description[lang]}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#181822] bg-[#252636] p-4 space-y-2.5">
                  <div className="font-pixel text-xs text-[#57DCE0]">
                    {lang === 'id' ? 'KLIP O-RING (6 WARNA)' : 'O-RING CLIPS (6 COLORS)'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ORING_CLIPS.map((clip) => (
                      <div
                        key={clip.id}
                        className="rounded-xl border border-[#181822] bg-[#1A1C28] p-2 flex items-center gap-2.5"
                      >
                        <SkillCardArt id={`clip_${clip.id}`} size={38} />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-white truncate">
                            {clip.name}{' '}
                            <span className="font-mono-keeb text-[10px] text-[#F5C84C]">${clip.cost}</span>
                          </div>
                          <div className="text-[10px] text-[#F4EBDD]/75 leading-snug">
                            {clip.description[lang]}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Boss Glitch Counter Tips */}
              <div className="rounded-2xl border-2 border-[#FF5559]/60 bg-[#281922] p-4 space-y-2.5">
                <div className="font-pixel text-xs text-[#FF8C8F]">
                  {lang === 'id' ? 'TRIK COUNTER BOSS GLITCH' : 'BOSS GLITCH COUNTER TIPS'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                  {[
                    {
                      badge: 'SPASI',
                      tip: {
                        id: 'Simpan $ Dana sebelum Boss atau gunakan Build Kilat agar tidak perlu sering Acak Kata.',
                        en: 'Keep spare $ Cash or run Speed Rush so you rarely need SPACE word rerolls.',
                      },
                    },
                    {
                      badge: 'MEONG',
                      tip: {
                        id: 'Ketik kata terpendek di lintasan dahulu untuk mengusir cakar kucing secepatnya.',
                        en: 'Clear the shortest enemy packet immediately to shoo the cat paw off your card.',
                      },
                    },
                    {
                      badge: 'KUNCI',
                      tip: {
                        id: 'Andalkan target-lock huruf awal otomatis; langsung ketik kata lain untuk pindah jalur.',
                        en: 'Rely on automatic first-letter target locking rather than manual card switching.',
                      },
                    },
                    {
                      badge: 'KEDIP',
                      tip: {
                        id: 'Saat layar meredup, perhatikan huruf target yang tetap menyala terang di lintasan.',
                        en: 'During workshop dimming, follow the illuminated target letters on each lane.',
                      },
                    },
                    {
                      badge: 'KOPI',
                      tip: {
                        id: 'Prioritaskan paket berhuruf vokal banyak sebelum masuk ke 25% Zona Kritis.',
                        en: 'Intercept vowel-heavy packets early or save TANGKIS for their Critical Zone arrival.',
                      },
                    },
                    {
                      badge: 'PANAS+',
                      tip: {
                        id: 'Pasang Build Benteng (Holee Mod / Poron Foam) agar Tameng & maaf typo menyerap panas.',
                        en: 'Stack Fortress shields & Holee Mod typo forgiveness so typos cannot burn PCB HP.',
                      },
                    },
                  ].map((c) => (
                    <div
                      key={c.badge}
                      className="rounded-xl border border-[#181822] bg-[#1A141A] px-3 py-2 space-y-1"
                    >
                      <span className="inline-block rounded bg-[#FF5559] px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold text-white">
                        {c.badge}
                      </span>
                      <p className="text-[#F4EBDD]/85 leading-snug">{c.tip[lang]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: BOSS GLITCH GUIDE */}
          {tab === 'bosses' && (
            <div className="space-y-3.5">
              <div className="rounded-xl border-2 border-[#FF5559] bg-[#2D1820] px-4 py-2.5 text-xs text-[#F4EBDD]">
                {lang === 'id'
                  ? 'Boss Glitch muncul tiap Tahap kelipatan 3 (Tahap 3, 6, 9, ...) di Mode Endless Solo, disertai +15% HP Lawan. Setelah menang, kamu mendapat Draft Kontrak Solo!'
                  : 'Boss Glitches appear every 3rd stage (Stage 3, 6, 9, ...) in Solo Endless with +15% Rival HP. Clearing them grants a Solo Contract Draft!'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {BOSS_BLINDS.map((boss, idx) => (
                  <div
                    key={boss.id}
                    className="rounded-xl border-2 border-[#181822] bg-[#2B2B3B] p-4 space-y-2 keeb-shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded border border-[#181822] bg-[#FF5559] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-white">
                        {boss.badge}
                      </span>
                      <span className="font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
                        {lang === 'id' ? `Tahap ${(idx + 1) * 3}` : `Stage ${(idx + 1) * 3}`}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-extrabold text-white">
                      {boss.name}
                    </h3>
                    <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">
                      {boss.description[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: KOLEKSI ITEM & TIPE */}
          {tab === 'items' && (
            <div className="space-y-4">
              {/* Category Filter Bar */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'ALL', label: lang === 'id' ? 'SEMUA' : 'ALL' },
                    { id: 'SWITCH', label: 'SWITCH' },
                    { id: 'MOD_PCB', label: 'MOD PCB' },
                    { id: 'AKSESORI', label: 'AKSESORI' },
                    { id: 'MOD_KEYCAP', label: 'MOD KEYCAP' },
                    { id: 'HYBRID', label: 'HYBRID' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`rounded-lg border-2 border-[#181822] px-3 py-1 font-mono-keeb text-[11px] font-extrabold cursor-pointer ${
                      filter === f.id
                        ? 'bg-[#57DCE0] text-[#181822]'
                        : 'bg-[#2B2B3B] text-[#F4EBDD]/80 hover:bg-[#343448]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredItems.map((item) => {
                  const unlocked = discoveredItemsSet.has(item.discoveryKey);
                  const rStyle = RARITY_STYLES[item.rarity];
                  const catInfo = CATEGORY_LABELS[item.category];

                  if (!unlocked) {
                    return (
                      <div
                        key={item.discoveryKey}
                        className="rounded-2xl border-[3px] border-[#181822] bg-[#151722] p-3.5 flex items-start gap-3 opacity-85"
                      >
                        <SkillCardArt id={item.artId} size={76} locked />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded border border-[#2C3144] bg-[#222536] px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold text-[#94A3B8]">
                              [{catInfo.tag}]
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-[#2C3144] bg-[#1C1E2C] px-1.5 py-0.5 font-mono-keeb text-[9px] font-bold text-[#64748B]">
                              <Lock className="w-2.5 h-2.5" />
                              {lang === 'id' ? 'TERKUNCI' : 'LOCKED'}
                            </span>
                          </div>
                          <div className="font-pixel text-sm text-[#64748B]">???</div>
                          <p className="text-[11px] text-[#94A3B8]/80 leading-snug">
                            {item.category === 'HYBRID'
                              ? lang === 'id'
                                ? 'Gabungkan 2 item bahan di Bengkel untuk membuka!'
                                : 'Merge 2 ingredient cards in the Shop to unlock!'
                              : lang === 'id'
                              ? 'Temukan & beli di Bengkel Mode Solo untuk membuka (+15 🪙).'
                              : 'Buy in the Solo Workshop to discover (+15 🪙).'}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.discoveryKey}
                      className="relative rounded-2xl border-[3px] p-3.5 keeb-shadow-sm flex items-start gap-3 overflow-hidden"
                      style={rStyle.cardStyle}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(2);
                          setInspectedSkill({
                            id: item.discoveryKey,
                            artId: item.artId,
                            name: item.name,
                            category: item.category,
                            rarity: item.rarity,
                            cost: item.cost,
                            description: item.description,
                          });
                        }}
                        title={lang === 'id' ? 'Info & Resep Merge' : 'Info & Merge Recipe'}
                        className="absolute top-1.5 right-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#181822] bg-[#181822]/85 text-[#57DCE0] hover:bg-[#57DCE0] hover:text-[#181822] cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                      {rStyle.hasSparkle && (
                        <span className="absolute top-1.5 right-9 font-pixel text-[10px] text-[#F5C84C]">
                          ✦
                        </span>
                      )}
                      <SkillCardArt id={item.artId} size={80} />
                      <div className="min-w-0 flex-1 space-y-1 pr-5">
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold text-[#181822]"
                            style={{ backgroundColor: catInfo.color }}
                          >
                            [{catInfo.tag}]
                          </span>
                          <span
                            className="rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold"
                            style={{
                              backgroundColor: rStyle.pillBg,
                              color: rStyle.pillText,
                            }}
                          >
                            {rStyle.label}
                          </span>
                          <span className="font-mono-keeb text-[10px] font-bold text-[#F5C84C] ml-auto">
                            ${item.cost}
                          </span>
                        </div>
                        <div className="font-display text-sm font-extrabold text-white leading-tight">
                          {item.name}
                        </div>
                        <p className="text-[11px] text-[#F4EBDD]/85 leading-snug">
                          {item.description[lang]}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: PEDOMAN MERGE */}
          {tab === 'merges' && (
            <div className="space-y-3.5">
              <div className="rounded-xl border-2 border-[#181822] bg-[#181822] px-4 py-2.5 text-xs text-[#F5C84C]">
                {lang === 'id'
                  ? 'Saat memegang 2 item bahan yang cocok di 4 Slot Skill Bengkel, tombol emas [M] GABUNGKAN akan menyala dan mengosongkan 1 slot squad!'
                  : 'When holding both matching ingredients in your 4 Shop Skill Slots, the gold [M] MERGE action lights up and frees 1 squad slot!'}
              </div>

              <div className="space-y-3">
                {MERGE_RECIPES.map((recipe) => {
                  const unlocked = discoveredMergesSet.has(recipe.id);
                  const itemA = findSkillMeta(recipe.ingredientA);
                  const itemB = findSkillMeta(recipe.ingredientB);
                  const hasSeenA = discoveredItemsSet.has(recipe.ingredientA);
                  const hasSeenB = discoveredItemsSet.has(recipe.ingredientB);
                  const rStyle = RARITY_STYLES[recipe.result.rarity];

                  return (
                    <div
                      key={recipe.id}
                      className="rounded-2xl border-[3px] border-[#181822] bg-[#2B2B3B] p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center keeb-shadow-sm"
                    >
                      {/* Ingredient A */}
                      <div className="lg:col-span-3 rounded-xl border-2 border-[#181822] bg-[#1D1F2C] p-2.5 flex items-center gap-2.5">
                        <SkillCardArt id={recipe.ingredientA} size={52} />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-white truncate">
                            {itemA?.name || recipe.ingredientA}
                          </div>
                          <div
                            className={`font-mono-keeb text-[10px] ${
                              hasSeenA ? 'text-[#8CCF8A]' : 'text-[#F4EBDD]/50'
                            }`}
                          >
                            {hasSeenA
                              ? lang === 'id'
                                ? '✓ Pernah Ditemukan'
                                : '✓ Seen'
                              : lang === 'id'
                              ? 'Belum dibeli'
                              : 'Not seen yet'}
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-1 text-center font-pixel text-lg text-[#F5C84C]">
                        +
                      </div>

                      {/* Ingredient B */}
                      <div className="lg:col-span-3 rounded-xl border-2 border-[#181822] bg-[#1D1F2C] p-2.5 flex items-center gap-2.5">
                        <SkillCardArt id={recipe.ingredientB} size={52} />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-white truncate">
                            {itemB?.name || recipe.ingredientB}
                          </div>
                          <div
                            className={`font-mono-keeb text-[10px] ${
                              hasSeenB ? 'text-[#8CCF8A]' : 'text-[#F4EBDD]/50'
                            }`}
                          >
                            {hasSeenB
                              ? lang === 'id'
                                ? '✓ Pernah Ditemukan'
                                : '✓ Seen'
                              : lang === 'id'
                              ? 'Belum dibeli'
                              : 'Not seen yet'}
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-1 text-center font-pixel text-lg text-[#57DCE0]">
                        =
                      </div>

                      {/* Merged Result Card (Locked ??? vs Unlocked) */}
                      <div
                        className="lg:col-span-4 rounded-xl border-2 p-2.5 flex items-center gap-3"
                        style={
                          unlocked
                            ? rStyle.cardStyle
                            : { background: '#151722', borderColor: '#2E3446' }
                        }
                      >
                        <SkillCardArt
                          id={recipe.result.id}
                          size={60}
                          locked={!unlocked}
                        />
                        <div className="min-w-0 flex-1">
                          {unlocked ? (
                            <>
                              <span
                                className="inline-block rounded border border-[#181822] px-1.5 py-0.5 font-mono-keeb text-[9px] font-extrabold text-[#181822] mb-1"
                                style={{ backgroundColor: rStyle.pillBg }}
                              >
                                [HYBRID]
                              </span>
                              <div className="font-display text-sm font-extrabold text-[#F5C84C] leading-tight">
                                {recipe.result.name}
                              </div>
                              <p className="text-[11px] text-[#F4EBDD]/85 leading-snug mt-0.5">
                                {recipe.result.description[lang]}
                              </p>
                            </>
                          ) : (
                            <>
                              <div className="inline-flex items-center gap-1 font-pixel text-xs text-[#64748B]">
                                <Lock className="w-3 h-3" /> ???
                              </div>
                              <p className="text-[11px] text-[#94A3B8]/80 leading-snug mt-1">
                                {lang === 'id'
                                  ? 'Gabungkan kedua bahan di atas saat Fase Belanja untuk membuka resep ini!'
                                  : 'Merge both ingredients during a Buy Phase to unlock this result!'}
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      {inspectedSkill && (
        <SkillMergePopover
          skill={inspectedSkill}
          lang={lang}
          discoveredMerges={profile.discoveredMerges}
          onClose={() => setInspectedSkill(null)}
        />
      )}
    </div>
  );
};
