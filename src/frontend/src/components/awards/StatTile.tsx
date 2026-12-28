import { Panel } from "@/components/Panel";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatTileProps {
  label: string;
  value: string;
  /** Optional secondary line under the value. */
  hint?: string;
  icon?: LucideIcon;
  /** Accent tone for the value and icon. */
  tone?: "worked" | "confirmed" | "credited" | "neutral";
  className?: string;
  "data-ocid"?: string;
}

const TONE_VALUE: Record<NonNullable<StatTileProps["tone"]>, string> = {
  worked: "text-[oklch(var(--status-worked))]",
  confirmed: "text-[oklch(var(--status-confirmed))]",
  credited: "text-[oklch(var(--status-credited))]",
  neutral: "text-foreground",
};

const TONE_ICON: Record<NonNullable<StatTileProps["tone"]>, string> = {
  worked: "text-[oklch(var(--status-worked))]",
  confirmed: "text-[oklch(var(--status-confirmed))]",
  credited: "text-[oklch(var(--status-credited))]",
  neutral: "text-muted-foreground",
};

/** Recessed dial-well stat block used across the award totals. */
export function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  tone = "neutral",
  className,
  "data-ocid": dataOcid,
}: StatTileProps) {
  return (
    <Panel inset className={cn("px-4 py-3", className)} data-ocid={dataOcid}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        {Icon ? (
          <Icon
            className={cn("h-3.5 w-3.5", TONE_ICON[tone])}
            strokeWidth={1.5}
          />
        ) : null}
      </div>
      <p
        className={cn(
          "mt-1.5 font-display text-2xl font-semibold tabular",
          TONE_VALUE[tone],
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </Panel>
  );
}
