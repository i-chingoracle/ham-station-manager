import { Panel } from "@/components/Panel";
import type { StreakStats } from "@/lib/dashboardStats";
import { formatUtcDate } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import { Flame, Trophy } from "lucide-react";

interface StreakPanelProps {
  streaks: StreakStats;
}

function StreakStat({
  icon: Icon,
  label,
  value,
  unit,
  accent,
  note,
  ocid,
}: {
  icon: typeof Flame;
  label: string;
  value: number;
  unit: string;
  accent: "amber" | "signal";
  note: string;
  ocid: string;
}) {
  return (
    <div
      data-ocid={ocid}
      className="panel-inset flex flex-col gap-1 rounded-lg border border-border px-4 py-3"
    >
      <div className="flex items-center gap-1.5">
        <Icon
          className={cn(
            "h-3.5 w-3.5",
            accent === "amber" ? "text-amber" : "text-signal",
          )}
          strokeWidth={1.75}
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display text-3xl font-semibold tabular leading-none",
            accent === "amber" ? "text-amber" : "text-signal",
          )}
        >
          {value}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {unit}
        </span>
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground">{note}</p>
    </div>
  );
}

/**
 * Current and longest logging streaks. A streak is consecutive UTC dates with
 * at least one QSO; the current streak stays alive through today or yesterday.
 */
export function StreakPanel({ streaks }: StreakPanelProps) {
  const { current, longest, lastActiveDate, currentAlive } = streaks;

  const currentNote = currentAlive
    ? "Consecutive UTC days logged, still running."
    : current > 0
      ? "Streak paused — log a contact today to resume."
      : "No active streak. Log a contact to start one.";

  const longestNote =
    lastActiveDate !== null
      ? `Best run on record · last logged ${formatUtcDate(lastActiveDate)}`
      : "No contacts logged yet.";

  return (
    <Panel label="Logging streaks" data-ocid="dashboard.streak_panel">
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        <StreakStat
          icon={Flame}
          label="Current streak"
          value={current}
          unit={current === 1 ? "day" : "days"}
          accent="amber"
          note={currentNote}
          ocid="dashboard.streak.current"
        />
        <StreakStat
          icon={Trophy}
          label="Longest streak"
          value={longest}
          unit={longest === 1 ? "day" : "days"}
          accent="signal"
          note={longestNote}
          ocid="dashboard.streak.longest"
        />
      </div>
    </Panel>
  );
}
