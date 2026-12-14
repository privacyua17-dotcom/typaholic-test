import { Language } from '../types/game';

export const APP_VERSION_TAG = 'v0.7.0 // KEYCAP SIEGE';

export interface ArenaI18nStrings {
  teamAqua: string;
  teamCoral: string;
  yourLane: string;
  partnerLane: string;
  teamCenterPcb: (hp: number) => string;
  rivalLeftLane: string;
  rivalCenterLane: string;
  rivalRightLane: string;
  coreReady: (count: number) => string;
  criticalParry: string;
  layerBadge: (layer: number) => string;
  ultBanner: string;
  comboBroken: string;
  comboWord: string;
  tabEmpty: string;
  clipTag: string;
  serangBtn: string;
  tangkisBtn: string;
  jurusBtn: string;
  rerollPrefix: string;
  readyBadge: string;
  player1You: string;
  partnerTag: string;
  liveTypingEmpty: string;
}

export const ARENA_I18N: Record<Language, ArenaI18nStrings> = {
  id: {
    teamAqua: 'TIM AQUA',
    teamCoral: 'TIM CORAL',
    yourLane: 'JALUR KAMU [P1]',
    partnerLane: 'JALUR PARTNER [P2]',
    teamCenterPcb: (hp: number) => `PCB UTAMA TIM (${hp} HP)`,
    rivalLeftLane: 'BLOK KIRI RIVAL',
    rivalCenterLane: 'PCB UTAMA RIVAL',
    rivalRightLane: 'BLOK KANAN RIVAL',
    coreReady: (count: number) => `INTI ${count}/2`,
    criticalParry: 'KRITIS! TANGKIS!',
    layerBadge: (layer: number) => `LAPIS ${layer}`,
    ultBanner: '[ENTER] JURUS!',
    comboBroken: 'PECAH!',
    comboWord: 'KOMBO',
    tabEmpty: 'TAB: Kosong',
    clipTag: 'KLIP',
    serangBtn: 'SERANG',
    tangkisBtn: 'TANGKIS',
    jurusBtn: 'JURUS',
    rerollPrefix: 'ACAK',
    readyBadge: 'SIAP!',
    player1You: 'PLAYER 1 (KAMU)',
    partnerTag: 'REKAN [P2]',
    liveTypingEmpty: 'Siap mengetik...',
  },
  en: {
    teamAqua: 'TEAM AQUA',
    teamCoral: 'TEAM CORAL',
    yourLane: 'YOUR LANE [P1]',
    partnerLane: 'PARTNER LANE [P2]',
    teamCenterPcb: (hp: number) => `TEAM CENTER PCB (${hp} HP)`,
    rivalLeftLane: 'RIVAL LEFT BLOCK',
    rivalCenterLane: 'RIVAL CENTER PCB',
    rivalRightLane: 'RIVAL RIGHT BLOCK',
    coreReady: (count: number) => `CORE ${count}/2`,
    criticalParry: 'CRITICAL! PARRY!',
    layerBadge: (layer: number) => `LAYER ${layer}`,
    ultBanner: '[ENTER] ULT!',
    comboBroken: 'BROKEN!',
    comboWord: 'COMBO',
    tabEmpty: 'TAB: Empty',
    clipTag: 'CLIP',
    serangBtn: 'ATTACK',
    tangkisBtn: 'PARRY',
    jurusBtn: 'ULT',
    rerollPrefix: 'REROLL',
    readyBadge: 'READY!',
    player1You: 'PLAYER 1 (YOU)',
    partnerTag: 'PARTNER [P2]',
    liveTypingEmpty: 'Standing by...',
  },
};
