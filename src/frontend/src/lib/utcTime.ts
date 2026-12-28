/** Current UTC date as YYYY-MM-DD. */
export function nowUtcDate(): string {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Current UTC time as HH:MM. */
export function nowUtcTime(): string {
  const d = new Date();
  const h = String(d.getUTCHours()).padStart(2, "0");
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  return `${h}:${min}`;
}

/** Current UTC time as HH:MM:SS for the live clock. */
export function nowUtcClock(): string {
  const d = new Date();
  const h = String(d.getUTCHours()).padStart(2, "0");
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  return `${h}:${min}:${s}`;
}

/** Format a YYYY-MM-DD or YYYYMMDD date string for display. */
export function formatUtcDate(dateStr: string): string {
  if (!dateStr) return "--";
  const normalized = dateStr.includes("-")
    ? dateStr
    : `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
  const d = new Date(`${normalized}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Convert a backend nanosecond timestamp (Motoko `Time.now()`) to a JS Date.
 * Returns null when the value cannot be represented.
 */
export function timestampToDate(timestamp: bigint): Date | null {
  const date = new Date(Number(timestamp / BigInt(1_000_000)));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Format a backend nanosecond timestamp as a UTC date-time string. */
export function formatTimestamp(timestamp: bigint): string {
  const date = timestampToDate(timestamp);
  if (!date) return "--";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}
