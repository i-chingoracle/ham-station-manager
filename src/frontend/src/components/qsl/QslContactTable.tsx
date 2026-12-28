import { QSLMethod, QSLStatus, type QSO, type QSOInput } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { Panel } from "@/components/Panel";
import { StatusChip, type StatusKind } from "@/components/StatusChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateQSO } from "@/hooks/useQueries";
import { formatUtcDate } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import { Mail } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

const QSL_STATUS_ORDER: QSLStatus[] = [
  QSLStatus.No,
  QSLStatus.Queued,
  QSLStatus.Requested,
  QSLStatus.Sent,
  QSLStatus.Received,
  QSLStatus.Confirmed,
];

const QSL_METHOD_ORDER: QSLMethod[] = [
  QSLMethod.Bureau,
  QSLMethod.Direct,
  QSLMethod.Manager,
  QSLMethod.Electronic,
  QSLMethod.Other,
];

const NONE_METHOD = "__none__";

/** Map a QSL status to the shared status lamp kind. */
export function qslStatusKind(status: QSLStatus): StatusKind {
  switch (status) {
    case QSLStatus.Confirmed:
    case QSLStatus.Received:
      return "confirmed";
    case QSLStatus.Sent:
      return "credited";
    case QSLStatus.Queued:
    case QSLStatus.Requested:
      return "worked";
    default:
      return "missing";
  }
}

/** Convert a QSO record into the full input the backend update expects. */
function toQSOInput(qso: QSO, overrides: Partial<QSOInput>): QSOInput {
  return {
    rstReceived: qso.rstReceived,
    adifExtra: qso.adifExtra,
    qslSentDate: qso.qslSentDate,
    submode: qso.submode,
    stationSetupId: qso.stationSetupId,
    band: qso.band,
    date: qso.date,
    lotwSent: qso.lotwSent,
    mode: qso.mode,
    contestExchangeReceived: qso.contestExchangeReceived,
    time: qso.time,
    qslReceivedStatus: qso.qslReceivedStatus,
    qslReceivedMethod: qso.qslReceivedMethod,
    callSign: qso.callSign,
    rstSent: qso.rstSent,
    state: qso.state,
    lotwReceived: qso.lotwReceived,
    gridSquare: qso.gridSquare,
    contestExchangeSent: qso.contestExchangeSent,
    notes: qso.notes,
    dxccEntityCode: qso.dxccEntityCode,
    dxccEntityName: qso.dxccEntityName,
    frequency: qso.frequency,
    qslReceivedDate: qso.qslReceivedDate,
    qslSentStatus: qso.qslSentStatus,
    qslSentMethod: qso.qslSentMethod,
    ...overrides,
  };
}

interface QslContactTableProps {
  qsos: QSO[];
  isLoading: boolean;
}

/**
 * Per-contact QSL tracking: sent and received status, dates, delivery method
 * and notes. Each row edits one QSO and persists through the full QSOInput.
 */
export function QslContactTable({ qsos, isLoading }: QslContactTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...qsos].sort((a, b) => {
        const aKey = `${a.date}${a.time}`;
        const bKey = `${b.date}${b.time}`;
        return aKey < bKey ? 1 : aKey > bKey ? -1 : 0;
      }),
    [qsos],
  );

  return (
    <Panel
      label="Contacts"
      data-ocid="qsl.contacts.panel"
      action={
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {qsos.length} logged
        </span>
      }
    >
      {isLoading ? (
        <LoadingState rows={5} data-ocid="qsl.contacts.loading_state" />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No contacts to track"
          description="Log a contact first, then record its QSL sent and received status here."
          data-ocid="qsl.contacts.empty_state"
        />
      ) : (
        <div className="divide-y divide-border">
          {sorted.map((qso, index) => (
            <QslContactRow
              key={qso.id.toString()}
              qso={qso}
              index={index}
              editing={editingId === qso.id.toString()}
              onEdit={() => setEditingId(qso.id.toString())}
              onDone={() => setEditingId(null)}
            />
          ))}
        </div>
      )}
    </Panel>
  );
}

interface QslContactRowProps {
  qso: QSO;
  index: number;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
}

function QslContactRow({
  qso,
  index,
  editing,
  onEdit,
  onDone,
}: QslContactRowProps) {
  const updateQSO = useUpdateQSO();

  const [sentStatus, setSentStatus] = useState<QSLStatus>(qso.qslSentStatus);
  const [sentDate, setSentDate] = useState(qso.qslSentDate ?? "");
  const [sentMethod, setSentMethod] = useState<QSLMethod | null>(
    qso.qslSentMethod ?? null,
  );
  const [receivedStatus, setReceivedStatus] = useState<QSLStatus>(
    qso.qslReceivedStatus,
  );
  const [receivedDate, setReceivedDate] = useState(qso.qslReceivedDate ?? "");
  const [receivedMethod, setReceivedMethod] = useState<QSLMethod | null>(
    qso.qslReceivedMethod ?? null,
  );
  const [notes, setNotes] = useState(qso.notes);

  const resetDraft = () => {
    setSentStatus(qso.qslSentStatus);
    setSentDate(qso.qslSentDate ?? "");
    setSentMethod(qso.qslSentMethod ?? null);
    setReceivedStatus(qso.qslReceivedStatus);
    setReceivedDate(qso.qslReceivedDate ?? "");
    setReceivedMethod(qso.qslReceivedMethod ?? null);
    setNotes(qso.notes);
  };

  const handleCancel = () => {
    resetDraft();
    onDone();
  };

  const handleSave = () => {
    const input = toQSOInput(qso, {
      qslSentStatus: sentStatus,
      qslSentDate: sentDate ? sentDate : undefined,
      qslSentMethod: sentMethod ?? undefined,
      qslReceivedStatus: receivedStatus,
      qslReceivedDate: receivedDate ? receivedDate : undefined,
      qslReceivedMethod: receivedMethod ?? undefined,
      notes: notes.trim(),
    });
    updateQSO.mutate(
      { id: qso.id, input },
      {
        onSuccess: () => {
          toast.success(`QSL updated for ${qso.callSign}`);
          onDone();
        },
        onError: () => toast.error("Could not save the QSL record."),
      },
    );
  };

  if (editing) {
    return (
      <div
        data-ocid={`qsl.contact.edit.${index + 1}`}
        className="space-y-3 bg-muted/30 px-4 py-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-semibold text-foreground">
            {qso.callSign}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {qso.band} · {qso.mode} · {formatUtcDate(qso.date)}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <fieldset className="space-y-2 rounded-md border border-border px-3 py-2.5">
            <legend className="px-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Sent
            </legend>
            <Select
              value={sentStatus}
              onValueChange={(value) => setSentStatus(value as QSLStatus)}
            >
              <SelectTrigger
                data-ocid={`qsl.contact.sent_status.${index + 1}`}
                className={cn("h-9", inputClass)}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border bg-popover">
                {QSL_STATUS_ORDER.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              data-ocid={`qsl.contact.sent_date.${index + 1}`}
              value={sentDate}
              onChange={(e) => setSentDate(e.target.value)}
              className={cn("h-9 font-mono", inputClass)}
              aria-label="QSL sent date"
            />
            <Select
              value={sentMethod ?? NONE_METHOD}
              onValueChange={(value) =>
                setSentMethod(
                  value === NONE_METHOD ? null : (value as QSLMethod),
                )
              }
            >
              <SelectTrigger
                data-ocid={`qsl.contact.sent_method.${index + 1}`}
                className={cn("h-9", inputClass)}
              >
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent className="border-border bg-popover">
                <SelectItem value={NONE_METHOD}>No method</SelectItem>
                {QSL_METHOD_ORDER.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </fieldset>

          <fieldset className="space-y-2 rounded-md border border-border px-3 py-2.5">
            <legend className="px-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Received
            </legend>
            <Select
              value={receivedStatus}
              onValueChange={(value) => setReceivedStatus(value as QSLStatus)}
            >
              <SelectTrigger
                data-ocid={`qsl.contact.received_status.${index + 1}`}
                className={cn("h-9", inputClass)}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border bg-popover">
                {QSL_STATUS_ORDER.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              data-ocid={`qsl.contact.received_date.${index + 1}`}
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
              className={cn("h-9 font-mono", inputClass)}
              aria-label="QSL received date"
            />
            <Select
              value={receivedMethod ?? NONE_METHOD}
              onValueChange={(value) =>
                setReceivedMethod(
                  value === NONE_METHOD ? null : (value as QSLMethod),
                )
              }
            >
              <SelectTrigger
                data-ocid={`qsl.contact.received_method.${index + 1}`}
                className={cn("h-9", inputClass)}
              >
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent className="border-border bg-popover">
                <SelectItem value={NONE_METHOD}>No method</SelectItem>
                {QSL_METHOD_ORDER.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </fieldset>
        </div>

        <Input
          data-ocid={`qsl.contact.notes.${index + 1}`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="QSL notes for this contact"
          className={cn("h-9", inputClass)}
          aria-label="QSL notes"
        />

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-ocid={`qsl.contact.cancel.${index + 1}`}
            onClick={handleCancel}
            disabled={updateQSO.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            data-ocid={`qsl.contact.save.${index + 1}`}
            onClick={handleSave}
            disabled={updateQSO.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {updateQSO.isPending ? "Saving…" : "Save QSL"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-ocid={`qsl.contact.row.${index + 1}`}
      className="log-row flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-semibold text-foreground">
            {qso.callSign}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {qso.band} · {qso.mode}
          </span>
        </div>
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {formatUtcDate(qso.date)} {qso.time} UTC
          {qso.notes ? ` · ${qso.notes}` : ""}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            Sent
          </span>
          <StatusChip
            status={qslStatusKind(qso.qslSentStatus)}
            label={qso.qslSentStatus}
          />
          {qso.qslSentDate ? (
            <span className="font-mono text-[10px] tabular text-muted-foreground">
              {formatUtcDate(qso.qslSentDate)}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            Rcvd
          </span>
          <StatusChip
            status={qslStatusKind(qso.qslReceivedStatus)}
            label={qso.qslReceivedStatus}
          />
          {qso.qslReceivedDate ? (
            <span className="font-mono text-[10px] tabular text-muted-foreground">
              {formatUtcDate(qso.qslReceivedDate)}
            </span>
          ) : null}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-ocid={`qsl.contact.edit_button.${index + 1}`}
          onClick={onEdit}
          className="h-7 px-2.5 text-xs"
        >
          Edit
        </Button>
      </div>
    </div>
  );
}
