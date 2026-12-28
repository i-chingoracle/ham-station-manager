import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { ContestTemplateTable } from "@/components/migration/ContestTemplateTable";
import {
  type MigrationStep,
  MigrationSteps,
} from "@/components/migration/MigrationSteps";
import {
  type PlatformLimit,
  PlatformLimits,
} from "@/components/migration/PlatformLimits";
import { useDxccSource } from "@/hooks/useQueries";
import { DXCC_SOURCE } from "@/lib/dxcc";
import {
  Archive,
  BookOpen,
  Database,
  Download,
  FileUp,
  HardDrive,
  KeyRound,
  ListChecks,
  Lock,
  Server,
  ShieldCheck,
  Upload,
} from "lucide-react";

const STEPS: MigrationStep[] = [
  {
    id: "export-legacy",
    title: "Export from your legacy logger",
    summary: "Produce an ADIF 3.1.4 file from your current logging software.",
    detail:
      "In your old program, choose Export → ADIF and save the whole log, not a filtered view. Keep the original file untouched as a fallback until the import is verified.",
    where: "Your legacy logging software",
    icon: FileUp,
  },
  {
    id: "import-adif",
    title: "Import the ADIF file",
    summary:
      "Load the file into the Logbook and review the preview before anything is written.",
    detail:
      "The importer parses every record, shows a preview with record-level errors, and flags duplicates. Unrecognized ADIF fields are preserved rather than dropped, and nothing is silently overwritten — you confirm each batch.",
    where: "Logbook → Import ADIF",
    icon: Upload,
  },
  {
    id: "review-duplicates",
    title: "Review duplicates and inferred values",
    summary: "Confirm inferred DXCC entities and resolve duplicate contacts.",
    detail:
      "Suggested DXCC entities from call-sign prefixes are shown for confirmation, never stored silently. Duplicate contacts are listed for you to keep or skip so the log stays accurate.",
    where: "Logbook → Import review",
    icon: ListChecks,
  },
  {
    id: "backup",
    title: "Take a full station backup",
    summary:
      "Save a complete backup of logs, profiles, inventory, award credits and QSL batches.",
    detail:
      "The full station backup is the complete record — it captures everything the app stores, not just contacts. Store it somewhere you control and keep it current after large imports.",
    where: "Settings → Backup",
    icon: Archive,
  },
  {
    id: "restore",
    title: "Restore when you move machines",
    summary: "Bring a full backup back into a fresh station on any device.",
    detail:
      "Restore reads a station backup and rebuilds logs, profiles, inventory, award credits and QSL batches. Restore is the way to move a complete station; ADIF alone does not carry that context.",
    where: "Settings → Restore",
    icon: Database,
  },
  {
    id: "export",
    title: "Export ADIF for portability",
    summary:
      "Export your full log or a filtered subset in ADIF 3.1.4 at any time.",
    detail:
      "ADIF is the portable log format — use it to move contacts to another logger or share a subset. It is not a substitute for the full station backup, which is the complete record.",
    where: "Logbook → Export ADIF",
    icon: Download,
  },
];

const LIMITS: PlatformLimit[] = [
  {
    id: "private",
    title: "Private by default",
    body: "Your log, profile and exports are tied to your Internet Identity. There are no public URLs for logs, profiles or exports.",
    icon: Lock,
    tone: "fact",
  },
  {
    id: "ownership",
    title: "You own the records",
    body: "Contacts, backups and exports are yours. Take a full station backup whenever you want a copy you control.",
    icon: KeyRound,
    tone: "fact",
  },
  {
    id: "adif-vs-backup",
    title: "ADIF is not a full backup",
    body: "ADIF carries contacts. The full station backup also carries profiles, inventory, award credits and QSL batches — keep both.",
    icon: ShieldCheck,
    tone: "limit",
  },
  {
    id: "no-sync",
    title: "No direct LoTW or eQSL sync",
    body: "QSL status is tracked in the app and moved by ADIF. There is no direct upload to LoTW or eQSL from here.",
    icon: Server,
    tone: "limit",
  },
  {
    id: "single-operator",
    title: "One operator per station",
    body: "Each station belongs to a single operator identity. Shared multi-operator station accounts are not supported.",
    icon: HardDrive,
    tone: "limit",
  },
  {
    id: "costs",
    title: "Hosting costs are separate",
    body: "Hosting, storage and platform costs are separate from the app's core features — the logbook itself needs no subscription or paid integration.",
    icon: Server,
    tone: "fact",
  },
];

export function MigrationGuidePage() {
  const { data: dxccSource } = useDxccSource();
  const source = dxccSource ?? DXCC_SOURCE;

  return (
    <div
      className="mx-auto max-w-4xl p-4 sm:p-6 animate-fade-up"
      data-ocid="migration.page"
    >
      <PageHeader
        title="Migration Guide"
        icon={BookOpen}
        subtitle="Move your log in and out of Hamshack OS without losing a record"
      />

      <Panel
        className="mt-6"
        label="Runbook"
        action={
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {STEPS.length} steps
          </span>
        }
        data-ocid="migration.runbook.panel"
      >
        <MigrationSteps steps={STEPS} />
      </Panel>

      <Panel
        className="mt-6"
        label="Supported contest templates"
        action={
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Cabrillo 3.0
          </span>
        }
        data-ocid="migration.templates.panel"
      >
        <ContestTemplateTable />
        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          Contest sessions export Cabrillo for review and download only — the
          app never submits a log on your behalf.
        </p>
      </Panel>

      <Panel
        className="mt-6"
        label="Platform limits & ownership"
        data-ocid="migration.limits.panel"
      >
        <PlatformLimits limits={LIMITS} />
      </Panel>

      <Panel
        className="mt-6"
        label="Reference data"
        data-ocid="migration.reference.panel"
      >
        <div className="flex flex-col gap-2 px-4 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            DXCC entities are bundled from{" "}
            <span className="text-foreground">{source.sourceName}</span>.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Revision {source.revisionDate}
          </p>
        </div>
      </Panel>
    </div>
  );
}
