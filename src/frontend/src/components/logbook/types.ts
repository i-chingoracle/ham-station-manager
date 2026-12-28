import type { QSLMethod, QSLStatus, QSO, QSOFilter } from "@/backend";

/** Editable draft for a contact. Every field is a string so inputs stay controlled. */
export interface QsoDraft {
  callSign: string;
  date: string;
  time: string;
  band: string;
  frequency: string;
  mode: string;
  submode: string;
  rstSent: string;
  rstReceived: string;
  dxccEntityCode: string;
  dxccEntityName: string;
  state: string;
  gridSquare: string;
  contestExchangeSent: string;
  contestExchangeReceived: string;
  qslSentStatus: QSLStatus;
  qslSentMethod: QSLMethod | "";
  qslSentDate: string;
  qslReceivedStatus: QSLStatus;
  qslReceivedMethod: QSLMethod | "";
  qslReceivedDate: string;
  lotwSent: boolean;
  lotwReceived: boolean;
  notes: string;
}

/** Filter state held in the page; empty strings mean "no constraint". */
export interface LogFilterState {
  search: string;
  fromDate: string;
  toDate: string;
  band: string;
  mode: string;
}

export type SortKey = "date" | "callSign" | "band" | "mode" | "dxcc";
export type SortDir = "asc" | "desc";

export const EMPTY_FILTER: LogFilterState = {
  search: "",
  fromDate: "",
  toDate: "",
  band: "",
  mode: "",
};

export const BANDS = [
  "160m",
  "80m",
  "60m",
  "40m",
  "30m",
  "20m",
  "17m",
  "15m",
  "12m",
  "10m",
  "6m",
  "2m",
  "70cm",
] as const;

export const MODES = [
  "SSB",
  "CW",
  "FT8",
  "FT4",
  "RTTY",
  "PSK31",
  "AM",
  "FM",
  "JS8",
  "WSPR",
] as const;

/** Submode suggestions keyed by the parent mode. */
export const SUBMODES: Record<string, string[]> = {
  SSB: ["USB", "LSB"],
  CW: [],
  FT8: [],
  FT4: [],
  RTTY: [],
  PSK31: [],
  AM: [],
  FM: [],
  JS8: [],
  WSPR: [],
};

export const QSL_STATUS_OPTIONS: QSLStatus[] = [
  "No" as QSLStatus,
  "Queued" as QSLStatus,
  "Sent" as QSLStatus,
  "Requested" as QSLStatus,
  "Received" as QSLStatus,
  "Confirmed" as QSLStatus,
];

export const QSL_METHOD_OPTIONS: QSLMethod[] = [
  "Bureau" as QSLMethod,
  "Direct" as QSLMethod,
  "Electronic" as QSLMethod,
  "Manager" as QSLMethod,
  "Other" as QSLMethod,
];

/** Build a blank draft seeded with the current UTC date and time. */
export function emptyDraft(date: string, time: string): QsoDraft {
  return {
    callSign: "",
    date,
    time,
    band: "",
    frequency: "",
    mode: "",
    submode: "",
    rstSent: "",
    rstReceived: "",
    dxccEntityCode: "",
    dxccEntityName: "",
    state: "",
    gridSquare: "",
    contestExchangeSent: "",
    contestExchangeReceived: "",
    qslSentStatus: "No" as QSLStatus,
    qslSentMethod: "",
    qslSentDate: "",
    qslReceivedStatus: "No" as QSLStatus,
    qslReceivedMethod: "",
    qslReceivedDate: "",
    lotwSent: false,
    lotwReceived: false,
    notes: "",
  };
}

/** Convert a stored contact into an editable draft. */
export function qsoToDraft(qso: QSO): QsoDraft {
  return {
    callSign: qso.callSign,
    date: qso.date,
    time: qso.time,
    band: qso.band,
    frequency: qso.frequency !== undefined ? String(qso.frequency) : "",
    mode: qso.mode,
    submode: qso.submode ?? "",
    rstSent: qso.rstSent,
    rstReceived: qso.rstReceived,
    dxccEntityCode:
      qso.dxccEntityCode !== undefined ? qso.dxccEntityCode.toString() : "",
    dxccEntityName: qso.dxccEntityName ?? "",
    state: qso.state ?? "",
    gridSquare: qso.gridSquare ?? "",
    contestExchangeSent: qso.contestExchangeSent ?? "",
    contestExchangeReceived: qso.contestExchangeReceived ?? "",
    qslSentStatus: qso.qslSentStatus,
    qslSentMethod: qso.qslSentMethod ?? "",
    qslSentDate: qso.qslSentDate ?? "",
    qslReceivedStatus: qso.qslReceivedStatus,
    qslReceivedMethod: qso.qslReceivedMethod ?? "",
    qslReceivedDate: qso.qslReceivedDate ?? "",
    lotwSent: qso.lotwSent,
    lotwReceived: qso.lotwReceived,
    notes: qso.notes,
  };
}

/** Translate the page filter into the backend filter shape. */
export function toBackendFilter(state: LogFilterState): QSOFilter | null {
  const filter: QSOFilter = {};
  let any = false;
  if (state.search.trim()) {
    filter.callSign = state.search.trim();
    any = true;
  }
  if (state.fromDate) {
    filter.fromDate = state.fromDate;
    any = true;
  }
  if (state.toDate) {
    filter.toDate = state.toDate;
    any = true;
  }
  if (state.band) {
    filter.band = state.band;
    any = true;
  }
  if (state.mode) {
    filter.mode = state.mode;
    any = true;
  }
  return any ? filter : null;
}

/** True when any filter constraint is active. */
export function isFilterActive(state: LogFilterState): boolean {
  return (
    state.search.trim() !== "" ||
    state.fromDate !== "" ||
    state.toDate !== "" ||
    state.band !== "" ||
    state.mode !== ""
  );
}
