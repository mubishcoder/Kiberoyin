import type { BestRecord } from '../types/game.ts';

const BEST_RECORD_KEY = 'serverdan_qochish_best_v1';
const MUTE_KEY = 'serverdan_qochish_muted_v1';

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationUz(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} soniya`;
  if (secs === 0) return `${mins} daqiqa`;
  return `${mins} daq ${secs} son`;
}

export function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export function loadBestRecord(): BestRecord | null {
  try {
    const raw = window.localStorage.getItem(BEST_RECORD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BestRecord>;
    if (typeof parsed.elapsedSeconds !== 'number' || typeof parsed.hintsUsed !== 'number') {
      return null;
    }
    return {
      elapsedSeconds: parsed.elapsedSeconds,
      hintsUsed: parsed.hintsUsed,
      attempts: typeof parsed.attempts === 'number' ? parsed.attempts : 5,
      achievedAt: typeof parsed.achievedAt === 'string' ? parsed.achievedAt : '',
    };
  } catch {
    return null;
  }
}

export function saveBestRecord(record: BestRecord): BestRecord {
  const existing = loadBestRecord();
  const isBetter =
    !existing ||
    record.elapsedSeconds < existing.elapsedSeconds ||
    (record.elapsedSeconds === existing.elapsedSeconds && record.hintsUsed < existing.hintsUsed);

  if (isBetter) {
    try {
      window.localStorage.setItem(BEST_RECORD_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage errors (private mode, quota)
    }
    return record;
  }
  return existing;
}

export function loadMutedPreference(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMutedPreference(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function computeRank(elapsedSeconds: number, hintsUsed: number): {
  title: string;
  note: string;
} {
  if (elapsedSeconds <= 180 && hintsUsed === 0) {
    return {
      title: 'Kiber-ustoz',
      note: 'Aql bovar qilmas tezlik va mutlaqo yordamsiz chiqish.',
    };
  }
  if (elapsedSeconds <= 360 && hintsUsed <= 1) {
    return {
      title: 'Katta muhandis',
      note: 'Tizim mantiqini aniq va sovuqqonlik bilan yechdingiz.',
    };
  }
  if (hintsUsed <= 3) {
    return {
      title: 'Xavfsizlik tahlilchisi',
      note: 'Bosqichlardan ishonchli o\'tib, erkinlikka chiqdingiz.',
    };
  }
  return {
    title: 'Omon qolgan operator',
    note: 'AI ishoralaridan oqilona foydalanib, eshiklarni ochdingiz.',
  };
}
