import type { CabrilloPreview, ContestSessionInput } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatusChip } from "@/components/StatusChip";
import { UtcClock } from "@/components/UtcClock";
import { CabrilloExportDialog } from "@/components/contest/CabrilloExportDialog";
import { ContestContactsTable } from "@/components/contest/ContestContactsTable";
import { QsoEntryForm } from "@/components/contest/QsoEntryForm";
import { SessionFormDialog } from "@/components/contest/SessionFormDialog";
import { Button } from "@/components/ui/button";
import {
  useAddContestQSO,
  useContestQSOs,
  useContestSessions,
  useCreateContestSession,
  useDeleteContestQSO,
  useEndContestSession,
  useOperatorProfile,
  usePreviewCabrillo,
  useUpdateContestSession,
} from "@/hooks/useQueries";
import {
  CONTEST_TEMPLATES,
  type ContestTemplate,
  findContestDuplicates,
  getContestTemplate,
} from "@/lib/cabrillo";
import { formatTimestamp } from "@/lib/utcTime";
import { FileDown, Plus, Square, Zap } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

const FALLBACK_TEMPLATE: ContestTemplate = CONTEST_TEMPLATES[0];

export function ContestLogPage() {
  const sessionsQuery = useContestSessions(true);
  const profileQuery = useOperatorProfile();

  const [selectedId, setSelectedId] = useState<bigint | null>(null);
  const [sessionDialogOpen, setSessionDialogOpen] = useState(false);
  const [editingSession, setEditingSession] =
    useState<ContestSessionInput | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [preview, setPreview] = useState<CabrilloPreview | null>(null);

  const sessions = sessionsQuery.data ?? [];
  const activeSession =
    sessions.find((s) => s.id === selectedId) ?? sessions[0] ?? null;

  const qsosQuery = useContestQSOs(activeSession?.id ?? null);
  const contacts = qsosQuery.data ?? [];

  const createSession = useCreateContestSession();
  const updateSession = useUpdateContestSession();
  const endSession = useEndContestSession();
  const addQso = useAddContestQSO();
  const deleteQso = useDeleteContestQSO();
  const previewCabrillo = usePreviewCabrillo();

  const template = activeSession
    ? (getContestTemplate(activeSession.templateId) ?? FALLBACK_TEMPLATE)
    : FALLBACK_TEMPLATE;

  const duplicateIds = useMemo(
    () => findContestDuplicates(template, contacts),
    [template, contacts],
  );

  const profileDefaults = useMemo(() => {
    const p = profileQuery.data;
    return {
      operatorCall: p?.operatorCallSign || p?.stationCallSign || "",
      operatorCategory: p?.contestCategory || "SINGLE-OP",
      power: p?.contestPower || "LOW",
      category: "SSB",
      club: p?.club || "",
      mailingAddress: p?.mailingAddress || p?.location || "",
    };
  }, [profileQuery.data]);

  const openNewSession = () => {
    setEditingSession(null);
    setSessionDialogOpen(true);
  };

  const handleSessionSubmit = (input: ContestSessionInput) => {
    if (editingSession && activeSession) {
      updateSession.mutate(
        { id: activeSession.id, input },
        {
          onSuccess: () => {
            setSessionDialogOpen(false);
            toast.success("Session updated");
          },
          onError: () => toast.error("Could not update the session"),
        },
      );
      return;
    }
    createSession.mutate(input, {
      onSuccess: (id) => {
        setSessionDialogOpen(false);
        setSelectedId(id);
        toast.success("Contest session created");
      },
      onError: () => toast.error("Could not create the session"),
    });
  };

  const handleEndSession = () => {
    if (!activeSession) return;
    endSession.mutate(activeSession.id, {
      onSuccess: () => toast.success("Session ended"),
      onError: () => toast.error("Could not end the session"),
    });
  };

  const handlePreview = useCallback(
    (overrides: Array<[string, string]>) => {
      if (!activeSession) return;
      previewCabrillo.mutate(
        { sessionId: activeSession.id, overrides },
        {
          onSuccess: (result) => setPreview(result),
          onError: () => toast.error("Could not build the Cabrillo preview"),
        },
      );
    },
    [activeSession, previewCabrillo],
  );

  const openExport = () => {
    setPreview(null);
    setExportOpen(true);
  };

  const isLoading = sessionsQuery.isLoading;

  return (
    <div className="p-4 sm:p-6" data-ocid="contest.page">
      <PageHeader
        title="Contest"
        icon={Zap}
        status={<UtcClock />}
        subtitle="Contest sessions with exchanges, serial numbering and Cabrillo export."
        actions={
          <Button
            type="button"
            onClick={openNewSession}
            data-ocid="contest.new_session_button"
          >
            <Plus className="h-4 w-4" />
            New session
          </Button>
        }
      />

      {isLoading ? (
        <Panel className="mt-6">
          <LoadingState rows={5} />
        </Panel>
      ) : sessions.length === 0 ? (
        <Panel className="mt-6">
          <EmptyState
            icon={Zap}
            title="No contest sessions yet"
            description="Create a session to start logging contacts with the right exchange template and Cabrillo export."
            action={
              <Button
                type="button"
                onClick={openNewSession}
                data-ocid="contest.empty_state.new_button"
              >
                <Plus className="h-4 w-4" />
                New session
              </Button>
            }
            data-ocid="contest.empty_state"
          />
        </Panel>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[280px_1fr]">
          {/* Session list */}
          <Panel label="Sessions" data-ocid="contest.sessions.panel">
            <div className="max-h-[70vh] overflow-y-auto">
              <ul className="divide-y divide-border">
                {sessions.map((session, index) => {
                  const isActive = session.id === activeSession?.id;
                  const tpl = getContestTemplate(session.templateId);
                  return (
                    <li key={session.id.toString()}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(session.id)}
                        className={`log-row flex w-full flex-col gap-1 px-4 py-3 text-left ${
                          isActive ? "bg-muted/50" : ""
                        }`}
                        data-ocid={`contest.sessions.item.${index + 1}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-sm font-medium text-foreground">
                            {session.name}
                          </span>
                          <StatusChip
                            status={session.active ? "confirmed" : "missing"}
                            label={session.active ? "Active" : "Ended"}
                          />
                        </div>
                        <span className="truncate text-xs text-muted-foreground">
                          {tpl?.name ?? session.templateId} ·{" "}
                          <span className="callsign">
                            {session.operatorCall}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Panel>

          {/* Active session workspace */}
          {activeSession ? (
            <div className="grid gap-4">
              <Panel
                label="Session"
                data-ocid="contest.session.panel"
                action={
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingSession({
                          templateId: activeSession.templateId,
                          name: activeSession.name,
                          operatorCall: activeSession.operatorCall,
                          exchanges: activeSession.exchanges,
                          overrides: activeSession.overrides,
                          headers: activeSession.headers,
                        });
                        setSessionDialogOpen(true);
                      }}
                      data-ocid="contest.session.edit_button"
                    >
                      Edit
                    </Button>
                    {activeSession.active ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleEndSession}
                        disabled={endSession.isPending}
                        data-ocid="contest.session.end_button"
                      >
                        <Square className="h-3.5 w-3.5" />
                        End
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      onClick={openExport}
                      data-ocid="contest.session.export_button"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Cabrillo
                    </Button>
                  </div>
                }
              >
                <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-4">
                  <Stat label="Template" value={template.name} />
                  <Stat
                    label="Operator"
                    value={activeSession.operatorCall}
                    mono
                  />
                  <Stat
                    label="Started"
                    value={formatTimestamp(activeSession.startDatetime)}
                  />
                  <Stat
                    label="Contacts"
                    value={contacts.length.toString()}
                    mono
                  />
                </div>
                <div className="border-t border-border px-4 py-2">
                  <p className="text-xs text-muted-foreground">
                    {template.duplicateRule}
                  </p>
                </div>
              </Panel>

              {activeSession.active ? (
                <Panel label="Log a contact" data-ocid="contest.entry.panel">
                  <QsoEntryForm
                    template={template}
                    sessionId={activeSession.id}
                    contacts={contacts}
                    isPending={addQso.isPending}
                    onSubmit={(input) =>
                      addQso.mutate(input, {
                        onError: () => toast.error("Could not log the contact"),
                      })
                    }
                  />
                </Panel>
              ) : (
                <Panel label="Log a contact">
                  <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                    This session has ended. Reopen it by editing the session to
                    log more contacts.
                  </p>
                </Panel>
              )}

              <Panel
                label={`Contacts · ${contacts.length}`}
                data-ocid="contest.contacts.panel"
              >
                {qsosQuery.isLoading ? (
                  <LoadingState rows={4} />
                ) : contacts.length === 0 ? (
                  <EmptyState
                    icon={Zap}
                    title="No contacts logged"
                    description="Log your first contact above. Serial numbers and duplicate checks follow the selected contest template."
                    data-ocid="contest.contacts.empty_state"
                  />
                ) : (
                  <ContestContactsTable
                    template={template}
                    contacts={contacts}
                    duplicateIds={duplicateIds}
                    isDeleting={deleteQso.isPending}
                    onDelete={(id) =>
                      deleteQso.mutate(id, {
                        onError: () =>
                          toast.error("Could not delete the contact"),
                      })
                    }
                  />
                )}
              </Panel>
            </div>
          ) : null}
        </div>
      )}

      <SessionFormDialog
        open={sessionDialogOpen}
        onOpenChange={setSessionDialogOpen}
        session={
          editingSession && activeSession
            ? {
                ...activeSession,
                ...editingSession,
              }
            : null
        }
        defaults={profileDefaults}
        onSubmit={handleSessionSubmit}
        isPending={createSession.isPending || updateSession.isPending}
      />

      {activeSession && exportOpen ? (
        <CabrilloExportDialog
          key={activeSession.id.toString()}
          open={exportOpen}
          onOpenChange={setExportOpen}
          session={activeSession}
          preview={preview}
          isPreviewing={previewCabrillo.isPending}
          onPreview={handlePreview}
        />
      ) : null}
    </div>
  );
}

function Stat({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-1 truncate text-sm text-foreground ${
          mono ? "callsign" : "font-display font-medium"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
