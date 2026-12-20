export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type PillarKey = 'treasury' | 'harvest' | 'people' | 'might';

export type Difficulty = 'STANDARD' | 'SCHOLAR' | 'IRON_CROWN';

export type AdvisorId = 'vizier' | 'general' | 'merchant' | 'scholar' | 'envoy';

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export interface Pillars {
  treasury: number;
  harvest: number;
  people: number;
  might: number;
}

export interface AdvisorProfile {
  id: AdvisorId;
  name: string;
  role: string;
  portraitAlt: string;
  accentHex: string;
}

export interface DecreeChoice {
  label: string;
  stamp: string;
  effects: Partial<Pillars>;
  setFlags?: string[];
  clearFlags?: string[];
  resultNote: string;
}

export interface DecreeCard {
  id: string;
  advisor: AdvisorId;
  title: string;
  prompt: string;
  left: DecreeChoice;
  right: DecreeChoice;
  requiresFlags?: string[];
  forbiddenFlags?: string[];
  minYear?: number;
  weight?: number;
  tag?: string;
}

export interface EndingInfo {
  id: string;
  pillar: PillarKey;
  extreme: 'LOW' | 'HIGH';
  title: string;
  epitaph: string;
  detail: string;
}

export interface EdictOption {
  id: string;
  title: string;
  summary: string;
  target: PillarKey;
  delta: number;
  costPillar: PillarKey;
  costDelta: number;
}

export interface ReignRecord {
  id: string;
  rulerName: string;
  years: number;
  decrees: number;
  difficulty: Difficulty;
  endingTitle: string;
  recordedAt: string;
}

export const PILLAR_META: Record<
  PillarKey,
  { label: string; shortLabel: string; lowLabel: string; highLabel: string }
> = {
  treasury: {
    label: 'Treasury',
    shortLabel: 'Gold',
    lowLabel: 'Empty',
    highLabel: 'Excess',
  },
  harvest: {
    label: 'Harvest',
    shortLabel: 'Grain',
    lowLabel: 'Famine',
    highLabel: 'Rot',
  },
  people: {
    label: 'People',
    shortLabel: 'Morale',
    lowLabel: 'Unrest',
    highLabel: 'Fervor',
  },
  might: {
    label: 'Might',
    shortLabel: 'Army',
    lowLabel: 'Weak',
    highLabel: 'Coup',
  },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; hint: string; effectScale: number }
> = {
  STANDARD: {
    label: 'Standard',
    hint: 'Shows affected pillars and impact size',
    effectScale: 1,
  },
  SCHOLAR: {
    label: 'Scholar',
    hint: 'Shows exact pillar directions before sealing',
    effectScale: 0.9,
  },
  IRON_CROWN: {
    label: 'Iron Crown',
    hint: 'Harsher swings, dots only',
    effectScale: 1.25,
  },
};
