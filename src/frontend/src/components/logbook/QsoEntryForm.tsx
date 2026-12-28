import type { DxccEntity, QSLMethod, QSLStatus } from "@/backend";
import { Field, fieldInputClass } from "@/components/logbook/Field";
import {
  BANDS,
  MODES,
  QSL_METHOD_OPTIONS,
  QSL_STATUS_OPTIONS,
  SUBMODES,
} from "@/components/logbook/types";
import type { QsoDraft } from "@/components/logbook/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ALL_US_STATES } from "@/lib/dxcc";
import { cn } from "@/lib/utils";
import { Loader2, Save, Sparkles, X } from "lucide-react";
import type { RefObject } from "react";

export interface DraftErrors {
  callSign?: string;
  date?: string;
  time?: string;
  band?: string;
  mode?: string;
  frequency?: string;
}

interface QsoEntryFormProps {
  draft: QsoDraft;
  errors: DraftErrors;
  onChange: (patch: Partial<QsoDraft>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onUseNow: () => void;
  onApplySuggestion: () => void;
  suggestion: DxccEntity | null;
  isEditing: boolean;
  isPending: boolean;
  submitError: string | null;
  callSignRef: RefObject<HTMLInputElement | null>;
}

const NONE = "__none__";

/**
 * Keyboard-first contact entry. Call sign, date, time, band and mode are the
 * required dials; the rest are optional detail. Inferred DXCC and the current
 * UTC time are shown for review before saving.
 */
export function QsoEntryForm({
  draft,
  errors,
  onChange,
  onSubmit,
  onCancel,
  onUseNow,
  onApplySuggestion,
  suggestion,
  isEditing,
  isPending,
  submitError,
  callSignRef,
}: QsoEntryFormProps) {
  const submodeOptions = SUBMODES[draft.mode] ?? [];

  return (
    <form
      data-ocid="log.entry_form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-3 p-4"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <Field
          label="Call sign"
          htmlFor="qso-call"
          error={errors.callSign}
          className="col-span-2"
        >
          <Input
            id="qso-call"
            ref={callSignRef}
            data-ocid="log.call_input"
            value={draft.callSign}
            onChange={(e) =>
              onChange({ callSign: e.target.value.toUpperCase() })
            }
            placeholder="K1ABC"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!errors.callSign}
            className={cn(fieldInputClass, "callsign uppercase")}
          />
        </Field>

        <Field label="UTC date" htmlFor="qso-date" error={errors.date}>
          <Input
            id="qso-date"
            type="date"
            data-ocid="log.date_input"
            value={draft.date}
            onChange={(e) => onChange({ date: e.target.value })}
            aria-invalid={!!errors.date}
            className={fieldInputClass}
          />
        </Field>

        <Field
          label="UTC time"
          htmlFor="qso-time"
          error={errors.time}
          hint={
            <button
              type="button"
              onClick={onUseNow}
              data-ocid="log.use_now_button"
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Use now
            </button>
          }
        >
          <Input
            id="qso-time"
            type="time"
            data-ocid="log.time_input"
            value={draft.time}
            onChange={(e) => onChange({ time: e.target.value })}
            aria-invalid={!!errors.time}
            className={fieldInputClass}
          />
        </Field>

        <Field label="Band" htmlFor="qso-band" error={errors.band}>
          <Select
            value={draft.band || NONE}
            onValueChange={(v) => onChange({ band: v === NONE ? "" : v })}
          >
            <SelectTrigger
              id="qso-band"
              data-ocid="log.band_input"
              aria-invalid={!!errors.band}
              className="h-8 w-full border-border bg-muted/30 font-mono text-sm"
            >
              <SelectValue placeholder="Band" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Select band</SelectItem>
              {BANDS.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field
          label="Frequency (kHz)"
          htmlFor="qso-freq"
          error={errors.frequency}
        >
          <Input
            id="qso-freq"
            inputMode="decimal"
            data-ocid="log.frequency_input"
            value={draft.frequency}
            onChange={(e) => onChange({ frequency: e.target.value })}
            placeholder="14074"
            aria-invalid={!!errors.frequency}
            className={fieldInputClass}
          />
        </Field>

        <Field label="Mode" htmlFor="qso-mode" error={errors.mode}>
          <Select
            value={draft.mode || NONE}
            onValueChange={(v) =>
              onChange({ mode: v === NONE ? "" : v, submode: "" })
            }
          >
            <SelectTrigger
              id="qso-mode"
              data-ocid="log.mode_input"
              aria-invalid={!!errors.mode}
              className="h-8 w-full border-border bg-muted/30 font-mono text-sm"
            >
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Select mode</SelectItem>
              {MODES.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Submode" htmlFor="qso-submode">
          {submodeOptions.length > 0 ? (
            <Select
              value={draft.submode || NONE}
              onValueChange={(v) => onChange({ submode: v === NONE ? "" : v })}
            >
              <SelectTrigger
                id="qso-submode"
                data-ocid="log.submode_input"
                className="h-8 w-full border-border bg-muted/30 font-mono text-sm"
              >
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>—</SelectItem>
                {submodeOptions.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              id="qso-submode"
              data-ocid="log.submode_input"
              value={draft.submode}
              onChange={(e) => onChange({ submode: e.target.value })}
              placeholder="—"
              className={fieldInputClass}
            />
          )}
        </Field>

        <Field label="RST sent" htmlFor="qso-rst-sent">
          <Input
            id="qso-rst-sent"
            data-ocid="log.rst_sent_input"
            value={draft.rstSent}
            onChange={(e) => onChange({ rstSent: e.target.value })}
            placeholder="599"
            className={fieldInputClass}
          />
        </Field>

        <Field label="RST received" htmlFor="qso-rst-rcvd">
          <Input
            id="qso-rst-rcvd"
            data-ocid="log.rst_received_input"
            value={draft.rstReceived}
            onChange={(e) => onChange({ rstReceived: e.target.value })}
            placeholder="599"
            className={fieldInputClass}
          />
        </Field>

        <Field label="Grid square" htmlFor="qso-grid">
          <Input
            id="qso-grid"
            data-ocid="log.grid_input"
            value={draft.gridSquare}
            onChange={(e) =>
              onChange({ gridSquare: e.target.value.toUpperCase() })
            }
            placeholder="FN31pr"
            className={cn(fieldInputClass, "uppercase")}
          />
        </Field>

        <Field label="State" htmlFor="qso-state">
          <Select
            value={draft.state || NONE}
            onValueChange={(v) => onChange({ state: v === NONE ? "" : v })}
          >
            <SelectTrigger
              id="qso-state"
              data-ocid="log.state_input"
              className="h-8 w-full border-border bg-muted/30 font-mono text-sm"
            >
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>—</SelectItem>
              {ALL_US_STATES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      {/* Inferred DXCC entity — review before saving */}
      <div
        data-ocid="log.dxcc_inferred"
        className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/20 px-3 py-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          DXCC entity
        </span>
        <span className="text-sm text-foreground">
          {draft.dxccEntityName || "Not set"}
          {draft.dxccEntityCode ? (
            <span className="ml-1.5 font-mono text-xs text-muted-foreground">
              #{draft.dxccEntityCode}
            </span>
          ) : null}
        </span>
        {suggestion &&
        suggestion.name !== draft.dxccEntityName &&
        draft.callSign.trim() !== "" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-ocid="log.apply_dxcc_button"
            onClick={onApplySuggestion}
            className="h-6 gap-1 px-2 text-[11px]"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Use {suggestion.name}
          </Button>
        ) : null}
        {draft.dxccEntityName ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-ocid="log.clear_dxcc_button"
            onClick={() => onChange({ dxccEntityCode: "", dxccEntityName: "" })}
            className="ml-auto h-6 gap-1 px-2 text-[11px] text-muted-foreground"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Contest exchange sent" htmlFor="qso-stx">
          <Input
            id="qso-stx"
            data-ocid="log.exchange_sent_input"
            value={draft.contestExchangeSent}
            onChange={(e) => onChange({ contestExchangeSent: e.target.value })}
            placeholder="59 05"
            className={fieldInputClass}
          />
        </Field>
        <Field label="Contest exchange received" htmlFor="qso-srx">
          <Input
            id="qso-srx"
            data-ocid="log.exchange_received_input"
            value={draft.contestExchangeReceived}
            onChange={(e) =>
              onChange({ contestExchangeReceived: e.target.value })
            }
            placeholder="59 14"
            className={fieldInputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/20 p-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            QSL sent
          </p>
          <div className="flex items-center gap-2">
            <Select
              value={draft.qslSentStatus}
              onValueChange={(v) => onChange({ qslSentStatus: v as QSLStatus })}
            >
              <SelectTrigger
                data-ocid="log.qsl_sent_status_input"
                aria-label="QSL sent status"
                className="h-8 flex-1 border-border bg-muted/30 font-mono text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QSL_STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={draft.qslSentMethod || NONE}
              onValueChange={(v) =>
                onChange({
                  qslSentMethod: v === NONE ? "" : (v as QSLMethod),
                })
              }
            >
              <SelectTrigger
                data-ocid="log.qsl_sent_method_input"
                aria-label="QSL sent method"
                className="h-8 w-[7rem] border-border bg-muted/30 font-mono text-xs"
              >
                <SelectValue placeholder="Via" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Via —</SelectItem>
                {QSL_METHOD_OPTIONS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox
              data-ocid="log.lotw_sent_checkbox"
              aria-label="Uploaded to LoTW"
              checked={draft.lotwSent}
              onCheckedChange={(v) => onChange({ lotwSent: v === true })}
            />
            Uploaded to LoTW
          </span>
        </div>

        <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/20 p-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            QSL received
          </p>
          <div className="flex items-center gap-2">
            <Select
              value={draft.qslReceivedStatus}
              onValueChange={(v) =>
                onChange({ qslReceivedStatus: v as QSLStatus })
              }
            >
              <SelectTrigger
                data-ocid="log.qsl_received_status_input"
                aria-label="QSL received status"
                className="h-8 flex-1 border-border bg-muted/30 font-mono text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QSL_STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={draft.qslReceivedMethod || NONE}
              onValueChange={(v) =>
                onChange({
                  qslReceivedMethod: v === NONE ? "" : (v as QSLMethod),
                })
              }
            >
              <SelectTrigger
                data-ocid="log.qsl_received_method_input"
                aria-label="QSL received method"
                className="h-8 w-[7rem] border-border bg-muted/30 font-mono text-xs"
              >
                <SelectValue placeholder="Via" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Via —</SelectItem>
                {QSL_METHOD_OPTIONS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox
              data-ocid="log.lotw_received_checkbox"
              aria-label="Confirmed on LoTW"
              checked={draft.lotwReceived}
              onCheckedChange={(v) => onChange({ lotwReceived: v === true })}
            />
            Confirmed on LoTW
          </span>
        </div>
      </div>

      <Field label="Notes" htmlFor="qso-notes">
        <Textarea
          id="qso-notes"
          data-ocid="log.notes_input"
          value={draft.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder="Antenna, power, operator remarks…"
          rows={2}
          className="min-h-[3rem] resize-y border-border bg-muted/30 text-sm focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40"
        />
      </Field>

      {submitError ? (
        <p className="text-xs text-destructive" role="alert">
          {submitError}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
        {isEditing ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-ocid="log.cancel_edit_button"
            onClick={onCancel}
            className="h-8 text-xs"
          >
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          size="sm"
          data-ocid="log.save_button"
          disabled={isPending}
          className="h-8 gap-1.5 text-xs"
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {isEditing ? "Save changes" : "Log contact"}
        </Button>
      </div>
    </form>
  );
}
