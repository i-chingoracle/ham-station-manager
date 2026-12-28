import type { QSO } from "@/backend";
import { QslChip } from "@/components/logbook/QslChip";
import type { SortDir, SortKey } from "@/components/logbook/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";

interface LogTableProps {
  qsos: QSO[];
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  onEdit: (qso: QSO) => void;
  onDelete: (qso: QSO) => void;
}

const COLUMNS: Array<{
  key: SortKey | null;
  label: string;
  className: string;
}> = [
  { key: "date", label: "UTC Date", className: "w-[6.5rem]" },
  { key: null, label: "Time", className: "w-[3.5rem]" },
  { key: "callSign", label: "Call", className: "w-[7rem]" },
  { key: "band", label: "Band", className: "w-[3.5rem]" },
  { key: "mode", label: "Mode", className: "w-[4.5rem]" },
  { key: null, label: "RST", className: "w-[4.5rem]" },
  { key: "dxcc", label: "DXCC", className: "min-w-[8rem]" },
  { key: null, label: "QSL", className: "w-[5.5rem]" },
  { key: null, label: "", className: "w-[5rem]" },
];

function SortHeader({
  label,
  sortKey,
  activeKey,
  dir,
  onSort,
  className,
}: {
  label: string;
  sortKey: SortKey | null;
  activeKey: SortKey;
  dir: SortDir;
  onSort: (key: SortKey) => void;
  className: string;
}) {
  if (!sortKey) {
    return (
      <th
        scope="col"
        className={cn(
          "px-2 py-2 text-left font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground",
          className,
        )}
      >
        {label}
      </th>
    );
  }
  const active = sortKey === activeKey;
  return (
    <th
      scope="col"
      className={cn("px-2 py-2 text-left", className)}
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        data-ocid={`log.sort_${sortKey}_button`}
        className={cn(
          "inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-widest transition-colors",
          active
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        {label}
        {active ? (
          dir === "asc" ? (
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          )
        ) : null}
      </button>
    </th>
  );
}

/**
 * Dense log table for desktop. Rows are keyboard-focusable and open the editor
 * on Enter; the mobile card list is rendered separately by the page.
 */
export function LogTable({
  qsos,
  sortKey,
  sortDir,
  onSort,
  onEdit,
  onDelete,
}: LogTableProps) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-collapse text-sm" data-ocid="log.table">
        <thead className="sticky top-0 z-10 bg-card">
          <tr className="border-b border-border">
            {COLUMNS.map((col) => (
              <SortHeader
                key={col.label || "actions"}
                label={col.label}
                sortKey={col.key}
                activeKey={sortKey}
                dir={sortDir}
                onSort={onSort}
                className={col.className}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {qsos.map((qso, index) => (
            <tr
              key={qso.id.toString()}
              data-ocid={`log.row.${index + 1}`}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onEdit(qso);
                }
              }}
              className="log-row group cursor-pointer border-b border-border/60 outline-none"
              onClick={() => onEdit(qso)}
            >
              <td className="px-2 py-1.5 font-mono text-xs tabular text-foreground/90">
                {qso.date}
              </td>
              <td className="px-2 py-1.5 font-mono text-xs tabular text-muted-foreground">
                {qso.time}
              </td>
              <td className="px-2 py-1.5">
                <span className="callsign text-sm font-medium text-foreground">
                  {qso.callSign}
                </span>
              </td>
              <td className="px-2 py-1.5 font-mono text-xs text-foreground/80">
                {qso.band}
              </td>
              <td className="px-2 py-1.5 font-mono text-xs text-foreground/80">
                {qso.mode}
                {qso.submode ? (
                  <span className="text-muted-foreground">/{qso.submode}</span>
                ) : null}
              </td>
              <td className="px-2 py-1.5 font-mono text-xs tabular text-muted-foreground">
                {qso.rstSent}/{qso.rstReceived}
              </td>
              <td className="max-w-[14rem] truncate px-2 py-1.5 text-xs text-foreground/80">
                {qso.dxccEntityName ?? "—"}
              </td>
              <td className="px-2 py-1.5">
                <QslChip status={qso.qslReceivedStatus} />
              </td>
              <td className="px-2 py-1.5">
                <div className="flex items-center justify-end gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit contact with ${qso.callSign}`}
                    data-ocid={`log.edit_button.${index + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(qso);
                    }}
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete contact with ${qso.callSign}`}
                    data-ocid={`log.delete_button.${index + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(qso);
                    }}
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
