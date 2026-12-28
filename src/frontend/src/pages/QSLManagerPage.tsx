import { BatchStatus } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatusChip, type StatusKind } from "@/components/StatusChip";
import { BatchComposer } from "@/components/qsl/BatchComposer";
import { BatchDetail } from "@/components/qsl/BatchDetail";
import { QslContactTable } from "@/components/qsl/QslContactTable";
import { Button } from "@/components/ui/button";
import { useQSLBatches, useQSOs } from "@/hooks/useQueries";
import { formatUtcDate } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import { Mail, Plus } from "lucide-react";
import { useMemo, useState } from "react";

export const BATCH_STATUS_CHIP: Record<BatchStatus, StatusKind> = {
  [BatchStatus.Draft]: "missing",
  [BatchStatus.Ready]: "worked",
  [BatchStatus.Sent]: "credited",
  [BatchStatus.Received]: "confirmed",
};

export function QSLManagerPage() {
  const batchesQuery = useQSLBatches();
  const qsosQuery = useQSOs(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  const batches = useMemo(() => batchesQuery.data ?? [], [batchesQuery.data]);
  const qsos = useMemo(() => qsosQuery.data ?? [], [qsosQuery.data]);

  const selected = useMemo(
    () => batches.find((b) => b.id.toString() === selectedId) ?? null,
    [batches, selectedId],
  );

  const sorted = useMemo(
    () =>
      [...batches].sort((a, b) =>
        a.createdDate < b.createdDate
          ? 1
          : a.createdDate > b.createdDate
            ? -1
            : 0,
      ),
    [batches],
  );

  const sentCount = batches.filter((b) => b.status === BatchStatus.Sent).length;
  const pendingCount = batches.length - sentCount;

  return (
    <div className="p-4 sm:p-6" data-ocid="qsl.page">
      <PageHeader
        title="QSL"
        icon={Mail}
        subtitle="Track QSL sent and received per contact, and manage named bureau batches."
        actions={
          <Button
            type="button"
            data-ocid="qsl.open_modal_button"
            onClick={() => setComposerOpen(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" /> New batch
          </Button>
        }
      />

      <div className="mt-5 grid grid-cols-3 gap-3">
        <Panel inset className="px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Batches
          </p>
          <p className="mt-1 font-display text-2xl tabular text-foreground">
            {batches.length}
          </p>
        </Panel>
        <Panel inset className="px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Pending
          </p>
          <p className="mt-1 font-display text-2xl tabular text-amber">
            {pendingCount}
          </p>
        </Panel>
        <Panel inset className="px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Sent
          </p>
          <p className="mt-1 font-display text-2xl tabular text-signal">
            {sentCount}
          </p>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <Panel label="Bureau batches" data-ocid="qsl.batches.panel">
          {batchesQuery.isLoading ? (
            <LoadingState rows={4} />
          ) : sorted.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="No batches yet"
              description="Group contacts into a named bureau batch to print and send them together."
              data-ocid="qsl.batches.empty_state"
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setComposerOpen(true)}
                >
                  Create a batch
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border" data-ocid="qsl.batches.list">
              {sorted.map((batch, index) => {
                const active = batch.id.toString() === selectedId;
                return (
                  <li key={batch.id.toString()}>
                    <button
                      type="button"
                      data-ocid={`qsl.batch.item.${index + 1}`}
                      onClick={() => setSelectedId(batch.id.toString())}
                      className={cn(
                        "log-row flex w-full flex-col gap-1.5 px-4 py-3 text-left",
                        active && "bg-muted/60",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-sm font-semibold text-foreground">
                          {batch.name}
                        </span>
                        <StatusChip
                          status={BATCH_STATUS_CHIP[batch.status]}
                          label={batch.status}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="truncate">
                          {batch.destination || "No destination"}
                        </span>
                        <span className="shrink-0 font-mono tabular">
                          {batch.qsoIds.length} QSO
                          {batch.qsoIds.length === 1 ? "" : "s"}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {batch.sentDate
                          ? `Sent ${formatUtcDate(batch.sentDate)}`
                          : `Created ${formatUtcDate(batch.createdDate)}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <div className="min-w-0 space-y-5">
          {selected ? (
            <BatchDetail
              key={selected.id.toString()}
              batch={selected}
              qsos={qsos}
              onDeleted={() => setSelectedId(null)}
            />
          ) : (
            <Panel label="Batch detail">
              <EmptyState
                icon={Mail}
                title="Select a batch"
                description="Choose a bureau batch on the left to add contacts, print its list, or mark it sent."
                data-ocid="qsl.detail.empty_state"
              />
            </Panel>
          )}

          <QslContactTable qsos={qsos} isLoading={qsosQuery.isLoading} />
        </div>
      </div>

      <BatchComposer
        open={composerOpen}
        onOpenChange={setComposerOpen}
        onCreated={(id) => setSelectedId(id.toString())}
      />
    </div>
  );
}
