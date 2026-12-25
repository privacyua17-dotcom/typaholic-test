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
import { PixelCoinIcon } from './PixelHudIcons';
import { SkillCardArt } from './SkillCardArt';
import { InspectableSkill, SkillMergePopover } from './SkillMergePopover';
import { isTopModal, popModal, pushModal } from '../utils/inputGuard';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  GitMerge,
  HelpCircle,
  Info,
  Layers,
  Lock,
  Sparkles,
  Swords,
  Zap,
  X,
} from 'lucide-react';

interface CompendiumModalProps {
  lang: Language;
  profile: PlayerProfile;
  onClose: () => void;
}

type CompendiumTab = 'basics' | 'builds' | 'items' | 'merges' | 'bosses' | 'faq';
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

const BASICS_SECTIONS: {
  id: string;
  badge: Record<Language, string>;
  color: string;
  title: Record<Language, string>;
  body: Record<Language, string>;
}[] = [
  {
    id: 'blocks',
    badge: { id: '3 BLOK PCB', en: '3 PCB BLOCKS' },
    color: '#52D6DE',
    title: {
      id: '3 Jalur Lintasan & HP Blok Keyboard',
      en: '3 Track Lanes & Keyboard Block HP',
    },
    body: {
      id: 'Tiga baris lintasan menjaga Blok Kiri (110 HP), PCB Utama (240 HP), dan Blok Kanan (110 HP). Semua kata aktif memakai huruf awal berbeda sehingga ketikan otomatis mengunci target tanpa bentrok. PCB Utama mencapai 0 HP = kalah!',
      en: 'Three horizontal lanes guard Left Block (110 HP), Main PCB (240 HP), and Right Block (110 HP). Active words always start with unique letters so typing locks on automatically. Main PCB at 0 HP means defeat!',
    },
  },
  {
    id: 'actions',
    badge: { id: 'KONTROL', en: 'CONTROLS' },
    color: '#78C87A',
    title: {
      id: 'SERANG, TANGKIS, SPASI & JURUS [ENTER]',
      en: 'ATTACK, PARRY, SPACE & ULT [ENTER]',
    },
    body: {
      id: 'SERANG meluncurkan serangan ekstra (jeda 2.5 detik). TANGKIS memberi Tameng dan memantulkan 50% damage bila paket musuh masuk Zona Kritis (25% akhir). SPASI mengacak kata. Saat Bar Jurus 100%, tekan [ENTER] untuk sapu semua jalur!',
      en: 'ATTACK launches an extra strike (2.5s cooldown). PARRY grants Shield and reflects 50% damage when an enemy packet enters the Critical Zone (last 25%). SPACE flushes words. At 100% Ultimate Bar, press [ENTER] to sweep all lanes!',
    },
  },
  {
    id: 'packets',
    badge: { id: 'PAKET', en: 'PACKETS' },
    color: '#EB5358',
    title: {
      id: 'Warna & Jenis Kartu Paket di Lintasan',
      en: 'Packet Card Colors & Hazard Types',
    },
    body: {
      id: 'Merah Kirmizi = Serangan Lawan. Biru Elektrik = Paket Kilat cepat. Baja = Paket Berlapis (2 kata berurutan: atas dulu, lalu inti). Ungu = Pengganggu (Tinta Buta/Panas/Silau). Emas = Keycap Emas (+$3 Dana).',
      en: 'Crimson = Enemy Attack. Electric Blue = Fast Blitz. Steel = Armored 2-word stack (top word first, then core). Purple = Disruption hazard (Blindspot/Overheat/Glare). Gold = Golden Keycap (+$3 Cash).',
    },
  },
  {
    id: 'economy',
    badge: { id: 'BENGKEL', en: 'WORKSHOP' },
    color: '#F0B93C',
    title: {
      id: '2 Mata Uang, Fase Belanja & Quickbuy [TAB]',
      en: '2 Currencies, Buy Phase & [TAB] Quickbuy',
    },
    body: {
      id: '$ Dana didapat selama duel untuk membeli Skill Card di Fase Belanja 20 detik (maks 4 slot + Pin Quickbuy [TAB]). Koin Bengkel tersimpan permanen untuk membuka 10 Karakter Keyboard, Skin, dan Deskmat. Temuan item/merge baru memberi +15 Koin!',
      en: '$ Cash is earned mid-match for Skill Cards during 20s Buy Phases (max 4 slots + [TAB] Quickbuy pin). Workshop Coins persist permanently for Keyboard Characters, Skins, and Deskmats. New discoveries award +15 Coins!',
    },
  },
];

const FAQ_ENTRIES: {
  q: Record<Language, string>;
  a: Record<Language, string>;
  badge: Record<Language, string>;
  color: string;
}[] = [
  {
    badge: { id: 'KETIKAN & KEMBAR', en: 'TYPING & DOUBLES' },
    color: '#78C87A',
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
    color: '#52D6DE',
    q: {
      id: 'Bagaimana cara kata dipilih di arena?',
      en: 'How are words selected for the 3 battle lanes?',
    },
    a: {
      id: 'Kamus ikut Liga: Pemula (3–6 huruf), Menengah (3–8 huruf), Pro (3–10 huruf). Tiga jalur aktif selalu pakai huruf awal berbeda agar ketikan tidak bentrok!',
      en: 'Words match your League: Beginner (3–6 letters), Standard (3–8), Pro (3–10). Active targets always start with unique letters so typing never collides.',
    },
  },
  {
    badge: { id: 'PANJANG vs LAJU', en: 'LENGTH vs SPEED' },
    color: '#F0B93C',
    q: {
      id: 'Apa bedanya kata pendek dan kata panjang?',
      en: 'What is the difference between short and long words?',
    },
    a: {
      id: 'Kata panjang melaju lebih pelan tapi memberi kerusakan dasar & tembus tameng lebih besar. Kata pendek cepat selesai untuk tangkis dan jaga kombo!',
      en: 'Longer words move slower and hit harder with heavier shield break. Shorter words finish fast for quick parries and clean streaks!',
    },
  },
  {
    badge: { id: 'JENIS PAKET', en: 'PACKET TYPES' },
    color: '#EB5358',
    q: {
      id: 'Apa arti warna & ikon di kartu lintasan?',
      en: 'What do the packet card colors and icons mean?',
    },
    a: {
      id: 'Merah Kirmizi = Serangan Lawan ke Blok Kiri/PCB/Kanan. Biru Elektrik = Paket Kilat cepat. Baja = Paket Berlapis 2 kata berurutan. Ungu = Pengganggu (Tinta Buta/Panas/Silau). Emas = Keycap Emas (+$3 Dana)!',
      en: 'Crimson = Enemy Attack. Electric Blue = Fast Blitz. Steel = 2-word Armored packet. Purple = Disruption hazard (Blindspot/Overheat/Glare). Gold = Golden Keycap (+$3 Cash)!',
    },
  },
  {
    badge: { id: 'JURUS & TANGKIS', en: 'ULTIMATE & PARRY' },
    color: '#78C87A',
    q: {
      id: 'Kapan menekan [ENTER] dan bagaimana cara Tangkis Balik?',
      en: 'When do I press [ENTER] and how does Counter-Parry work?',
    },
    a: {
      id: 'Saat Bar Jurus 100%, tekan [ENTER] untuk sapu semua paket lawan & tembak Mega Packet! Kartu SERANG jeda 2.5 detik, dan TANGKIS pantulkan paket yang masuk Zona Kritis 25%!',
      en: 'At 100% Ultimate Bar, press [ENTER] to clear enemy packets and fire a Mega Packet! ATTACK cools down for 2.5s, and PARRY reflects threats inside the 25% Critical Zone!',
    },
  },
  {
    badge: { id: 'FASE BELANJA & TAB', en: 'BUY PHASE & TAB' },
    color: '#9F7AEA',
    q: {
      id: 'Bagaimana cara kerja Fase Belanja 20s & Quickbuy [TAB]?',
      en: 'How do 20s Hover Buy Phases and [TAB] Quickbuy work?',
    },
    a: {
      id: 'Tiap 45 detik duel, Bengkel Melayang buka 20 detik (plus Rehat Ngopi 15s di Solo). Pin 1 item favorit lalu tekan [TAB] untuk Quickbuy di tengah duel!',
      en: 'Every 45s of combat opens a 20s Hover Shop (plus an optional 15s Coffee Break in Solo). Pin 1 item and press [TAB] to Quickbuy mid-duel!',
    },
  },
  {
    badge: { id: 'KONTRAK & HARIAN', en: 'CONTRACTS & DAILY' },
    color: '#F0B93C',
    q: {
      id: 'Apa itu Draft Kontrak, Run Harian, dan Misi Bengkel?',
      en: 'What are Contract Drafts, Daily Runs, and Workshop Missions?',
    },
    a: {
      id: 'Tiap Boss Glitch tumbang (Tahap 3, 6, 9...) di Endless, pilih 1 dari 3 Kontrak Modifikasi. Menu Utama juga punya 3 Misi Harian (1x Reroll gratis, tanpa penalti absen) dan Run Harian ber-seed sama!',
      en: 'After each Boss Glitch (Stage 3, 6, 9...) in Endless, draft 1 of 3 Contract Modifiers. Main Menu also has 3 Daily Missions (1 free daily reroll, zero missed-day penalty) plus a shared Daily Seeded Run!',
    },
  },
  {
    badge: { id: 'ONLINE / LAN', en: 'ONLINE / LAN' },
    color: '#52D6DE',
    q: {
      id: 'Bagaimana cara main berdua (1v1 / 2v2) lewat Online / LAN?',
      en: 'How do 2–4 players connect in Online / LAN?',
    },
    a: {
      id: 'Host & Guest buka URL yang sama persis (atau link ?room=KODE lewat Copy Link). Pilih 1v1 atau 2v2, klik Siap, lalu paket tersinkron langsung via WebSocket!',
      en: 'Host and Guests open the same URL (or ?room=CODE via Copy Link). Pick 1v1 or 2v2, ready up, and packets sync live over WebSocket!',
    },
  },
];

function getShortEffectTag(text: string): string {
  const match = text.match(
    /(\+\d+%\s*\w+|\+\d+\s*(?:DMG|HP|SHD|Tameng|Shield|Gold|Dana|WPM|XP)|[×x]\d+(?:\.\d+)?|\+\$\d+)/i
  );
  if (match) return match[0].trim().slice(0, 14);
  const firstClause = text.split(/[.,;!]/)[0]?.trim() || '';
  if (firstClause.length <= 16) return firstClause;
  return `${firstClause.slice(0, 14)}…`;
}

export const CompendiumModal: React.FC<CompendiumModalProps> = ({
  lang,
  profile,
  onClose,
}) => {
  const [tab, setTab] = useState<CompendiumTab>('basics');
  const [filter, setFilter] = useState<ItemFilter>('ALL');
  const [inspectedSkill, setInspectedSkill] = useState<InspectableSkill | null>(null);

  // Accordion expanded IDs (default: only item #1 expanded per tab)
  const [openBasicId, setOpenBasicId] = useState<string>(BASICS_SECTIONS[0].id);
  const [openBuildId, setOpenBuildId] = useState<string>(BUILD_ARCHETYPES[0]?.id || 'mods');
  const [openBossId, setOpenBossId] = useState<string>(BOSS_BLINDS[0]?.id || '');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  // Mobile Tap-to-Read Detail Drawers for Item & Merge lists
  const [selectedItemKey, setSelectedItemKey] = useState<string | null>(null);
  const [selectedMergeId, setSelectedMergeId] = useState<string | null>(null);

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

  const tabs: { id: CompendiumTab; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
    { id: 'basics', icon: Swords, label: lang === 'id' ? 'Dasar' : 'Basics' },
    { id: 'builds', icon: Layers, label: 'Build' },
    { id: 'items', icon: Sparkles, label: `Item (${unlockedItemCount})` },
    { id: 'merges', icon: GitMerge, label: `Merge (${unlockedMergeCount})` },
    { id: 'bosses', icon: Zap, label: `Boss (${BOSS_BLINDS.length})` },
    { id: 'faq', icon: HelpCircle, label: 'FAQ' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#11121F]/86 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1060px] max-h-[92vh] rounded-2xl border-2 sm:border-[3px] border-[#0D0E17] bg-[#1A1C2E] keeb-shadow-lg flex flex-col overflow-hidden"
      >
        {/* Top Modal Header */}
        <header className="shrink-0 flex items-center justify-between gap-2.5 border-b-2 border-[#2F3454] bg-[#11121F] px-3 py-2.5 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 rounded-xl border-2 border-[#0D0E17] bg-[#52D6DE] flex items-center justify-center text-[#0D0E17]">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-mono-keeb font-extrabold text-[15px] sm:font-pixel sm:text-base text-[#F0B93C] leading-tight truncate">
                {lang === 'id' ? 'Buku Montir & Pedoman' : 'Workshop Compendium'}
              </h2>
              <div className="font-mono-keeb text-[10px] sm:text-[11px] text-[#9BA3C2] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 tabular-nums">
                <span className="text-[#78C87A]">
                  {unlockedItemCount}/{allCatalogItems.length} item
                </span>
                <span>·</span>
                <span className="text-[#52D6DE]">
                  {unlockedMergeCount}/{MERGE_RECIPES.length} merge
                </span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[#F0B93C]">
                  +15 <PixelCoinIcon size={12} /> {lang === 'id' ? 'per temuan baru' : 'per discovery'}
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
            aria-label={lang === 'id' ? 'Tutup' : 'Close'}
            className="pixel-btn inline-flex items-center justify-center gap-1 rounded-xl bg-[#242740] px-2.5 py-1.5 sm:px-3 font-pixel text-[10px] text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer shrink-0 min-h-[36px]"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">[ESC]</span>
          </button>
        </header>

        {/* Single Horizontal .no-scrollbar Tab Strip */}
        <div className="shrink-0 border-b-2 border-[#2F3454] bg-[#161828] px-2.5 py-2 sm:px-5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 flex-nowrap min-w-max">
            {tabs.map((t) => {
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
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-mono-keeb text-[11px] sm:font-pixel sm:text-[10px] font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                    active
                      ? 'border-[#0D0E17] bg-[#F0B93C] text-[#0D0E17]'
                      : 'border-[#0D0E17] bg-[#242740] text-[#EFEAD8] hover:bg-[#2F3454]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 sm:space-y-4">
          {/* TAB: DASAR (Collapsible Accordions, #1 open by default) */}
          {tab === 'basics' && (
            <div className="space-y-2.5">
              {BASICS_SECTIONS.map((sec) => {
                const isOpen = openBasicId === sec.id;
                return (
                  <div
                    key={sec.id}
                    className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setOpenBasicId(isOpen ? '' : sec.id);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-[#2F3454]/60 min-h-[42px]"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className="rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] shrink-0 whitespace-nowrap"
                          style={{ backgroundColor: sec.color }}
                        >
                          {sec.badge[lang]}
                        </span>
                        <span className="font-display text-xs sm:text-sm font-extrabold text-[#EFEAD8] leading-snug">
                          {sec.title[lang]}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#2F3454] bg-[#1A1C2E]/75 px-3 py-2.5">
                        <p className="font-sans text-[11.5px] sm:text-xs text-[#EFEAD8]/80 leading-relaxed">
                          {sec.body[lang]}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB: BUILD & KOMBO (Collapsible Accordions, #1 open by default) */}
          {tab === 'builds' && (
            <div className="space-y-2.5">
              <div className="rounded-xl border-2 border-[#52D6DE]/60 bg-[#142530] px-3 py-2 text-[11.5px] text-[#EFEAD8]/90 leading-snug">
                {lang === 'id'
                  ? 'Rakit 2+ atau 4+ kartu dari arketipe yang sama di Bengkel untuk bonus Sinergi! Ketuk ikon item untuk detail & resep Merge.'
                  : 'Equip 2+ or 4+ cards from the same archetype for Synergy bonuses! Tap any item icon for Merge info.'}
              </div>

              {BUILD_ARCHETYPES.map((arch) => {
                const isOpen = openBuildId === arch.id;
                return (
                  <div
                    key={arch.id}
                    className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setOpenBuildId(isOpen ? '' : arch.id);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-[#2F3454]/60 min-h-[42px]"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className="rounded border border-[#0D0E17] px-2 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] shrink-0"
                          style={{ backgroundColor: arch.color }}
                        >
                          {arch.name[lang]}
                        </span>
                        <span className="font-mono-keeb text-[10px] font-bold text-[#F0B93C] shrink-0">
                          2+ / 4+
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#2F3454] bg-[#1A1C2E]/75 p-3 space-y-2.5">
                        <p className="font-sans text-[11.5px] sm:text-xs text-[#EFEAD8]/80 leading-relaxed">
                          {arch.summary[lang]}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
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
                                className="rounded-lg border-2 border-[#0D0E17] bg-[#242740] p-1.5 flex items-center gap-1.5 hover:border-[#F0B93C] cursor-pointer text-left"
                              >
                                <SkillCardArt id={meta.id} size={30} />
                                <span className="font-mono-keeb text-[10px] font-bold text-[#EFEAD8] pr-1">
                                  {meta.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Accordion: Mod Keycap & O-Ring Clips */}
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(1);
                    setOpenBuildId(openBuildId === 'mods' ? '' : 'mods');
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-[#2F3454]/60 min-h-[42px]"
                >
                  <span className="font-display text-xs sm:text-sm font-extrabold text-[#F0B93C]">
                    {lang === 'id' ? 'Mod Keycap (8) & Klip O-Ring (6)' : 'Keycap Mods (8) & O-Ring Clips (6)'}
                  </span>
                  {openBuildId === 'mods' ? (
                    <ChevronUp className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                  )}
                </button>
                {openBuildId === 'mods' && (
                  <div className="border-t border-[#2F3454] bg-[#1A1C2E]/75 p-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <div className="font-mono-keeb text-[10px] font-extrabold text-[#F0B93C]">
                        {lang === 'id' ? 'MOD KEYCAP' : 'KEYCAP MODS'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {KEYCAP_ENHANCEMENTS.map((mod) => (
                          <div
                            key={mod.id}
                            className="rounded-lg border border-[#0D0E17] bg-[#242740] p-2 flex items-center gap-2"
                          >
                            <SkillCardArt id={mod.id} size={30} />
                            <div className="min-w-0">
                              <div className="font-display text-[11px] font-extrabold text-[#EFEAD8] leading-tight">
                                {mod.name}{' '}
                                <span className="font-mono-keeb text-[10px] text-[#F0B93C]">${mod.cost}</span>
                              </div>
                              <div className="font-sans text-[10px] text-[#9BA3C2] leading-snug">
                                {mod.description[lang]}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-mono-keeb text-[10px] font-extrabold text-[#52D6DE]">
                        {lang === 'id' ? 'KLIP O-RING' : 'O-RING CLIPS'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {ORING_CLIPS.map((clip) => (
                          <div
                            key={clip.id}
                            className="rounded-lg border border-[#0D0E17] bg-[#242740] p-2 flex items-center gap-2"
                          >
                            <SkillCardArt id={`clip_${clip.id}`} size={30} />
                            <div className="min-w-0">
                              <div className="font-display text-[11px] font-extrabold text-[#EFEAD8] leading-tight">
                                {clip.name}{' '}
                                <span className="font-mono-keeb text-[10px] text-[#F0B93C]">${clip.cost}</span>
                              </div>
                              <div className="font-sans text-[10px] text-[#9BA3C2] leading-snug">
                                {clip.description[lang]}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion: Boss Glitch Counter Tips */}
              <div className="rounded-xl border-2 border-[#EB5358]/60 bg-[#281922] overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeystroke(1);
                    setOpenBuildId(openBuildId === 'counters' ? '' : 'counters');
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer min-h-[42px]"
                >
                  <span className="font-display text-xs sm:text-sm font-extrabold text-[#EB5358]">
                    {lang === 'id' ? 'Trik Counter Boss Glitch' : 'Boss Glitch Counter Tips'}
                  </span>
                  {openBuildId === 'counters' ? (
                    <ChevronUp className="w-4 h-4 text-[#EB5358] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#EB5358] shrink-0" />
                  )}
                </button>
                {openBuildId === 'counters' && (
                  <div className="border-t border-[#EB5358]/30 p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {[
                      {
                        badge: { id: 'SPASI', en: 'SPACE' },
                        tip: {
                          id: 'Simpan $ Dana sebelum Boss atau gunakan Build Kilat agar tidak perlu sering Acak Kata.',
                          en: 'Keep spare $ Cash or run Speed Rush so you rarely need SPACE word rerolls.',
                        },
                      },
                      {
                        badge: { id: 'MEONG', en: 'MEOW' },
                        tip: {
                          id: 'Ketik kata terpendek di lintasan dahulu untuk mengusir cakar kucing secepatnya.',
                          en: 'Clear the shortest enemy packet immediately to shoo the cat paw off your card.',
                        },
                      },
                      {
                        badge: { id: 'KUNCI', en: 'LOCK' },
                        tip: {
                          id: 'Andalkan target-lock huruf awal otomatis; langsung ketik kata lain untuk pindah jalur.',
                          en: 'Rely on automatic first-letter target locking rather than manual card switching.',
                        },
                      },
                      {
                        badge: { id: 'KEDIP', en: 'BLINK' },
                        tip: {
                          id: 'Saat layar meredup, perhatikan huruf target yang tetap menyala terang di lintasan.',
                          en: 'During workshop dimming, follow the illuminated target letters on each lane.',
                        },
                      },
                      {
                        badge: { id: 'KOPI', en: 'COFFEE' },
                        tip: {
                          id: 'Prioritaskan paket berhuruf vokal banyak sebelum masuk ke 25% Zona Kritis.',
                          en: 'Intercept vowel-heavy packets early or save PARRY for their Critical Zone arrival.',
                        },
                      },
                      {
                        badge: { id: 'PANAS+', en: 'HEAT+' },
                        tip: {
                          id: 'Pasang Build Benteng (Holee Mod / Poron Foam) agar Tameng & maaf typo menyerap panas.',
                          en: 'Stack Fortress shields & Holee Mod typo forgiveness so typos cannot burn PCB HP.',
                        },
                      },
                    ].map((c) => (
                      <div
                        key={c.badge.id}
                        className="rounded-lg border border-[#0D0E17] bg-[#1A141A] px-2.5 py-2 space-y-1"
                      >
                        <span className="inline-block rounded bg-[#EB5358] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#EFEAD8]">
                          {c.badge[lang]}
                        </span>
                        <p className="font-sans text-[11px] text-[#EFEAD8]/80 leading-snug">
                          {c.tip[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: KOLEKSI ITEM (Compact single-line rows w/ Tap-to-Read Drawer on < sm, full grid on sm+) */}
          {tab === 'items' && (
            <div className="space-y-3">
              {/* Category Filter Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(
                  [
                    { id: 'ALL', label: lang === 'id' ? 'SEMUA' : 'ALL' },
                    { id: 'SWITCH', label: lang === 'id' ? CATEGORY_LABELS.SWITCH.tag : CATEGORY_LABELS.SWITCH.tagEn },
                    { id: 'MOD_PCB', label: lang === 'id' ? CATEGORY_LABELS.MOD_PCB.tag : CATEGORY_LABELS.MOD_PCB.tagEn },
                    { id: 'AKSESORI', label: lang === 'id' ? CATEGORY_LABELS.AKSESORI.tag : CATEGORY_LABELS.AKSESORI.tagEn },
                    { id: 'MOD_KEYCAP', label: lang === 'id' ? CATEGORY_LABELS.MOD_KEYCAP.tag : CATEGORY_LABELS.MOD_KEYCAP.tagEn },
                    { id: 'HYBRID', label: lang === 'id' ? CATEGORY_LABELS.HYBRID.tag : CATEGORY_LABELS.HYBRID.tagEn },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`rounded-lg border-2 border-[#0D0E17] px-2.5 py-1 font-mono-keeb text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                      filter === f.id
                        ? 'bg-[#52D6DE] text-[#0D0E17]'
                        : 'bg-[#242740] text-[#9BA3C2] hover:bg-[#2F3454]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Mobile Compact Expandable List (< sm) */}
              <div className="sm:hidden space-y-1.5">
                {filteredItems.map((item) => {
                  const unlocked = discoveredItemsSet.has(item.discoveryKey);
                  const rStyle = RARITY_STYLES[item.rarity];
                  const catInfo = CATEGORY_LABELS[item.category];
                  const isExpanded = selectedItemKey === item.discoveryKey;
                  const shortTag = unlocked
                    ? getShortEffectTag(item.description[lang])
                    : lang === 'id'
                    ? 'Terkunci'
                    : 'Locked';

                  return (
                    <div
                      key={`mob_item_${item.discoveryKey}`}
                      className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden"
                      style={unlocked ? { borderColor: rStyle.cardStyle.borderColor } : undefined}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(1);
                          setSelectedItemKey(isExpanded ? null : item.discoveryKey);
                        }}
                        className="w-full px-2.5 py-1.5 flex items-center gap-2 text-left cursor-pointer min-h-[44px]"
                      >
                        <div className="shrink-0">
                          <SkillCardArt id={item.artId} size={30} locked={!unlocked} />
                        </div>
                        <span
                          className={`font-display text-xs font-extrabold leading-tight flex-1 min-w-0 truncate ${
                            unlocked ? 'text-[#EFEAD8]' : 'text-[#9BA3C2]'
                          }`}
                        >
                          {unlocked ? item.name : '???'}
                        </span>
                        <span
                          className={`rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold shrink-0 whitespace-nowrap ${
                            unlocked
                              ? 'bg-[#11121F] text-[#F0B93C]'
                              : 'bg-[#11121F] text-[#64748B]'
                          }`}
                        >
                          {shortTag}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-[#9BA3C2] shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[#9BA3C2] shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#2F3454] bg-[#11121F]/80 px-3 py-2 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17]"
                              style={{ backgroundColor: catInfo.color }}
                            >
                              {lang === 'id' ? catInfo.tag : catInfo.tagEn}
                            </span>
                            {unlocked && (
                              <span
                                className="rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold"
                                style={{ backgroundColor: rStyle.pillBg, color: rStyle.pillText }}
                              >
                                {lang === 'id' ? rStyle.label : rStyle.labelEn}
                              </span>
                            )}
                            {unlocked && (
                              <span className="font-mono-keeb text-[10px] font-bold text-[#F0B93C] ml-auto">
                                ${item.cost}
                              </span>
                            )}
                          </div>
                          <p className="font-sans text-[11.5px] text-[#EFEAD8]/80 leading-snug">
                            {unlocked
                              ? item.description[lang]
                              : item.category === 'HYBRID'
                              ? lang === 'id'
                                ? 'Gabungkan 2 item bahan di Bengkel untuk membuka!'
                                : 'Merge 2 ingredient cards in the Shop to unlock!'
                              : lang === 'id'
                              ? 'Temukan & beli di Bengkel Mode Solo untuk membuka (+15 Koin).'
                              : 'Buy in the Solo Workshop to discover (+15 Coins).'}
                          </p>
                          {unlocked && (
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
                              className="inline-flex items-center gap-1 rounded-lg border border-[#52D6DE]/60 bg-[#142530] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#52D6DE] cursor-pointer"
                            >
                              <Info className="w-3 h-3" />
                              <span>{lang === 'id' ? 'Lihat Resep Merge' : 'View Merge Info'}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop Full Grid (sm+) */}
              <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredItems.map((item) => {
                  const unlocked = discoveredItemsSet.has(item.discoveryKey);
                  const rStyle = RARITY_STYLES[item.rarity];
                  const catInfo = CATEGORY_LABELS[item.category];

                  if (!unlocked) {
                    return (
                      <div
                        key={item.discoveryKey}
                        className="rounded-2xl border-[3px] border-[#0D0E17] bg-[#11121F] p-3.5 flex items-start gap-3 opacity-85"
                      >
                        <SkillCardArt id={item.artId} size={76} locked />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded border border-[#2F3454] bg-[#242740] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#9BA3C2]">
                              [{lang === 'id' ? catInfo.tag : catInfo.tagEn}]
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-[#2F3454] bg-[#1A1C2E] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#64748B]">
                              <Lock className="w-2.5 h-2.5" />
                              {lang === 'id' ? 'TERKUNCI' : 'LOCKED'}
                            </span>
                          </div>
                          <div className="font-pixel text-sm text-[#64748B]">???</div>
                          <p className="text-[11px] text-[#9BA3C2]/80 leading-snug">
                            {item.category === 'HYBRID'
                              ? lang === 'id'
                                ? 'Gabungkan 2 item bahan di Bengkel untuk membuka!'
                                : 'Merge 2 ingredient cards in the Shop to unlock!'
                              : lang === 'id'
                              ? 'Temukan & beli di Bengkel Mode Solo untuk membuka (+15 Koin).'
                              : 'Buy in the Solo Workshop to discover (+15 Coins).'}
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
                        className="absolute top-1.5 right-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#0D0E17] bg-[#11121F]/90 text-[#52D6DE] hover:bg-[#52D6DE] hover:text-[#0D0E17] cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                      {rStyle.hasSparkle && (
                        <span className="absolute top-1.5 right-9 font-pixel text-[10px] text-[#F0B93C]">
                          ✦
                        </span>
                      )}
                      <SkillCardArt id={item.artId} size={80} />
                      <div className="min-w-0 flex-1 space-y-1 pr-5">
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className="rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17]"
                            style={{ backgroundColor: catInfo.color }}
                          >
                            [{lang === 'id' ? catInfo.tag : catInfo.tagEn}]
                          </span>
                          <span
                            className="rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold"
                            style={{
                              backgroundColor: rStyle.pillBg,
                              color: rStyle.pillText,
                            }}
                          >
                            {lang === 'id' ? rStyle.label : rStyle.labelEn}
                          </span>
                          <span className="font-mono-keeb text-[10px] font-bold text-[#F0B93C] ml-auto">
                            ${item.cost}
                          </span>
                        </div>
                        <div className="font-display text-sm font-extrabold text-[#EFEAD8] leading-tight">
                          {item.name}
                        </div>
                        <p className="text-[11px] text-[#EFEAD8]/80 leading-snug">
                          {item.description[lang]}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: PEDOMAN MERGE (Compact expandable list on < sm, full 12-col formula cards on sm+) */}
          {tab === 'merges' && (
            <div className="space-y-3">
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 text-[11.5px] text-[#F0B93C] leading-snug">
                {lang === 'id'
                  ? 'Pegang 2 bahan cocok di 4 Slot Bengkel -> tombol emas [M] GABUNGKAN menyala & bebaskan 1 slot!'
                  : 'Hold both matching ingredients in your 4 Shop Slots -> gold [M] MERGE lights up & frees 1 slot!'}
              </div>

              {/* Mobile Compact Expandable List (< sm) */}
              <div className="sm:hidden space-y-1.5">
                {MERGE_RECIPES.map((recipe) => {
                  const unlocked = discoveredMergesSet.has(recipe.id);
                  const itemA = findSkillMeta(recipe.ingredientA);
                  const itemB = findSkillMeta(recipe.ingredientB);
                  const isExpanded = selectedMergeId === recipe.id;
                  const rStyle = RARITY_STYLES[recipe.result.rarity];
                  return (
                    <div
                      key={`mob_merge_${recipe.id}`}
                      className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden"
                      style={unlocked ? { borderColor: rStyle.cardStyle.borderColor } : undefined}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(1);
                          setSelectedMergeId(isExpanded ? null : recipe.id);
                        }}
                        className="w-full px-2.5 py-1.5 flex items-center gap-2 text-left cursor-pointer min-h-[46px]"
                      >
                        <SkillCardArt id={recipe.result.id} size={30} locked={!unlocked} />
                        <div className="min-w-0 flex-1">
                          <div className="font-display text-xs font-extrabold text-[#EFEAD8] leading-tight truncate">
                            {unlocked ? recipe.result.name : '???'}
                          </div>
                          <div className="font-mono-keeb text-[10px] text-[#9BA3C2] truncate">
                            {(itemA?.name || recipe.ingredientA)} + {(itemB?.name || recipe.ingredientB)}
                          </div>
                        </div>
                        <span className="rounded border border-[#0D0E17] bg-[#11121F] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#9F7AEA] shrink-0">
                          HYBRID
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-[#9BA3C2] shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[#9BA3C2] shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#2F3454] bg-[#11121F]/80 px-3 py-2.5 space-y-2">
                          <div className="flex items-center justify-center gap-2">
                            <div className="flex flex-col items-center gap-1 rounded-lg border border-[#0D0E17] bg-[#242740] p-1.5 flex-1">
                              <SkillCardArt id={recipe.ingredientA} size={30} />
                              <span className="font-mono-keeb text-[10px] text-[#EFEAD8] text-center leading-tight">
                                {itemA?.name || recipe.ingredientA}
                              </span>
                            </div>
                            <span className="font-pixel text-sm text-[#F0B93C]">+</span>
                            <div className="flex flex-col items-center gap-1 rounded-lg border border-[#0D0E17] bg-[#242740] p-1.5 flex-1">
                              <SkillCardArt id={recipe.ingredientB} size={30} />
                              <span className="font-mono-keeb text-[10px] text-[#EFEAD8] text-center leading-tight">
                                {itemB?.name || recipe.ingredientB}
                              </span>
                            </div>
                          </div>
                          <p className="font-sans text-[11.5px] text-[#EFEAD8]/80 leading-snug">
                            {unlocked
                              ? recipe.result.description[lang]
                              : lang === 'id'
                              ? 'Gabungkan kedua bahan di atas saat Fase Belanja untuk membuka resep ini!'
                              : 'Merge both ingredients during a Buy Phase to unlock this result!'}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop Full Merge Cards (sm+) */}
              <div className="hidden sm:block space-y-3">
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
                      className="rounded-2xl border-[3px] border-[#0D0E17] bg-[#242740] p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center keeb-shadow-sm"
                    >
                      <div className="lg:col-span-3 rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] p-2.5 flex items-center gap-2.5">
                        <SkillCardArt id={recipe.ingredientA} size={52} />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-[#EFEAD8] truncate">
                            {itemA?.name || recipe.ingredientA}
                          </div>
                          <div
                            className={`font-mono-keeb text-[10px] ${
                              hasSeenA ? 'text-[#78C87A]' : 'text-[#9BA3C2]'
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

                      <div className="lg:col-span-1 text-center font-pixel text-lg text-[#F0B93C]">
                        +
                      </div>

                      <div className="lg:col-span-3 rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] p-2.5 flex items-center gap-2.5">
                        <SkillCardArt id={recipe.ingredientB} size={52} />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-[#EFEAD8] truncate">
                            {itemB?.name || recipe.ingredientB}
                          </div>
                          <div
                            className={`font-mono-keeb text-[10px] ${
                              hasSeenB ? 'text-[#78C87A]' : 'text-[#9BA3C2]'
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

                      <div className="lg:col-span-1 text-center font-pixel text-lg text-[#52D6DE]">
                        =
                      </div>

                      <div
                        className="lg:col-span-4 rounded-xl border-2 p-2.5 flex items-center gap-3"
                        style={
                          unlocked
                            ? rStyle.cardStyle
                            : { background: '#11121F', borderColor: '#2F3454' }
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
                                className="inline-block rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] mb-1"
                                style={{ backgroundColor: rStyle.pillBg }}
                              >
                                [HYBRID]
                              </span>
                              <div className="font-display text-sm font-extrabold text-[#F0B93C] leading-tight">
                                {recipe.result.name}
                              </div>
                              <p className="text-[11px] text-[#EFEAD8]/80 leading-snug mt-0.5">
                                {recipe.result.description[lang]}
                              </p>
                            </>
                          ) : (
                            <>
                              <div className="inline-flex items-center gap-1 font-pixel text-xs text-[#64748B]">
                                <Lock className="w-3 h-3" /> ???
                              </div>
                              <p className="text-[11px] text-[#9BA3C2]/80 leading-snug mt-1">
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

          {/* TAB: BOSS GLITCH (Collapsible Accordions, #1 open by default) */}
          {tab === 'bosses' && (
            <div className="space-y-2.5">
              <div className="rounded-xl border-2 border-[#EB5358]/80 bg-[#2D1820] px-3 py-2 text-[11.5px] text-[#EFEAD8]/90 leading-snug">
                {lang === 'id'
                  ? 'Boss Glitch muncul tiap Tahap kelipatan 3 (Tahap 3, 6, 9, ...) di Endless Solo (+15% HP Lawan). Menang memberi Draft Kontrak!'
                  : 'Boss Glitches appear every 3rd stage (3, 6, 9, ...) in Solo Endless (+15% Rival HP). Clearing grants a Contract Draft!'}
              </div>
              {BOSS_BLINDS.map((boss, idx) => {
                const isOpen = openBossId === boss.id;
                return (
                  <div
                    key={boss.id}
                    className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setOpenBossId(isOpen ? '' : boss.id);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-[#2F3454]/60 min-h-[42px]"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="rounded border border-[#0D0E17] bg-[#EB5358] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#EFEAD8] shrink-0">
                          {boss.badge[lang]}
                        </span>
                        <span className="font-display text-xs sm:text-sm font-extrabold text-[#EFEAD8] truncate">
                          {boss.name[lang]}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-mono-keeb text-[10px] font-bold text-[#F0B93C]">
                          {lang === 'id' ? `T${(idx + 1) * 3}` : `S${(idx + 1) * 3}`}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#9BA3C2]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#9BA3C2]" />
                        )}
                      </div>
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#2F3454] bg-[#1A1C2E]/75 px-3 py-2.5">
                        <p className="font-sans text-[11.5px] sm:text-xs text-[#EFEAD8]/80 leading-relaxed">
                          {boss.description[lang]}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB: FAQ (Collapsible Accordions, #1 open by default) */}
          {tab === 'faq' && (
            <div className="space-y-2.5">
              {FAQ_ENTRIES.map((entry, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(1);
                        setOpenFaqIdx(isOpen ? -1 : idx);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-[#2F3454]/60 min-h-[42px]"
                    >
                      <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1 flex-col sm:flex-row">
                        <span
                          className="rounded border border-[#0D0E17] px-1.5 py-0.5 font-mono-keeb text-[10px] font-extrabold text-[#0D0E17] shrink-0 whitespace-nowrap"
                          style={{ backgroundColor: entry.color }}
                        >
                          {entry.badge[lang]}
                        </span>
                        <span className="font-display text-xs sm:text-sm font-extrabold text-[#EFEAD8] leading-snug">
                          {entry.q[lang]}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#9BA3C2] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#2F3454] bg-[#1A1C2E]/75 px-3 py-2.5">
                        <p className="font-sans text-[11.5px] sm:text-xs text-[#EFEAD8]/80 leading-relaxed">
                          {entry.a[lang]}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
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
