import { Panel } from "@/components/Panel";
import type { HeatmapCell } from "@/lib/dashboardStats";
import { cn } from "@/lib/utils";

interface ActivityHeatmapProps {
  cells: HeatmapCell[];
  max: number;
  total: number;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const HOURS = Array.from({ length: 24 }, (_, hour) => ({
  hour,
  id: `hour-${hour}`,
}));

/** Five-step amber ramp; step 0 is the empty well. */
const LEVEL_CLASS: Record<number, string> = {
  0: "bg-muted/40",
  1: "bg-primary/25",
  2: "bg-primary/45",
  3: "bg-primary/70",
  4: "bg-primary",
};

function levelFor(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  const ratio = count / max;
  if (ratio > 0.66) return 4;
  if (ratio > 0.4) return 3;
  if (ratio > 0.18) return 2;
  return 1;
}

/**
 * UTC day-of-week × hour activity heatmap. Each cell is a contact count on the
 * amber dial ramp; the busiest hour reads as a solid lamp.
 */
export function ActivityHeatmap({ cells, max, total }: ActivityHeatmapProps) {
  const byKey = new Map<string, number>();
  for (const cell of cells) byKey.set(`${cell.day}-${cell.hour}`, cell.count);

  const hourTicks = [0, 3, 6, 9, 12, 15, 18, 21];

  return (
    <Panel
      label="UTC activity heatmap"
      data-ocid="dashboard.heatmap_panel"
      action={
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {total} contacts · peak {max}
        </span>
      }
    >
      <div className="px-4 pb-4 pt-3" data-ocid="dashboard.heatmap">
        <div className="flex gap-2">
          <div className="flex flex-col justify-between pb-4 pt-0.5">
            {DAY_LABELS.map((label) => (
              <span
                key={label}
                className="h-4 font-mono text-[9px] uppercase leading-4 tracking-wider text-muted-foreground"
              >
                {label}
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]">
              {DAY_LABELS.map((dayLabel, day) =>
                HOURS.map(({ hour, id }) => {
                  const count = byKey.get(`${day}-${hour}`) ?? 0;
                  const level = levelFor(count, max);
                  return (
                    <div
                      key={`${dayLabel}-${id}`}
                      data-ocid={`dashboard.heatmap.cell.${day}.${hour}`}
                      title={`${dayLabel} ${String(hour).padStart(2, "0")}:00 UTC — ${count} QSO${count === 1 ? "" : "s"}`}
                      className={cn(
                        "h-4 rounded-[2px] border border-border/40 transition-colors duration-150",
                        LEVEL_CLASS[level],
                      )}
                    />
                  );
                }),
              )}
            </div>
            <div className="mt-1.5 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]">
              {HOURS.map(({ hour, id }) => (
                <span
                  key={`tick-${id}`}
                  className="text-center font-mono text-[8px] tabular text-muted-foreground"
                >
                  {hourTicks.includes(hour)
                    ? String(hour).padStart(2, "0")
                    : ""}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
          <span>Quiet</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={`legend-${level}`}
              className={cn(
                "h-2.5 w-2.5 rounded-[2px] border border-border/40",
                LEVEL_CLASS[level],
              )}
            />
          ))}
          <span>Busy</span>
        </div>
      </div>
    </Panel>
  );
}
