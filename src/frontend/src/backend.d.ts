import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AdifImportPreview {
    records: Array<AdifRecord>;
    errorCount: bigint;
    totalRecords: bigint;
}
export interface AdifImportResult {
    imported: bigint;
    errors: Array<string>;
    skippedDuplicates: bigint;
}
export interface AdifRecord {
    errors: Array<string>;
    fields: Array<[string, string]>;
}
export interface AntennaSystem {
    id: Id;
    componentIds: Array<Id>;
    name: string;
    notes: string;
    archived: boolean;
}
export interface AntennaSystemInput {
    componentIds: Array<Id>;
    name: string;
    notes: string;
    archived: boolean;
}
export interface AwardCredit {
    id: Id;
    band?: string;
    mode?: string;
    state?: string;
    creditedDate?: DateText;
    notes: string;
    awardType: AwardType;
    entityCode?: bigint;
    entityName?: string;
}
export interface AwardCreditInput {
    band?: string;
    mode?: string;
    state?: string;
    creditedDate?: DateText;
    notes: string;
    awardType: AwardType;
    entityCode?: bigint;
    entityName?: string;
}
export interface AwardStatus {
    confirmed: boolean;
    worked: boolean;
    credited: boolean;
}
export interface BackupPayload {
    contestSessions: Array<ContestSession>;
    contestQSOs: Array<ContestQSO>;
    inventory: Array<EquipmentItem>;
    qsos: Array<QSO>;
    qslBatches: Array<QSLBatch>;
    exportedAt: bigint;
    version: bigint;
    antennaSystems: Array<AntennaSystem>;
    awardCredits: Array<AwardCredit>;
    profile?: OperatorProfile;
}
export interface CabrilloPreview {
    content: string;
    missingFields: Array<string>;
}
export interface Cell {
    value: Value;
    name: string;
}
export interface ChallengeCell {
    status: AwardStatus;
    band: string;
    entityCode: bigint;
}
export interface ChallengeMatrix {
    cells: Array<ChallengeCell>;
    entityCodes: Array<bigint>;
    bands: Array<string>;
    qualifyingPairs: bigint;
}
export interface ContestQSO {
    id: Id;
    multiplier: boolean;
    band: string;
    date: DateText;
    mode: string;
    time: TimeText;
    serialSent: bigint;
    qsoId?: Id;
    callSign: string;
    exchangeSent: string;
    exchangeReceived: string;
    serialReceived: bigint;
    sessionId: Id;
    points: bigint;
}
export interface ContestQSOInput {
    multiplier: boolean;
    band: string;
    date: DateText;
    mode: string;
    time: TimeText;
    serialSent: bigint;
    qsoId?: Id;
    callSign: string;
    exchangeSent: string;
    exchangeReceived: string;
    serialReceived: bigint;
    sessionId: Id;
    points: bigint;
}
export interface ContestSession {
    id: Id;
    active: boolean;
    templateId: ContestTemplateId;
    name: string;
    headers: SubmissionHeaders;
    operatorCall: string;
    endDatetime?: Timestamp;
    overrides: Array<[string, string]>;
    exchanges: Array<ExchangeDefinition>;
    startDatetime: Timestamp;
}
export interface ContestSessionInput {
    templateId: ContestTemplateId;
    name: string;
    headers: SubmissionHeaders;
    operatorCall: string;
    overrides: Array<[string, string]>;
    exchanges: Array<ExchangeDefinition>;
}
export type ContestTemplateId = string;
export type DateText = string;
export interface DxccEntity {
    ituZone: bigint;
    isDeleted: boolean;
    code: bigint;
    name: string;
    continent: string;
    prefix: string;
    cqZone: bigint;
}
export interface DxccSource {
    sourceName: string;
    revisionDate: DateText;
}
export interface EquipmentItem {
    id: Id;
    model: string;
    purchaseDate?: DateText;
    serialNumber: string;
    notes: string;
    category: EquipmentCategory;
    archived: boolean;
    condition: EquipmentCondition;
}
export interface EquipmentItemInput {
    model: string;
    purchaseDate?: DateText;
    serialNumber: string;
    notes: string;
    category: EquipmentCategory;
    archived: boolean;
    condition: EquipmentCondition;
}
export interface ExchangeDefinition {
    name: string;
    description: string;
    required: boolean;
}
export interface GapRow {
    status: AwardStatus;
    band?: string;
    mode?: string;
    state?: string;
    qsoIds: Array<Id>;
    entityCode?: bigint;
    entityName?: string;
}
export type Id = bigint;
export interface OperatorProfile {
    contestCategory: string;
    club: string;
    name: string;
    operatorCallSign: string;
    contestPower: string;
    stationCallSign: string;
    gridSquare: string;
    mailingAddress: string;
    location: string;
}
export interface QSLBatch {
    id: Id;
    status: BatchStatus;
    sentDate?: DateText;
    destination: string;
    name: string;
    createdDate: DateText;
    notes: string;
    qsoIds: Array<Id>;
}
export interface QSLBatchInput {
    destination: string;
    name: string;
    notes: string;
}
export interface QSO {
    id: Id;
    rstReceived: string;
    adifExtra: Array<[string, string]>;
    qslSentDate?: DateText;
    submode?: string;
    stationSetupId?: Id;
    band: string;
    date: DateText;
    lotwSent: boolean;
    mode: string;
    contestExchangeReceived?: string;
    time: TimeText;
    qslReceivedStatus: QSLStatus;
    qslReceivedMethod?: QSLMethod;
    callSign: string;
    rstSent: string;
    state?: string;
    lotwReceived: boolean;
    gridSquare?: string;
    contestExchangeSent?: string;
    notes: string;
    dxccEntityCode?: bigint;
    dxccEntityName?: string;
    frequency?: number;
    qslReceivedDate?: DateText;
    qslSentStatus: QSLStatus;
    qslSentMethod?: QSLMethod;
}
export interface QSOFilter {
    band?: string;
    mode?: string;
    callSign?: string;
    toDate?: DateText;
    state?: string;
    fromDate?: DateText;
    dxccEntityCode?: bigint;
}
export interface QSOInput {
    rstReceived: string;
    adifExtra: Array<[string, string]>;
    qslSentDate?: DateText;
    submode?: string;
    stationSetupId?: Id;
    band: string;
    date: DateText;
    lotwSent: boolean;
    mode: string;
    contestExchangeReceived?: string;
    time: TimeText;
    qslReceivedStatus: QSLStatus;
    qslReceivedMethod?: QSLMethod;
    callSign: string;
    rstSent: string;
    state?: string;
    lotwReceived: boolean;
    gridSquare?: string;
    contestExchangeSent?: string;
    notes: string;
    dxccEntityCode?: bigint;
    dxccEntityName?: string;
    frequency?: number;
    qslReceivedDate?: DateText;
    qslSentStatus: QSLStatus;
    qslSentMethod?: QSLMethod;
}
export interface RestoreResult {
    contestSessions: bigint;
    inventory: bigint;
    qsos: bigint;
    qslBatches: bigint;
    awardCredits: bigint;
}
export interface Result {
    hasMore: boolean;
    rows: Array<Array<Cell>>;
}
export interface SubmissionHeaders {
    soapbox: string;
    club: string;
    operatorCategory: string;
    mailingAddress: string;
    category: string;
    power: string;
}
export type TimeText = string;
export type Timestamp = bigint;
export type Value = {
    __kind__: "int";
    int: bigint;
} | {
    __kind__: "nat";
    nat: bigint;
} | {
    __kind__: "float";
    float: number;
} | {
    __kind__: "bool";
    bool: boolean;
} | {
    __kind__: "null";
    null: null;
} | {
    __kind__: "text";
    text: string;
};
export interface WasSummary {
    ambiguousStates: Array<string>;
    confirmed: bigint;
    worked: bigint;
    credited: bigint;
    missingStates: Array<string>;
}
export enum AwardType {
    WAC = "WAC",
    WAS = "WAS",
    WPX = "WPX",
    DXCC_CHALLENGE = "DXCC_CHALLENGE",
    DXCC = "DXCC",
    POTA = "POTA",
    SOTA = "SOTA",
    VUCC = "VUCC",
    CUSTOM = "CUSTOM"
}
export enum BatchStatus {
    Sent = "Sent",
    Draft = "Draft",
    Ready = "Ready",
    Received = "Received"
}
export enum EquipmentCategory {
    Amplifier = "Amplifier",
    Feedline = "Feedline",
    Radio = "Radio",
    Antenna = "Antenna",
    Accessory = "Accessory",
    Tuner = "Tuner",
    Other = "Other"
}
export enum EquipmentCondition {
    Fair = "Fair",
    Good = "Good",
    Poor = "Poor",
    Excellent = "Excellent"
}
export enum QSLMethod {
    Bureau = "Bureau",
    Electronic = "Electronic",
    Other = "Other",
    Manager = "Manager",
    Direct = "Direct"
}
export enum QSLStatus {
    No = "No",
    Queued = "Queued",
    Sent = "Sent",
    Confirmed = "Confirmed",
    Requested = "Requested",
    Received = "Received"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAntennaSystem(input: AntennaSystemInput): Promise<Id>;
    addAwardCredit(input: AwardCreditInput): Promise<Id>;
    addContestQSO(input: ContestQSOInput): Promise<Id>;
    addEquipmentItem(input: EquipmentItemInput): Promise<Id>;
    addQSOsToBatch(batchId: Id, qsoIds: Array<Id>): Promise<QSLBatch | null>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createContestSession(input: ContestSessionInput): Promise<Id>;
    createQSLBatch(input: QSLBatchInput): Promise<QSLBatch>;
    createQSO(input: QSOInput): Promise<Id>;
    deleteAntennaSystem(id: Id): Promise<boolean>;
    deleteAwardCredit(id: Id): Promise<boolean>;
    deleteContestQSO(id: Id): Promise<boolean>;
    deleteEquipmentItem(id: Id): Promise<boolean>;
    deleteQSLBatch(id: Id): Promise<boolean>;
    deleteQSO(id: Id): Promise<boolean>;
    endContestSession(id: Id): Promise<boolean>;
    execute(qJson: string): Promise<Result>;
    exportAdif(filter: QSOFilter | null): Promise<string>;
    exportBackup(): Promise<BackupPayload>;
    findContestDuplicates(sessionId: Id, callSign: string, band: string, mode: string): Promise<Array<ContestQSO>>;
    getAntennaSystems(includeArchived: boolean): Promise<Array<AntennaSystem>>;
    getApiDoc(): Promise<string>;
    getAwardCredits(): Promise<Array<AwardCredit>>;
    getAwardGapAnalysis(awardType: AwardType): Promise<Array<GapRow>>;
    getCallerUserRole(): Promise<UserRole>;
    getChallengeMatrix(): Promise<ChallengeMatrix>;
    getContestQSOs(sessionId: Id): Promise<Array<ContestQSO>>;
    getContestSessions(includeInactive: boolean): Promise<Array<ContestSession>>;
    getDeletedDxccEntities(): Promise<Array<DxccEntity>>;
    getDxccEntities(): Promise<Array<DxccEntity>>;
    getDxccSource(): Promise<DxccSource>;
    getEquipmentItems(includeArchived: boolean): Promise<Array<EquipmentItem>>;
    getOperatorProfile(): Promise<OperatorProfile | null>;
    getQSLBatches(): Promise<Array<QSLBatch>>;
    getQSO(id: Id): Promise<QSO | null>;
    getQSOs(filter: QSOFilter | null): Promise<Array<QSO>>;
    getWasSummary(): Promise<WasSummary>;
    importAdif(text: string, skipDuplicates: boolean): Promise<AdifImportResult>;
    isCallerAdmin(): Promise<boolean>;
    markBatchSent(batchId: Id, sentDate: string): Promise<QSLBatch | null>;
    previewAdifImport(text: string): Promise<AdifImportPreview>;
    previewCabrillo(sessionId: Id, overrides: Array<[string, string]>): Promise<CabrilloPreview>;
    removeQSOsFromBatch(batchId: Id, qsoIds: Array<Id>): Promise<QSLBatch | null>;
    restoreBackup(payload: BackupPayload): Promise<RestoreResult>;
    schema(): Promise<string>;
    setOperatorProfile(input: OperatorProfile): Promise<void>;
    updateAntennaSystem(id: Id, input: AntennaSystemInput): Promise<boolean>;
    updateContestSession(id: Id, input: ContestSessionInput): Promise<boolean>;
    updateEquipmentItem(id: Id, input: EquipmentItemInput): Promise<boolean>;
    updateQSLBatch(id: Id, input: QSLBatchInput): Promise<QSLBatch | null>;
    updateQSO(id: Id, input: QSOInput): Promise<boolean>;
}
