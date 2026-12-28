import type { StatusKind } from "@/components/StatusChip";
import { cn } from "@/lib/utils";

interface StatusLegendProps {
  className?: string;
}

const LEGEND: Array<{ kind: StatusKind; label: string; swatch: string }> = [
  {
    kind: "worked",
    label: "Worked",
    swatch: "bg-[oklch(var(--status-worked))]",
  },
  {
    kind: "confirmed",
    label: "Confirmed",
    swatch: "bg-[oklch(var(--status-confirmed))]",
  },
  {
    kind: "credited",
    label: "Credited",
    swatch: "bg-[oklch(var(--status-credited))]",
  },
  {
    kind: "missing",
    label: "Missing",
    swatch: "bg-[oklch(var(--status-missing))] border border-border",
  },
];

/** Compact key for the four award status lamps. */
export function StatusLegend({ className }: StatusLegendProps) {
  return (
    <ul
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}
      aria-label="Status legend"
    >
      {LEGEND.map((entry) => (
        <li
          key={entry.kind}
          className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
        >
          <span
            className={cn("h-2.5 w-2.5 rounded-sm", entry.swatch)}
            aria-hidden="true"
          />
          {entry.label}
        </li>
      ))}
    </ul>
  );
}
