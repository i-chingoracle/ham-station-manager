import type { Id, QSLBatchInput } from "@/backend";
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
import { Textarea } from "@/components/ui/textarea";
import { useCreateQSLBatch } from "@/hooks/useQueries";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

interface BatchComposerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the new batch id after a successful create. */
  onCreated: (id: Id) => void;
}

interface Draft {
  name: string;
  destination: string;
  notes: string;
}

const EMPTY_DRAFT: Draft = { name: "", destination: "", notes: "" };

/**
 * Create dialog for a named QSL bureau batch. Only the user-owned fields are
 * collected here — status, sent date and linked contacts are managed by the
 * backend and the batch detail panel.
 */
export function BatchComposer({
  open,
  onOpenChange,
  onCreated,
}: BatchComposerProps) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const createBatch = useCreateQSLBatch();

  // Reset the draft each time the dialog opens.
  useEffect(() => {
    if (open) {
      setDraft(EMPTY_DRAFT);
      setNameError("");
      setFormError(null);
    }
  }, [open]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const handleSubmit = () => {
    if (!draft.name.trim()) {
      setNameError("Give the batch a name.");
      return;
    }
    setNameError("");
    setFormError(null);
    const input: QSLBatchInput = {
      name: draft.name.trim(),
      destination: draft.destination.trim(),
      notes: draft.notes.trim(),
    };
    createBatch.mutate(input, {
      onSuccess: (batch) => {
        toast.success("Batch created");
        onOpenChange(false);
        onCreated(batch.id);
      },
      onError: () => setFormError("Could not create the batch. Try again."),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="qsl.composer.dialog"
        className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            New bureau batch
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Group contacts into a named batch to print and send them together.
            Add contacts after the batch is created.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div>
            <Label
              htmlFor="qsl-batch-name"
              className="mb-1.5 flex items-center gap-1 text-xs text-muted-foreground"
            >
              Batch name
              <span className="text-[10px] text-destructive">*</span>
            </Label>
            <Input
              id="qsl-batch-name"
              data-ocid="qsl.composer.name.input"
              value={draft.name}
              onChange={(e) => {
                set("name", e.target.value);
                if (nameError) setNameError("");
              }}
              placeholder="March 2026 — W1 bureau"
              className={cn("h-10", inputClass)}
              autoComplete="off"
            />
            {nameError ? (
              <p
                data-ocid="qsl.composer.name.error"
                className="mt-1 text-xs text-destructive"
              >
                {nameError}
              </p>
            ) : null}
          </div>

          <div>
            <Label
              htmlFor="qsl-batch-destination"
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              Destination
            </Label>
            <Input
              id="qsl-batch-destination"
              data-ocid="qsl.composer.destination.input"
              value={draft.destination}
              onChange={(e) => set("destination", e.target.value)}
              placeholder="W1 QSL Bureau, or a manager call sign"
              className={cn("h-10", inputClass)}
              autoComplete="off"
            />
          </div>

          <div>
            <Label
              htmlFor="qsl-batch-notes"
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              Notes
            </Label>
            <Textarea
              id="qsl-batch-notes"
              data-ocid="qsl.composer.notes.textarea"
              value={draft.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Postage, envelope size, mailing date…"
              rows={3}
              className={cn("resize-none", inputClass)}
            />
          </div>

          {formError ? (
            <p
              data-ocid="qsl.composer.error"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {formError}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            data-ocid="qsl.composer.cancel_button"
            onClick={() => onOpenChange(false)}
            disabled={createBatch.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-ocid="qsl.composer.submit_button"
            onClick={handleSubmit}
            disabled={createBatch.isPending}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {createBatch.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating…
              </>
            ) : (
              "Create batch"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
