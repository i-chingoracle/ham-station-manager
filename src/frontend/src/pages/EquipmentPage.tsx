import type { EquipmentItem, EquipmentItemInput } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { EquipmentDeleteDialog } from "@/components/equipment/EquipmentDeleteDialog";
import { EquipmentFormDialog } from "@/components/equipment/EquipmentFormDialog";
import { EquipmentRow } from "@/components/equipment/EquipmentRow";
import {
  CATEGORY_LABEL,
  CATEGORY_ORDER,
} from "@/components/equipment/equipmentMeta";
import { Button } from "@/components/ui/button";
import {
  useAddEquipmentItem,
  useDeleteEquipmentItem,
  useEquipmentItems,
  useUpdateEquipmentItem,
} from "@/hooks/useQueries";
import { cn } from "@/lib/utils";
import { Archive, Plus, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type CategoryFilter = "all" | EquipmentItem["category"];

export function EquipmentPage() {
  const [includeArchived, setIncludeArchived] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EquipmentItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<EquipmentItem | null>(
    null,
  );

  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useEquipmentItems(includeArchived);
  const addItem = useAddEquipmentItem();
  const updateItem = useUpdateEquipmentItem();
  const deleteItem = useDeleteEquipmentItem();

  const visible = useMemo(
    () =>
      categoryFilter === "all"
        ? items
        : items.filter((item) => item.category === categoryFilter),
    [items, categoryFilter],
  );

  const activeCount = items.filter((item) => !item.archived).length;
  const archivedCount = items.filter((item) => item.archived).length;

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (item: EquipmentItem) => {
    setEditing(item);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = (input: EquipmentItemInput) => {
    setFormError(null);
    if (editing) {
      updateItem.mutate(
        { id: editing.id, input },
        {
          onSuccess: () => {
            setFormOpen(false);
            setEditing(null);
            toast.success("Equipment updated");
          },
          onError: () => setFormError("Could not save changes. Try again."),
        },
      );
    } else {
      addItem.mutate(input, {
        onSuccess: () => {
          setFormOpen(false);
          toast.success("Equipment added");
        },
        onError: () => setFormError("Could not add equipment. Try again."),
      });
    }
  };

  const handleToggleArchive = (item: EquipmentItem) => {
    updateItem.mutate(
      {
        id: item.id,
        input: {
          model: item.model,
          serialNumber: item.serialNumber,
          purchaseDate: item.purchaseDate,
          category: item.category,
          condition: item.condition,
          notes: item.notes,
          archived: !item.archived,
        },
      },
      {
        onSuccess: () =>
          toast.success(
            item.archived ? "Equipment restored" : "Equipment archived",
          ),
        onError: () => toast.error("Could not update the record."),
      },
    );
  };

  const handleDelete = () => {
    if (!pendingDelete) return;
    deleteItem.mutate(pendingDelete.id, {
      onSuccess: () => {
        setPendingDelete(null);
        toast.success("Equipment deleted");
      },
      onError: () => toast.error("Could not delete the record."),
    });
  };

  const isMutating = updateItem.isPending || deleteItem.isPending;

  return (
    <div className="p-4 sm:p-6" data-ocid="equipment.page">
      <PageHeader
        title="Equipment"
        icon={Wrench}
        subtitle="Station inventory with serial numbers, condition and archiving."
        actions={
          <Button
            type="button"
            data-ocid="equipment.add_button"
            onClick={openCreate}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Add equipment
          </Button>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
        <Panel inset className="px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            In service
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular text-foreground">
            {activeCount}
          </p>
        </Panel>
        <Panel inset className="px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Archived
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular text-muted-foreground">
            {archivedCount}
          </p>
        </Panel>
      </div>

      <Panel
        className="mt-4"
        label="Inventory"
        action={
          <div className="flex items-center gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                data-ocid="equipment.archived.toggle"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
                className="h-3.5 w-3.5 accent-[oklch(var(--primary))]"
              />
              Show archived
            </label>
          </div>
        }
      >
        <div className="flex flex-wrap gap-1.5 border-b border-border px-4 py-2.5">
          <FilterTab
            active={categoryFilter === "all"}
            onClick={() => setCategoryFilter("all")}
            label="All"
            ocid="equipment.filter.all"
          />
          {CATEGORY_ORDER.map((category) => (
            <FilterTab
              key={category}
              active={categoryFilter === category}
              onClick={() => setCategoryFilter(category)}
              label={CATEGORY_LABEL[category]}
              ocid={`equipment.filter.${category.toLowerCase()}`}
            />
          ))}
        </div>

        {isLoading ? (
          <LoadingState rows={5} data-ocid="equipment.loading_state" />
        ) : isError ? (
          <div
            data-ocid="equipment.error_state"
            className="flex flex-col items-center gap-3 px-6 py-12 text-center"
          >
            <p className="text-sm text-muted-foreground">
              Could not load the inventory.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-ocid="equipment.retry_button"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            data-ocid="equipment.empty_state"
            icon={includeArchived ? Archive : Wrench}
            title={
              items.length === 0
                ? "No equipment recorded yet"
                : "Nothing in this category"
            }
            description={
              items.length === 0
                ? "Add your radios, amplifiers, tuners, antennas and feed lines to keep a complete station record."
                : "Try another category, or add a new item to this one."
            }
            action={
              <Button
                type="button"
                data-ocid="equipment.empty.add_button"
                onClick={openCreate}
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                Add equipment
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-border">
            {visible.map((item, index) => (
              <EquipmentRow
                key={item.id.toString()}
                item={item}
                index={index}
                onEdit={openEdit}
                onToggleArchive={handleToggleArchive}
                onDelete={setPendingDelete}
                busy={isMutating}
              />
            ))}
          </div>
        )}
      </Panel>

      <EquipmentFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        item={editing}
        onSubmit={handleSubmit}
        isPending={addItem.isPending || updateItem.isPending}
        error={formError}
      />

      <EquipmentDeleteDialog
        item={pendingDelete}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        onConfirm={handleDelete}
        isPending={deleteItem.isPending}
      />
    </div>
  );
}

interface FilterTabProps {
  active: boolean;
  onClick: () => void;
  label: string;
  ocid: string;
}

function FilterTab({ active, onClick, label, ocid }: FilterTabProps) {
  return (
    <button
      type="button"
      data-ocid={ocid}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors duration-150",
        active
          ? "border-primary/50 bg-primary/15 text-amber"
          : "border-border bg-transparent text-muted-foreground hover:border-border hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}
