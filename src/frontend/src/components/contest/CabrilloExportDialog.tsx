import type { CabrilloPreview, ContestSession } from "@/backend";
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
import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { MISSING_FIELD_LABELS, OVERRIDE_KEYS } from "./contestConstants";

interface CabrilloExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: ContestSession;
  preview: CabrilloPreview | null;
  isPreviewing: boolean;
  onPreview: (overrides: Array<[string, string]>) => void;
}

/** Build the effective header values shown as override defaults. */
function baseValues(session: ContestSession): Record<string, string> {
  const stored = new Map(session.overrides);
  return {
    CONTEST: stored.get("CONTEST") ?? "",
    CALLSIGN: stored.get("CALLSIGN") ?? session.operatorCall,
    "CATEGORY-OPERATOR":
      stored.get("CATEGORY-OPERATOR") ?? session.headers.operatorCategory,
    "CATEGORY-POWER": stored.get("CATEGORY-POWER") ?? session.headers.power,
    "CATEGORY-MODE": stored.get("CATEGORY-MODE") ?? session.headers.category,
    CLUB: stored.get("CLUB") ?? session.headers.club,
    ADDRESS: stored.get("ADDRESS") ?? session.headers.mailingAddress,
    SOAPBOX: stored.get("SOAPBOX") ?? session.headers.soapbox,
  };
}

function missingLabel(code: string): string {
  return MISSING_FIELD_LABELS[code] ?? code;
}

/** Preview the Cabrillo file, flag missing fields, and download it locally. */
export function CabrilloExportDialog({
  open,
  onOpenChange,
  session,
  preview,
  isPreviewing,
  onPreview,
}: CabrilloExportDialogProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    baseValues(session),
  );

  // Build the initial preview once when the dialog mounts (it is remounted
  // fresh each time it opens via a key on the parent).
  useEffect(() => {
    const base = baseValues(session);
    onPreview(
      OVERRIDE_KEYS.map(({ key }) => [key, base[key]]).filter(
        ([, v]) => v !== "",
      ) as Array<[string, string]>,
    );
  }, [session, onPreview]);

  const applyOverrides = () => {
    const overrides = OVERRIDE_KEYS.map(
      ({ key }) => [key, values[key] ?? ""] as [string, string],
    ).filter(([, v]) => v !== "");
    onPreview(overrides);
  };

  const handleDownload = () => {
    if (!preview) return;
    const blob = new Blob([preview.content], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = session.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    a.href = url;
    a.download = `${safeName || "contest"}.cbr`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const missing = preview?.missingFields ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">Cabrillo export</DialogTitle>
          <DialogDescription>
            Review the submission headers and file before downloading. Nothing
            is submitted anywhere — the file is saved to your device.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {OVERRIDE_KEYS.map(({ key, label }) => (
              <div key={key} className="grid gap-1.5">
                <Label htmlFor={`override-${key}`}>{label}</Label>
                <Input
                  id={`override-${key}`}
                  data-ocid={`contest.export.override.${key.toLowerCase()}`}
                  value={values[key] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [key]: e.target.value }))
                  }
                  placeholder={key}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Overrides apply to this export only; the session keeps its saved
              headers.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={applyOverrides}
              disabled={isPreviewing}
              data-ocid="contest.export.refresh_button"
            >
              {isPreviewing ? "Building…" : "Refresh preview"}
            </Button>
          </div>

          {missing.length > 0 ? (
            <div
              className="rounded-md border border-warning/40 bg-warning/10 p-3"
              data-ocid="contest.export.missing_fields"
            >
              <p className="flex items-center gap-2 text-xs font-medium text-warning">
                <AlertTriangle className="h-3.5 w-3.5" />
                {missing.length} required field
                {missing.length === 1 ? "" : "s"} missing
              </p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {missing.map((code) => (
                  <li
                    key={code}
                    className="rounded border border-warning/30 px-1.5 py-0.5 font-mono text-[10px] text-warning"
                  >
                    {missingLabel(code)}
                  </li>
                ))}
              </ul>
            </div>
          ) : preview ? (
            <p
              className="flex items-center gap-2 text-xs text-signal"
              data-ocid="contest.export.ready_state"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              All required fields present — ready to download.
            </p>
          ) : null}

          <div className="grid gap-1.5">
            <Label>File preview</Label>
            <pre
              className="panel-inset max-h-64 overflow-auto rounded-md border border-border p-3 font-mono text-[11px] leading-relaxed text-foreground/90"
              data-ocid="contest.export.preview"
            >
              {isPreviewing
                ? "Building preview…"
                : preview?.content || "No contacts logged yet."}
            </pre>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            data-ocid="contest.export.close_button"
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={handleDownload}
            disabled={!preview || isPreviewing}
            data-ocid="contest.export.download_button"
          >
            <Download className="h-4 w-4" />
            Download .cbr
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
