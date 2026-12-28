import type { ContestQSO, ContestSession } from "../backend";

// ─── Contest templates ────────────────────────────────────────────────────────
//
// Each template defines the exchange fields an operator must fill, how serial
// numbers are assigned, and how a contact line is formatted in Cabrillo. The
// backend stores the template id on a session; these definitions drive the
// entry form and the preview/export.

export interface ExchangeField {
  name: string;
  label: string;
  /** Short hint shown under the field. */
  hint: string;
  required: boolean;
}

export interface ContestTemplate {
  id: string;
  name: string;
  /** Cabrillo CONTEST header value. */
  cabrilloName: string;
  description: string;
  exchanges: ExchangeField[];
  /** Whether the sent serial is a running number (true) or fixed (false). */
  serialSent: boolean;
  /** Whether the received serial is a running number. */
  serialReceived: boolean;
  /** Duplicate rule description shown to the operator. */
  duplicateRule: string;
}

// The backend (src/backend/lib/contest.mo) switches on these exact ids to pick
// the Cabrillo CONTEST header and the required exchange fields, so the ids the
// frontend stores on a session must match them.
export const CONTEST_TEMPLATES: ContestTemplate[] = [
  {
    id: "CQ-WW-SSB",
    name: "CQ World Wide DX",
    cabrilloName: "CQ-WW-SSB",
    description:
      "CQ WW exchange: signal report plus CQ zone. Serial numbers are not used.",
    exchanges: [
      { name: "rst", label: "RST", hint: "e.g. 59", required: true },
      { name: "zone", label: "CQ Zone", hint: "e.g. 05", required: true },
    ],
    serialSent: false,
    serialReceived: false,
    duplicateRule: "Same call sign on the same band is a duplicate.",
  },
  {
    id: "ARRL-SS-SSB",
    name: "ARRL Sweepstakes",
    cabrilloName: "ARRL-SS-SSB",
    description:
      "Sweepstakes exchange: serial, precedence, call, check, and section.",
    exchanges: [
      {
        name: "serial",
        label: "Serial",
        hint: "running number",
        required: true,
      },
      {
        name: "precedence",
        label: "Precedence",
        hint: "A/B/M/Q/S/U",
        required: true,
      },
      {
        name: "check",
        label: "Check",
        hint: "first year licensed",
        required: true,
      },
      {
        name: "section",
        label: "Section",
        hint: "ARRL section",
        required: true,
      },
    ],
    serialSent: true,
    serialReceived: true,
    duplicateRule: "Same call sign is a duplicate regardless of band.",
  },
  {
    id: "ARRL-FD",
    name: "ARRL Field Day",
    cabrilloName: "ARRL-FIELD-DAY",
    description: "Field Day exchange: class and ARRL section.",
    exchanges: [
      { name: "class", label: "Class", hint: "e.g. 3A", required: true },
      {
        name: "section",
        label: "Section",
        hint: "ARRL section",
        required: true,
      },
    ],
    serialSent: false,
    serialReceived: false,
    duplicateRule: "Same call sign on the same band and mode is a duplicate.",
  },
  {
    id: "ARRL-DX-CW",
    name: "ARRL DX",
    cabrilloName: "ARRL-DX-CW",
    description:
      "ARRL DX exchange: signal report plus power or state/province.",
    exchanges: [
      { name: "rst", label: "RST", hint: "e.g. 599", required: true },
      {
        name: "power",
        label: "Power / Location",
        hint: "e.g. KW or CA",
        required: true,
      },
    ],
    serialSent: false,
    serialReceived: false,
    duplicateRule: "Same call sign on the same band is a duplicate.",
  },
];

// Sessions created before the ids were aligned with the backend may still carry
// the old short ids; map them so historical sessions keep resolving.
const LEGACY_TEMPLATE_IDS: Record<string, string> = {
  cqww: "CQ-WW-SSB",
  ss: "ARRL-SS-SSB",
  fd: "ARRL-FD",
  "arrl-dx": "ARRL-DX-CW",
};

export function getContestTemplate(id: string): ContestTemplate | null {
  const resolved = LEGACY_TEMPLATE_IDS[id] ?? id;
  return CONTEST_TEMPLATES.find((t) => t.id === resolved) ?? null;
}

// ─── Exchange validation ──────────────────────────────────────────────────────

export interface ExchangeValidation {
  valid: boolean;
  errors: string[];
}

/** Validate a single exchange string against a template's required fields. */
export function validateExchange(
  template: ContestTemplate,
  exchange: string,
): ExchangeValidation {
  const errors: string[] = [];
  const parts = exchange
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);

  const required = template.exchanges.filter((f) => f.required);
  if (parts.length < required.length) {
    errors.push(
      `Expected ${required.length} field${required.length === 1 ? "" : "s"} (${required
        .map((f) => f.label)
        .join(", ")}), got ${parts.length}.`,
    );
  }
  return { valid: errors.length === 0, errors };
}

// ─── Serial numbering ─────────────────────────────────────────────────────────

/** The next serial number for a session, one past the highest already logged. */
export function nextSerial(contacts: ContestQSO[]): bigint {
  let max = BigInt(0);
  for (const c of contacts) {
    if (c.serialSent > max) max = c.serialSent;
  }
  return max + BigInt(1);
}

// ─── Duplicate detection ──────────────────────────────────────────────────────

/**
 * Return the set of contact ids that duplicate an earlier contact under the
 * template's duplicate rule. The first occurrence is kept; later ones flagged.
 */
export function findContestDuplicates(
  template: ContestTemplate,
  contacts: ContestQSO[],
): Set<string> {
  const seen = new Map<string, string>();
  const dupes = new Set<string>();
  const keyOf = (c: ContestQSO) =>
    template.id === "ARRL-SS-SSB"
      ? c.callSign.toUpperCase()
      : `${c.callSign.toUpperCase()}|${c.band}|${template.id === "ARRL-FD" ? c.mode : ""}`;

  for (const c of contacts) {
    const key = keyOf(c);
    if (seen.has(key)) {
      dupes.add(c.id.toString());
    } else {
      seen.set(key, c.id.toString());
    }
  }
  return dupes;
}

// ─── Cabrillo formatting ──────────────────────────────────────────────────────

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Format a contact as a Cabrillo QSO line. */
export function formatQsoLine(
  template: ContestTemplate,
  qso: ContestQSO,
  stationCall: string,
): string {
  const [year, month, day] = qso.date.split("-");
  const [hour, minute] = qso.time.split(":");
  const date = `${year}-${pad2(Number(month))}-${pad2(Number(day))}`;
  const time = `${pad2(Number(hour))}${pad2(Number(minute))}`;
  const freq = qso.band;
  const sent = template.serialSent
    ? `${qso.serialSent} ${qso.exchangeSent}`.trim()
    : qso.exchangeSent;
  const received = template.serialReceived
    ? `${qso.serialReceived} ${qso.exchangeReceived}`.trim()
    : qso.exchangeReceived;
  return `QSO: ${freq} ${qso.mode} ${date} ${time} ${stationCall} ${sent} ${qso.callSign} ${received}`;
}

export interface CabrilloBuild {
  content: string;
  missingFields: string[];
}

/**
 * Assemble a full Cabrillo document for a session. Missing required header
 * fields are reported rather than silently omitted.
 */
export function buildCabrillo(
  session: ContestSession,
  contacts: ContestQSO[],
  overrides: Array<[string, string]> = [],
): CabrilloBuild {
  const template = getContestTemplate(session.templateId);
  const missingFields: string[] = [];
  const overrideMap = new Map(overrides);

  const header = (key: string, value: string) => {
    const resolved = overrideMap.get(key) ?? value;
    if (!resolved) missingFields.push(key);
    return `${key}: ${resolved}`;
  };

  const lines: string[] = [
    "START-OF-LOG: 3.0",
    header("CONTEST", template?.cabrilloName ?? session.templateId),
    header("CALLSIGN", session.operatorCall),
    header("CATEGORY-OPERATOR", session.headers.operatorCategory),
    header("CATEGORY-POWER", session.headers.power),
    header("CATEGORY-ASSISTED", session.headers.category),
    header("CLUB", session.headers.club),
    header("LOCATION", session.headers.mailingAddress),
  ];
  if (session.headers.soapbox) {
    lines.push(`SOAPBOX: ${session.headers.soapbox}`);
  }

  const stationCall = session.operatorCall;
  for (const qso of contacts) {
    lines.push(
      formatQsoLine(template ?? CONTEST_TEMPLATES[0], qso, stationCall),
    );
  }
  lines.push("END-OF-LOG:");

  return { content: lines.join("\n"), missingFields };
}
