import type { AntennaSystem, EquipmentItem } from "@/backend";
import { Button } from "@/components/ui/button";
import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react";

interface AntennaSystemCardProps {
  system: AntennaSystem;
  components: EquipmentItem[];
  index: number;
  onEdit: (system: AntennaSystem) => void;
  onToggleArchive: (system: AntennaSystem) => void;
  onDelete: (system: AntennaSystem) => void;
  isBusy: boolean;
}

/**
 * One antenna system as an instrument card: name, component roster and notes.
 * Archived systems stay visible (dimmed) so historical references remain intact.
 */
export function AntennaSystemCard({
  system,
  components,
  index,
  onEdit,
  onToggleArchive,
  onDelete,
  isBusy,
}: AntennaSystemCardProps) {
  const byId = new Map(components.map((c) => [c.id.toString(), c]));
  const roster = system.componentIds
    .map((id) => byId.get(id.toString()))
    .filter((c): c is EquipmentItem => c !== undefined);
  const missingCount = system.componentIds.length - roster.length;

  return (
    <article
      data-ocid={`antennas.item.${index + 1}`}
      className={
        system.archived
          ? "flex flex-col rounded-lg border border-border bg-card/50 p-4 opacity-75"
          : "flex flex-col rounded-lg border border-border bg-card p-4 shadow-subtle"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display text-base font-semibold text-foreground">
            {system.name}
          </h3>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {roster.length} component{roster.length === 1 ? "" : "s"}
            {system.archived ? " · archived" : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            data-ocid={`antennas.edit_button.${index + 1}`}
            onClick={() => onEdit(system)}
            disabled={isBusy}
            aria-label={`Edit ${system.name}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            data-ocid={`antennas.archive_button.${index + 1}`}
            onClick={() => onToggleArchive(system)}
            disabled={isBusy}
            aria-label={
              system.archived
                ? `Restore ${system.name}`
                : `Archive ${system.name}`
            }
          >
            {system.archived ? (
              <ArchiveRestore className="h-4 w-4" />
            ) : (
              <Archive className="h-4 w-4" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            data-ocid={`antennas.delete_button.${index + 1}`}
            onClick={() => onDelete(system)}
            disabled={isBusy}
            aria-label={`Delete ${system.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {roster.length === 0 && missingCount === 0 ? (
          <span className="text-xs text-muted-foreground">
            No components linked yet.
          </span>
        ) : (
          roster.map((c) => (
            <span
              key={c.id.toString()}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[11px] text-foreground"
            >
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {c.category}
              </span>
              {c.model}
            </span>
          ))
        )}
        {missingCount > 0 ? (
          <span className="inline-flex items-center rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] text-muted-foreground">
            {missingCount} removed
          </span>
        ) : null}
      </div>

      {system.notes ? (
        <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
          {system.notes}
        </p>
      ) : null}
    </article>
  );
}
