import type { BackupPayload } from "../backend";

const BACKUP_VERSION = BigInt(1);

/**
 * Build a full station backup payload from the current backend state. The
 * caller supplies each collection; this helper stamps the version and export
 * time so a restore can validate what it is reading.
 */
export function buildBackup(
  data: Omit<BackupPayload, "version" | "exportedAt">,
): BackupPayload {
  return {
    ...data,
    version: BACKUP_VERSION,
    exportedAt: BigInt(Date.now()) * BigInt(1_000_000),
  };
}

/** Serialize a backup payload to pretty-printed JSON (bigints as strings). */
export function serializeBackup(payload: BackupPayload): string {
  return JSON.stringify(
    payload,
    (_key, value) => (typeof value === "bigint" ? value.toString() : value),
    2,
  );
}

/** Trigger a browser download of a full station backup file. */
export function downloadBackup(payload: BackupPayload): void {
  const json = serializeBackup(payload);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `hamshack-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface BackupReadResult {
  payload: BackupPayload | null;
  errors: string[];
}

/**
 * Read a backup file's text back into a payload for restore. Validates the
 * shape and version so a malformed or foreign file is rejected with a clear
 * message instead of corrupting the station.
 */
export function readBackup(text: string): BackupReadResult {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { payload: null, errors: ["File is not valid JSON."] };
  }

  if (typeof parsed !== "object" || parsed === null) {
    return { payload: null, errors: ["Backup file is empty or malformed."] };
  }

  const obj = parsed as Record<string, unknown>;
  const requiredArrays = [
    "qsos",
    "inventory",
    "antennaSystems",
    "awardCredits",
    "qslBatches",
    "contestSessions",
    "contestQSOs",
  ];
  for (const key of requiredArrays) {
    if (!Array.isArray(obj[key])) {
      errors.push(`Missing or invalid "${key}" collection.`);
    }
  }

  if (obj.version === undefined) {
    errors.push("Backup has no version field.");
  }

  if (errors.length > 0) {
    return { payload: null, errors };
  }

  return { payload: parsed as BackupPayload, errors: [] };
}
