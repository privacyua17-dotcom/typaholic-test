import React from 'react';
import { Language, MatchHistoryEntry } from '../types/game';

interface WpmSparklineProps {
  entries: MatchHistoryEntry[];
  lang: Language;
  height?: number;
}

export const WpmSparkline: React.FC<WpmSparklineProps> = ({
  entries,
  lang,
  height = 56,
}) => {
  // Show oldest -> newest for left-to-right trend across last 10 matches
  const recent = [...entries].slice(0, 10).reverse();

  if (recent.length === 0) {
    return (
      <div className="rounded-xl border border-[#32344A] bg-[#161722] px-3 py-3 text-center font-mono-keeb text-[11px] text-[#F4EBDD]/55">
        {lang === 'id'
          ? 'Belum ada riwayat duel. Main 1 duel untuk melihat grafik WPM!'
          : 'No match history yet. Finish 1 match to plot your 10-match WPM curve!'}
      </div>
    );
  }

  const width = 260;
  const padX = 12;
  const padY = 10;
  const wpms = recent.map((e) => e.avgWpm);
  const accs = recent.map((e) => e.accuracy);
  const minWpm = Math.max(0, Math.min(...wpms) - 8);
  const maxWpm = Math.max(minWpm + 20, Math.max(...wpms) + 8);
  const minAcc = Math.max(0, Math.min(80, Math.min(...accs) - 6));
  const maxAcc = 100;
  const avg10 = Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length);
  const avgAcc = Math.round(accs.reduce((a, b) => a + b, 0) / accs.length);

  const points = recent.map((e, i) => {
    const x =
      recent.length === 1
        ? width / 2
        : padX + (i / (recent.length - 1)) * (width - padX * 2);
    const ratio = (e.avgWpm - minWpm) / Math.max(1, maxWpm - minWpm);
    const y = height - padY - ratio * (height - padY * 2);
    const accRatio = (e.accuracy - minAcc) / Math.max(1, maxAcc - minAcc);
    const accY = height - padY - accRatio * (height - padY * 2);
    return { x, y, accY, entry: e };
  });

  const polylinePts = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const accPolylinePts = points.map((p) => `${p.x.toFixed(1)},${p.accY.toFixed(1)}`).join(' ');

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-[11px] tabular-nums">
        <div className="flex items-center gap-2.5">
          <span className="text-[#57DCE0] font-bold">
            {lang === 'id'
              ? `Tren ${recent.length} Duel`
              : `Last ${recent.length} Matches`}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-[#57DCE0]/85">
            <span className="w-2 h-0.5 bg-[#57DCE0] inline-block" /> WPM
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-[#8CCF8A]/90">
            <span className="w-2 h-0.5 bg-[#8CCF8A] inline-block" />{' '}
            {lang === 'id' ? 'Akurasi' : 'Acc'}
          </span>
        </div>
        <span className="text-[#F5C84C] font-extrabold">
          {avg10} WPM · Peak {Math.max(...wpms)} · {avgAcc}% Acc
        </span>
      </div>
      <div className="rounded-xl border border-[#2F3147] bg-[#14151F] p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block overflow-visible"
          role="img"
          aria-label="10-Match WPM and Accuracy Sparkline"
        >
          <line
            x1={padX}
            y1={height / 2}
            x2={width - padX}
            y2={height / 2}
            stroke="#2B2D42"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#8CCF8A"
              strokeOpacity="0.72"
              strokeDasharray="4 3"
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={accPolylinePts}
            />
          )}
          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#57DCE0"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polylinePts}
            />
          )}
          {points.map((p, idx) => (
            <g key={p.entry.id || idx}>
              <circle
                cx={p.x}
                cy={p.accY}
                r={2.1}
                fill="#8CCF8A"
                opacity={0.85}
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={idx === points.length - 1 ? 4 : 3}
                fill={p.entry.won ? '#8CCF8A' : '#FF5559'}
                stroke="#14151F"
                strokeWidth="1.5"
              >
                <title>
                  {`${p.entry.avgWpm} WPM · ${p.entry.accuracy}% · ${p.entry.mode}`}
                </title>
              </circle>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
