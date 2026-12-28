import type { EquipmentItem } from "@/backend";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface EquipmentDeleteDialogProps {
  item: EquipmentItem | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
}

/** Confirmation before permanently deleting an equipment record. */
export function EquipmentDeleteDialog({
  item,
  onOpenChange,
  onConfirm,
  isPending,
}: EquipmentDeleteDialogProps) {
  return (
    <AlertDialog open={item !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent
        data-ocid="equipment.delete.dialog"
        className="border-border bg-card"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display">
            Delete this record?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            {item ? (
              <>
                <span className="font-medium text-foreground">
                  {item.model}
                </span>{" "}
                will be permanently removed. To keep its history, archive it
                instead.
              </>
            ) : null}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            data-ocid="equipment.delete.cancel_button"
            disabled={isPending}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            data-ocid="equipment.delete.confirm_button"
            onClick={onConfirm}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
