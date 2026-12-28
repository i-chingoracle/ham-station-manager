import type { AdifImportPreview, AdifImportResult } from "@/backend";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  useImportAdif,
  usePreviewAdifImport,
  useQSOs,
} from "@/hooks/useQueries";
import { findDuplicates, parsedToQSOInput } from "@/lib/adif";
import { cn } from "@/lib/utils";
import { CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface AdifImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Rebuild ADIF text from the previewed records the operator chose to import.
 * The backend re-parses `<TAG:len>value` pairs identically, so this preserves
 * every field (including unrecognized tags) for the selected records only.
 */
function recordsToAdif(records: AdifImportPreview["records"]): string {
  return records
    .map((rec) =>
      rec.fields
        .map(([tag, value]) => `<${tag}:${value.length}>${value}`)
        .join(" "),
    )
    .join("\n<EOR>\n");
}

/**
 * ADIF 3.1.4 import: paste or load a file, preview every parsed record with its
 * per-record errors, review duplicates, then import. Existing contacts are never
 * overwritten — each detected duplicate is an explicit per-record choice.
 */
export function AdifImportDialog({
  open,
  onOpenChange,
}: AdifImportDialogProps) {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<AdifImportPreview | null>(null);
  // Per-duplicate decision keyed by record index: true = import, false = skip.
  const [duplicateDecisions, setDuplicateDecisions] = useState<
    Record<number, boolean>
  >({});
  const [result, setResult] = useState<AdifImportResult | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const previewMutation = usePreviewAdifImport();
  const importMutation = useImportAdif();
  const { data: existing } = useQSOs(null);

  const duplicateIndexes = useMemo(() => {
    if (!preview) return new Set<number>();
    const inputs = preview.records.map((r) => parsedToQSOInput(r));
    return findDuplicates(inputs, existing ?? []);
  }, [preview, existing]);

  const reset = () => {
    setText("");
    setPreview(null);
    setResult(null);
    setFileName(null);
    setDuplicateDecisions({});
  };

  const handleClose = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const content = await file.text();
    setText(content);
    setFileName(file.name);
    setPreview(null);
    setResult(null);
    setDuplicateDecisions({});
  };

  const handlePreview = () => {
    if (!text.trim()) return;
    previewMutation.mutate(text, {
      onSuccess: (data) => {
        setPreview(data);
        setResult(null);
        setDuplicateDecisions({});
      },
      onError: (err) => toast.error(err.message || "Could not parse the file"),
    });
  };

  const handleImport = () => {
    if (!preview) return;
    // Keep every non-duplicate record; include a duplicate only when the
    // operator explicitly chose to import it. Skipped duplicates are dropped
    // from the text so the backend never writes them.
    const selected = preview.records.filter(
      (_rec, index) =>
        !duplicateIndexes.has(index) || duplicateDecisions[index] === true,
    );
    if (selected.length === 0) {
      toast.error("Nothing to import — every record was skipped.");
      return;
    }
    importMutation.mutate(
      { text: recordsToAdif(selected), skipDuplicates: false },
      {
        onSuccess: (data) => {
          setResult(data);
          toast.success(
            `Imported ${data.imported.toString()} contact${
              data.imported === BigInt(1) ? "" : "s"
            }`,
          );
        },
        onError: (err) => toast.error(err.message || "Import failed"),
      },
    );
  };

  const validCount = preview
    ? Number(preview.totalRecords - preview.errorCount)
    : 0;

  const importCount = preview
    ? preview.records.filter(
        (_rec, index) =>
          !duplicateIndexes.has(index) || duplicateDecisions[index] === true,
      ).length
    : 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        data-ocid="log.import_dialog"
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle className="font-display">Import ADIF</DialogTitle>
          <DialogDescription>
            Paste ADIF 3.1.4 text or load an .adi file. Every record is
            previewed before anything is written, and existing contacts are
            never overwritten.
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="flex flex-col gap-3" data-ocid="log.import_success">
            <div className="flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-accent">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Import complete
            </div>
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="panel-inset rounded-md px-2 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Imported
                </dt>
                <dd className="mt-1 font-display text-xl text-foreground">
                  {result.imported.toString()}
                </dd>
              </div>
              <div className="panel-inset rounded-md px-2 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Skipped dupes
                </dt>
                <dd className="mt-1 font-display text-xl text-foreground">
                  {result.skippedDuplicates.toString()}
                </dd>
              </div>
              <div className="panel-inset rounded-md px-2 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Errors
                </dt>
                <dd className="mt-1 font-display text-xl text-foreground">
                  {result.errors.length}
                </dd>
              </div>
            </dl>
            {result.errors.length > 0 ? (
              <ul className="max-h-32 overflow-y-auto rounded-md border border-border bg-muted/20 p-2 text-xs text-destructive">
                {result.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                data-ocid="log.import_again_button"
                onClick={reset}
                className="h-8 text-xs"
              >
                Import another file
              </Button>
              <Button
                type="button"
                data-ocid="log.import_done_button"
                onClick={() => handleClose(false)}
                className="h-8 text-xs"
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="adif-file"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/20 px-3 py-4 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                {fileName ?? "Choose an .adi file"}
                <input
                  id="adif-file"
                  type="file"
                  accept=".adi,.adif,text/plain"
                  data-ocid="log.import_file_input"
                  className="sr-only"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                />
              </label>
              <Textarea
                data-ocid="log.import_textarea"
                aria-label="ADIF text"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setPreview(null);
                }}
                placeholder="<ADIF_VER:5>3.1.4 … <EOH> … <EOR>"
                rows={5}
                className="min-h-[6rem] resize-y border-border bg-muted/30 font-mono text-xs focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40"
              />
            </div>

            {preview ? (
              <div
                className="flex flex-col gap-2"
                data-ocid="log.import_preview"
              >
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  <span>{preview.totalRecords.toString()} records</span>
                  <span className="text-accent">{validCount} valid</span>
                  <span className="text-destructive">
                    {preview.errorCount.toString()} with errors
                  </span>
                  <span className="text-warning">
                    {duplicateIndexes.size} duplicates
                  </span>
                </div>
                <ul className="max-h-56 divide-y divide-border overflow-y-auto rounded-md border border-border">
                  {preview.records.map((rec, index) => {
                    const call =
                      rec.fields.find(([t]) => t === "CALL")?.[1] ?? "—";
                    const date =
                      rec.fields.find(([t]) => t === "QSO_DATE")?.[1] ?? "";
                    const band =
                      rec.fields.find(([t]) => t === "BAND")?.[1] ?? "";
                    const mode =
                      rec.fields.find(([t]) => t === "MODE")?.[1] ?? "";
                    const isDup = duplicateIndexes.has(index);
                    const hasError = rec.errors.length > 0;
                    return (
                      <li
                        key={`${call}-${date}-${band}-${mode}-${rec.fields.length}`}
                        data-ocid={`log.import_record.${index + 1}`}
                        className="flex items-start justify-between gap-3 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="callsign text-sm text-foreground">
                            {call}
                            <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                              {date} {band} {mode}
                            </span>
                          </p>
                          {hasError ? (
                            <p className="mt-0.5 text-[11px] text-destructive">
                              {rec.errors.join("; ")}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {isDup ? (
                            <div
                              className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-warning"
                              title="Choose whether to import this duplicate"
                            >
                              <Checkbox
                                data-ocid={`log.import_duplicate_toggle.${index + 1}`}
                                aria-label={`Import duplicate ${call} on ${date}`}
                                checked={duplicateDecisions[index] === true}
                                onCheckedChange={(v) =>
                                  setDuplicateDecisions((d) => ({
                                    ...d,
                                    [index]: v === true,
                                  }))
                                }
                                className="h-3 w-3"
                              />
                              {duplicateDecisions[index] === true
                                ? "Import"
                                : "Skip"}
                            </div>
                          ) : null}
                          {hasError ? (
                            <span className="font-mono text-[9px] uppercase tracking-wider text-destructive">
                              Error
                            </span>
                          ) : (
                            <span className="font-mono text-[9px] uppercase tracking-wider text-accent">
                              OK
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-xs text-muted-foreground">
                  {duplicateIndexes.size > 0
                    ? "Each duplicate is your choice — toggle Import or Skip per record. Existing contacts are never overwritten."
                    : "No duplicates detected. Every valid record will be imported."}
                </p>
              </div>
            ) : null}

            <DialogFooter className={cn("gap-2")}>
              <Button
                type="button"
                variant="outline"
                data-ocid="log.import_preview_button"
                onClick={handlePreview}
                disabled={!text.trim() || previewMutation.isPending}
                className="h-8 text-xs"
              >
                {previewMutation.isPending ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Preview
              </Button>
              <Button
                type="button"
                data-ocid="log.import_confirm_button"
                onClick={handleImport}
                disabled={
                  !preview || importMutation.isPending || importCount === 0
                }
                className="h-8 text-xs"
              >
                {importMutation.isPending ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Import {importCount > 0 ? `${importCount} records` : ""}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
