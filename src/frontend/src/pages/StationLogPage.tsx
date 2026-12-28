import type { QSO, QSOInput } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { UtcClock } from "@/components/UtcClock";
import { AdifImportDialog } from "@/components/logbook/AdifImportDialog";
import { LogCardList } from "@/components/logbook/LogCardList";
import { LogFilters } from "@/components/logbook/LogFilters";
import { LogTable } from "@/components/logbook/LogTable";
import { QsoEntryForm } from "@/components/logbook/QsoEntryForm";
import type { DraftErrors } from "@/components/logbook/QsoEntryForm";
import {
  EMPTY_FILTER,
  emptyDraft,
  isFilterActive,
  qsoToDraft,
  toBackendFilter,
} from "@/components/logbook/types";
import type {
  LogFilterState,
  QsoDraft,
  SortDir,
  SortKey,
} from "@/components/logbook/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  useCreateQSO,
  useDeleteQSO,
  useExportAdif,
  useQSOs,
  useUpdateQSO,
} from "@/hooks/useQueries";
import { suggestDxccEntity } from "@/lib/dxcc";
import { nowUtcDate, nowUtcTime } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Download,
  FileUp,
  Loader2,
  Plus,
  Radio,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Convert a validated draft into the backend input shape. */
function draftToInput(draft: QsoDraft): QSOInput {
  const freq = Number.parseFloat(draft.frequency);
  const dxcc = Number.parseInt(draft.dxccEntityCode, 10);
  return {
    callSign: draft.callSign.trim().toUpperCase(),
    date: draft.date,
    time: draft.time,
    band: draft.band,
    frequency: Number.isFinite(freq) && freq > 0 ? freq : undefined,
    mode: draft.mode,
    submode: draft.submode.trim() || undefined,
    rstSent: draft.rstSent.trim(),
    rstReceived: draft.rstReceived.trim(),
    dxccEntityCode: Number.isFinite(dxcc) ? BigInt(dxcc) : undefined,
    dxccEntityName: draft.dxccEntityName.trim() || undefined,
    state: draft.state.trim() || undefined,
    gridSquare: draft.gridSquare.trim() || undefined,
    contestExchangeSent: draft.contestExchangeSent.trim() || undefined,
    contestExchangeReceived: draft.contestExchangeReceived.trim() || undefined,
    qslSentStatus: draft.qslSentStatus,
    qslSentMethod: draft.qslSentMethod || undefined,
    qslSentDate: draft.qslSentDate || undefined,
    qslReceivedStatus: draft.qslReceivedStatus,
    qslReceivedMethod: draft.qslReceivedMethod || undefined,
    qslReceivedDate: draft.qslReceivedDate || undefined,
    lotwSent: draft.lotwSent,
    lotwReceived: draft.lotwReceived,
    notes: draft.notes.trim(),
    adifExtra: [],
  };
}

/** Validate the required dials; returns a map of field → message. */
function validateDraft(draft: QsoDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.callSign.trim()) errors.callSign = "Call sign is required";
  if (!draft.date) errors.date = "UTC date is required";
  if (!draft.time) errors.time = "UTC time is required";
  if (!draft.band) errors.band = "Band is required";
  if (!draft.mode) errors.mode = "Mode is required";
  if (draft.frequency.trim()) {
    const freq = Number.parseFloat(draft.frequency);
    if (!Number.isFinite(freq) || freq <= 0) {
      errors.frequency = "Enter a positive frequency in kHz";
    }
  }
  return errors;
}

/**
 * Read the drill-down filters the dashboard writes to the URL hash
 * (`#log?from=…&to=…&band=…&mode=…`) so the logbook opens pre-filtered.
 */
function filterFromHash(): LogFilterState {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf("?");
  if (queryIndex === -1) return EMPTY_FILTER;
  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  return {
    search: "",
    fromDate: params.get("from") ?? "",
    toDate: params.get("to") ?? "",
    band: params.get("band") ?? "",
    mode: params.get("mode") ?? "",
  };
}

/** Client-side free-text match over call sign, notes and DXCC entity. */
function matchesSearch(qso: QSO, term: string): boolean {
  const needle = term.trim().toLowerCase();
  if (!needle) return true;
  return (
    qso.callSign.toLowerCase().includes(needle) ||
    qso.notes.toLowerCase().includes(needle) ||
    (qso.dxccEntityName ?? "").toLowerCase().includes(needle)
  );
}

function compareQsos(a: QSO, b: QSO, key: SortKey): number {
  switch (key) {
    case "callSign":
      return a.callSign.localeCompare(b.callSign);
    case "band":
      return a.band.localeCompare(b.band);
    case "mode":
      return a.mode.localeCompare(b.mode);
    case "dxcc":
      return (a.dxccEntityName ?? "").localeCompare(b.dxccEntityName ?? "");
    default: {
      const aKey = `${a.date} ${a.time}`;
      const bKey = `${b.date} ${b.time}`;
      return aKey.localeCompare(bKey);
    }
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

/**
 * The station logbook: a keyboard-first entry form, a dense sortable table with
 * a readable mobile card list, search and filters, ADIF import/export, and full
 * create / read / update / delete of contacts.
 */
export function StationLogPage() {
  const [filter, setFilter] = useState<LogFilterState>(filterFromHash);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const [draft, setDraft] = useState<QsoDraft>(() =>
    emptyDraft(nowUtcDate(), nowUtcTime()),
  );
  const [errors, setErrors] = useState<DraftErrors>({});
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<QSO | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const callSignRef = useRef<HTMLInputElement | null>(null);

  // Consume the drill-down query once so a later manual visit to the logbook
  // does not silently re-apply stale filters.
  useEffect(() => {
    if (window.location.hash.includes("?")) {
      window.history.replaceState(null, "", "#log");
    }
  }, []);

  const backendFilter = toBackendFilter(filter);
  const {
    data: qsos,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQSOs(backendFilter);

  const createQSO = useCreateQSO();
  const updateQSO = useUpdateQSO();
  const deleteQSO = useDeleteQSO();
  const exportAdif = useExportAdif();

  const suggestion = useMemo(
    () => suggestDxccEntity(draft.callSign),
    [draft.callSign],
  );

  const visible = useMemo(() => {
    const list = (qsos ?? []).filter((q) => matchesSearch(q, filter.search));
    const sorted = [...list].sort((a, b) => compareQsos(a, b, sortKey));
    return sortDir === "asc" ? sorted : sorted.reverse();
  }, [qsos, filter.search, sortKey, sortDir]);

  const totalCount = qsos?.length ?? 0;
  const isEditing = editingId !== null;
  const isSaving = createQSO.isPending || updateQSO.isPending;

  // ── Draft handlers ──────────────────────────────────────────────────────────

  const patchDraft = (patch: Partial<QsoDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setSubmitError(null);
  };

  const useNow = () => {
    patchDraft({ date: nowUtcDate(), time: nowUtcTime() });
  };

  const applySuggestion = () => {
    if (!suggestion) return;
    patchDraft({
      dxccEntityCode: suggestion.code.toString(),
      dxccEntityName: suggestion.name,
    });
  };

  const resetDraft = () => {
    setDraft(emptyDraft(nowUtcDate(), nowUtcTime()));
    setErrors({});
    setEditingId(null);
    setSubmitError(null);
  };

  const startEdit = (qso: QSO) => {
    setDraft(qsoToDraft(qso));
    setEditingId(qso.id);
    setErrors({});
    setSubmitError(null);
    callSignRef.current?.focus();
  };

  const handleSubmit = () => {
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSubmitError("Fix the highlighted fields before saving.");
      return;
    }
    const input = draftToInput(draft);
    if (editingId !== null) {
      const id = editingId;
      updateQSO.mutate(
        { id, input },
        {
          onSuccess: () => {
            toast.success(`Updated ${input.callSign}`);
            resetDraft();
          },
          onError: (err) => setSubmitError(err.message || "Could not save"),
        },
      );
    } else {
      createQSO.mutate(input, {
        onSuccess: () => {
          toast.success(`Logged ${input.callSign}`);
          resetDraft();
        },
        onError: (err) => setSubmitError(err.message || "Could not save"),
      });
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    deleteQSO.mutate(target.id, {
      onSuccess: () => {
        toast.success(`Deleted ${target.callSign}`);
        if (editingId === target.id) resetDraft();
        setPendingDelete(null);
      },
      onError: (err) => {
        toast.error(err.message || "Could not delete");
        setPendingDelete(null);
      },
    });
  };

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  // ── Export ──────────────────────────────────────────────────────────────────

  const handleExport = (scope: "all" | "filtered") => {
    const useFilter = scope === "filtered";
    exportAdif.mutate(useFilter ? backendFilter : null, {
      onSuccess: (text) => {
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = useFilter ? "hamshack-filtered.adi" : "hamshack-log.adi";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success(
          useFilter ? "Exported filtered selection" : "Exported full log",
        );
      },
      onError: (err) => toast.error(err.message || "Export failed"),
    });
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  const filterActive = isFilterActive(filter);

  return (
    <div className="p-4 sm:p-6" data-ocid="log.page">
      <PageHeader
        title="Logbook"
        icon={Radio}
        status={<UtcClock />}
        subtitle="Dense, keyboard-first contact log with search, filters and ADIF import."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-ocid="log.import_button"
              onClick={() => setImportOpen(true)}
              className="h-8 gap-1.5 text-xs"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              Import ADIF
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-ocid="log.export_all_button"
              onClick={() => handleExport("all")}
              disabled={exportAdif.isPending || totalCount === 0}
              className="h-8 gap-1.5 text-xs"
            >
              {exportAdif.isPending ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Export all
            </Button>
            <Button
              type="button"
              size="sm"
              data-ocid="log.new_button"
              onClick={() => {
                resetDraft();
                callSignRef.current?.focus();
              }}
              className="h-8 gap-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New contact
            </Button>
          </>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Log table / cards */}
        <Panel
          className="min-w-0 overflow-hidden"
          label={isEditing ? "Editing contact" : "Contacts"}
          action={
            <div className="flex items-center gap-2">
              {filterActive ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  data-ocid="log.export_filtered_button"
                  onClick={() => handleExport("filtered")}
                  disabled={exportAdif.isPending || visible.length === 0}
                  className="h-7 gap-1 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  Export selection
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Refresh contacts"
                data-ocid="log.refresh_button"
                onClick={() => void refetch()}
                disabled={isFetching}
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", isFetching && "animate-spin")}
                  aria-hidden="true"
                />
              </Button>
            </div>
          }
        >
          <LogFilters
            value={filter}
            onChange={setFilter}
            resultCount={visible.length}
            totalCount={totalCount}
          />

          {isLoading ? (
            <LoadingState rows={8} data-ocid="log.loading_state" />
          ) : isError ? (
            <div
              data-ocid="log.error_state"
              className="flex flex-col items-center gap-3 px-6 py-12 text-center"
            >
              <AlertTriangle
                className="h-6 w-6 text-destructive"
                aria-hidden="true"
              />
              <p className="text-sm text-foreground">
                Could not load the logbook.
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-ocid="log.retry_button"
                onClick={() => void refetch()}
                className="h-8 text-xs"
              >
                Try again
              </Button>
            </div>
          ) : totalCount === 0 ? (
            <EmptyState
              icon={Radio}
              data-ocid="log.empty_state"
              title="No contacts logged yet"
              description="Log your first contact with the entry form, or import an existing ADIF log to bring your history across."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    data-ocid="log.empty_new_button"
                    onClick={() => callSignRef.current?.focus()}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Log a contact
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    data-ocid="log.empty_import_button"
                    onClick={() => setImportOpen(true)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Import ADIF
                  </Button>
                </div>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              data-ocid="log.no_results_state"
              title="No contacts match these filters"
              description="Adjust the search or date range, or clear the filters to see the whole log again."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-ocid="log.no_results_clear_button"
                  onClick={() => setFilter(EMPTY_FILTER)}
                  className="h-8 text-xs"
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <LogTable
                qsos={visible}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={handleSort}
                onEdit={startEdit}
                onDelete={setPendingDelete}
              />
              <LogCardList
                qsos={visible}
                onEdit={startEdit}
                onDelete={setPendingDelete}
              />
            </>
          )}
        </Panel>

        {/* Entry form */}
        <Panel
          className="h-fit xl:sticky xl:top-4"
          label={isEditing ? "Edit contact" : "New contact"}
          action={
            isEditing ? (
              <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                Editing
              </span>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                UTC
              </span>
            )
          }
        >
          <QsoEntryForm
            draft={draft}
            errors={errors}
            onChange={patchDraft}
            onSubmit={handleSubmit}
            onCancel={resetDraft}
            onUseNow={useNow}
            onApplySuggestion={applySuggestion}
            suggestion={suggestion}
            isEditing={isEditing}
            isPending={isSaving}
            submitError={submitError}
            callSignRef={callSignRef}
          />
        </Panel>
      </div>

      <AdifImportDialog open={importOpen} onOpenChange={setImportOpen} />

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent data-ocid="log.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete this contact?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `${pendingDelete.callSign} on ${pendingDelete.date} at ${pendingDelete.time} UTC will be permanently removed from the log. This cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="log.delete_cancel_button"
              className="h-8 text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="log.delete_confirm_button"
              onClick={confirmDelete}
              className="h-8 bg-destructive text-xs text-destructive-foreground hover:bg-destructive/90"
            >
              Delete contact
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
