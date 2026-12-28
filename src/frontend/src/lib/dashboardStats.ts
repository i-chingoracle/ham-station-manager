import type { QSO } from "@/backend";

/** Normalize a QSO date (YYYY-MM-DD or YYYYMMDD) to YYYY-MM-DD. */
export function normalizeQsoDate(date: string): string {
  if (!date) return "";
  if (date.includes("-")) return date.slice(0, 10);
  if (date.length >= 8) {
    return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
  }
  return date;
}

/** Parse a QSO time (HHMM or HH:MM[:SS]) to an hour 0-23, or null. */
export function qsoHour(time: string): number | null {
  if (!time) return null;
  const digits = time.replace(/[^0-9]/g, "");
  if (digits.length < 2) return null;
  const hour = Number(digits.slice(0, 2));
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : null;
}

/** Whole-day difference between two YYYY-MM-DD strings (b - a). */
function dayDiff(a: string, b: string): number {
  const da = Date.parse(`${a}T00:00:00Z`);
  const db = Date.parse(`${b}T00:00:00Z`);
  if (Number.isNaN(da) || Number.isNaN(db)) return Number.NaN;
  return Math.round((db - da) / 86_400_000);
}

/** Add days to a YYYY-MM-DD string. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface StreakStats {
  current: number;
  longest: number;
  /** YYYY-MM-DD of the most recent logged day, or null. */
  lastActiveDate: string | null;
  /** True when the current streak is still alive (last QSO today or yesterday). */
  currentAlive: boolean;
}

/**
 * Compute logging streaks from the set of UTC dates that carry at least one
 * QSO. A streak is consecutive UTC dates. The current streak stays alive when
 * the most recent active day is today or yesterday (UTC).
 */
export function computeStreaks(
  activeDates: Set<string>,
  today: string,
): StreakStats {
  const sorted = [...activeDates].filter(Boolean).sort();
  if (sorted.length === 0) {
    return {
      current: 0,
      longest: 0,
      lastActiveDate: null,
      currentAlive: false,
    };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i += 1) {
    if (dayDiff(sorted[i - 1], sorted[i]) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
  }

  const lastActiveDate = sorted[sorted.length - 1];
  const gapToToday = dayDiff(lastActiveDate, today);
  const currentAlive = gapToToday === 0 || gapToToday === 1;

  let current = 0;
  if (currentAlive) {
    current = 1;
    for (let i = sorted.length - 1; i > 0; i -= 1) {
      if (dayDiff(sorted[i - 1], sorted[i]) === 1) current += 1;
      else break;
    }
  }

  return { current, longest, lastActiveDate, currentAlive };
}

export interface RatePoint {
  /** YYYY-MM-DD bucket start. */
  date: string;
  count: number;
}

/**
 * Bucket QSOs into fixed-width day windows ending today (UTC). Returns one
 * point per bucket, oldest first, so the trend line reads left to right.
 */
export function buildRateSeries(
  qsos: QSO[],
  today: string,
  bucketDays: number,
  bucketCount: number,
): RatePoint[] {
  const counts = new Map<string, number>();
  for (const qso of qsos) {
    const date = normalizeQsoDate(qso.date);
    if (!date) continue;
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }

  const points: RatePoint[] = [];
  for (let b = bucketCount - 1; b >= 0; b -= 1) {
    const end = addDays(today, -b * bucketDays);
    const start = addDays(end, -(bucketDays - 1));
    let total = 0;
    for (let d = 0; d < bucketDays; d += 1) {
      total += counts.get(addDays(start, d)) ?? 0;
    }
    points.push({ date: start, count: total });
  }
  return points;
}

export interface HeatmapCell {
  day: number; // 0 = Sunday … 6 = Saturday
  hour: number; // 0-23
  count: number;
}

/** Build a 7×24 UTC day-of-week × hour activity grid. */
export function buildHeatmap(qsos: QSO[]): {
  cells: HeatmapCell[];
  max: number;
  total: number;
} {
  const grid = new Map<string, number>();
  let total = 0;
  for (const qso of qsos) {
    const date = normalizeQsoDate(qso.date);
    const hour = qsoHour(qso.time);
    if (!date || hour === null) continue;
    const parsed = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) continue;
    const day = parsed.getUTCDay();
    const key = `${day}-${hour}`;
    grid.set(key, (grid.get(key) ?? 0) + 1);
    total += 1;
  }

  const cells: HeatmapCell[] = [];
  let max = 0;
  for (let day = 0; day < 7; day += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      const count = grid.get(`${day}-${hour}`) ?? 0;
      if (count > max) max = count;
      cells.push({ day, hour, count });
    }
  }
  return { cells, max, total };
}

/** Distinct, sorted band values present in the log. */
export function distinctBands(qsos: QSO[]): string[] {
  return [...new Set(qsos.map((q) => q.band).filter(Boolean))].sort();
}

/** Distinct, sorted mode values present in the log. */
export function distinctModes(qsos: QSO[]): string[] {
  return [...new Set(qsos.map((q) => q.mode).filter(Boolean))].sort();
}
