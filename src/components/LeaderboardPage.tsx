import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Crown,
  Flame,
  Globe,
  HardDrive,
  RefreshCw,
  Trophy,
  Zap,
} from 'lucide-react';
import { getDeskmatById } from '../data/deskmats';
import { soundEngine } from '../engine/audio';
import { CloudUserSession } from '../services/cloudSave';
import {
  LeaderboardEntry,
  LeaderboardSortKey,
  buildLeaderboardEntryFromProfile,
  fetchLeaderboard,
  formatLeaderboardTitle,
  getLeaderboardTierMeta,
  submitToLeaderboard,
} from '../services/leaderboardService';
import { ArenaBackgroundId, Language, PlayerProfile } from '../types/game';
import { isTextInputElement } from '../utils/inputGuard';
import { AvatarWithFrame } from './AvatarWithFrame';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { RankEmblemArt } from './assets/RankEmblemArt';

interface LeaderboardPageProps {
  lang: Language;
  profile: PlayerProfile;
  backgroundId: ArenaBackgroundId;
  cloudSession?: CloudUserSession | null;
  onBack: () => void;
}

const SORT_TABS: Array<{
  id: LeaderboardSortKey;
  hotkey: string;
  label: Record<Language, string>;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'rank_points',
    hotkey: '1',
    label: { id: 'Ranked RP', en: 'Ranked RP' },
    icon: Trophy,
    accent: '#F5C84C',
  },
  {
    id: 'best_wpm',
    hotkey: '2',
    label: { id: 'Rekor WPM', en: 'Peak WPM' },
    icon: Zap,
    accent: '#57DCE0',
  },
  {
    id: 'best_endless_stage',
    hotkey: '3',
    label: { id: 'Endless Tertinggi', en: 'Top Endless' },
    icon: Flame,
    accent: '#FF9159',
  },
];

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({
  lang,
  profile,
  backgroundId,
  cloudSession = null,
  onBack,
}) => {
  const deskmat = getDeskmatById(backgroundId || profile.equippedBackgroundId);
  const [sortBy, setSortBy] = useState<LeaderboardSortKey>('rank_points');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [source, setSource] = useState<'global_live' | 'local_fallback'>('local_fallback');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadBoard = useCallback(
    async (tab: LeaderboardSortKey, showSpinner: boolean) => {
      if (showSpinner) setLoading(true);
      setRefreshing(true);
      try {
        const res = await fetchLeaderboard(tab, profile, cloudSession, 50);
        setEntries(res.entries);
        setSource(res.source);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [cloudSession, profile]
  );

  useEffect(() => {
    void loadBoard(sortBy, true);
  }, [loadBoard, sortBy]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTextInputElement(document.activeElement)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(1);
        onBack();
        return;
      }
      if (e.key === '1') {
        soundEngine.playKeystroke(2);
        setSortBy('rank_points');
      } else if (e.key === '2') {
        soundEngine.playKeystroke(2);
        setSortBy('best_wpm');
      } else if (e.key === '3') {
        soundEngine.playKeystroke(2);
        setSortBy('best_endless_stage');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  const handleRefresh = async () => {
    soundEngine.playKeystroke(3);
    setRefreshing(true);
    await submitToLeaderboard(profile, cloudSession);
    await loadBoard(sortBy, false);
  };

  const selfEntry = useMemo(
    () => buildLeaderboardEntryFromProfile(profile, cloudSession),
    [cloudSession, profile]
  );

  const selfRankIndex = useMemo(
    () => entries.findIndex((e) => e.isCurrentUser || e.playerKey === selfEntry.playerKey),
    [entries, selfEntry.playerKey]
  );

  const selfRankDisplay = selfRankIndex >= 0 ? `#${selfRankIndex + 1}` : '>50';
  const selfTier = getLeaderboardTierMeta(selfEntry.rankPoints);
  const podium = entries.slice(0, 3);

  const renderPrimaryMetric = (entry: LeaderboardEntry) => {
    if (sortBy === 'best_wpm') {
      return (
        <span className="font-pixel text-sm sm:text-base text-[#57DCE0] tabular-nums">
          {entry.bestWpm} <span className="text-[10px]">WPM</span>
        </span>
      );
    }
    if (sortBy === 'best_endless_stage') {
      return (
        <span className="font-pixel text-sm sm:text-base text-[#FF9159] tabular-nums">
          STG {entry.bestEndlessStage}
        </span>
      );
    }
    return (
      <span className="font-pixel text-sm sm:text-base text-[#F5C84C] tabular-nums">
        {entry.rankPoints} <span className="text-[10px]">RP</span>
      </span>
    );
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden ${deskmat.cssClass} px-3 pt-4 pb-20 sm:px-6 sm:pt-6 lg:pb-6`}
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-60">
        <DeskmatArtOverlay deskmatId={deskmat.id} variant="stage" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1040px] space-y-4">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[3px] border-[#181822] bg-[#1E2130]/95 px-4 py-3 keeb-shadow">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(1);
                onBack();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2D3145] px-3 py-2 font-pixel text-[10px] text-[#F4EBDD] hover:bg-[#3A3F58] cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>[ESC] {lang === 'id' ? 'Kembali' : 'Back'}</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Trophy className="w-4 h-4 text-[#F5C84C] shrink-0" />
                <h1 className="font-pixel text-sm sm:text-base text-white truncate">
                  {lang === 'id' ? 'PAPAN PERINGKAT TOP 50' : 'TOP 50 LEADERBOARD'}
                </h1>
              </div>
              <p className="font-mono-keeb text-[11px] text-[#F4EBDD]/70">
                {lang === 'id'
                  ? 'Bandingkan RP Ranked, Rekor WPM, dan Stage Endless terbaik.'
                  : 'Compare Ranked RP, Peak WPM, and highest Endless Stage.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 font-pixel text-[9px] ${
                source === 'global_live'
                  ? 'border-[#8CCF8A] bg-[#173024] text-[#8CCF8A]'
                  : 'border-[#F5C84C] bg-[#302714] text-[#F5C84C]'
              }`}
            >
              {source === 'global_live' ? (
                <Globe className="w-3 h-3" />
              ) : (
                <HardDrive className="w-3 h-3" />
              )}
              <span>{source === 'global_live' ? 'GLOBAL LIVE' : 'MODE LOKAL'}</span>
            </span>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-3 py-1.5 font-pixel text-[10px] text-[#181822] hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{lang === 'id' ? 'Segarkan' : 'Refresh'}</span>
            </button>
          </div>
        </header>

        {/* Pinned Current Player Card */}
        <section className="rounded-2xl border-[3px] border-[#57DCE0] bg-[#13222C]/95 p-3.5 sm:p-4 keeb-shadow flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-2.5 py-1.5 text-[#181822] shrink-0 min-w-[54px]">
              <span className="font-mono-keeb text-[9px] font-bold leading-none">
                {lang === 'id' ? 'POSISI' : 'RANK'}
              </span>
              <span className="font-pixel text-sm leading-tight tabular-nums">
                {selfRankDisplay}
              </span>
            </div>
            <AvatarWithFrame
              avatarId={selfEntry.avatarId}
              customPhotoUrl={selfEntry.customAvatarDataUrl}
              frameId={selfEntry.avatarFrameId}
              bgColor={selfEntry.avatarBgColor}
              rankPoints={selfEntry.rankPoints}
              size={48}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display text-lg font-extrabold text-white truncate">
                  {selfEntry.username}
                </span>
                <span className="rounded border border-[#57DCE0]/60 bg-[#57DCE0]/15 px-1.5 py-0.5 font-pixel text-[8px] text-[#57DCE0]">
                  {lang === 'id' ? 'KAMU' : 'YOU'}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap font-mono-keeb text-[11px] text-[#F4EBDD]/75">
                <span className="inline-flex items-center gap-1" style={{ color: selfTier.color }}>
                  <RankEmblemArt tierId={selfTier.id} size={13} />
                  {selfTier.name}
                </span>
                <span>·</span>
                <span>Lv.{selfEntry.level}</span>
                <span>·</span>
                <span className="truncate">{formatLeaderboardTitle(selfEntry.titleId, lang)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 font-mono-keeb text-center shrink-0">
            <div className="rounded-lg border border-[#2D354C] bg-[#0F1622] px-2.5 py-1.5">
              <div className="text-[9px] text-[#F4EBDD]/60">RANKED</div>
              <div className="font-pixel text-xs text-[#F5C84C] tabular-nums">
                {selfEntry.rankPoints} RP
              </div>
            </div>
            <div className="rounded-lg border border-[#2D354C] bg-[#0F1622] px-2.5 py-1.5">
              <div className="text-[9px] text-[#F4EBDD]/60">
                {lang === 'id' ? 'REKOR WPM' : 'PEAK WPM'}
              </div>
              <div className="font-pixel text-xs text-[#57DCE0] tabular-nums">
                {selfEntry.bestWpm}
              </div>
            </div>
            <div className="rounded-lg border border-[#2D354C] bg-[#0F1622] px-2.5 py-1.5">
              <div className="text-[9px] text-[#F4EBDD]/60">ENDLESS</div>
              <div className="font-pixel text-xs text-[#FF9159] tabular-nums">
                STG {selfEntry.bestEndlessStage}
              </div>
            </div>
          </div>
        </section>

        {/* Sort Tabs */}
        <nav className="grid grid-cols-3 gap-2">
          {SORT_TABS.map((tab) => {
            const active = sortBy === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  setSortBy(tab.id);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-[3px] px-2.5 py-2.5 font-pixel text-[10px] sm:text-xs transition cursor-pointer ${
                  active
                    ? 'border-[#181822] bg-[#F5C84C] text-[#181822] keeb-shadow-sm'
                    : 'border-[#181822] bg-[#1E2130]/95 text-[#F4EBDD]/80 hover:bg-[#2A2F44]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  [{tab.hotkey}] {tab.label[lang]}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Offline Benchmark Note */}
        {source === 'local_fallback' && (
          <div className="rounded-xl border border-[#F5C84C]/50 bg-[#2C2414]/90 px-3.5 py-2 font-mono-keeb text-[11px] text-[#F5C84C]">
            {lang === 'id'
              ? 'Server global sedang luring — menampilkan skor kamu dibandingkan tolok ukur musiman lokal.'
              : 'Global server is offline — showing your scores compared against seasonal local benchmarks.'}
          </div>
        )}

        {/* Top 3 Podium */}
        {!loading && podium.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            {podium.map((entry, idx) => {
              const tier = getLeaderboardTierMeta(entry.rankPoints);
              const medalColor =
                idx === 0 ? '#F5C84C' : idx === 1 ? '#CBD5E1' : '#E08E5A';
              const medalBg =
                idx === 0 ? '#332810' : idx === 1 ? '#232936' : '#302016';
              const orderClass =
                idx === 0
                  ? 'sm:order-2 sm:-translate-y-1.5'
                  : idx === 1
                  ? 'sm:order-1'
                  : 'sm:order-3';

              return (
                <div
                  key={`podium_${entry.playerKey}`}
                  className={`rounded-2xl border-[3px] p-3.5 keeb-shadow flex flex-col items-center text-center gap-2 ${orderClass}`}
                  style={{
                    borderColor: medalColor,
                    backgroundColor: entry.isCurrentUser ? '#152B36' : medalBg,
                  }}
                >
                  <div className="flex items-center gap-1 font-pixel text-xs" style={{ color: medalColor }}>
                    <Crown className="w-3.5 h-3.5" />
                    <span>#{idx + 1}</span>
                  </div>
                  <AvatarWithFrame
                    avatarId={entry.avatarId}
                    customPhotoUrl={entry.customAvatarDataUrl}
                    frameId={entry.avatarFrameId}
                    bgColor={entry.avatarBgColor}
                    rankPoints={entry.rankPoints}
                    size={idx === 0 ? 58 : 48}
                  />
                  <div className="w-full min-w-0">
                    <div className="font-display text-base font-extrabold text-white truncate">
                      {entry.username}
                      {entry.isCurrentUser ? (lang === 'id' ? ' (Kamu)' : ' (You)') : ''}
                    </div>
                    <div
                      className="inline-flex items-center gap-1 font-mono-keeb text-[10px] font-bold"
                      style={{ color: tier.color }}
                    >
                      <RankEmblemArt tierId={tier.id} size={12} />
                      <span>{tier.name}</span>
                    </div>
                  </div>
                  {renderPrimaryMetric(entry)}
                  <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/70 tabular-nums">
                    {entry.rankedWins}W-{entry.rankedLosses}L · {entry.bestWpm} WPM · STG{' '}
                    {entry.bestEndlessStage}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Full Top 50 Table / Cards */}
        <section className="rounded-2xl border-[3px] border-[#181822] bg-[#1A1D2B]/95 overflow-hidden keeb-shadow">
          <div className="grid grid-cols-12 gap-2 border-b-2 border-[#2A3046] bg-[#131622] px-3 sm:px-4 py-2 font-pixel text-[9px] text-[#F4EBDD]/65">
            <div className="col-span-2 sm:col-span-1">#</div>
            <div className="col-span-6 sm:col-span-5">{lang === 'id' ? 'PEMAIN' : 'PLAYER'}</div>
            <div className="hidden sm:block sm:col-span-2 text-center">W-L</div>
            <div className="hidden sm:block sm:col-span-2 text-center">
              {sortBy === 'best_wpm' ? 'RANKED' : 'WPM'}
            </div>
            <div className="col-span-4 sm:col-span-2 text-right">
              {sortBy === 'best_wpm'
                ? 'PEAK WPM'
                : sortBy === 'best_endless_stage'
                ? 'ENDLESS'
                : 'RANKED RP'}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center font-pixel text-xs text-[#57DCE0] animate-pulse">
              {lang === 'id' ? 'Memuat papan peringkat...' : 'Loading leaderboard...'}
            </div>
          ) : (
            <div className="divide-y divide-[#252A3D]">
              {entries.map((entry, idx) => {
                const rankNum = idx + 1;
                const tier = getLeaderboardTierMeta(entry.rankPoints);
                const rankColor =
                  rankNum === 1
                    ? '#F5C84C'
                    : rankNum === 2
                    ? '#CBD5E1'
                    : rankNum === 3
                    ? '#E08E5A'
                    : '#F4EBDD';
                return (
                  <div
                    key={entry.playerKey}
                    className={`grid grid-cols-12 gap-2 items-center px-3 sm:px-4 py-2.5 transition ${
                      entry.isCurrentUser
                        ? 'bg-[#17303C] ring-1 ring-inset ring-[#57DCE0]/60'
                        : 'hover:bg-[#23273A]'
                    }`}
                  >
                    <div
                      className="col-span-2 sm:col-span-1 font-pixel text-xs tabular-nums"
                      style={{ color: rankColor }}
                    >
                      #{rankNum}
                    </div>

                    <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5 min-w-0">
                      <AvatarWithFrame
                        avatarId={entry.avatarId}
                        customPhotoUrl={entry.customAvatarDataUrl}
                        frameId={entry.avatarFrameId}
                        bgColor={entry.avatarBgColor}
                        rankPoints={entry.rankPoints}
                        size={36}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-display text-sm font-extrabold text-white truncate">
                            {entry.username}
                          </span>
                          {entry.isCurrentUser && (
                            <span className="rounded bg-[#57DCE0] px-1 py-0.5 font-pixel text-[7px] text-[#181822] shrink-0">
                              {lang === 'id' ? 'KAMU' : 'YOU'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 font-mono-keeb text-[10px] text-[#F4EBDD]/65 truncate">
                          <RankEmblemArt tierId={tier.id} size={11} />
                          <span style={{ color: tier.color }}>{tier.shortLabel}</span>
                          <span>· Lv.{entry.level}</span>
                        </div>
                      </div>
                    </div>

                    <div className="hidden sm:block sm:col-span-2 text-center font-mono-keeb text-xs text-[#F4EBDD]/80 tabular-nums">
                      <span className="text-[#8CCF8A] font-bold">{entry.rankedWins}W</span>
                      <span className="text-[#F4EBDD]/40">-</span>
                      <span className="text-[#FF7B7E] font-bold">{entry.rankedLosses}L</span>
                    </div>

                    <div className="hidden sm:block sm:col-span-2 text-center font-mono-keeb text-xs font-bold text-[#F4EBDD]/85 tabular-nums">
                      {sortBy === 'best_wpm' ? `${entry.rankPoints} RP` : `${entry.bestWpm} WPM`}
                    </div>

                    <div className="col-span-4 sm:col-span-2 text-right">
                      {renderPrimaryMetric(entry)}
                      <div className="sm:hidden font-mono-keeb text-[9px] text-[#F4EBDD]/60 tabular-nums">
                        {entry.rankedWins}W-{entry.rankedLosses}L · {entry.bestWpm} WPM
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
