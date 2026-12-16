import { SiegeLaneId, SiegePacketKind } from '../../engine/rivalAI';
import { DisruptionType, KeyboardShapeId, Language, SkinId, WordCard } from '../../types/game';

export interface EnemySiegePacket {
  id: string;
  serverPacketId?: string;
  claimedById?: string | null;
  claimedByName?: string | null;
  lane: SiegeLaneId;
  kind: SiegePacketKind;
  word: string;
  nextWord?: string;
  layer: 1 | 2;
  hadTypo: boolean;
  startTimeMs: number | null;
  spawnedAt?: number;
  progress: number; // 0 (rival right gate) -> 1 (player left blocks)
  speedMultiplier: number;
  damage: number;
  disruption?: DisruptionType;
  blindIndices: number[];
  lockedBy?: 'P1' | 'P2' | null;
}

export interface PartnerLiveWordState {
  word: string;
  typedCount: number;
}

export interface ActiveEmoteBubble {
  id: string;
  emoteId: 'gg' | 'fast' | 'ouch' | 'wink';
  senderName: string;
  side: 'player' | 'rival';
}

export interface SuperFlashBannerData {
  id: string;
  casterTag: string;
  casterName: string;
  signatureName: string;
  teamColor: string;
  variant: 'cat_cool' | 'cat_happy' | 'penguin_king';
  isDuo?: boolean;
  team?: 'player' | 'rival';
}

export interface ActiveUltSweepBeam {
  id: string;
  shape: KeyboardShapeId;
  skinId: SkinId;
  color: string;
  isDuo: boolean;
  team: 'player' | 'rival';
}

export interface CounterSiegeProjectile {
  id: string;
  lane: SiegeLaneId;
  word: string;
  damage: number;
  guardBreakMultiplier: number;
  isGiant: boolean;
  source: 'serang' | 'packet' | 'reflect';
  disruption?: DisruptionType;
  progress: number; // 0 (player left) -> 1 (rival right)
  color: string;
  parried?: boolean;
  botWillIntercept?: boolean;
  botTypedCount?: number;
  botNextCharAt?: number;
  botParriedTelegraph?: boolean;
}

export interface ActionCardSlot {
  kind: 'SERANG' | 'TANGKIS';
  card: WordCard;
  hadTypo: boolean;
  startTimeMs: number | null;
}

export type ManualActionFocus = 'SERANG' | 'TANGKIS' | null;

export interface SparkBurst {
  id: string;
  tx: number;
  ty: number;
  color: string;
}

export interface KeyLaserBeam {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

export interface DamageBreakdownToast {
  id: string;
  word: string;
  baseChips: number;
  mult: number;
  speedBonus: number;
  finalDamage: number;
  wpm: number;
  color: string;
  sourceTag?: string;
}

export const MIN_ROW_GAP = 0.24; // minimum normalized track gap fallback
export const MAX_PACKETS_PER_ROW = 3;

export const LANE_ORDER: SiegeLaneId[] = ['left', 'main', 'right'];

export const LANE_LABEL: Record<SiegeLaneId, Record<Language, string>> = {
  left: { id: 'BLOK KIRI', en: 'LEFT BLOCK' },
  main: { id: 'PCB UTAMA', en: 'CENTER PCB' },
  right: { id: 'BLOK KANAN', en: 'RIGHT BLOCK' },
};

export interface ComboShatterEvent {
  id: string;
  count: number;
}
