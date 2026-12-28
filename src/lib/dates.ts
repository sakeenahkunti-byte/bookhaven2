/**
 * Local-timezone calendar date helpers and page-based reading streak math.
 */

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateStr: string, delta: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + delta);
  return getLocalDateString(d);
}

export function formatReadableDate(dateStr: string, language: 'en' | 'id'): string {
  if (!dateStr) return '—';
  const date = parseLocalDate(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysSinceISO(iso: string): number {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.max(0, Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24)));
}

export function daysRemainingForRecovery(deletedAtISO: string): number {
  return Math.max(0, 30 - daysSinceISO(deletedAtISO));
}

export interface StreakResult {
  currentStreak: number;
  longestStreak: number;
  readToday: boolean;
  totalActiveDays: number;
}

/**
 * Calculates consecutive local calendar days with >= 1 page logged.
 * If the user has not yet read today, a streak ending yesterday still counts
 * as active until the end of today (gentle, non-punitive day boundary).
 */
export function calculateReadingStreak(readingLogs: Record<string, number>): StreakResult {
  const activeDates = Object.entries(readingLogs)
    .filter(([, pages]) => pages > 0)
    .map(([date]) => date)
    .sort();

  if (activeDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      readToday: false,
      totalActiveDays: 0,
    };
  }

  const activeSet = new Set(activeDates);
  const today = getLocalDateString();
  const yesterday = addDays(today, -1);
  const readToday = activeSet.has(today);

  let currentStreak = 0;
  let cursor = readToday ? today : activeSet.has(yesterday) ? yesterday : '';
  while (cursor && activeSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  let longestStreak = 0;
  let run = 0;
  let prev = '';
  for (const date of activeDates) {
    if (prev && addDays(prev, 1) === date) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = date;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    readToday,
    totalActiveDays: activeDates.length,
  };
}
