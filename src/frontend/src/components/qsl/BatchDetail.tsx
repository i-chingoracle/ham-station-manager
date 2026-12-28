import { BatchStatus, type Id, type QSLBatch, type QSO } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { Panel } from "@/components/Panel";
import { StatusChip } from "@/components/StatusChip";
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
import {
  useAddQSOsToBatch,
  useDeleteQSLBatch,
  useMarkBatchSent,
  useRemoveQSOsFromBatch,
  useUpdateQSLBatch,
} from "@/hooks/useQueries";
import { formatUtcDate, nowUtcDate } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import { BATCH_STATUS_CHIP } from "@/pages/QSLManagerPage";
import {
  Check,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

interface BatchDetailProps {
  batch: QSLBatch;
  qsos: QSO[];
  onDeleted: () => void;
}

/**
 * Detail panel for one bureau batch: linked contacts, bulk add/remove, print
 * the batch list, mark sent, and edit or delete the batch itself.
 */
export function BatchDetail({ batch, qsos, onDeleted }: BatchDetailProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const addQSOs = useAddQSOsToBatch();
  const removeQSOs = useRemoveQSOsFromBatch();
  const markSent = useMarkBatchSent();
  const deleteBatch = useDeleteQSLBatch();

  const qsoById = useMemo(() => {
    const map = new Map<string, QSO>();
    for (const qso of qsos) map.set(qso.id.toString(), qso);
    return map;
  }, [qsos]);

  const linked = useMemo(
    () =>
      batch.qsoIds
        .map((id) => qsoById.get(id.toString()))
        .filter((qso): qso is QSO => qso !== undefined),
    [batch.qsoIds, qsoById],
  );

  const linkedIdSet = useMemo(
    () => new Set(batch.qsoIds.map((id) => id.toString())),
    [batch.qsoIds],
  );

  const available = useMemo(
    () => qsos.filter((qso) => !linkedIdSet.has(qso.id.toString())),
    [qsos, linkedIdSet],
  );

  const isSent = batch.status === BatchStatus.Sent;

  const handleRemove = (qsoId: Id) => {
    removeQSOs.mutate(
      { batchId: batch.id, qsoIds: [qsoId] },
      {
        onSuccess: () => toast.success("Contact removed from batch"),
        onError: () => toast.error("Could not remove the contact."),
      },
    );
  };

  const handleAdd = (qsoIds: Id[]) => {
    if (qsoIds.length === 0) return;
    addQSOs.mutate(
      { batchId: batch.id, qsoIds },
      {
        onSuccess: () => {
          toast.success(
            `${qsoIds.length} contact${qsoIds.length === 1 ? "" : "s"} added`,
          );
          setAddOpen(false);
        },
        onError: () => toast.error("Could not add the contacts."),
      },
    );
  };

  const handleMarkSent = () => {
    markSent.mutate(
      { batchId: batch.id, sentDate: nowUtcDate() },
      {
        onSuccess: () => toast.success("Batch marked sent"),
        onError: () => toast.error("Could not mark the batch sent."),
      },
    );
  };

  const handleDelete = () => {
    deleteBatch.mutate(batch.id, {
      onSuccess: () => {
        toast.success("Batch deleted");
        setDeleteOpen(false);
        onDeleted();
      },
      onError: () => toast.error("Could not delete the batch."),
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Panel
      label="Batch detail"
      data-ocid="qsl.detail.panel"
      action={
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-ocid="qsl.detail.edit_button"
            onClick={() => setEditOpen(true)}
            aria-label="Edit batch"
            className="h-7 w-7"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-ocid="qsl.detail.delete_button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete batch"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      }
    >
      <div className="space-y-4 px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-display text-base font-semibold text-foreground">
                {batch.name}
              </h2>
              <StatusChip
                status={BATCH_STATUS_CHIP[batch.status]}
                label={batch.status}
              />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {batch.destination || "No destination set"}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Created {formatUtcDate(batch.createdDate)}
              {batch.sentDate ? ` · Sent ${formatUtcDate(batch.sentDate)}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-ocid="qsl.detail.print_button"
              onClick={handlePrint}
              disabled={linked.length === 0}
              className="gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" /> Print list
            </Button>
            <Button
              type="button"
              size="sm"
              data-ocid="qsl.detail.mark_sent_button"
              onClick={handleMarkSent}
              disabled={isSent || markSent.isPending || linked.length === 0}
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {markSent.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              {isSent ? "Sent" : "Mark sent"}
            </Button>
          </div>
        </div>

        {batch.notes ? (
          <p className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            {batch.notes}
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Contacts in batch · {linked.length}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-ocid="qsl.detail.add_contacts_button"
            onClick={() => setAddOpen(true)}
            disabled={available.length === 0}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> Add contacts
          </Button>
        </div>

        {linked.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No contacts in this batch"
            description="Add contacts to build the bureau list, then print it and mark the batch sent."
            data-ocid="qsl.detail.contacts.empty_state"
            action={
              <Button
                type="button"
                size="sm"
                onClick={() => setAddOpen(true)}
                disabled={available.length === 0}
                className="gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Add contacts
              </Button>
            }
          />
        ) : (
          <ul
            className="divide-y divide-border"
            data-ocid="qsl.detail.contacts.list"
          >
            {linked.map((qso, index) => (
              <li
                key={qso.id.toString()}
                data-ocid={`qsl.detail.contact.${index + 1}`}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="min-w-0">
                  <span className="font-display text-sm font-semibold text-foreground">
                    {qso.callSign}
                  </span>
                  <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {qso.band} · {qso.mode} · {formatUtcDate(qso.date)}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  data-ocid={`qsl.detail.remove_button.${index + 1}`}
                  onClick={() => handleRemove(qso.id)}
                  disabled={removeQSOs.isPending}
                  aria-label={`Remove ${qso.callSign} from batch`}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AddContactsDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        available={available}
        onAdd={handleAdd}
        isPending={addQSOs.isPending}
      />

      <EditBatchDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        batch={batch}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent
          data-ocid="qsl.detail.delete.dialog"
          className="border-border bg-card sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              Delete batch?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              “{batch.name}” will be removed. The contacts themselves are kept —
              only the batch grouping is deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              data-ocid="qsl.detail.delete.cancel_button"
              onClick={() => setDeleteOpen(false)}
              disabled={deleteBatch.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              data-ocid="qsl.detail.delete.confirm_button"
              onClick={handleDelete}
              disabled={deleteBatch.isPending}
              className="gap-2"
            >
              {deleteBatch.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete batch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Panel>
  );
}

interface AddContactsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  available: QSO[];
  onAdd: (qsoIds: Id[]) => void;
  isPending: boolean;
}

function AddContactsDialog({
  open,
  onOpenChange,
  available,
  onAdd,
  isPending,
}: AddContactsDialogProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open) setSelected(new Set());
  }, [open]);

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected =
    available.length > 0 && selected.size === available.length;

  const toggleAll = () => {
    setSelected(
      allSelected ? new Set() : new Set(available.map((q) => q.id.toString())),
    );
  };

  const handleAdd = () => {
    const ids = available
      .filter((qso) => selected.has(qso.id.toString()))
      .map((qso) => qso.id);
    onAdd(ids);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="qsl.add_contacts.dialog"
        className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Add contacts to batch
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Select the contacts to include. Contacts already in the batch are
            hidden.
          </DialogDescription>
        </DialogHeader>

        {available.length === 0 ? (
          <p className="px-1 py-6 text-center text-sm text-muted-foreground">
            Every contact is already in this batch.
          </p>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              data-ocid="qsl.add_contacts.select_all"
              onClick={toggleAll}
              className="flex w-full items-center justify-between rounded-md border border-border px-3 py-2 text-left text-xs text-muted-foreground hover:text-foreground"
            >
              <span>{allSelected ? "Clear selection" : "Select all"}</span>
              <span className="font-mono tabular">
                {selected.size}/{available.length}
              </span>
            </button>
            <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-md border border-border">
              {available.map((qso, index) => {
                const id = qso.id.toString();
                const checked = selected.has(id);
                return (
                  <li key={id}>
                    <label
                      data-ocid={`qsl.add_contacts.item.${index + 1}`}
                      className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/40"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(id)}
                        className="h-3.5 w-3.5 accent-[oklch(var(--primary))]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="font-display text-sm font-semibold text-foreground">
                          {qso.callSign}
                        </span>
                        <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          {qso.band} · {qso.mode} · {formatUtcDate(qso.date)}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            data-ocid="qsl.add_contacts.cancel_button"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-ocid="qsl.add_contacts.confirm_button"
            onClick={handleAdd}
            disabled={isPending || selected.size === 0}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add {selected.size > 0 ? selected.size : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface EditBatchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  batch: QSLBatch;
}

function EditBatchDialog({ open, onOpenChange, batch }: EditBatchDialogProps) {
  const updateBatch = useUpdateQSLBatch();
  const [name, setName] = useState(batch.name);
  const [destination, setDestination] = useState(batch.destination);
  const [notes, setNotes] = useState(batch.notes);
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(batch.name);
      setDestination(batch.destination);
      setNotes(batch.notes);
      setNameError("");
      setFormError(null);
    }
  }, [open, batch]);

  const handleSubmit = () => {
    if (!name.trim()) {
      setNameError("Give the batch a name.");
      return;
    }
    setNameError("");
    setFormError(null);
    updateBatch.mutate(
      {
        id: batch.id,
        input: {
          name: name.trim(),
          destination: destination.trim(),
          notes: notes.trim(),
        },
      },
      {
        onSuccess: () => {
          toast.success("Batch updated");
          onOpenChange(false);
        },
        onError: () => setFormError("Could not save the batch. Try again."),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="qsl.edit.dialog"
        className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Edit batch</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Update the batch name, destination and notes. Status and contacts
            are managed separately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div>
            <Label
              htmlFor="qsl-edit-name"
              className="mb-1.5 flex items-center gap-1 text-xs text-muted-foreground"
            >
              Batch name
              <span className="text-[10px] text-destructive">*</span>
            </Label>
            <Input
              id="qsl-edit-name"
              data-ocid="qsl.edit.name.input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError("");
              }}
              className={cn("h-10", inputClass)}
              autoComplete="off"
            />
            {nameError ? (
              <p className="mt-1 text-xs text-destructive">{nameError}</p>
            ) : null}
          </div>
          <div>
            <Label
              htmlFor="qsl-edit-destination"
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              Destination
            </Label>
            <Input
              id="qsl-edit-destination"
              data-ocid="qsl.edit.destination.input"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className={cn("h-10", inputClass)}
              autoComplete="off"
            />
          </div>
          <div>
            <Label
              htmlFor="qsl-edit-notes"
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              Notes
            </Label>
            <Textarea
              id="qsl-edit-notes"
              data-ocid="qsl.edit.notes.textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className={cn("resize-none", inputClass)}
            />
          </div>
          {formError ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {formError}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            data-ocid="qsl.edit.cancel_button"
            onClick={() => onOpenChange(false)}
            disabled={updateBatch.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-ocid="qsl.edit.save_button"
            onClick={handleSubmit}
            disabled={updateBatch.isPending}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {updateBatch.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
