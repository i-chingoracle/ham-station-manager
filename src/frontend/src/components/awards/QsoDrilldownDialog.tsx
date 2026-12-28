import type { QSO } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQSOs } from "@/hooks/useQueries";
import { ListChecks } from "lucide-react";

interface QsoDrilldownDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  qsoIds: bigint[];
}

/** Read-only list of the contacts behind an award slot. */
export function QsoDrilldownDialog({
  open,
  onOpenChange,
  title,
  description,
  qsoIds,
}: QsoDrilldownDialogProps) {
  const { data: qsos, isLoading } = useQSOs();
  const idSet = new Set(qsoIds.map((id) => id.toString()));
  const matches: QSO[] = (qsos ?? []).filter((q) => idSet.has(q.id.toString()));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl border-border bg-card"
        data-ocid="awards.drilldown.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {description ??
              `${matches.length} matching contact${matches.length === 1 ? "" : "s"}`}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto rounded-md border border-border">
          {isLoading ? (
            <LoadingState rows={4} data-ocid="awards.drilldown.loading_state" />
          ) : matches.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title="No contacts found"
              description="The contacts behind this slot are no longer in the log."
              data-ocid="awards.drilldown.empty_state"
            />
          ) : (
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/60 backdrop-blur">
                <tr className="text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Call</th>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">UTC</th>
                  <th className="px-3 py-2 font-medium">Band</th>
                  <th className="px-3 py-2 font-medium">Mode</th>
                  <th className="px-3 py-2 font-medium">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {matches.map((q, i) => (
                  <tr
                    key={q.id.toString()}
                    className="log-row"
                    data-ocid={`awards.drilldown.row.${i + 1}`}
                  >
                    <td className="callsign px-3 py-2 text-foreground">
                      {q.callSign}
                    </td>
                    <td className="px-3 py-2 tabular text-muted-foreground">
                      {q.date}
                    </td>
                    <td className="px-3 py-2 tabular text-muted-foreground">
                      {q.time}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {q.band}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {q.mode}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {q.state ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            data-ocid="awards.drilldown.close_button"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
