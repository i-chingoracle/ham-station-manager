import type { ContestQSO, ContestQSOInput } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type ContestTemplate,
  nextSerial,
  validateExchange,
} from "@/lib/cabrillo";
import { nowUtcDate, nowUtcTime } from "@/lib/utcTime";
import { AlertTriangle, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { CONTEST_BANDS, CONTEST_MODES } from "./contestConstants";

interface QsoEntryFormProps {
  template: ContestTemplate;
  sessionId: bigint;
  /** Existing contacts, used for serial numbering and duplicate checks. */
  contacts: ContestQSO[];
  onSubmit: (input: ContestQSOInput) => void;
  isPending: boolean;
}

interface Draft {
  callSign: string;
  band: string;
  mode: string;
  date: string;
  time: string;
  exchangeSent: string;
  exchangeReceived: string;
  serialReceived: string;
}

function emptyDraft(): Draft {
  return {
    callSign: "",
    band: "20m",
    mode: "SSB",
    date: nowUtcDate(),
    time: nowUtcTime(),
    exchangeSent: "",
    exchangeReceived: "",
    serialReceived: "",
  };
}

/** Fast keyboard-first entry of one contest contact. */
export function QsoEntryForm({
  template,
  sessionId,
  contacts,
  onSubmit,
  isPending,
}: QsoEntryFormProps) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);

  const serialSent = useMemo(() => nextSerial(contacts), [contacts]);

  const duplicate = useMemo(() => {
    const call = draft.callSign.trim().toUpperCase();
    if (!call) return false;
    return contacts.some((c) => {
      if (c.callSign.toUpperCase() !== call) return false;
      if (template.id === "ARRL-SS-SSB") return true;
      if (c.band !== draft.band) return false;
      if (template.id === "ARRL-FD") return c.mode === draft.mode;
      return true;
    });
  }, [contacts, draft.callSign, draft.band, draft.mode, template.id]);

  const receivedValidation = useMemo(
    () => validateExchange(template, draft.exchangeReceived),
    [template, draft.exchangeReceived],
  );

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const canSubmit =
    draft.callSign.trim() !== "" &&
    draft.exchangeReceived.trim() !== "" &&
    receivedValidation.valid;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const input: ContestQSOInput = {
      sessionId,
      callSign: draft.callSign.trim().toUpperCase(),
      band: draft.band,
      mode: draft.mode,
      date: draft.date,
      time: draft.time,
      exchangeSent: draft.exchangeSent.trim(),
      exchangeReceived: draft.exchangeReceived.trim(),
      serialSent,
      serialReceived: template.serialReceived
        ? BigInt(Number.parseInt(draft.serialReceived, 10) || 0)
        : BigInt(0),
      multiplier: false,
      points: BigInt(0),
    };
    // Keep band/mode/date/time; clear the per-contact fields for the next entry.
    setDraft((d) => ({
      ...emptyDraft(),
      band: d.band,
      mode: d.mode,
      date: nowUtcDate(),
      time: nowUtcTime(),
    }));
    onSubmit(input);
  };

  return (
    <form
      className="grid gap-3 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      data-ocid="contest.entry.form"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 grid gap-1.5">
          <Label htmlFor="qso-call">Callsign</Label>
          <Input
            id="qso-call"
            data-ocid="contest.entry.call_input"
            value={draft.callSign}
            onChange={(e) => set("callSign", e.target.value)}
            placeholder="Worked station"
            className="callsign uppercase"
            autoComplete="off"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="qso-band">Band</Label>
          <Select value={draft.band} onValueChange={(v) => set("band", v)}>
            <SelectTrigger id="qso-band" data-ocid="contest.entry.band_select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTEST_BANDS.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="qso-mode">Mode</Label>
          <Select value={draft.mode} onValueChange={(v) => set("mode", v)}>
            <SelectTrigger id="qso-mode" data-ocid="contest.entry.mode_select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTEST_MODES.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="grid gap-1.5">
          <Label htmlFor="qso-date">Date (UTC)</Label>
          <Input
            id="qso-date"
            type="date"
            data-ocid="contest.entry.date_input"
            value={draft.date}
            onChange={(e) => set("date", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="qso-time">Time (UTC)</Label>
          <Input
            id="qso-time"
            type="time"
            data-ocid="contest.entry.time_input"
            value={draft.time}
            onChange={(e) => set("time", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="qso-serial-sent">Serial sent</Label>
          <Input
            id="qso-serial-sent"
            value={template.serialSent ? serialSent.toString() : "—"}
            readOnly
            disabled
            className="tabular"
            data-ocid="contest.entry.serial_sent"
          />
        </div>
        {template.serialReceived ? (
          <div className="grid gap-1.5">
            <Label htmlFor="qso-serial-recv">Serial received</Label>
            <Input
              id="qso-serial-recv"
              inputMode="numeric"
              data-ocid="contest.entry.serial_received"
              value={draft.serialReceived}
              onChange={(e) => set("serialReceived", e.target.value)}
              placeholder="0"
              className="tabular"
            />
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="qso-sent">Exchange sent</Label>
          <Input
            id="qso-sent"
            data-ocid="contest.entry.exchange_sent"
            value={draft.exchangeSent}
            onChange={(e) => set("exchangeSent", e.target.value)}
            placeholder={template.exchanges.map((f) => f.label).join(" ")}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="qso-recv">Exchange received</Label>
          <Input
            id="qso-recv"
            data-ocid="contest.entry.exchange_received"
            value={draft.exchangeReceived}
            onChange={(e) => set("exchangeReceived", e.target.value)}
            placeholder={template.exchanges.map((f) => f.label).join(" ")}
            aria-invalid={
              draft.exchangeReceived.trim() !== "" && !receivedValidation.valid
            }
          />
        </div>
      </div>

      {draft.exchangeReceived.trim() !== "" && !receivedValidation.valid ? (
        <p
          className="text-xs text-destructive"
          data-ocid="contest.entry.exchange_error"
        >
          {receivedValidation.errors.join(" ")}
        </p>
      ) : null}

      {duplicate ? (
        <div
          className="flex items-center gap-2 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning"
          data-ocid="contest.entry.duplicate_warning"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>
            Possible duplicate — {template.duplicateRule} You can still log it.
          </span>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {template.serialSent
            ? `Next serial sent: ${serialSent.toString()}`
            : "This contest does not use serial numbers."}
        </p>
        <Button
          type="submit"
          disabled={!canSubmit || isPending}
          data-ocid="contest.entry.submit_button"
        >
          <Plus className="h-4 w-4" />
          {isPending ? "Logging…" : "Log contact"}
        </Button>
      </div>
    </form>
  );
}
