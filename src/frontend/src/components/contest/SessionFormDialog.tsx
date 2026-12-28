import type { ContestSession, ContestSessionInput } from "@/backend";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONTEST_TEMPLATES, getContestTemplate } from "@/lib/cabrillo";
import { useEffect, useState } from "react";

interface SessionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Existing session when editing; null when creating. */
  session: ContestSession | null;
  /** Defaults pulled from the operator profile for a new session. */
  defaults: {
    operatorCall: string;
    operatorCategory: string;
    power: string;
    category: string;
    club: string;
    mailingAddress: string;
  };
  onSubmit: (input: ContestSessionInput) => void;
  isPending: boolean;
}

interface Draft {
  templateId: string;
  name: string;
  operatorCall: string;
  operatorCategory: string;
  power: string;
  category: string;
  club: string;
  mailingAddress: string;
  soapbox: string;
}

function draftFrom(
  session: ContestSession | null,
  defaults: SessionFormDialogProps["defaults"],
): Draft {
  if (session) {
    return {
      templateId: session.templateId,
      name: session.name,
      operatorCall: session.operatorCall,
      operatorCategory: session.headers.operatorCategory,
      power: session.headers.power,
      category: session.headers.category,
      club: session.headers.club,
      mailingAddress: session.headers.mailingAddress,
      soapbox: session.headers.soapbox,
    };
  }
  return {
    templateId: CONTEST_TEMPLATES[0].id,
    name: "",
    operatorCall: defaults.operatorCall,
    operatorCategory: defaults.operatorCategory,
    power: defaults.power,
    category: defaults.category,
    club: defaults.club,
    mailingAddress: defaults.mailingAddress,
    soapbox: "",
  };
}

/** Create or edit a contest session with its template and submission headers. */
export function SessionFormDialog({
  open,
  onOpenChange,
  session,
  defaults,
  onSubmit,
  isPending,
}: SessionFormDialogProps) {
  const [draft, setDraft] = useState<Draft>(() => draftFrom(session, defaults));

  // Re-seed the draft only when the dialog opens for a different session.
  useEffect(() => {
    if (open) setDraft(draftFrom(session, defaults));
  }, [open, session, defaults]);

  const template = getContestTemplate(draft.templateId);
  const canSubmit =
    draft.name.trim() !== "" && draft.operatorCall.trim() !== "";

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const handleSubmit = () => {
    if (!canSubmit) return;
    const exchanges = (template?.exchanges ?? []).map((f) => ({
      name: f.name,
      description: f.hint,
      required: f.required,
    }));
    onSubmit({
      templateId: draft.templateId,
      name: draft.name.trim(),
      operatorCall: draft.operatorCall.trim().toUpperCase(),
      exchanges,
      overrides: session?.overrides ?? [],
      headers: {
        operatorCategory: draft.operatorCategory.trim(),
        power: draft.power.trim(),
        category: draft.category.trim(),
        club: draft.club.trim(),
        mailingAddress: draft.mailingAddress.trim(),
        soapbox: draft.soapbox.trim(),
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">
            {session ? "Edit contest session" : "New contest session"}
          </DialogTitle>
          <DialogDescription>
            Pick a contest template. Submission headers pre-fill from your
            operator profile and can be overridden per export later.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="session-template">Contest template</Label>
            <Select
              value={draft.templateId}
              onValueChange={(v) => set("templateId", v)}
            >
              <SelectTrigger
                id="session-template"
                data-ocid="contest.session.template_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTEST_TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {template ? (
              <p className="text-xs text-muted-foreground">
                {template.description}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="session-name">Session name</Label>
            <Input
              id="session-name"
              data-ocid="contest.session.name_input"
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. CQ WW SSB 2026"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="session-call">Operator callsign</Label>
            <Input
              id="session-call"
              data-ocid="contest.session.call_input"
              value={draft.operatorCall}
              onChange={(e) => set("operatorCall", e.target.value)}
              placeholder="e.g. W1AW"
              className="callsign uppercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="session-op-cat">Operator category</Label>
              <Input
                id="session-op-cat"
                data-ocid="contest.session.opcat_input"
                value={draft.operatorCategory}
                onChange={(e) => set("operatorCategory", e.target.value)}
                placeholder="SINGLE-OP"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="session-power">Power</Label>
              <Input
                id="session-power"
                data-ocid="contest.session.power_input"
                value={draft.power}
                onChange={(e) => set("power", e.target.value)}
                placeholder="HIGH"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="session-mode-cat">Mode category</Label>
              <Input
                id="session-mode-cat"
                data-ocid="contest.session.modecat_input"
                value={draft.category}
                onChange={(e) => set("category", e.target.value)}
                placeholder="SSB"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="session-club">Club</Label>
              <Input
                id="session-club"
                data-ocid="contest.session.club_input"
                value={draft.club}
                onChange={(e) => set("club", e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="session-address">Mailing address</Label>
            <Input
              id="session-address"
              data-ocid="contest.session.address_input"
              value={draft.mailingAddress}
              onChange={(e) => set("mailingAddress", e.target.value)}
              placeholder="City, State, Country"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            data-ocid="contest.session.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || isPending}
            data-ocid="contest.session.submit_button"
          >
            {isPending
              ? "Saving…"
              : session
                ? "Save session"
                : "Create session"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
