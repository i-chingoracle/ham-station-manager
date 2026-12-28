import type { BackupPayload, RestoreResult } from "@/backend";
import { Button } from "@/components/ui/button";
import { useExportBackup, useRestoreBackup } from "@/hooks/useQueries";
import { downloadBackup, readBackup } from "@/lib/backup";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const COLLECTION_LABELS: Array<{ key: keyof RestoreResult; label: string }> = [
  { key: "qsos", label: "Contacts" },
  { key: "inventory", label: "Equipment" },
  { key: "awardCredits", label: "Award credits" },
  { key: "qslBatches", label: "QSL batches" },
  { key: "contestSessions", label: "Contest sessions" },
];

function formatCount(value: bigint): string {
  return value.toString();
}

/**
 * Full station backup and restore. Export downloads one JSON file covering
 * logs, profile, inventory, award credits and QSL batches; restore reads a
 * backup file and reports what was recovered.
 */
export function BackupRestore() {
  const exportBackup = useExportBackup();
  const restoreBackup = useRestoreBackup();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [readErrors, setReadErrors] = useState<string[]>([]);
  const [pendingPayload, setPendingPayload] = useState<BackupPayload | null>(
    null,
  );
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState<RestoreResult | null>(null);

  const handleExport = () => {
    exportBackup.mutate(undefined, {
      onSuccess: (payload) => {
        downloadBackup(payload);
        toast.success("Backup downloaded.");
      },
      onError: () => toast.error("Could not build the backup. Please retry."),
    });
  };

  const handleFile = async (file: File) => {
    setResult(null);
    setPendingPayload(null);
    setReadErrors([]);
    setFileName(file.name);
    const text = await file.text();
    const { payload, errors } = readBackup(text);
    if (!payload) {
      setReadErrors(errors);
      return;
    }
    setPendingPayload(payload);
  };

  const handleRestore = () => {
    if (!pendingPayload) return;
    restoreBackup.mutate(pendingPayload, {
      onSuccess: (res) => {
        setResult(res);
        setPendingPayload(null);
        setFileName("");
        if (fileInputRef.current) fileInputRef.current.value = "";
        toast.success("Backup restored.");
      },
      onError: () => toast.error("Restore failed. The station is unchanged."),
    });
  };

  const reset = () => {
    setPendingPayload(null);
    setReadErrors([]);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-6 p-4">
      <div className="space-y-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Export
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            One JSON file with every station record — logs, profile, inventory,
            award credits, QSL batches and contest data.
          </p>
        </div>
        <Button
          type="button"
          data-ocid="settings.backup.export_button"
          onClick={handleExport}
          disabled={exportBackup.isPending}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {exportBackup.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Preparing…
            </>
          ) : (
            <>
              <Download className="h-4 w-4" /> Download full backup
            </>
          )}
        </Button>
      </div>

      <div className="dial-divider space-y-3 pt-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Restore
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Load a backup file to recover the station. Review the summary before
            it replaces current records.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          data-ocid="settings.backup.upload_button"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          data-ocid="settings.backup.choose_file_button"
          onClick={() => fileInputRef.current?.click()}
          className="gap-2 border-border"
        >
          <Upload className="h-4 w-4" /> Choose backup file
        </Button>

        {fileName ? (
          <p className="font-mono text-xs text-muted-foreground">{fileName}</p>
        ) : null}

        {readErrors.length > 0 ? (
          <div
            data-ocid="settings.backup.error_state"
            className="rounded-md border border-destructive/40 bg-destructive/10 p-3"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-destructive">
              <AlertTriangle className="h-4 w-4" /> This file cannot be restored
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
              {readErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {pendingPayload ? (
          <div
            data-ocid="settings.backup.confirm_panel"
            className="rounded-md border border-primary/30 bg-primary/5 p-3"
          >
            <p className="text-xs text-foreground">
              Ready to restore{" "}
              <span className="font-mono text-amber">
                {pendingPayload.qsos.length}
              </span>{" "}
              contacts and all related records. This replaces current station
              data.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                data-ocid="settings.backup.confirm_button"
                onClick={handleRestore}
                disabled={restoreBackup.isPending}
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {restoreBackup.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Restoring…
                  </>
                ) : (
                  "Restore this backup"
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                data-ocid="settings.backup.cancel_button"
                onClick={reset}
                disabled={restoreBackup.isPending}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {result ? (
          <div
            data-ocid="settings.backup.success_state"
            className="rounded-md border border-accent/40 bg-accent/10 p-3"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-signal">
              <CheckCircle2 className="h-4 w-4" /> Restore complete
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
              {COLLECTION_LABELS.map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-baseline justify-between gap-2"
                >
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="tabular font-mono text-sm text-foreground">
                    {formatCount(result[key])}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>
    </div>
  );
}
