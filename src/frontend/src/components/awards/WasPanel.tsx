import type { WasSummary } from "@/backend";
import { Panel } from "@/components/Panel";
import { StatusChip } from "@/components/StatusChip";
import { ALL_US_STATES } from "@/lib/dxcc";
import { AlertTriangle, Check, Flag, MapPin } from "lucide-react";
import { StatTile } from "./StatTile";
import { formatCount, percent } from "./awardUtils";

interface WasPanelProps {
  summary: WasSummary | null | undefined;
}

/** Worked All States progress across the 50 U.S. states. */
export function WasPanel({ summary }: WasPanelProps) {
  const worked = Number(summary?.worked ?? 0);
  const confirmed = Number(summary?.confirmed ?? 0);
  const credited = Number(summary?.credited ?? 0);
  const missing = summary?.missingStates ?? [];
  const ambiguous = summary?.ambiguousStates ?? [];

  return (
    <Panel
      label="Worked All States"
      action={
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {worked} / {ALL_US_STATES.length} states
        </span>
      }
      data-ocid="awards.was.panel"
    >
      <div className="grid grid-cols-3 gap-3 p-3">
        <StatTile
          label="Worked"
          value={formatCount(worked)}
          hint={`${percent(worked, ALL_US_STATES.length)}% of 50`}
          icon={Flag}
          tone="worked"
          data-ocid="awards.was.worked.tile"
        />
        <StatTile
          label="Confirmed"
          value={formatCount(confirmed)}
          hint={`${percent(confirmed, ALL_US_STATES.length)}% of 50`}
          icon={Check}
          tone="confirmed"
          data-ocid="awards.was.confirmed.tile"
        />
        <StatTile
          label="Credited"
          value={formatCount(credited)}
          hint={`${percent(credited, ALL_US_STATES.length)}% of 50`}
          icon={MapPin}
          tone="credited"
          data-ocid="awards.was.credited.tile"
        />
      </div>

      <div className="grid gap-4 border-t border-border p-3 md:grid-cols-2">
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Missing states · {missing.length}
          </p>
          {missing.length === 0 ? (
            <p className="text-sm text-[oklch(var(--status-confirmed))]">
              All 50 states worked.
            </p>
          ) : (
            <ul
              className="flex flex-wrap gap-1.5"
              data-ocid="awards.was.missing.list"
            >
              {missing.map((st) => (
                <li key={st}>
                  <StatusChip status="missing" label={st} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <AlertTriangle className="h-3 w-3 text-[oklch(var(--warning))]" />
            Ambiguous STATE values · {ambiguous.length}
          </p>
          {ambiguous.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No unrecognized STATE values in the log.
            </p>
          ) : (
            <ul
              className="flex flex-wrap gap-1.5"
              data-ocid="awards.was.ambiguous.list"
            >
              {ambiguous.map((st) => (
                <li key={st}>
                  <span className="inline-flex items-center rounded-full border border-[oklch(var(--warning))]/40 bg-[oklch(var(--warning))]/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[oklch(var(--warning))]">
                    {st}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {ambiguous.length > 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Review these contacts and correct the STATE field to a valid
              2-letter code.
            </p>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
