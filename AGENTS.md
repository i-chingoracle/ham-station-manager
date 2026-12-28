# Project Guidance

## User Preferences

- Prioritize accurate records and easy migration over decorative features
- Private by default; no public URLs for logs, profiles or exports
- No subscription, paid integration or third-party logging account for core features
- ADIF is the portable log format, not a substitute for a full station backup
- Receiver Night palette: calm instrument-panel logbook treating each QSO row like a reading on a well-built radio

## Accepted Requirements

- Require authentication and keep all station data private by default
- Durable backend storage for all records including named QSL bureau batches
- Full backup and restore for logs, profiles, inventory, award credits and QSL batches
- Fast keyboard-friendly QSO entry with full CRUD and the listed fields
- Search, sorting and filters with validation and review of inferred values
- ADIF 3.1.4 import/export with preview, record-level errors, duplicate review, no silent overwrite, unrecognized-field preservation, full or filtered export
- Complete 340-entity DXCC list with verified codes, source and revision date, deleted entities kept separate
- Worked, confirmed and credited as distinct statuses with awarded credit recorded separately
- Gap analysis by entity, band and mode with drill-down
- DXCC Challenge matrix with pair deduplication
- WAS from contacted station STATE field with missing/ambiguous flagging and missing-state list
- Contest sessions with exchanges, serial numbering, duplicate warnings and templates
- Cabrillo preview, missing-field flags, per-export overrides, download without submission
- QSL sent/received tracking and named bureau batches with bulk add/remove, print and mark sent
- Equipment and antenna-system CRUD with archiving that preserves historical references
- Dashboard with rate trends, UTC heatmap, streaks and date/band/mode filters with drill-down
- Operator profile with contest defaults and per-session overrides
- Migration guide covering ADIF import, backup, restore, export and supported templates

## Verified Commands

- **typecheck**: `cd src/frontend && pnpm typecheck`
- **fix**: `cd src/frontend && pnpm fix`
- **build**: `cd src/backend && mops build && cd ../.. && pnpm bindgen && cd src/frontend && pnpm build`

## Learnings

- core-infrastructure InternetIdentityContext exposes `identity` (not isAuthenticated); gate auth on `identity` truthiness in src/frontend/src/App.tsx.
- backend.d.ts QSLStatus is a string enum; assign QSLStatus.Sent/No/Received, not bare string literals, in src/frontend/src/lib/adif.ts.
- OQL Entity.manual<Owned<T>> with many .payload calls OOMs moc infer_call_instantiation; use flat all-primitive row records with ListEntity.toEntityManual in src/backend/lib/oql.mo.
- ListEntity.toEntityManual takes the List first: coll.toEntityManual(name, typeName, pk); needs PrincipalValue/NatValue/IntValue/TextValue/BoolValue imports.
- Mixins in src/backend/mixins/ and libs in src/backend/lib/ must import types via ../types/..., not types/... (M0009).
- mo:core 2.7.2 Text has no subText or substring; slice via Text.toArray plus Array.sliceToArray plus Text.fromArray.
- 'system' is a reserved Motoko keyword; rename lambda params (e.g. sys).
- A converted/remixed project's first migration OldActor matches the deployed baseline, so mops build emits MOPS-CHECK-DEPLOY-SKIPPED (M0263); this is expected.
- Backend contest.mo switches on CQ-WW-SSB, ARRL-SS-SSB, ARRL-FD and ARRL-DX-CW template ids; frontend lib/cabrillo.ts stores those ids and maps legacy short ids via LEGACY_TEMPLATE_IDS.
- Backend importAdif(text, skipDuplicates) is global; per-duplicate choice rebuilds ADIF text from preview fields and passes skipDuplicates=false in components/logbook/AdifImportDialog.tsx.
- Dashboard drill-down writes #log?from=&to=&band=&mode=; StationLogPage initializes its filter with useState(filterFromHash) at mount and clears the hash in an effect.
- Backend getQSOs filter.callSign is a substring match; free-text search is applied client-side over callSign, notes and dxccEntityName.
- Backend ADIF import reads STX, SRX and COMMENT tags; lib/adif.ts export uses STX_STRING, SRX_STRING and NOTES.
- QSLBatchInput is {destination, name, notes}; status, sentDate and qsoIds are backend-managed, so updateQSLBatch cannot change status.
- QSO updateQSO takes a full QSOInput; spread the existing QSO and override the qsl fields to persist QSL status.
- Shared shell components PageHeader, Panel, StatusChip, EmptyState, LoadingState and UtcClock live in src/frontend/src/components and are imported by every page.
- Biome noArrayIndexKey rejects index keys; precompute id arrays and key by id. noLabelWithoutControl flags a control inside a label; use a sibling label with htmlFor.
- ARRL January 2026 current DXCC list is exactly 340 entities; Spratly Is. (code 247) is easy to drop when parsing the (1)-prefixed line.
