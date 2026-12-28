import type { AntennaSystem, AntennaSystemInput } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { AntennaSystemCard } from "@/components/antennas/AntennaSystemCard";
import { AntennaSystemFormDialog } from "@/components/antennas/AntennaSystemFormDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  useAddAntennaSystem,
  useAntennaSystems,
  useDeleteAntennaSystem,
  useEquipmentItems,
  useUpdateAntennaSystem,
} from "@/hooks/useQueries";
import { Antenna, Loader2, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function AntennaSystemsPage() {
  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AntennaSystem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AntennaSystem | null>(
    null,
  );

  const systemsQuery = useAntennaSystems(showArchived);
  const equipmentQuery = useEquipmentItems(true);
  const addSystem = useAddAntennaSystem();
  const updateSystem = useUpdateAntennaSystem();
  const deleteSystem = useDeleteAntennaSystem();

  const systems = systemsQuery.data ?? [];
  const components = equipmentQuery.data ?? [];

  const { active, archived } = useMemo(() => {
    const a: AntennaSystem[] = [];
    const r: AntennaSystem[] = [];
    for (const s of systems) (s.archived ? r : a).push(s);
    return { active: a, archived: r };
  }, [systems]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (system: AntennaSystem) => {
    setEditing(system);
    setFormOpen(true);
  };

  const handleSubmit = (input: AntennaSystemInput) => {
    if (editing) {
      updateSystem.mutate(
        { id: editing.id, input },
        {
          onSuccess: () => {
            setFormOpen(false);
            toast.success("Antenna system updated");
          },
          onError: () => toast.error("Could not save the antenna system"),
        },
      );
    } else {
      addSystem.mutate(input, {
        onSuccess: () => {
          setFormOpen(false);
          toast.success("Antenna system created");
        },
        onError: () => toast.error("Could not create the antenna system"),
      });
    }
  };

  const handleToggleArchive = (system: AntennaSystem) => {
    updateSystem.mutate(
      {
        id: system.id,
        input: {
          name: system.name,
          notes: system.notes,
          componentIds: system.componentIds,
          archived: !system.archived,
        },
      },
      {
        onSuccess: () =>
          toast.success(
            system.archived
              ? "Antenna system restored"
              : "Antenna system archived",
          ),
        onError: () => toast.error("Could not update the antenna system"),
      },
    );
  };

  const handleDelete = () => {
    if (!pendingDelete) return;
    deleteSystem.mutate(pendingDelete.id, {
      onSuccess: () => {
        setPendingDelete(null);
        toast.success("Antenna system deleted");
      },
      onError: () => toast.error("Could not delete the antenna system"),
    });
  };

  const isSaving = addSystem.isPending || updateSystem.isPending;
  const isBusy = updateSystem.isPending || deleteSystem.isPending;
  const isLoading = systemsQuery.isLoading || equipmentQuery.isLoading;

  const renderGrid = (list: AntennaSystem[], offset: number) => (
    <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((system, i) => (
        <AntennaSystemCard
          key={system.id.toString()}
          system={system}
          components={components}
          index={offset + i}
          onEdit={openEdit}
          onToggleArchive={handleToggleArchive}
          onDelete={setPendingDelete}
          isBusy={isBusy}
        />
      ))}
    </div>
  );

  return (
    <div className="p-4 sm:p-6" data-ocid="antennas.page">
      <PageHeader
        title="Antennas"
        icon={Antenna}
        subtitle="Antenna systems assembled from station components, with archiving."
        actions={
          <Button
            type="button"
            data-ocid="antennas.add_button"
            onClick={openCreate}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            New system
          </Button>
        }
      />

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {active.length} active
          {showArchived && archived.length > 0
            ? ` · ${archived.length} archived`
            : ""}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Show archived</span>
          <Switch
            data-ocid="antennas.archived.toggle"
            checked={showArchived}
            onCheckedChange={setShowArchived}
            aria-label="Show archived antenna systems"
          />
        </div>
      </div>

      <div className="mt-3 space-y-6">
        <Panel label="Active systems" data-ocid="antennas.active.panel">
          {isLoading ? (
            <LoadingState rows={4} data-ocid="antennas.loading_state" />
          ) : active.length === 0 ? (
            <EmptyState
              icon={Antenna}
              data-ocid="antennas.empty_state"
              title="No antenna systems yet"
              description="Group the antenna, tuner and feedline records that make up one system so you can track it as a unit."
              action={
                <Button type="button" onClick={openCreate} className="gap-2">
                  <Plus className="h-4 w-4" />
                  New system
                </Button>
              }
            />
          ) : (
            renderGrid(active, 0)
          )}
        </Panel>

        {showArchived ? (
          <Panel label="Archived systems" data-ocid="antennas.archived.panel">
            {archived.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                No archived antenna systems.
              </p>
            ) : (
              renderGrid(archived, active.length)
            )}
          </Panel>
        ) : null}
      </div>

      <AntennaSystemFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        system={editing}
        components={components}
        isSaving={isSaving}
        onSubmit={handleSubmit}
      />

      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <DialogContent
          data-ocid="antennas.delete.dialog"
          className="sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Delete antenna system
            </DialogTitle>
            <DialogDescription>
              Permanently delete “{pendingDelete?.name}”. To keep its history,
              archive it instead — archived systems stay linked to their
              components.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              data-ocid="antennas.delete.cancel_button"
              onClick={() => setPendingDelete(null)}
              disabled={deleteSystem.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              data-ocid="antennas.delete.confirm_button"
              onClick={handleDelete}
              disabled={deleteSystem.isPending}
              className="gap-2"
            >
              {deleteSystem.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
