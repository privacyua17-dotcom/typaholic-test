import React, { useState } from 'react';
import {
  formatMatchRuleExplanation,
  normalizeMatchCustomSettings,
} from '../data/matchRules';
import { soundEngine } from '../engine/audio';
import { Language, MatchCustomSettings } from '../types/game';
import { ChevronDown, ChevronUp, Lock, Shield, SlidersHorizontal, Timer } from 'lucide-react';

interface MatchRulesPanelProps {
  lang: Language;
  settings: MatchCustomSettings;
  onChange?: (next: MatchCustomSettings) => void;
  readOnly?: boolean;
  compact?: boolean;
}

const QUICK_ROUNDS = [1, 3, 5, 7] as const;
const ROUND_DURATIONS: MatchCustomSettings['roundSeconds'][] = [30, 45, 60, 90];
const BUY_DURATIONS: MatchCustomSettings['buySeconds'][] = [0, 15, 20, 30];
const HP_SCALES: MatchCustomSettings['hpScalePct'][] = [75, 100, 140];
const STARTING_CASES: MatchCustomSettings['startingCash'][] = [4, 6, 10, 15];

export const MatchRulesPanel: React.FC<MatchRulesPanelProps> = ({
  lang,
  settings,
  onChange,
  readOnly = false,
  compact = false,
}) => {
  const [showTactics, setShowTactics] = useState(false);

  const emit = (patch: Partial<MatchCustomSettings>) => {
    if (readOnly || !onChange) return;
    soundEngine.playKeystroke(2);
    onChange(normalizeMatchCustomSettings({ ...settings, ...patch }));
  };

  const explanation = formatMatchRuleExplanation(settings, lang);

  return (
    <div
      className={`rounded-xl border-2 border-[#181822] bg-[#20202C] ${
        compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#57DCE0]" />
          <span className="font-pixel text-[10px] sm:text-[11px] text-[#57DCE0]">
            {lang === 'id' ? 'ATURAN PERTANDINGAN' : 'MATCH RULES'}
          </span>
        </div>
        {readOnly ? (
          <span className="inline-flex items-center gap-1 rounded border border-[#3E3E54] bg-[#16161F] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F5C84C]">
            <Lock className="w-3 h-3" />
            <span>{lang === 'id' ? 'Diatur Host' : 'Host Controlled'}</span>
          </span>
        ) : (
          <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/65">
            {lang === 'id' ? 'Sesuaikan Format' : 'Custom Rules'}
          </span>
        )}
      </div>

      {/* Format & Round Limit */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#181822] bg-[#16161F] p-1">
          {(
            [
              {
                id: 'best_of' as const,
                label: lang === 'id' ? 'Best of N (Maks N Ronde)' : 'Best of N (Max N)',
              },
              {
                id: 'first_to' as const,
                label: lang === 'id' ? 'Kejar N Menang' : 'First to N Wins',
              },
            ] as const
          ).map((fmt) => {
            const active = settings.formatMode === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                disabled={readOnly}
                onClick={() => emit({ formatMode: fmt.id })}
                className={`rounded-md py-1.5 px-2 font-mono-keeb text-[11px] font-extrabold transition-colors ${
                  readOnly ? 'cursor-default' : 'cursor-pointer'
                } ${
                  active
                    ? 'bg-[#57DCE0] text-[#181822]'
                    : 'text-[#F4EBDD]/75 hover:text-white'
                }`}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {QUICK_ROUNDS.map((n) => {
              const active = settings.roundLimit === n;
              return (
                <button
                  key={n}
                  type="button"
                  disabled={readOnly}
                  onClick={() => emit({ roundLimit: n })}
                  className={`min-w-[34px] rounded-lg border-2 border-[#181822] px-2.5 py-1 font-mono-keeb text-xs font-extrabold tabular-nums transition-colors ${
                    readOnly ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    active
                      ? 'bg-[#F5C84C] text-[#181822]'
                      : 'bg-[#16161F] text-[#F4EBDD]/85 hover:bg-[#29293A]'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/65">
              {lang === 'id' ? 'Kustom:' : 'Custom:'}
            </span>
            <input
              type="number"
              min={1}
              max={9}
              disabled={readOnly}
              value={settings.roundLimit}
              onChange={(e) => {
                const raw = Number(e.target.value);
                if (!Number.isFinite(raw)) return;
                emit({ roundLimit: Math.max(1, Math.min(9, Math.round(raw))) });
              }}
              className="w-14 rounded-lg border-2 border-[#181822] bg-[#16161F] px-2 py-1 text-center font-mono-keeb text-xs font-extrabold text-[#F5C84C] tabular-nums disabled:opacity-80"
            />
          </div>
        </div>

        {/* Live explanation badge */}
        <div className="rounded-lg border border-[#57DCE0]/35 bg-[#142029] px-2.5 py-1.5 font-mono-keeb text-[11px] font-bold text-[#57DCE0]">
          {explanation}
        </div>
      </div>

      {/* End Rule (Waktu Habis) */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/75">
          <Timer className="w-3 h-3 text-[#F5C84C]" />
          <span>{lang === 'id' ? 'Aturan Waktu Habis' : 'Round Timer Rule'}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#181822] bg-[#16161F] p-1">
          {(
            [
              {
                id: 'timer_score' as const,
                label: lang === 'id' ? 'Unggul HP = Menang Ronde' : 'Higher HP Wins Round',
              },
              {
                id: 'until_ko' as const,
                label: lang === 'id' ? 'Sampai KO (Overtime)' : 'Until KO (Overtime)',
              },
            ] as const
          ).map((opt) => {
            const active = settings.endRule === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={readOnly}
                onClick={() => emit({ endRule: opt.id })}
                className={`rounded-md py-1.5 px-2 font-mono-keeb text-[10px] sm:text-[11px] font-extrabold transition-colors ${
                  readOnly ? 'cursor-default' : 'cursor-pointer'
                } ${
                  active
                    ? 'bg-[#8CCF8A] text-[#181822]'
                    : 'text-[#F4EBDD]/75 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Combat & Shop Durations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <div className="font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/75">
            {lang === 'id' ? 'Durasi Tempur' : 'Combat Duration'}
          </div>
          <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#181822] bg-[#16161F] p-1">
            {ROUND_DURATIONS.map((sec) => {
              const active = settings.roundSeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  disabled={readOnly}
                  onClick={() => emit({ roundSeconds: sec })}
                  className={`rounded py-1 font-mono-keeb text-[11px] font-extrabold tabular-nums ${
                    readOnly ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    active
                      ? 'bg-[#F5C84C] text-[#181822]'
                      : 'text-[#F4EBDD]/75 hover:text-white'
                  }`}
                >
                  {sec}s
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <div className="font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/75">
            {lang === 'id' ? 'Durasi Belanja' : 'Shop Duration'}
          </div>
          <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#181822] bg-[#16161F] p-1">
            {BUY_DURATIONS.map((sec) => {
              const active = settings.buySeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  disabled={readOnly}
                  onClick={() => emit({ buySeconds: sec })}
                  className={`rounded py-1 font-mono-keeb text-[10px] font-extrabold tabular-nums ${
                    readOnly ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    active
                      ? sec === 0
                        ? 'bg-[#FF9159] text-[#181822]'
                        : 'bg-[#57DCE0] text-[#181822]'
                      : 'text-[#F4EBDD]/75 hover:text-white'
                  }`}
                >
                  {sec === 0 ? (lang === 'id' ? 'No Shop' : 'Off') : `${sec}s`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Collapsible Balance & Tactics Grid */}
      <div className="border-t border-[#323244] pt-2">
        <button
          type="button"
          onClick={() => setShowTactics((v) => !v)}
          className="w-full flex items-center justify-between text-left font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/85 hover:text-white cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#A98BEF]" />
            <span>
              {lang === 'id' ? 'Neraca & Taktik' : 'Balance & Tactics'} · HP {settings.hpScalePct}% · ${settings.startingCash}
            </span>
          </span>
          {showTactics ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showTactics && (
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* HP Blok */}
            <div className="space-y-1">
              <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                {lang === 'id' ? 'HP Blok' : 'Block HP'}
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#181822] bg-[#16161F] p-1">
                {HP_SCALES.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    disabled={readOnly}
                    onClick={() => emit({ hpScalePct: pct })}
                    className={`rounded py-1 font-mono-keeb text-[11px] font-extrabold tabular-nums ${
                      readOnly ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      settings.hpScalePct === pct
                        ? 'bg-[#8CCF8A] text-[#181822]'
                        : 'text-[#F4EBDD]/75 hover:text-white'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Dana Awal */}
            <div className="space-y-1">
              <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                {lang === 'id' ? 'Dana Awal' : 'Starting Cash'}
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#181822] bg-[#16161F] p-1">
                {STARTING_CASES.map((cash) => (
                  <button
                    key={cash}
                    type="button"
                    disabled={readOnly}
                    onClick={() => emit({ startingCash: cash })}
                    className={`rounded py-1 font-mono-keeb text-[11px] font-extrabold tabular-nums ${
                      readOnly ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      settings.startingCash === cash
                        ? 'bg-[#F5C84C] text-[#181822]'
                        : 'text-[#F4EBDD]/75 hover:text-white'
                    }`}
                  >
                    ${cash}
                  </button>
                ))}
              </div>
            </div>

            {/* Gangguan Tombol */}
            <button
              type="button"
              disabled={readOnly}
              onClick={() => emit({ allowDisruptions: !settings.allowDisruptions })}
              className={`rounded-lg border border-[#181822] px-2.5 py-1.5 flex items-center justify-between font-mono-keeb text-[11px] font-bold ${
                readOnly ? 'cursor-default' : 'cursor-pointer'
              } ${
                settings.allowDisruptions
                  ? 'bg-[#162C22] text-[#8CCF8A]'
                  : 'bg-[#2B1D22] text-[#FF9159]'
              }`}
            >
              <span>{lang === 'id' ? 'Gangguan Tombol' : 'Key Disruptions'}</span>
              <span>
                {settings.allowDisruptions
                  ? lang === 'id'
                    ? 'AKTIF'
                    : 'ON'
                  : lang === 'id'
                  ? 'MATI'
                  : 'OFF'}
              </span>
            </button>

            {/* Pasif Karakter */}
            <button
              type="button"
              disabled={readOnly}
              onClick={() => emit({ allowCharPassives: !settings.allowCharPassives })}
              className={`rounded-lg border border-[#181822] px-2.5 py-1.5 flex items-center justify-between font-mono-keeb text-[11px] font-bold ${
                readOnly ? 'cursor-default' : 'cursor-pointer'
              } ${
                settings.allowCharPassives
                  ? 'bg-[#162C22] text-[#8CCF8A]'
                  : 'bg-[#2B1D22] text-[#FF9159]'
              }`}
            >
              <span>{lang === 'id' ? 'Pasif Karakter' : 'Char Passives'}</span>
              <span>
                {settings.allowCharPassives
                  ? lang === 'id'
                    ? 'AKTIF'
                    : 'ON'
                  : lang === 'id'
                  ? 'MATI'
                  : 'OFF'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
