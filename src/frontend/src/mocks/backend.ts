import type { backendInterface } from "../backend";

const profile = {
  operatorCallSign: "W1AW",
  stationCallSign: "W1AW",
  name: "Hiram Maxim",
  location: "Newington, CT",
  gridSquare: "FN31pr",
  club: "ARRL",
  mailingAddress: "225 Main St, Newington CT",
  contestCategory: "Single Op",
  contestPower: "High",
};

const qsos = [
  {
    id: BigInt(1),
    callSign: "K1ABC",
    band: "20m",
    mode: "SSB",
    date: "2026-12-01",
    time: "14:32",
    rstSent: "59",
    rstReceived: "59",
    notes: "Good signal",
    adifExtra: [] as Array<[string, string]>,
    lotwSent: true,
    lotwReceived: true,
    qslSentStatus: "Sent" as never,
    qslReceivedStatus: "Confirmed" as never,
    state: "CT",
    dxccEntityCode: BigInt(291),
    dxccEntityName: "United States",
    frequency: 14.25,
  },
  {
    id: BigInt(2),
    callSign: "DL1XYZ",
    band: "40m",
    mode: "CW",
    date: "2026-12-02",
    time: "22:10",
    rstSent: "599",
    rstReceived: "579",
    notes: "",
    adifExtra: [] as Array<[string, string]>,
    lotwSent: false,
    lotwReceived: false,
    qslSentStatus: "No" as never,
    qslReceivedStatus: "No" as never,
    dxccEntityCode: BigInt(230),
    dxccEntityName: "Germany",
    frequency: 7.03,
  },
];

const dxcc = [
  {
    code: BigInt(291),
    name: "United States",
    prefix: "K",
    continent: "NA",
    cqZone: BigInt(5),
    ituZone: BigInt(8),
    isDeleted: false,
  },
  {
    code: BigInt(230),
    name: "Germany",
    prefix: "DL",
    continent: "EU",
    cqZone: BigInt(14),
    ituZone: BigInt(28),
    isDeleted: false,
  },
];

export const mockBackend = {
  getOperatorProfile: async () => profile,
  setOperatorProfile: async () => undefined,
  getQSOs: async () => qsos,
  getQSO: async () => qsos[0],
  createQSO: async () => BigInt(3),
  updateQSO: async () => true,
  deleteQSO: async () => true,
  getAwardCredits: async () => [],
  addAwardCredit: async () => BigInt(1),
  deleteAwardCredit: async () => true,
  getAwardGapAnalysis: async () => [],
  getChallengeMatrix: async () => ({
    cells: [],
    entityCodes: [],
    bands: [],
    qualifyingPairs: BigInt(0),
  }),
  getWasSummary: async () => ({
    ambiguousStates: [],
    confirmed: BigInt(1),
    worked: BigInt(2),
    credited: BigInt(0),
    missingStates: ["CA", "TX"],
  }),
  getDxccEntities: async () => dxcc,
  getDeletedDxccEntities: async () => [],
  getDxccSource: async () => ({
    sourceName: "ARRL DXCC List",
    revisionDate: "2026-01-01",
  }),
  getContestSessions: async () => [],
  createContestSession: async () => BigInt(1),
  updateContestSession: async () => true,
  endContestSession: async () => true,
  getContestQSOs: async () => [],
  addContestQSO: async () => BigInt(1),
  deleteContestQSO: async () => true,
  previewCabrillo: async () => ({ content: "", missingFields: [] }),
  getQSLBatches: async () => [],
  createQSLBatch: async () => ({
    id: BigInt(1),
    status: "Draft" as never,
    destination: "Bureau",
    name: "Batch 1",
    createdDate: "2026-12-01",
    notes: "",
    qsoIds: [],
  }),
  updateQSLBatch: async () => null,
  deleteQSLBatch: async () => true,
  addQSOsToBatch: async () => null,
  removeQSOsFromBatch: async () => null,
  markBatchSent: async () => null,
  getEquipmentItems: async () => [],
  addEquipmentItem: async () => BigInt(1),
  updateEquipmentItem: async () => true,
  deleteEquipmentItem: async () => true,
  getAntennaSystems: async () => [],
  addAntennaSystem: async () => BigInt(1),
  updateAntennaSystem: async () => true,
  deleteAntennaSystem: async () => true,
  exportBackup: async () => ({
    contestSessions: [],
    contestQSOs: [],
    inventory: [],
    qsos: [],
    qslBatches: [],
    exportedAt: BigInt(0),
    version: BigInt(1),
    antennaSystems: [],
    awardCredits: [],
    profile,
  }),
  restoreBackup: async () => ({
    contestSessions: BigInt(0),
    inventory: BigInt(0),
    qsos: BigInt(0),
    qslBatches: BigInt(0),
    awardCredits: BigInt(0),
  }),
  exportAdif: async () => "",
  previewAdifImport: async () => ({
    records: [],
    errorCount: BigInt(0),
    totalRecords: BigInt(0),
  }),
  importAdif: async () => ({
    imported: BigInt(0),
    errors: [],
    skippedDuplicates: BigInt(0),
  }),
  getCallerUserRole: async () => "user" as never,
  isCallerAdmin: async () => false,
  assignCallerUserRole: async () => undefined,
  getApiDoc: async () => "",
  schema: async () => "",
  execute: async () => ({ hasMore: false, rows: [] }),
} satisfies Pick<
  backendInterface,
  | "getOperatorProfile"
  | "setOperatorProfile"
  | "getQSOs"
  | "getQSO"
  | "createQSO"
  | "updateQSO"
  | "deleteQSO"
  | "getAwardCredits"
  | "addAwardCredit"
  | "deleteAwardCredit"
  | "getAwardGapAnalysis"
  | "getChallengeMatrix"
  | "getWasSummary"
  | "getDxccEntities"
  | "getDeletedDxccEntities"
  | "getDxccSource"
  | "getContestSessions"
  | "createContestSession"
  | "updateContestSession"
  | "endContestSession"
  | "getContestQSOs"
  | "addContestQSO"
  | "deleteContestQSO"
  | "previewCabrillo"
  | "getQSLBatches"
  | "createQSLBatch"
  | "updateQSLBatch"
  | "deleteQSLBatch"
  | "addQSOsToBatch"
  | "removeQSOsFromBatch"
  | "markBatchSent"
  | "getEquipmentItems"
  | "addEquipmentItem"
  | "updateEquipmentItem"
  | "deleteEquipmentItem"
  | "getAntennaSystems"
  | "addAntennaSystem"
  | "updateAntennaSystem"
  | "deleteAntennaSystem"
  | "exportBackup"
  | "restoreBackup"
  | "exportAdif"
  | "previewAdifImport"
  | "importAdif"
  | "getCallerUserRole"
  | "isCallerAdmin"
  | "assignCallerUserRole"
  | "getApiDoc"
  | "schema"
  | "execute"
>;
