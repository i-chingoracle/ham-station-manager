import { AwardType } from "@/backend";
import type { AwardCredit, AwardCreditInput, DxccEntity } from "@/backend";
import { Panel } from "@/components/Panel";
import { StatusChip } from "@/components/StatusChip";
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
import { useAddAwardCredit, useDeleteAwardCredit } from "@/hooks/useQueries";
import { Award, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { formatCount } from "./awardUtils";

interface AwardCreditPanelProps {
  credits: AwardCredit[];
  entities: DxccEntity[];
}

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

const CREDIT_TYPES: Array<{ value: AwardType; label: string }> = [
  { value: AwardType.DXCC, label: "DXCC" },
  { value: AwardType.DXCC_CHALLENGE, label: "DXCC Challenge" },
  { value: AwardType.WAS, label: "WAS" },
];

const NONE = "__none__";

/**
 * Records awarded credit separately from QSL confirmation. A credit is the
 * ARRL's acknowledgement of an award slot — it is never inferred from a QSO.
 */
export function AwardCreditPanel({ credits, entities }: AwardCreditPanelProps) {
  const addCredit = useAddAwardCredit();
  const deleteCredit = useDeleteAwardCredit();

  const [awardType, setAwardType] = useState<AwardType>(AwardType.DXCC);
  const [entityCode, setEntityCode] = useState<string>(NONE);
  const [band, setBand] = useState("");
  const [mode, setMode] = useState("");
  const [creditedDate, setCreditedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const entityByCode = new Map(
    entities.map((e) => [e.code.toString(), e.name]),
  );

  const reset = () => {
    setEntityCode(NONE);
    setBand("");
    setMode("");
    setCreditedDate("");
    setNotes("");
  };

  const handleSubmit = () => {
    if (awardType === AwardType.DXCC && entityCode === NONE) {
      setError("Choose the DXCC entity this credit was awarded for.");
      return;
    }
    setError("");
    const entity = entities.find((e) => e.code.toString() === entityCode);
    const input: AwardCreditInput = {
      awardType,
      entityCode: entity ? entity.code : undefined,
      entityName: entity ? entity.name : undefined,
      band: band.trim() || undefined,
      mode: mode.trim().toUpperCase() || undefined,
      creditedDate: creditedDate || undefined,
      notes: notes.trim(),
    };
    addCredit.mutate(input, {
      onSuccess: reset,
      onError: () => setError("Could not record the credit. Please retry."),
    });
  };

  return (
    <Panel
      label="Awarded credit"
      action={
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {formatCount(credits.length)} recorded
        </span>
      }
      data-ocid="awards.credit.panel"
    >
      <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Record form */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground">
                Award
              </Label>
              <Select
                value={awardType}
                onValueChange={(v) => setAwardType(v as AwardType)}
              >
                <SelectTrigger
                  className={`h-9 ${inputClass}`}
                  data-ocid="awards.credit.type.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREDIT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground">
                Credited date
              </Label>
              <Input
                type="date"
                value={creditedDate}
                onChange={(e) => setCreditedDate(e.target.value)}
                className={`h-9 ${inputClass}`}
                data-ocid="awards.credit.date.input"
              />
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block text-xs text-muted-foreground">
              DXCC entity
            </Label>
            <Select value={entityCode} onValueChange={setEntityCode}>
              <SelectTrigger
                className={`h-9 ${inputClass}`}
                data-ocid="awards.credit.entity.select"
              >
                <SelectValue placeholder="Select entity" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value={NONE}>
                  No entity (WAS / band credit)
                </SelectItem>
                {entities.map((e) => (
                  <SelectItem key={e.code.toString()} value={e.code.toString()}>
                    {e.name} · {e.prefix}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground">
                Band
              </Label>
              <Input
                value={band}
                onChange={(e) => setBand(e.target.value)}
                placeholder="20m"
                className={`h-9 font-mono ${inputClass}`}
                data-ocid="awards.credit.band.input"
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground">
                Mode
              </Label>
              <Input
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                placeholder="CW"
                className={`h-9 font-mono uppercase ${inputClass}`}
                data-ocid="awards.credit.mode.input"
              />
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block text-xs text-muted-foreground">
              Notes
            </Label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Certificate number, ARRL reference…"
              className={`h-9 ${inputClass}`}
              data-ocid="awards.credit.notes.input"
            />
          </div>

          {error ? (
            <p
              className="text-xs text-destructive"
              data-ocid="awards.credit.error_state"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={addCredit.isPending}
            className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            data-ocid="awards.credit.add_button"
          >
            {addCredit.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Record credit
          </Button>
        </div>

        {/* Recorded credits */}
        <div className="min-w-0">
          <div className="max-h-[22rem] overflow-y-auto rounded-md border border-border">
            {credits.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center px-4 py-10 text-center"
                data-ocid="awards.credit.empty_state"
              >
                <Award
                  className="mb-2 h-5 w-5 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <p className="text-sm text-muted-foreground">
                  No awarded credit recorded yet.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {credits.map((c, i) => (
                  <li
                    key={c.id.toString()}
                    className="flex items-center gap-3 px-3 py-2.5"
                    data-ocid={`awards.credit.item.${i + 1}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <StatusChip status="credited" />
                        <span className="truncate text-sm text-foreground">
                          {c.entityName ??
                            entityByCode.get(c.entityCode?.toString() ?? "") ??
                            c.state ??
                            c.awardType}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {[c.awardType, c.band, c.mode, c.creditedDate, c.notes]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                      aria-label={`Delete credit for ${c.entityName ?? c.state ?? c.awardType}`}
                      onClick={() => deleteCredit.mutate(c.id)}
                      disabled={deleteCredit.isPending}
                      data-ocid={`awards.credit.delete_button.${i + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}
