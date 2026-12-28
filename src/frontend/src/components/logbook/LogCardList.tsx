import type { QSO } from "@/backend";
import { QslChip } from "@/components/logbook/QslChip";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

interface LogCardListProps {
  qsos: QSO[];
  onEdit: (qso: QSO) => void;
  onDelete: (qso: QSO) => void;
}

/** Readable stacked contact cards for narrow screens. */
export function LogCardList({ qsos, onEdit, onDelete }: LogCardListProps) {
  return (
    <ul className="divide-y divide-border md:hidden" data-ocid="log.list">
      {qsos.map((qso, index) => (
        <li
          key={qso.id.toString()}
          data-ocid={`log.item.${index + 1}`}
          className="px-4 py-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="callsign text-base font-semibold text-foreground">
                  {qso.callSign}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {qso.band} · {qso.mode}
                  {qso.submode ? `/${qso.submode}` : ""}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[11px] tabular text-muted-foreground">
                {qso.date} {qso.time} UTC · RST {qso.rstSent}/{qso.rstReceived}
              </p>
              <p className="mt-0.5 truncate text-xs text-foreground/80">
                {qso.dxccEntityName ?? "Entity not set"}
                {qso.state ? ` · ${qso.state}` : ""}
              </p>
            </div>
            <QslChip status={qso.qslReceivedStatus} />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-ocid={`log.card_edit_button.${index + 1}`}
              onClick={() => onEdit(qso)}
              className="h-8 gap-1.5 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-ocid={`log.card_delete_button.${index + 1}`}
              onClick={() => onDelete(qso)}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
