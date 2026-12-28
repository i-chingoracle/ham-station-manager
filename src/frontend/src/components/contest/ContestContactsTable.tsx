import type { ContestQSO } from "@/backend";
import { Button } from "@/components/ui/button";
import type { ContestTemplate } from "@/lib/cabrillo";
import { Trash2 } from "lucide-react";

interface ContestContactsTableProps {
  template: ContestTemplate;
  contacts: ContestQSO[];
  duplicateIds: Set<string>;
  onDelete: (id: bigint) => void;
  isDeleting: boolean;
}

/** Dense contact log for one contest session, newest first. */
export function ContestContactsTable({
  template,
  contacts,
  duplicateIds,
  onDelete,
  isDeleting,
}: ContestContactsTableProps) {
  const rows = [...contacts].sort((a, b) => (a.id > b.id ? -1 : 1));

  return (
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-[720px] text-sm"
        data-ocid="contest.contacts.table"
      >
        <thead>
          <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <th className="px-3 py-2 font-medium">Time</th>
            <th className="px-3 py-2 font-medium">Call</th>
            <th className="px-3 py-2 font-medium">Band</th>
            <th className="px-3 py-2 font-medium">Mode</th>
            {template.serialSent ? (
              <th className="px-3 py-2 text-right font-medium">Sent</th>
            ) : null}
            <th className="px-3 py-2 font-medium">Exchange sent</th>
            {template.serialReceived ? (
              <th className="px-3 py-2 text-right font-medium">Rcvd</th>
            ) : null}
            <th className="px-3 py-2 font-medium">Exchange received</th>
            <th className="px-3 py-2 text-right font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((qso, index) => {
            const isDup = duplicateIds.has(qso.id.toString());
            return (
              <tr
                key={qso.id.toString()}
                className="log-row"
                data-ocid={`contest.contacts.row.${index + 1}`}
              >
                <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-muted-foreground tabular">
                  {qso.date} {qso.time}
                </td>
                <td className="px-3 py-2">
                  <span className="callsign font-medium text-foreground">
                    {qso.callSign}
                  </span>
                  {isDup ? (
                    <span
                      className="ml-2 rounded border border-warning/40 px-1 py-0.5 font-mono text-[9px] uppercase tracking-wider text-warning"
                      data-ocid={`contest.contacts.duplicate.${index + 1}`}
                    >
                      Dup
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-2 font-mono text-xs text-foreground/80">
                  {qso.band}
                </td>
                <td className="px-3 py-2 font-mono text-xs text-foreground/80">
                  {qso.mode}
                </td>
                {template.serialSent ? (
                  <td className="px-3 py-2 text-right font-mono text-xs tabular text-muted-foreground">
                    {qso.serialSent.toString()}
                  </td>
                ) : null}
                <td className="px-3 py-2 text-xs text-foreground/80">
                  {qso.exchangeSent || "—"}
                </td>
                {template.serialReceived ? (
                  <td className="px-3 py-2 text-right font-mono text-xs tabular text-muted-foreground">
                    {qso.serialReceived.toString()}
                  </td>
                ) : null}
                <td className="px-3 py-2 text-xs text-foreground/80">
                  {qso.exchangeReceived || "—"}
                </td>
                <td className="px-3 py-2 text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    aria-label={`Delete contact with ${qso.callSign}`}
                    onClick={() => onDelete(qso.id)}
                    disabled={isDeleting}
                    data-ocid={`contest.contacts.delete_button.${index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
