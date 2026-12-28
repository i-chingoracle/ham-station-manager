import { AwardType } from "@/backend";
import type { GapRow } from "@/backend";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { Panel } from "@/components/Panel";
import { StatusChip } from "@/components/StatusChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAwardGapAnalysis } from "@/hooks/useQueries";
import { Search, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { QsoDrilldownDialog } from "./QsoDrilldownDialog";
import { formatCount, statusKind } from "./awardUtils";

const ALL = "__all__";

const GAP_TYPES: Array<{ value: AwardType; label: string }> = [
  { value: AwardType.DXCC, label: "DXCC" },
  { value: AwardType.DXCC_CHALLENGE, label: "DXCC Challenge" },
  { value: AwardType.WAS, label: "WAS" },
];

interface DrillState {
  title: string;
  description: string;
  qsoIds: bigint[];
}

/** Gap analysis by entity, band and mode with drill-down to matching contacts. */
export function GapAnalysisPanel() {
  const [awardType, setAwardType] = useState<AwardType>(AwardType.DXCC);
  const [band, setBand] = useState(ALL);
  const [mode, setMode] = useState(ALL);
  const [query, setQuery] = useState("");
  const [drill, setDrill] = useState<DrillState | null>(null);

  const { data: rows, isLoading } = useAwardGapAnalysis(awardType);

  const bands = useMemo(
    () =>
      Array.from(
        new Set((rows ?? []).map((r) => r.band).filter(Boolean) as string[]),
      ).sort(),
    [rows],
  );
  const modes = useMemo(
    () =>
      Array.from(
        new Set((rows ?? []).map((r) => r.mode).filter(Boolean) as string[]),
      ).sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter((r) => {
      if (band !== ALL && r.band !== band) return false;
      if (mode !== ALL && r.mode !== mode) return false;
      if (q) {
        const hay =
          `${r.entityName ?? ""} ${r.state ?? ""} ${r.entityCode?.toString() ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, band, mode, query]);

  const openDrill = (row: GapRow) => {
    const slot = [row.entityName ?? row.state ?? "Slot", row.band, row.mode]
      .filter(Boolean)
      .join(" · ");
    setDrill({
      title: slot,
      description: `${row.qsoIds.length} matching contact${row.qsoIds.length === 1 ? "" : "s"} · ${awardType}`,
      qsoIds: row.qsoIds,
    });
  };

  return (
    <Panel
      label="Gap analysis"
      action={
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {formatCount(filtered.length)} slots
        </span>
      }
      data-ocid="awards.gap.panel"
    >
      <div className="flex flex-col gap-2 border-b border-border p-3 lg:flex-row lg:items-center">
        <Select
          value={awardType}
          onValueChange={(v) => {
            setAwardType(v as AwardType);
            setBand(ALL);
            setMode(ALL);
          }}
        >
          <SelectTrigger
            className="h-8 w-full text-sm lg:w-44 bg-muted/30 border-border"
            data-ocid="awards.gap.type.select"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GAP_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={band} onValueChange={setBand}>
          <SelectTrigger
            className="h-8 w-full text-sm lg:w-32 bg-muted/30 border-border"
            data-ocid="awards.gap.band.select"
          >
            <SelectValue placeholder="Band" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All bands</SelectItem>
            {bands.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={mode} onValueChange={setMode}>
          <SelectTrigger
            className="h-8 w-full text-sm lg:w-32 bg-muted/30 border-border"
            data-ocid="awards.gap.mode.select"
          >
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All modes</SelectItem>
            {modes.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative lg:ml-auto lg:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter entity or state"
            className="h-8 pl-8 text-sm bg-muted/30 border-border"
            data-ocid="awards.gap.search_input"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState rows={6} data-ocid="awards.gap.loading_state" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No slots to analyse"
          description="Log contacts with a DXCC entity, band and mode to see worked, confirmed and credited gaps."
          data-ocid="awards.gap.empty_state"
        />
      ) : (
        <div className="max-h-[30rem] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-card">
              <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="px-3 py-2 font-medium">Entity / State</th>
                <th className="px-3 py-2 font-medium">Band</th>
                <th className="px-3 py-2 font-medium">Mode</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 text-right font-medium">Contacts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((row, i) => (
                <tr
                  key={`${row.entityCode?.toString() ?? row.state ?? "slot"}-${row.band ?? ""}-${row.mode ?? ""}-${i}`}
                  className="log-row cursor-pointer"
                  onClick={() => openDrill(row)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openDrill(row);
                    }
                  }}
                  tabIndex={0}
                  data-ocid={`awards.gap.row.${i + 1}`}
                >
                  <td className="px-3 py-2 text-foreground">
                    {row.entityName ?? row.state ?? "—"}
                    {row.entityCode !== undefined ? (
                      <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">
                        #{row.entityCode.toString()}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                    {row.band ?? "—"}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                    {row.mode ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    <StatusChip status={statusKind(row.status)} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto p-0 font-mono text-xs tabular"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDrill(row);
                      }}
                      data-ocid={`awards.gap.drill_button.${i + 1}`}
                    >
                      {formatCount(row.qsoIds.length)}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <QsoDrilldownDialog
        open={drill !== null}
        onOpenChange={(open) => {
          if (!open) setDrill(null);
        }}
        title={drill?.title ?? ""}
        description={drill?.description}
        qsoIds={drill?.qsoIds ?? []}
      />
    </Panel>
  );
}
