import { KeyConfidenceEntry } from '../types/game';

export type KeyConfidenceMap = Record<string, KeyConfidenceEntry>;

export interface KeystrokeConfidenceEvent {
  expected: string;
  correct: boolean;
  deltaMs?: number;
}

const VALID_KEY_RE = /^[A-Z]$/;
const EMA_ALPHA = 0.22;
const SPEED_EMA_ALPHA = 0.25;
const MIN_DELTA_MS = 40;
const MAX_DELTA_MS = 2500;
const DEFAULT_BASELINE_MS = 380;

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function scoreLatencyMs(deltaMs: number): number {
  const clamped = clamp(deltaMs, 80, 1200);
  // 160ms => 100, 320ms => ~82, 500ms => ~61, 800ms => ~35, 1000ms+ => 20
  const normalized = (1000 - clamped) / (1000 - 160);
  return clamp(Math.round(20 + normalized * 80), 20, 100);
}

export function normalizeKeyConfidenceMap(raw: unknown): KeyConfidenceMap {
  const out: KeyConfidenceMap = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const ch = k.toUpperCase();
    if (!VALID_KEY_RE.test(ch) || !v || typeof v !== 'object') continue;
    const rec = v as Partial<KeyConfidenceEntry>;
    const score = Number(rec.score);
    const samples = Number(rec.samples);
    const avgMs = Number(rec.avgMs);
    if (!Number.isFinite(samples) || samples <= 0) continue;
    out[ch] = {
      score: clamp(Math.round(Number.isFinite(score) ? score : 50), 0, 100),
      samples: clamp(Math.round(samples), 0, 1_000_000),
      avgMs: clamp(Math.round(Number.isFinite(avgMs) ? avgMs : DEFAULT_BASELINE_MS), MIN_DELTA_MS, MAX_DELTA_MS),
    };
  }
  return out;
}

export function mergeKeyConfidenceMaps(
  a?: KeyConfidenceMap | null,
  b?: KeyConfidenceMap | null
): KeyConfidenceMap {
  const normA = normalizeKeyConfidenceMap(a);
  const normB = normalizeKeyConfidenceMap(b);
  const keys = new Set([...Object.keys(normA), ...Object.keys(normB)]);
  const out: KeyConfidenceMap = {};
  for (const ch of keys) {
    const ea = normA[ch];
    const eb = normB[ch];
    if (ea && !eb) {
      out[ch] = { ...ea };
    } else if (eb && !ea) {
      out[ch] = { ...eb };
    } else if (ea && eb) {
      const totalSamples = Math.max(1, ea.samples + eb.samples);
      out[ch] = {
        score: clamp(
          Math.round((ea.score * ea.samples + eb.score * eb.samples) / totalSamples),
          0,
          100
        ),
        samples: Math.min(1_000_000, ea.samples + eb.samples),
        avgMs: clamp(
          Math.round((ea.avgMs * ea.samples + eb.avgMs * eb.samples) / totalSamples),
          MIN_DELTA_MS,
          MAX_DELTA_MS
        ),
      };
    }
  }
  return out;
}

/**
 * Updates per-key A–Z confidence scores using an Exponential Moving Average (Keybr-inspired)
 * combining accuracy and keystroke reaction latency.
 */
export function updateKeyConfidenceMap(
  prev: KeyConfidenceMap | null | undefined,
  events: KeystrokeConfidenceEvent[]
): KeyConfidenceMap {
  const next = normalizeKeyConfidenceMap(prev);
  for (const ev of events) {
    const ch = ev.expected.toUpperCase();
    if (!VALID_KEY_RE.test(ch)) continue;
    const validDelta =
      typeof ev.deltaMs === 'number' &&
      Number.isFinite(ev.deltaMs) &&
      ev.deltaMs >= MIN_DELTA_MS &&
      ev.deltaMs <= MAX_DELTA_MS
        ? ev.deltaMs
        : undefined;

    const existing = next[ch];
    const targetScore = ev.correct
      ? validDelta !== undefined
        ? Math.round(70 + scoreLatencyMs(validDelta) * 0.3)
        : 92
      : 0;

    if (!existing) {
      next[ch] = {
        score: clamp(ev.correct ? Math.round(targetScore * 0.85) : 35, 0, 100),
        samples: 1,
        avgMs: Math.round(validDelta ?? DEFAULT_BASELINE_MS),
      };
      continue;
    }

    // Use slightly faster alpha for early samples so new keys settle cleanly
    const alpha = existing.samples < 6 ? 0.32 : EMA_ALPHA;
    const updatedScore = clamp(
      Math.round(existing.score * (1 - alpha) + targetScore * alpha),
      0,
      100
    );
    const updatedAvgMs =
      validDelta !== undefined
        ? clamp(
            Math.round(existing.avgMs * (1 - SPEED_EMA_ALPHA) + validDelta * SPEED_EMA_ALPHA),
            MIN_DELTA_MS,
            MAX_DELTA_MS
          )
        : existing.avgMs;

    next[ch] = {
      score: updatedScore,
      samples: Math.min(1_000_000, existing.samples + 1),
      avgMs: updatedAvgMs,
    };
  }
  return next;
}

/**
 * Ranks weakest letters A–Z combining EMA confidence deficit, reaction latency,
 * and historical typo counts.
 */
export function getWeakestLettersRanked(
  keyConfidence?: KeyConfidenceMap | null,
  missedTargetChars?: Record<string, number> | null,
  limit = 6
): string[] {
  const conf = normalizeKeyConfidenceMap(keyConfidence);
  const candidates = new Set<string>(Object.keys(conf));
  if (missedTargetChars) {
    for (const [k, cnt] of Object.entries(missedTargetChars)) {
      const ch = k.toUpperCase();
      if (VALID_KEY_RE.test(ch) && cnt > 0) {
        candidates.add(ch);
      }
    }
  }
  if (candidates.size === 0) return [];

  const ranked = Array.from(candidates).map((ch) => {
    const entry = conf[ch];
    const typos = missedTargetChars?.[ch] ?? missedTargetChars?.[ch.toLowerCase()] ?? 0;
    const confDeficit = entry ? 100 - entry.score : 32;
    const latencyPenalty = entry ? Math.max(0, (entry.avgMs - 220) / 14) : 0;
    const typoBoost = Math.min(80, typos * 12);
    return {
      ch,
      priority: confDeficit + latencyPenalty + typoBoost,
      samples: entry?.samples ?? 0,
    };
  });

  ranked.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return b.samples - a.samples;
  });

  return ranked.slice(0, Math.max(1, limit)).map((r) => r.ch);
}

/**
 * Computes rhythm consistency percentage (0..100) from valid inter-keystroke deltas
 * using coefficient of variation (inspired by Monkeytype consistency metric).
 */
export function computeKeystrokeConsistencyPct(deltasMs: number[]): number {
  const valid = deltasMs.filter(
    (d) => Number.isFinite(d) && d >= MIN_DELTA_MS && d <= 1800
  );
  if (valid.length < 2) return valid.length === 1 ? 100 : 0;
  const mean = valid.reduce((sum, d) => sum + d, 0) / valid.length;
  if (mean <= 0) return 0;
  const variance =
    valid.reduce((sum, d) => sum + (d - mean) * (d - mean), 0) / valid.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;
  return clamp(Math.round((1 - Math.min(1, cv * 0.9)) * 100), 15, 100);
}
