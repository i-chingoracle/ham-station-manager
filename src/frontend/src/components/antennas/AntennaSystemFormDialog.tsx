import type {
  AntennaSystem,
  AntennaSystemInput,
  EquipmentItem,
  Id,
} from "@/backend";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const CATEGORY_ORDER = [
  "Antenna",
  "Tuner",
  "Feedline",
  "Radio",
  "Amplifier",
  "Accessory",
  "Other",
];

function sortComponents(items: EquipmentItem[]): EquipmentItem[] {
  return [...items].sort((a, b) => {
    const ca = CATEGORY_ORDER.indexOf(a.category);
    const cb = CATEGORY_ORDER.indexOf(b.category);
    if (ca !== cb) return ca - cb;
    return a.model.localeCompare(b.model);
  });
}

interface AntennaSystemFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Existing system when editing; null when creating. */
  system: AntennaSystem | null;
  components: EquipmentItem[];
  isSaving: boolean;
  onSubmit: (input: AntennaSystemInput) => void;
}

/**
 * Create / edit dialog for an antenna system. Components are picked from the
 * station's equipment records; archived equipment stays selectable so a retired
 * system keeps its historical references intact.
 */
export function AntennaSystemFormDialog({
  open,
  onOpenChange,
  system,
  components,
  isSaving,
  onSubmit,
}: AntennaSystemFormDialogProps) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<Id[]>([]);
  const [error, setError] = useState("");

  // One-time initialization when the dialog opens for a given record.
  useEffect(() => {
    if (!open) return;
    setName(system?.name ?? "");
    setNotes(system?.notes ?? "");
    setSelected(system ? [...system.componentIds] : []);
    setError("");
  }, [open, system]);

  const toggle = (id: Id) => {
    setSelected((prev) =>
      prev.some((x) => x === id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the antenna system a name.");
      return;
    }
    setError("");
    onSubmit({
      name: trimmed,
      notes: notes.trim(),
      componentIds: selected,
      archived: system?.archived ?? false,
    });
  };

  const ordered = sortComponents(components);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="antennas.form.dialog"
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display">
            {system ? "Edit antenna system" : "New antenna system"}
          </DialogTitle>
          <DialogDescription>
            Group the components that make up one antenna system. Pick from your
            equipment records below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <Label
              htmlFor="antenna-name"
              className="text-xs text-muted-foreground"
            >
              Name
            </Label>
            <Input
              id="antenna-name"
              data-ocid="antennas.form.name.input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="40m inverted-V"
              autoComplete="off"
              className="bg-muted/30"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">
                Components
              </Label>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {selected.length} selected
              </span>
            </div>
            {ordered.length === 0 ? (
              <p className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                No equipment records yet. Add equipment first, then assemble it
                into a system.
              </p>
            ) : (
              <div
                data-ocid="antennas.form.components.list"
                className="max-h-56 divide-y divide-border overflow-y-auto rounded-md border border-border"
              >
                {ordered.map((item, index) => {
                  const checked = selected.some((x) => x === item.id);
                  return (
                    <div
                      key={item.id.toString()}
                      data-ocid={`antennas.form.component.${index + 1}`}
                      className="flex items-center gap-3 px-3 py-2 transition-colors hover:bg-muted/40"
                    >
                      <Checkbox
                        id={`component-${item.id.toString()}`}
                        checked={checked}
                        onCheckedChange={() => toggle(item.id)}
                        aria-label={`Include ${item.model}`}
                      />
                      <label
                        htmlFor={`component-${item.id.toString()}`}
                        className="min-w-0 flex-1 cursor-pointer"
                      >
                        <p className="truncate text-sm text-foreground">
                          {item.model}
                        </p>
                        <p className="truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          {item.category}
                          {item.serialNumber ? ` · ${item.serialNumber}` : ""}
                          {item.archived ? " · archived" : ""}
                        </p>
                      </label>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="antenna-notes"
              className="text-xs text-muted-foreground"
            >
              Notes
            </Label>
            <Textarea
              id="antenna-notes"
              data-ocid="antennas.form.notes.textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Mounting height, feedline run, tuning notes…"
              rows={3}
              className="resize-none bg-muted/30"
            />
          </div>

          {error ? (
            <p
              data-ocid="antennas.form.error"
              className="text-xs text-destructive"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            data-ocid="antennas.form.cancel_button"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-ocid="antennas.form.save_button"
            onClick={handleSubmit}
            disabled={isSaving}
            className="gap-2"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {system ? "Save changes" : "Create system"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
