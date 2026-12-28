/** Band and mode options shared by the contest entry form and Cabrillo export. */
export const CONTEST_BANDS = [
  "160m",
  "80m",
  "40m",
  "20m",
  "15m",
  "10m",
  "6m",
  "2m",
] as const;

export const CONTEST_MODES = ["CW", "SSB", "RTTY", "FT8", "FT4"] as const;

/** Cabrillo header keys the operator can override per export. */
export const OVERRIDE_KEYS = [
  { key: "CONTEST", label: "Contest" },
  { key: "CALLSIGN", label: "Callsign" },
  { key: "CATEGORY-OPERATOR", label: "Operator category" },
  { key: "CATEGORY-POWER", label: "Power" },
  { key: "CATEGORY-MODE", label: "Mode category" },
  { key: "CLUB", label: "Club" },
  { key: "ADDRESS", label: "Address" },
  { key: "SOAPBOX", label: "Soapbox" },
] as const;

/** Human labels for the missing-field codes the backend returns. */
export const MISSING_FIELD_LABELS: Record<string, string> = {
  CALLSIGN: "Callsign",
  CONTEST: "Contest name",
  "CATEGORY-OPERATOR": "Operator category",
  "CATEGORY-POWER": "Power",
};
