import {
  EquipmentCategory,
  EquipmentCondition,
  type EquipmentItem,
  type EquipmentItemInput,
} from "@/backend";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  CATEGORY_LABEL,
  CATEGORY_ORDER,
  CONDITION_LABEL,
  CONDITION_ORDER,
} from "./equipmentMeta";

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

interface EquipmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Existing item when editing; null when creating. */
  item: EquipmentItem | null;
  onSubmit: (input: EquipmentItemInput) => void;
  isPending: boolean;
  error: string | null;
}

interface Draft {
  model: string;
  serialNumber: string;
  purchaseDate: string;
  category: EquipmentCategory;
  condition: EquipmentCondition;
  notes: string;
}

const EMPTY_DRAFT: Draft = {
  model: "",
  serialNumber: "",
  purchaseDate: "",
  category: EquipmentCategory.Radio,
  condition: EquipmentCondition.Good,
  notes: "",
};

function draftFromItem(item: EquipmentItem | null): Draft {
  if (!item) return EMPTY_DRAFT;
  return {
    model: item.model,
    serialNumber: item.serialNumber,
    purchaseDate: item.purchaseDate ?? "",
    category: item.category,
    condition: item.condition,
    notes: item.notes,
  };
}

/**
 * Create / edit dialog for a single equipment record. The draft is local UI
 * state, initialized once when the dialog opens and owned by the user until
 * they submit.
 */
export function EquipmentFormDialog({
  open,
  onOpenChange,
  item,
  onSubmit,
  isPending,
  error,
}: EquipmentFormDialogProps) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [modelError, setModelError] = useState("");

  // Re-seed the draft only when the dialog opens or the target record changes.
  useEffect(() => {
    if (open) {
      setDraft(draftFromItem(item));
      setModelError("");
    }
  }, [open, item]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const handleSubmit = () => {
    if (!draft.model.trim()) {
      setModelError("Model is required.");
      return;
    }
    setModelError("");
    onSubmit({
      model: draft.model.trim(),
      serialNumber: draft.serialNumber.trim(),
      purchaseDate: draft.purchaseDate ? draft.purchaseDate : undefined,
      category: draft.category,
      condition: draft.condition,
      notes: draft.notes.trim(),
      archived: item?.archived ?? false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="equipment.form.dialog"
        className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {item ? "Edit equipment" : "Add equipment"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {item
              ? "Update the record. Historical references stay linked to this item."
              : "Record a station component with its model, serial and condition."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div>
            <Label
              htmlFor="equipment-model"
              className="mb-1.5 flex items-center gap-1 text-xs text-muted-foreground"
            >
              Model
              <span className="text-[10px] text-destructive">*</span>
            </Label>
            <Input
              id="equipment-model"
              data-ocid="equipment.model.input"
              value={draft.model}
              onChange={(e) => {
                set("model", e.target.value);
                if (modelError) setModelError("");
              }}
              placeholder="Icom IC-7300"
              className={cn("h-10", inputClass)}
              autoComplete="off"
            />
            {modelError ? (
              <p
                data-ocid="equipment.model.error"
                className="mt-1 text-xs text-destructive"
              >
                {modelError}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label
                htmlFor="equipment-serial"
                className="mb-1.5 block text-xs text-muted-foreground"
              >
                Serial number
              </Label>
              <Input
                id="equipment-serial"
                data-ocid="equipment.serial.input"
                value={draft.serialNumber}
                onChange={(e) => set("serialNumber", e.target.value)}
                placeholder="02012345"
                className={cn("h-10 font-mono", inputClass)}
                autoComplete="off"
              />
            </div>
            <div>
              <Label
                htmlFor="equipment-purchase"
                className="mb-1.5 block text-xs text-muted-foreground"
              >
                Purchase date
              </Label>
              <Input
                id="equipment-purchase"
                data-ocid="equipment.purchase.input"
                type="date"
                value={draft.purchaseDate}
                onChange={(e) => set("purchaseDate", e.target.value)}
                className={cn("h-10 font-mono", inputClass)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground">
                Category
              </Label>
              <Select
                value={draft.category}
                onValueChange={(value) =>
                  set("category", value as EquipmentCategory)
                }
              >
                <SelectTrigger
                  data-ocid="equipment.category.select"
                  className={cn("h-10", inputClass)}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover">
                  {CATEGORY_ORDER.map((category) => (
                    <SelectItem key={category} value={category}>
                      {CATEGORY_LABEL[category]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground">
                Condition
              </Label>
              <Select
                value={draft.condition}
                onValueChange={(value) =>
                  set("condition", value as EquipmentCondition)
                }
              >
                <SelectTrigger
                  data-ocid="equipment.condition.select"
                  className={cn("h-10", inputClass)}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover">
                  {CONDITION_ORDER.map((condition) => (
                    <SelectItem key={condition} value={condition}>
                      {CONDITION_LABEL[condition]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label
              htmlFor="equipment-notes"
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              Notes
            </Label>
            <Textarea
              id="equipment-notes"
              data-ocid="equipment.notes.textarea"
              value={draft.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Modifications, firmware, accessories, provenance…"
              rows={3}
              className={cn("resize-none", inputClass)}
            />
          </div>

          {error ? (
            <p
              data-ocid="equipment.form.error"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            data-ocid="equipment.form.cancel_button"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-ocid="equipment.form.save_button"
            onClick={handleSubmit}
            disabled={isPending}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : item ? (
              "Save changes"
            ) : (
              "Add equipment"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
