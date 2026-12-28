mixin () {
  public query func getApiDoc() : async Text {
    "# Ham Station Manager API\n\n" #
    "Private logging and station management for a licensed amateur radio operator. " #
    "Every record is stored durably in the canister and is scoped to the signed-in operator.\n\n" #
    "## Authentication and identity\n\n" #
    "- Every method requires a signed (non-anonymous) caller. Anonymous callers are rejected.\n" #
    "- The frontend pins an Internet Identity derivation origin, published at `/.well-known/ii-derivation-origin`. " #
    "An agent already holding the user's Internet Identity authorization derives the correct per-app principal against that origin " #
    "(for example `icp identity link web <name> --app <host>`). Such a delegation acts with the user's full authority in this app until it expires.\n" #
    "- Registration happens on first use: the first signed-in caller to reach a data method becomes the admin role, later callers become users. " #
    "A principal that never signed in through this app's frontend is unregistered, even if it belongs to the owner, and a principal derived against a different origin is a different principal.\n" #
    "- All reads and writes are scoped to the caller's own records; no operator can read another operator's data.\n\n" #
    "## Units and encoding\n\n" #
    "- Timestamps (`startDatetime`, `endDatetime`, `exportedAt`) are signed nanoseconds since the Unix epoch (`Time.now()`).\n" #
    "- Dates are UTC text `YYYY-MM-DD`; times are UTC text `HH:MM`.\n" #
    "- `frequency` is in MHz. `band` is a text label such as `20m`.\n" #
    "- `dxccEntityCode` is the ADIF DXCC entity code. `state` is the contacted station's two-letter U.S. state (ADIF STATE).\n" #
    "- `adifExtra` preserves unrecognized and application-defined ADIF fields as `(tag, value)` pairs.\n" #
    "- Optional fields are `null` when absent; variants use the tags shown in the Candid interface.\n\n" #
    "## Logbook and ADIF\n\n" #
    "- `createQSO`, `updateQSO`, `deleteQSO`, `getQSO`, `getQSOs(filter)` manage contacts. `getQSOs` returns newest first.\n" #
    "- `previewAdifImport(text)` parses ADIF 3.1.4 without writing and reports per-record errors.\n" #
    "- `importAdif(text, skipDuplicates)` imports valid records; with `skipDuplicates` true, records matching an existing call/date/time/band/mode are skipped, never overwritten.\n" #
    "- `exportAdif(filter)` returns ADIF text for the full log or a filtered selection.\n\n" #
    "## Awards\n\n" #
    "- `addAwardCredit` / `deleteAwardCredit` / `getAwardCredits` record awarded credit separately from QSL confirmation.\n" #
    "- `getAwardGapAnalysis(awardType)` returns worked/confirmed/credited status per slot with matching QSO ids.\n" #
    "- `getChallengeMatrix()` returns the DXCC Challenge entity-by-band matrix; each qualifying entity-band pair is counted once.\n" #
    "- `getWasSummary()` returns worked/confirmed/credited totals, missing states, and ambiguous STATE values flagged for review.\n\n" #
    "## DXCC reference\n\n" #
    "- `getDxccEntities()` returns the current entity list; `getDeletedDxccEntities()` returns deleted entities kept for history; `getDxccSource()` returns the source name and revision date.\n\n" #
    "## Contests\n\n" #
    "- `createContestSession`, `updateContestSession`, `endContestSession`, `getContestSessions` manage sessions; per-session headers and overrides keep historical submissions stable.\n" #
    "- `addContestQSO`, `getContestQSOs`, `deleteContestQSO`, `findContestDuplicates` manage contest contacts.\n" #
    "- `previewCabrillo(sessionId, overrides)` returns Cabrillo text plus missing required fields; it never submits.\n\n" #
    "## QSL\n\n" #
    "- `createQSLBatch`, `updateQSLBatch`, `deleteQSLBatch`, `getQSLBatches` manage named bureau batches.\n" #
    "- `addQSOsToBatch` / `removeQSOsFromBatch` link contacts in bulk; `markBatchSent(batchId, sentDate)` marks the batch sent and updates each linked QSO's QSL sent status.\n\n" #
    "## Inventory\n\n" #
    "- `addEquipmentItem`, `updateEquipmentItem`, `deleteEquipmentItem`, `getEquipmentItems(includeArchived)` manage gear.\n" #
    "- `addAntennaSystem`, `updateAntennaSystem`, `deleteAntennaSystem`, `getAntennaSystems(includeArchived)` manage antenna systems.\n\n" #
    "## Profile\n\n" #
    "- `getOperatorProfile` / `setOperatorProfile` store operator and station callsigns, location, grid, club, and contest defaults.\n\n" #
    "## Backup and restore\n\n" #
    "- `exportBackup()` returns one payload covering contacts, profile, inventory, antenna systems, award credits, QSL batches, and contest sessions.\n" #
    "- `restoreBackup(payload)` replaces the caller's records with the payload's contents, preserving ids and advancing the id counter. Restore is destructive: it overwrites existing records.\n\n" #
    "## Query interface\n\n" #
    "- `schema()` and `execute(qJson)` expose the operator's contacts, award credits, QSL batches, equipment, antenna systems, contest sessions, and contest contacts as queryable tables, scoped to the caller.\n\n" #
    "## Mutation retry safety\n\n" #
    "- Create methods assign a new id and are not idempotent: retrying a create after an uncertain failure can duplicate a record. Read back before retrying.\n" #
    "- Update, delete, and mark methods are idempotent by id.\n" #
    "- `restoreBackup` is destructive and replaces all records; retrying it with the same payload yields the same state.\n\n" #
    "## Errors and limits\n\n" #
    "- Anonymous callers are rejected. Methods that return `Bool` report `false` when the target id does not exist; methods that return an optional report `null`.\n" #
    "- ADIF import never silently overwrites existing contacts; invalid records are reported and skipped.\n";
  };
};
