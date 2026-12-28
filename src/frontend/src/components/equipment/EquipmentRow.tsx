import type { EquipmentItem } from "@/backend";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react";
import {
  CATEGORY_ICON,
  CATEGORY_LABEL,
  CONDITION_CLASS,
  CONDITION_LABEL,
} from "./equipmentMeta";

interface EquipmentRowProps {
  item: EquipmentItem;
  index: number;
  onEdit: (item: EquipmentItem) => void;
  onToggleArchive: (item: EquipmentItem) => void;
  onDelete: (item: EquipmentItem) => void;
  busy: boolean;
}

function formatPurchaseDate(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** One equipment record as an instrument-panel row. */
export function EquipmentRow({
  item,
  index,
  onEdit,
  onToggleArchive,
  onDelete,
  busy,
}: EquipmentRowProps) {
  const Icon = CATEGORY_ICON[item.category];
  const position = index + 1;

  return (
    <div
      data-ocid={`equipment.item.${position}`}
      className={cn(
        "log-row flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center",
        item.archived && "opacity-70",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40">
          <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-display text-sm font-semibold text-foreground">
              {item.model}
            </p>
            <span className="rounded-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {CATEGORY_LABEL[item.category]}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
                CONDITION_CLASS[item.condition],
              )}
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-current"
                aria-hidden="true"
              />
              {CONDITION_LABEL[item.condition]}
            </span>
            {item.archived ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <Archive className="h-3 w-3" strokeWidth={1.5} />
                Archived
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="font-mono">
              S/N{" "}
              <span className="text-foreground/80">
                {item.serialNumber || "—"}
              </span>
            </span>
            <span className="font-mono">
              Bought{" "}
              <span className="text-foreground/80">
                {formatPurchaseDate(item.purchaseDate)}
              </span>
            </span>
          </div>
          {item.notes ? (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {item.notes}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-ocid={`equipment.edit_button.${position}`}
          onClick={() => onEdit(item)}
          disabled={busy}
          className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
          Edit
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-ocid={`equipment.archive_button.${position}`}
          onClick={() => onToggleArchive(item)}
          disabled={busy}
          className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          {item.archived ? (
            <>
              <ArchiveRestore className="h-3.5 w-3.5" strokeWidth={1.5} />
              Restore
            </>
          ) : (
            <>
              <Archive className="h-3.5 w-3.5" strokeWidth={1.5} />
              Archive
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-ocid={`equipment.delete_button.${position}`}
          onClick={() => onDelete(item)}
          disabled={busy}
          className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          Delete
        </Button>
      </div>
    </div>
  );
}
