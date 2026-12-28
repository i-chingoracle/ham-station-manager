import type { AwardStatus } from "@/backend";
import type { StatusKind } from "@/components/StatusChip";

/** Collapse a worked/confirmed/credited triple into the single lamp to show. */
export function statusKind(status: AwardStatus): StatusKind {
  if (status.credited) return "credited";
  if (status.confirmed) return "confirmed";
  if (status.worked) return "worked";
  return "missing";
}

/** Human label for a status triple, e.g. "Worked · Confirmed". */
export function statusLabel(status: AwardStatus): string {
  const parts: string[] = [];
  if (status.worked) parts.push("Worked");
  if (status.confirmed) parts.push("Confirmed");
  if (status.credited) parts.push("Credited");
  return parts.length > 0 ? parts.join(" · ") : "Missing";
}

/** Format a bigint count for display. */
export function formatCount(value: bigint | number): string {
  return Number(value).toLocaleString("en-US");
}

/** Percentage of a total, clamped to 0–100, rounded to a whole number. */
export function percent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}
