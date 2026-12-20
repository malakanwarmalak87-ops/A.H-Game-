import { Difficulty, ReignRecord } from './types';

const RECORDS_KEY = 'malik_reign_records_v1';
const SETTINGS_KEY = 'malik_settings_v1';

export interface StoredSettings {
  muted: boolean;
  difficulty: Difficulty;
  rulerName: string;
}

export function loadRecords(): ReignRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecord(record: ReignRecord): ReignRecord[] {
  const existing = loadRecords();
  const next = [...existing, record]
    .sort((a, b) => b.years - a.years || b.decrees - a.decrees)
    .slice(0, 6);
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function loadSettings(): StoredSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { muted: false, difficulty: 'STANDARD', rulerName: 'Al-Malik' };
    }
    const parsed = JSON.parse(raw);
    return {
      muted: Boolean(parsed.muted),
      difficulty:
        parsed.difficulty === 'SCHOLAR' || parsed.difficulty === 'IRON_CROWN'
          ? parsed.difficulty
          : 'STANDARD',
      rulerName: typeof parsed.rulerName === 'string' && parsed.rulerName.trim()
        ? parsed.rulerName.trim().slice(0, 24)
        : 'Al-Malik',
    };
  } catch {
    return { muted: false, difficulty: 'STANDARD', rulerName: 'Al-Malik' };
  }
}

export function saveSettings(settings: StoredSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}
