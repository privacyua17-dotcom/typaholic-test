import React, { useEffect, useMemo, useState } from 'react';
import {
  ALL_CATALOG_SKILLS,
  KEYBOARD_CHARACTERS,
  KEYBOARD_SKINS,
  getStageLabel,
} from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import {
  ArenaBackgroundId,
  Language,
  MatchHistoryEntry,
  PlayerProfile,
} from '../types/game';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { KeyboardVisual } from './KeyboardVisual';
import { SkillCardArt } from './SkillCardArt';
import { WpmSparkline } from './WpmSparkline';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Flame,
  Hand,
  History,
  Shield,
  Sparkles,
  Swords,
  Target,
  X,
  Zap,
} from 'lucide-react';

interface MatchHistoryPageProps {
  lang: Language;
  profile: PlayerProfile;
  backgroundId: ArenaBackgroundId;
  onPracticeWeakness: (seed: { weakLetters: string[]; weakWords: string[] }) => void;
  onBack: () => void;
}

type HistoryFilter = 'all' | 'ranked_1v1' | 'solo_roguelike' | 'duel_lan';

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const FINGER_TIPS: Record<
  string,
  { id: string; en: string; fingerId: string; fingerEn: string }
> = {
  Q: {
    fingerId: 'Kelingking Kiri',
    fingerEn: 'Left Pinky',
    id: 'Jaga pergelangan kiri rileks saat menjangkau Q dari A.',
    en: 'Keep your left wrist relaxed when reaching up from A to Q.',
  },
  A: {
    fingerId: 'Kelingking Kiri',
    fingerEn: 'Left Pinky',
    id: 'Tombol Home Row kiri — biasakan jari kelingking tetap parkir di A.',
    en: 'Left Home Row anchor — keep your left pinky resting lightly on A.',
  },
  Z: {
    fingerId: 'Kelingking Kiri',
    fingerEn: 'Left Pinky',
    id: 'Tekuk kelingking kiri ke bawah tanpa menarik jari telunjuk dari F.',
    en: 'Dip your left pinky down to Z without pulling your index off F.',
  },
  W: {
    fingerId: 'Jari Manis Kiri',
    fingerEn: 'Left Ring',
    id: 'Naik lurus dari S ke W agar tidak tertukar dengan E atau Q.',
    en: 'Reach straight up from S to W to avoid clipping E or Q.',
  },
  S: {
    fingerId: 'Jari Manis Kiri',
    fingerEn: 'Left Ring',
    id: 'Home Row jari manis kiri — jaga ritme antara A dan D.',
    en: 'Left ring Home Row key — keep balanced rhythm between A and D.',
  },
  X: {
    fingerId: 'Jari Manis Kiri',
    fingerEn: 'Left Ring',
    id: 'Turun diagonal pendek dari S ke X dengan gerakan jari ringan.',
    en: 'Drop slightly from S to X with a light vertical curl.',
  },
  E: {
    fingerId: 'Jari Tengah Kiri',
    fingerEn: 'Left Middle',
    id: 'Huruf E sering tertukar R/W — naik lurus dari D dengan jari tengah.',
    en: 'E is often swapped with R/W — extend straight up from D.',
  },
  D: {
    fingerId: 'Jari Tengah Kiri',
    fingerEn: 'Left Middle',
    id: 'Home Row jari tengah kiri — jangkar cepat sebelum R/E/C.',
    en: 'Left middle Home Row anchor — return here between R/E/C.',
  },
  C: {
    fingerId: 'Jari Tengah Kiri',
    fingerEn: 'Left Middle',
    id: 'Tekan C memakai jari tengah kiri dari D (jangan mencuri pakai telunjuk).',
    en: 'Hit C with your left middle finger from D instead of overreaching with index.',
  },
  R: {
    fingerId: 'Telunjuk Kiri',
    fingerEn: 'Left Index',
    id: 'Sering meleset ke T atau E — latih naik vertikal dari F ke R.',
    en: 'Commonly slips to T or E — drill clean vertical reaches from F to R.',
  },
  T: {
    fingerId: 'Telunjuk Kiri',
    fingerEn: 'Left Index',
    id: 'T berada di sisi kanan jangkauan telunjuk kiri — rasakan tonjolan di F sebagai patokan.',
    en: 'T sits at the inner reach of your left index — feel the F homing bump to recenter.',
  },
  F: {
    fingerId: 'Telunjuk Kiri',
    fingerEn: 'Left Index',
    id: 'Tombol homing F! Kembalikan telunjuk kiri ke F setelah setiap loncatan huruf.',
    en: 'Homing key F! Return your left index to F after every reach.',
  },
  G: {
    fingerId: 'Telunjuk Kiri',
    fingerEn: 'Left Index',
    id: 'Geser satu kolom ke kanan dari F untuk G, lalu langsung kembali ke F.',
    en: 'Slide one column right from F to G, then snap back to F.',
  },
  V: {
    fingerId: 'Telunjuk Kiri',
    fingerEn: 'Left Index',
    id: 'Turun dari F ke V sambil menjaga jari manis/tengah tetap tenang.',
    en: 'Drop cleanly from F to V while keeping middle and ring fingers quiet.',
  },
  B: {
    fingerId: 'Telunjuk Kiri',
    fingerEn: 'Left Index',
    id: 'Jaga konsistensi: selalu tekan B dengan telunjuk kiri, bukan tangan kanan.',
    en: 'Stay consistent: always press B with your left index, not the right hand.',
  },
  Y: {
    fingerId: 'Telunjuk Kanan',
    fingerEn: 'Right Index',
    id: 'Jangkauan diagonal panjang dari J ke Y — pastikan tangan kanan tidak bergeser.',
    en: 'Long diagonal reach from J to Y — avoid shifting your whole right hand.',
  },
  U: {
    fingerId: 'Telunjuk Kanan',
    fingerEn: 'Right Index',
    id: 'Naik halus dari J ke U agar tidak tersenggol huruf I.',
    en: 'Reach neatly up from J to U without clipping I.',
  },
  H: {
    fingerId: 'Telunjuk Kanan',
    fingerEn: 'Right Index',
    id: 'Geser satu kolom ke kiri dari J untuk H lalu segera pulang ke tombol homing J.',
    en: 'Slide left one column from J to H and snap back to the J homing bar.',
  },
  J: {
    fingerId: 'Telunjuk Kanan',
    fingerEn: 'Right Index',
    id: 'Tombol homing J! Patokan utama seluruh tangan kanan.',
    en: 'Homing key J! Main anchor for your entire right hand.',
  },
  N: {
    fingerId: 'Telunjuk Kanan',
    fingerEn: 'Right Index',
    id: 'Turun diagonal pendek dari J ke N tanpa menyentuh M.',
    en: 'Drop diagonally from J to N without grazing M.',
  },
  M: {
    fingerId: 'Telunjuk Kanan',
    fingerEn: 'Right Index',
    id: 'Turun ke kanan bawah dari J untuk M — jaga agar jari tengah tetap di K.',
    en: 'Press M from J while keeping your right middle finger anchored on K.',
  },
  I: {
    fingerId: 'Jari Tengah Kanan',
    fingerEn: 'Right Middle',
    id: 'Naik lurus dari K ke I agar ritme vokal tetap mulus.',
    en: 'Extend straight up from K to I for smooth vowel transitions.',
  },
  K: {
    fingerId: 'Jari Tengah Kanan',
    fingerEn: 'Right Middle',
    id: 'Home Row jari tengah kanan — pusat keseimbangan antara J dan L.',
    en: 'Right middle Home Row key — stay centered between J and L.',
  },
  O: {
    fingerId: 'Jari Manis Kanan',
    fingerEn: 'Right Ring',
    id: 'O sering tertukar I atau P — biasakan naik ringan dari L ke O.',
    en: 'O often misfires toward I or P — lift lightly straight from L.',
  },
  L: {
    fingerId: 'Jari Manis Kanan',
    fingerEn: 'Right Ring',
    id: 'Home Row jari manis kanan — jangkar sebelum menjangkau O.',
    en: 'Right ring Home Row key — anchor here before reaching up to O.',
  },
  P: {
    fingerId: 'Kelingking Kanan',
    fingerEn: 'Right Pinky',
    id: 'P dijawab oleh kelingking kanan — hindari memakai jari manis agar tangan tetap lurus.',
    en: 'Use your right pinky for P rather than twisting your ring finger over.',
  },
};

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${s}s`;
}

function formatModeLabel(entry: MatchHistoryEntry, lang: Language): string {
  if (entry.mode === 'ranked_1v1') return 'RANKED 1V1';
  if (entry.mode === 'solo_roguelike') return lang === 'id' ? 'SOLO ENDLESS' : 'SOLO ENDLESS';
  if (entry.mode === 'lan_duel') return 'LAN 1V1';
  if (entry.mode === 'lan_2v2') return 'LAN 2V2';
  if (entry.mode === 'team_2v2') return 'TIM 2V2';
  return 'DUEL BOT 1V1';
}

export const MatchHistoryPage: React.FC<MatchHistoryPageProps> = ({
  lang,
  profile,
  backgroundId,
  onPracticeWeakness,
  onBack,
}) => {
  const activeDeskmat = getDeskmatById(backgroundId || profile.equippedBackgroundId);
  const history = profile.matchHistory || [];

  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(() => history[0]?.id ?? null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'eval' | 'log'>('eval');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (mobileDetailOpen) {
          soundEngine.playKeystroke(0);
          setMobileDetailOpen(false);
          return;
        }
        soundEngine.playKeystroke(0);
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDetailOpen, onBack]);

  const filteredHistory = useMemo(() => {
    if (filter === 'all') return history;
    if (filter === 'ranked_1v1') return history.filter((h) => h.mode === 'ranked_1v1');
    if (filter === 'solo_roguelike') return history.filter((h) => h.mode === 'solo_roguelike');
    return history.filter(
      (h) =>
        h.mode === 'pvp_duel' ||
        h.mode === 'team_2v2' ||
        h.mode === 'lan_duel' ||
        h.mode === 'lan_2v2'
    );
  }, [filter, history]);

  const selectedMatch = useMemo(() => {
    if (filteredHistory.length === 0) return null;
    return filteredHistory.find((m) => m.id === selectedId) || filteredHistory[0];
  }, [filteredHistory, selectedId]);

  const telemetrySummary = useMemo(() => {
    const charTotals: Record<string, number> = {};
    const pairTotals: Record<string, { expected: string; typed: string; count: number }> = {};
    const wordTotals: Record<string, number> = {};

    for (const entry of history) {
      if (entry.missedTargetChars) {
        for (const [ch, cnt] of Object.entries(entry.missedTargetChars)) {
          const upper = ch.toUpperCase();
          charTotals[upper] = (charTotals[upper] ?? 0) + cnt;
        }
      }
      if (entry.missedKeyPairs) {
        for (const p of entry.missedKeyPairs) {
          const exp = p.expected.toUpperCase();
          const typ = p.typed.toUpperCase();
          const key = `${exp}->${typ}`;
          if (!pairTotals[key]) {
            pairTotals[key] = { expected: exp, typed: typ, count: 0 };
          }
          pairTotals[key].count += p.count;
        }
      }
      if (entry.missedWords) {
        for (const w of entry.missedWords) {
          const upper = w.word.toUpperCase();
          wordTotals[upper] = (wordTotals[upper] ?? 0) + w.typos;
        }
      }
    }

    const topChars = Object.entries(charTotals)
      .map(([char, count]) => ({ char, count }))
      .sort((a, b) => b.count - a.count);
    const maxCharError = topChars[0]?.count ?? 0;

    const topPairs = Object.values(pairTotals).sort((a, b) => b.count - a.count).slice(0, 8);
    const topWords = Object.entries(wordTotals)
      .map(([word, typos]) => ({ word, typos }))
      .sort((a, b) => b.typos - a.typos)
      .slice(0, 10);

    const totalMistakes = topChars.reduce((s, c) => s + c.count, 0);
    const avgWpmAll =
      history.length > 0
        ? Math.round(history.reduce((s, h) => s + h.avgWpm, 0) / history.length)
        : 0;
    const avgAccAll =
      history.length > 0
        ? Math.round(history.reduce((s, h) => s + h.accuracy, 0) / history.length)
        : 100;

    return {
      charTotals,
      maxCharError,
      topChars,
      topPairs,
      topWords,
      totalMistakes,
      avgWpmAll,
      avgAccAll,
    };
  }, [history]);

  const focusedTipKey = hoveredKey || telemetrySummary.topChars[0]?.char || 'F';
  const focusedTip = FINGER_TIPS[focusedTipKey] || FINGER_TIPS.F;

  const handleLaunchWeaknessDrill = () => {
    soundEngine.playKeystroke(3);
    const weakLetters = telemetrySummary.topChars.slice(0, 5).map((c) => c.char);
    const weakWords = telemetrySummary.topWords.slice(0, 8).map((w) => w.word);
    onPracticeWeakness({ weakLetters, weakWords });
  };

  const renderMatchInspector = (match: MatchHistoryEntry) => {
    const pChar =
      KEYBOARD_CHARACTERS.find((c) => c.id === match.playerCharacterId) ||
      KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
      KEYBOARD_CHARACTERS[0];
    const pSkin =
      KEYBOARD_SKINS.find((s) => s.id === match.playerSkinId) ||
      KEYBOARD_SKINS.find((s) => s.id === pChar.skinId) ||
      KEYBOARD_SKINS[0];

    const oChar =
      KEYBOARD_CHARACTERS.find((c) => c.id === match.opponentCharacterId) ||
      KEYBOARD_CHARACTERS[1];
    const oSkin =
      KEYBOARD_SKINS.find((s) => s.id === match.opponentSkinId) ||
      KEYBOARD_SKINS.find((s) => s.id === oChar.skinId) ||
      KEYBOARD_SKINS[1];

    const skills = (match.buildSkillIds || [])
      .map((id) => ALL_CATALOG_SKILLS.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    const matchMissedChars = Object.entries(match.missedTargetChars || {})
      .map(([char, count]) => ({ char, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return (
      <div className="space-y-4">
        {/* Player vs Opponent Boards Header */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border-2 border-[#57DCE0]/60 bg-[#15202A] p-3 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-pixel">
              <span className="text-[#57DCE0]">
                {lang === 'id' ? 'PAPAN KAMU' : 'YOUR BOARD'}
              </span>
              <span className="font-mono-keeb text-[#F4EBDD]/75">{pChar.name}</span>
            </div>
            <div className="max-w-[235px] mx-auto">
              <KeyboardVisual shape={pChar.shape} skin={pSkin} pressedKeys={new Set()} compact />
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#FF5559]/60 bg-[#24161D] p-3 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-pixel">
              <span className="text-[#FF8C8F]">
                {match.opponentName || (lang === 'id' ? 'LAWAN DUEL' : 'OPPONENT')}
              </span>
              <span className="font-mono-keeb text-[#F4EBDD]/75">
                {match.opponentRp !== undefined ? `${match.opponentRp} RP · ` : ''}
                {oChar.name}
              </span>
            </div>
            <div className="max-w-[235px] mx-auto">
              <KeyboardVisual
                shape={oChar.shape}
                skin={oSkin}
                pressedKeys={new Set()}
                isRival
                compact
              />
            </div>
          </div>
        </div>

        {/* Core Telemetry Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-keeb tabular-nums">
          {[
            {
              label: lang === 'id' ? 'KECEPATAN' : 'AVG SPEED',
              val: `${match.avgWpm} WPM`,
              color: '#57DCE0',
            },
            {
              label: lang === 'id' ? 'AKURASI' : 'ACCURACY',
              val: `${match.accuracy}%`,
              color: '#8CCF8A',
            },
            {
              label: lang === 'id' ? 'TOTAL DMG' : 'TOTAL DMG',
              val: `${match.totalDamageDealt}`,
              color: '#FF9159',
            },
            {
              label: lang === 'id' ? 'DURASI' : 'DURATION',
              val: formatDuration(match.durationSec),
              color: '#F5C84C',
            },
            {
              label: lang === 'id' ? 'HIT TERBESAR' : 'BIGGEST HIT',
              val: `${match.biggestHit ?? 0}`,
              color: '#FF70A6',
            },
            {
              label: lang === 'id' ? 'TANGKIS BALIK' : 'PARRIES',
              val: `${match.totalParries ?? 0}x`,
              color: '#8CCF8A',
            },
            {
              label: lang === 'id' ? 'JURUS KELUAR' : 'ULTIMATES',
              val: `${match.jurusUsed ?? 0}x`,
              color: '#F5C84C',
            },
            {
              label: lang === 'id' ? 'KATA BERSIH' : 'CLEAN WORDS',
              val: `${match.cleanWordsCompleted ?? 0}/${match.wordsCompleted ?? 0}`,
              color: '#A98BEF',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#2C2F45] bg-[#161722] px-3 py-2"
            >
              <div className="text-[10px] text-[#F4EBDD]/60">{stat.label}</div>
              <div className="text-sm font-extrabold mt-0.5" style={{ color: stat.color }}>
                {stat.val}
              </div>
            </div>
          ))}
        </div>

        {/* Ranked Delta Banner if applicable */}
        {match.mode === 'ranked_1v1' && match.rankDelta !== undefined && (
          <div className="rounded-xl border border-[#34344A] bg-[#191B29] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-xs tabular-nums">
            <span className="font-bold text-[#F4EBDD]/85">
              {lang === 'id' ? 'Perubahan Rank Points' : 'Rank Points Change'}
            </span>
            <span className="font-extrabold">
              <span className="text-[#F4EBDD]/65">{match.rankBefore ?? '—'} RP</span>{' '}
              <span className="text-[#F4EBDD]/40">→</span>{' '}
              <span className="text-white">{match.rankAfter ?? '—'} RP</span>{' '}
              <span
                className={
                  match.rankDelta >= 0 ? 'text-[#8CCF8A] ml-1' : 'text-[#FF5559] ml-1'
                }
              >
                ({match.rankDelta >= 0 ? `+${match.rankDelta}` : match.rankDelta})
              </span>
            </span>
          </div>
        )}

        {/* Build Skill Cards Used */}
        <div className="space-y-1.5">
          <div className="font-pixel text-[10px] text-[#F5C84C]">
            {lang === 'id'
              ? `KARTU SKILL TERPASANG (${skills.length})`
              : `EQUIPPED SKILL CARDS (${skills.length})`}
          </div>
          {skills.length === 0 ? (
            <div className="rounded-xl border border-[#2C2F45] bg-[#161722] px-3 py-2 font-mono-keeb text-[11px] text-[#F4EBDD]/60">
              {lang === 'id'
                ? 'Tidak ada Kartu Skill Bengkel di pertandingan ini.'
                : 'No Workshop Skill Cards were equipped in this match.'}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((sk) => (
                <div
                  key={sk.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2C2F45] bg-[#161722] px-2.5 py-1.5 max-w-[260px]"
                >
                  <SkillCardArt id={sk.id} size={28} />
                  <div className="min-w-0 font-mono-keeb">
                    <div className="text-[11px] font-bold text-white leading-tight">{sk.name}</div>
                    <div className="text-[10px] text-[#57DCE0] leading-snug line-clamp-2">{sk.description[lang]}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Match-Specific Typos */}
        {((match.missedWords && match.missedWords.length > 0) || matchMissedChars.length > 0) && (
          <div className="rounded-xl border border-[#FF5559]/45 bg-[#24161D]/90 p-3 space-y-2">
            <div className="font-pixel text-[10px] text-[#FF8C8F] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {lang === 'id'
                  ? 'CATATAN SALAH KETIK DI DUEL INI'
                  : 'MISTYPED NOTES FROM THIS MATCH'}
              </span>
            </div>
            {matchMissedChars.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono-keeb text-[11px]">
                <span className="text-[#F4EBDD]/65">
                  {lang === 'id' ? 'Huruf meleset:' : 'Missed keys:'}
                </span>
                {matchMissedChars.map((mc) => (
                  <span
                    key={mc.char}
                    className="rounded border border-[#FF5559]/50 bg-[#361A22] px-1.5 py-0.5 font-bold text-[#FF99A0] tabular-nums"
                  >
                    {mc.char} ({mc.count}x)
                  </span>
                ))}
              </div>
            )}
            {match.missedWords && match.missedWords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono-keeb text-[11px]">
                <span className="text-[#F4EBDD]/65">
                  {lang === 'id' ? 'Kata sulit:' : 'Missed words:'}
                </span>
                {match.missedWords.slice(0, 6).map((mw) => (
                  <span
                    key={mw.word}
                    className="rounded border border-[#F5C84C]/40 bg-[#2E2517] px-1.5 py-0.5 font-bold text-[#F5C84C] tabular-nums"
                  >
                    {mw.word} ({mw.typos}x)
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Round-by-Round Breakdown */}
        {match.roundDetails && match.roundDetails.length > 0 && (
          <div className="space-y-1.5">
            <div className="font-pixel text-[10px] text-[#57DCE0]">
              {lang === 'id' ? 'RINCIAN RONDE / TAHAP' : 'ROUND / STAGE BREAKDOWN'}
            </div>
            <div className="space-y-1.5 max-h-[175px] overflow-y-auto pr-1">
              {match.roundDetails.map((rd) => (
                <div
                  key={rd.round}
                  className="rounded-lg border border-[#2C2F45] bg-[#161722] px-3 py-2 flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-[11px] tabular-nums"
                >
                  <span className="font-bold text-white">
                    {match.mode === 'solo_roguelike'
                      ? getStageLabel(rd.round, lang)
                      : `${lang === 'id' ? 'Ronde' : 'Round'} ${rd.round}`}{' '}
                    ·{' '}
                    <span className={rd.won ? 'text-[#8CCF8A]' : 'text-[#FF8C8F]'}>
                      {rd.won ? (lang === 'id' ? 'MENANG' : 'WIN') : lang === 'id' ? 'KALAH' : 'LOSS'}
                    </span>
                  </span>
                  <span className="text-[#57DCE0]">
                    {rd.avgWpm} WPM · {rd.accuracy}% · {rd.damageDealt} DMG · {rd.parries}{' '}
                    {lang === 'id' ? 'Tangkis' : 'Parries'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative min-h-app-screen w-full ${activeDeskmat.cssClass} px-2.5 pt-3 pb-20 sm:px-8 sm:pt-5 lg:pb-6 flex flex-col items-center`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/80 lg:bg-[#11121F]/50" />
      </div>

      <div className="relative z-10 w-full max-w-[1160px] space-y-3 sm:space-y-4">
        {/* Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b-2 border-[#2F3454] pb-2.5 sm:pb-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                onBack();
              }}
              className="pixel-btn inline-flex items-center gap-1.5 rounded-xl bg-[#242740] px-2.5 py-2 sm:px-3.5 font-mono-keeb text-[11.5px] font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer min-h-[38px] shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Kembali' : 'Back'}<span className="hidden sm:inline"> [ESC]</span></span>
            </button>
            <div className="min-w-0">
              <h1 className="font-mono-keeb font-extrabold text-[15px] sm:text-base text-[#F0B93C] flex items-center gap-1.5 sm:gap-2 truncate">
                <History className="w-4 h-4 text-[#52D6DE] shrink-0" />
                <span className="truncate">
                  {lang === 'id'
                    ? 'Riwayat Duel & Evaluasi'
                    : 'Match History & Reflection'}
                </span>
              </h1>
              <p className="hidden sm:block font-sans text-[11px] text-[#9BA3C2]">
                {lang === 'id'
                  ? 'Analisis lawan, racikan kartu, serta peta huruf & kata yang sering meleset.'
                  : 'Inspect past opponents, card builds, and your QWERTY typo heatmap.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLaunchWeaknessDrill}
            className="pixel-btn inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#78C87A] px-3 py-2 sm:px-4 font-mono-keeb text-[11.5px] font-extrabold text-[#0D0E17] cursor-pointer min-h-[38px]"
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>
              {lang === 'id'
                ? 'Latih Kata Kelemahan'
                : 'Drill Weak Keys'}
            </span>
          </button>
        </header>

        {/* Mobile 2-Tab Switch (< lg) */}
        <div className="grid grid-cols-2 gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(1);
              setMobileTab('eval');
            }}
            className={`pixel-btn rounded-xl px-2.5 py-2 font-mono-keeb text-[11.5px] font-extrabold cursor-pointer min-h-[40px] ${
              mobileTab === 'eval'
                ? 'bg-[#52D6DE] text-[#0D0E17]'
                : 'bg-[#242740] text-[#9BA3C2]'
            }`}
          >
            {lang === 'id' ? 'Evaluasi & Peta Salah' : 'Heatmap & Eval'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(1);
              setMobileTab('log');
            }}
            className={`pixel-btn rounded-xl px-2.5 py-2 font-mono-keeb text-[11.5px] font-extrabold cursor-pointer min-h-[40px] ${
              mobileTab === 'log'
                ? 'bg-[#F0B93C] text-[#0D0E17]'
                : 'bg-[#242740] text-[#9BA3C2]'
            }`}
          >
            {lang === 'id' ? `Riwayat Duel (${filteredHistory.length})` : `Match Log (${filteredHistory.length})`}
          </button>
        </div>

        {/* Global Typing Evaluation & Error Reflection Panel */}
        <section className={`${mobileTab === 'eval' ? 'block' : 'hidden'} lg:block pixel-panel p-3 sm:p-5 space-y-3 sm:space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34344A] pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#57DCE0]" />
              <h2 className="font-pixel text-xs sm:text-sm text-[#57DCE0]">
                {lang === 'id'
                  ? 'EVALUASI & REFLEKSI KETIKAN GLOBAL'
                  : 'GLOBAL TYPING EVALUATION & ERROR REFLECTION'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono-keeb text-[11px] tabular-nums">
              <span className="rounded-lg border border-[#2C2F45] bg-[#161722] px-2.5 py-1 text-[#57DCE0] font-bold">
                {lang === 'id' ? 'Rata-rata:' : 'Avg:'} {telemetrySummary.avgWpmAll} WPM
              </span>
              <span className="rounded-lg border border-[#2C2F45] bg-[#161722] px-2.5 py-1 text-[#8CCF8A] font-bold">
                {lang === 'id' ? 'Akurasi:' : 'Accuracy:'} {telemetrySummary.avgAccAll}%
              </span>
              <span className="rounded-lg border border-[#2C2F45] bg-[#161722] px-2.5 py-1 text-[#FF8C8F] font-bold">
                {lang === 'id' ? 'Total Typo:' : 'Recorded Typos:'}{' '}
                {telemetrySummary.totalMistakes}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left (7 cols): Mini QWERTY Error Heatmap + 10-Finger Coaching */}
            <div className="lg:col-span-7 rounded-xl border-2 border-[#181822] bg-[#151722] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#F5C84C]">
                  {lang === 'id'
                    ? 'PETA PANAS KESALAHAN QWERTY (KLIK/SOROT HURUF)'
                    : 'QWERTY ERROR HEATMAP (HOVER/TAP KEY)'}
                </span>
                <div className="flex items-center gap-2 font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#1F3A2B] border border-[#8CCF8A]/60" />
                    {lang === 'id' ? 'Stabil' : 'Clean'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#463517] border border-[#F5C84C]/70" />
                    {lang === 'id' ? 'Rawan' : 'Slip'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#551F28] border border-[#FF5559]" />
                    {lang === 'id' ? 'Sering Typo' : 'Hotspot'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 select-none">
                {QWERTY_ROWS.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="flex justify-center gap-1 sm:gap-1.5"
                    style={{ paddingLeft: `${rIdx * 10}px` }}
                  >
                    {row.map((ch) => {
                      const errs = telemetrySummary.charTotals[ch] ?? 0;
                      const ratio =
                        telemetrySummary.maxCharError > 0
                          ? errs / telemetrySummary.maxCharError
                          : 0;
                      let tone =
                        'border-[#2D4538] bg-[#182921] text-[#8CCF8A] hover:border-[#8CCF8A]';
                      if (errs > 0 && ratio >= 0.55) {
                        tone =
                          'border-[#FF5559] bg-[#4C1A23] text-[#FFB3B8] hover:brightness-110';
                      } else if (errs > 0) {
                        tone =
                          'border-[#F5C84C]/80 bg-[#3B2E16] text-[#F5C84C] hover:brightness-110';
                      }
                      const isSelected = focusedTipKey === ch;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onMouseEnter={() => setHoveredKey(ch)}
                          onClick={() => {
                            soundEngine.playKeystroke(1);
                            setHoveredKey(ch);
                          }}
                          className={`relative w-8 h-10 sm:w-10 sm:h-11 rounded-lg border-2 flex flex-col items-center justify-center font-mono-keeb cursor-pointer transition-transform ${tone} ${
                            isSelected ? 'ring-2 ring-[#57DCE0] -translate-y-0.5' : ''
                          }`}
                        >
                          <span className="text-xs font-extrabold leading-none">{ch}</span>
                          <span className="text-[10px] font-bold opacity-85 tabular-nums mt-0.5">
                            {errs > 0 ? `${errs}x` : '·'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Contextual 10-Finger Ergonomic Tip + Per-Key Confidence Badge */}
              <div className="rounded-xl border border-[#2C334B] bg-[#1B1E2E] px-3 py-2.5 flex items-start gap-2.5">
                <Hand className="w-4 h-4 text-[#57DCE0] shrink-0 mt-0.5" />
                <div className="text-xs leading-snug min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-keeb text-[10px] font-extrabold text-[#57DCE0]">
                    <span>
                      [{focusedTipKey}] ·{' '}
                      {lang === 'id' ? focusedTip.fingerId : focusedTip.fingerEn}
                    </span>
                    {telemetrySummary.charTotals[focusedTipKey] ? (
                      <span className="text-[#FF8C8F]">
                        · {telemetrySummary.charTotals[focusedTipKey]}x typo
                      </span>
                    ) : null}
                    {(() => {
                      const kc = profile.keyConfidence?.[focusedTipKey];
                      if (!kc) {
                        return (
                          <span className="text-[#F4EBDD]/45">
                            · {lang === 'id' ? 'Belum terkalibrasi' : 'Uncalibrated'}
                          </span>
                        );
                      }
                      const badgeCol =
                        kc.score >= 82
                          ? '#8CCF8A'
                          : kc.score >= 60
                          ? '#F5C84C'
                          : '#FF5559';
                      return (
                        <span
                          className="inline-flex items-center gap-1 rounded border px-1.5 py-[1px] text-[10px] font-extrabold tabular-nums"
                          style={{
                            borderColor: badgeCol,
                            color: badgeCol,
                            backgroundColor: `${badgeCol}1A`,
                          }}
                        >
                          <span>{kc.score}%</span>
                          <span className="opacity-75">·</span>
                          <span>{kc.avgMs}ms</span>
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-[#F4EBDD]/85 mt-0.5">{focusedTip[lang]}</p>
                </div>
              </div>
            </div>

            {/* Right (5 cols): Key-Slip Pairs + Weakest Words */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {/* Top Mistyped Letters & Key-Slip Pairs */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#151722] p-3.5 space-y-2.5 flex-1">
                <div className="font-pixel text-[10px] text-[#FF8C8F] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'id' ? 'POLA SLIP JARI TERBANYAK' : 'TOP KEY-SLIP PATTERNS'}
                  </span>
                </div>
                {telemetrySummary.topPairs.length === 0 ? (
                  <p className="font-mono-keeb text-[11px] text-[#F4EBDD]/65">
                    {lang === 'id'
                      ? 'Belum ada data typo terekam. Mainkan 1 duel untuk mulai melacak pola slip jari!'
                      : 'No typo data recorded yet. Finish a match to start tracking key-slip patterns!'}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 font-mono-keeb text-[11px] tabular-nums">
                    {telemetrySummary.topPairs.map((pair) => (
                      <span
                        key={`${pair.expected}_${pair.typed}`}
                        className="rounded-lg border border-[#FF5559]/50 bg-[#2E171D] px-2.5 py-1 font-bold text-[#FFB2B6]"
                      >
                        {pair.expected} → {pair.typed}{' '}
                        <span className="text-[#F5C84C]">({pair.count}x)</span>
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-1 border-t border-[#26293D] space-y-1.5">
                  <div className="font-pixel text-[10px] text-[#F5C84C]">
                    {lang === 'id' ? 'KATA YANG SERING MELESET' : 'FREQUENTLY MISTYPED WORDS'}
                  </div>
                  {telemetrySummary.topWords.length === 0 ? (
                    <p className="font-mono-keeb text-[10px] text-[#F4EBDD]/55">
                      {lang === 'id' ? 'Belum ada kata meleset.' : 'No missed words yet.'}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 font-mono-keeb text-[10px] tabular-nums">
                      {telemetrySummary.topWords.map((w) => (
                        <span
                          key={w.word}
                          className="rounded-md border border-[#F5C84C]/45 bg-[#2A2315] px-2 py-0.5 font-bold text-[#F5C84C]"
                        >
                          {w.word} ({w.typos}x)
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sparkline */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#151722] p-3">
                <WpmSparkline entries={history} lang={lang} height={52} />
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Split: Filterable Match List (5 cols) + Match Detail Inspector (7 cols) */}
        <div className={`${mobileTab === 'log' ? 'grid' : 'hidden'} lg:grid grid-cols-1 lg:grid-cols-12 gap-4 items-start`}>
          {/* Left: Filterable Match History List */}
          <div className="lg:col-span-5 pixel-panel p-2.5 sm:p-4 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-keeb text-xs font-extrabold text-[#52D6DE]">
                {lang === 'id'
                  ? `Daftar Duel (${filteredHistory.length})`
                  : `Match Log (${filteredHistory.length})`}
              </span>
              <div className="flex gap-1 overflow-x-auto no-scrollbar font-mono-keeb text-[10.5px]">
                {(
                  [
                    { id: 'all', idLabel: 'Semua', enLabel: 'All' },
                    { id: 'ranked_1v1', idLabel: 'Ranked', enLabel: 'Ranked' },
                    { id: 'solo_roguelike', idLabel: 'Endless', enLabel: 'Endless' },
                    { id: 'duel_lan', idLabel: 'Duel/LAN', enLabel: 'Duel/LAN' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(1);
                      setFilter(tab.id);
                    }}
                    className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                      filter === tab.id
                        ? 'border-[#57DCE0] bg-[#152A33] text-[#57DCE0]'
                        : 'border-[#181822] bg-[#161722] text-[#F4EBDD]/70 hover:text-white'
                    }`}
                  >
                    {lang === 'id' ? tab.idLabel : tab.enLabel}
                  </button>
                ))}
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="rounded-xl border border-[#2C2F45] bg-[#161722] p-6 text-center font-mono-keeb text-xs text-[#F4EBDD]/65">
                {lang === 'id'
                  ? 'Belum ada riwayat pertandingan pada filter ini.'
                  : 'No recorded matches under this filter yet.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                {filteredHistory.map((item) => {
                  const isActive = selectedMatch?.id === item.id;
                  const dateLabel = new Date(item.playedAt).toLocaleDateString(
                    lang === 'id' ? 'id-ID' : 'en-US',
                    { month: 'short', day: 'numeric' }
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(2);
                        setSelectedId(item.id);
                        if (window.innerWidth < 1024) {
                          setMobileDetailOpen(true);
                        }
                      }}
                      className={`w-full text-left rounded-xl border-2 p-3 transition-colors cursor-pointer space-y-1.5 ${
                        isActive
                          ? 'border-[#57DCE0] bg-[#192834]'
                          : 'border-[#181822] bg-[#161722] hover:bg-[#1E2130]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-keeb text-[11px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold shrink-0 ${
                              item.won
                                ? 'bg-[#8CCF8A] text-[#181822]'
                                : 'bg-[#FF5559] text-white'
                            }`}
                          >
                            {item.won
                              ? lang === 'id'
                                ? 'MENANG'
                                : 'WIN'
                              : lang === 'id'
                              ? 'KALAH'
                              : 'LOSS'}
                          </span>
                          <span className="font-bold text-white truncate">
                            {formatModeLabel(item, lang)}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#F4EBDD]/55 shrink-0">
                          {dateLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 font-mono-keeb text-[11px] tabular-nums">
                        <span className="text-[#F4EBDD]/80 truncate">
                          vs {item.opponentName || (lang === 'id' ? 'Rival AI' : 'Rival AI')}
                        </span>
                        <span className="text-[#57DCE0] font-bold shrink-0">
                          {item.avgWpm} WPM · {item.accuracy}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 font-mono-keeb text-[10px] text-[#F4EBDD]/60 tabular-nums">
                        <span>
                          {item.roundsWon} {lang === 'id' ? 'Tahap' : 'Stages'} ·{' '}
                          {item.totalDamageDealt} DMG
                        </span>
                        {item.rankDelta !== undefined && (
                          <span
                            className={
                              item.rankDelta >= 0 ? 'text-[#8CCF8A] font-bold' : 'text-[#FF8C8F] font-bold'
                            }
                          >
                            {item.rankDelta >= 0 ? `+${item.rankDelta}` : item.rankDelta} RP
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Match Detail Inspector (desktop inline) */}
          <div className="hidden lg:block lg:col-span-7 pixel-panel p-5">
            {selectedMatch ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2F3454] pb-3">
                  <div className="flex items-center gap-2">
                    {selectedMatch.won ? (
                      <Flame className="w-4 h-4 text-[#78C87A]" />
                    ) : (
                      <Shield className="w-4 h-4 text-[#EB5358]" />
                    )}
                    <span className="font-mono-keeb text-xs font-extrabold text-[#EFEAD8]">
                      {formatModeLabel(selectedMatch, lang)} ·{' '}
                      {selectedMatch.league.toUpperCase()}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#2F3454] bg-[#11121F] px-2.5 py-1 font-mono-keeb text-[10.5px] text-[#F0B93C]">
                    <Swords className="w-3 h-3" />
                    <span>
                      vs {selectedMatch.opponentName || (lang === 'id' ? 'Rival Arena' : 'Arena Rival')}
                    </span>
                  </span>
                </div>
                {renderMatchInspector(selectedMatch)}
              </div>
            ) : (
              <div className="py-16 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-[#52D6DE] mx-auto opacity-80" />
                <div className="font-mono-keeb text-xs font-extrabold text-[#EFEAD8]">
                  {lang === 'id'
                    ? 'Belum Ada Pertandingan'
                    : 'No Match Details Yet'}
                </div>
                <p className="font-mono-keeb text-xs text-[#9BA3C2] max-w-md mx-auto">
                  {lang === 'id'
                    ? 'Selesaikan Ranked 1v1, Solo Endless, atau Duel LAN untuk melihat analisis papan lawan, racikan skill, dan refleksi typo di sini.'
                    : 'Complete a Ranked 1v1, Solo Endless, or LAN Duel to review board matchups, card builds, and typo telemetry here.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Match Detail Modal/Sheet (< lg) */}
      {mobileDetailOpen && selectedMatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 lg:hidden"
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            className="pixel-panel w-full max-w-lg max-h-[86vh] overflow-y-auto p-3.5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#2F3454] pb-2.5 sticky top-0 bg-[#1A1C2E] z-10 -mx-1 px-1">
              <div className="flex items-center gap-2 min-w-0">
                {selectedMatch.won ? (
                  <Flame className="w-4 h-4 text-[#78C87A] shrink-0" />
                ) : (
                  <Shield className="w-4 h-4 text-[#EB5358] shrink-0" />
                )}
                <span className="font-mono-keeb text-xs font-extrabold text-[#EFEAD8] truncate">
                  {formatModeLabel(selectedMatch, lang)} · vs {selectedMatch.opponentName || (lang === 'id' ? 'Rival' : 'Rival')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(0);
                  setMobileDetailOpen(false);
                }}
                aria-label={lang === 'id' ? 'Tutup detail' : 'Close detail'}
                className="pixel-btn inline-flex items-center justify-center rounded-lg bg-[#2F3454] w-9 h-9 text-[#EFEAD8] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderMatchInspector(selectedMatch)}
          </div>
        </div>
      )}
    </div>
  );
};
