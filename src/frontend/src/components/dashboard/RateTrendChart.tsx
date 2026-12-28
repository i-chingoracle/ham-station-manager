import { Panel } from "@/components/Panel";
import type { RatePoint } from "@/lib/dashboardStats";
import { formatUtcDate } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface RateTrendChartProps {
  points: RatePoint[];
  bucketDays: number;
  total: number;
}

const RANGE_LABEL: Record<number, string> = {
  1: "Daily",
  7: "Weekly",
  30: "Monthly",
};

function shortDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

interface TooltipPayloadItem {
  payload?: RatePoint;
}

function RateTooltip({
  active,
  payload,
  bucketDays,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  bucketDays: number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 shadow-elevated">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {bucketDays === 1 ? "Day" : `${bucketDays}-day window`}
      </p>
      <p className="mt-0.5 text-xs text-foreground">
        {bucketDays === 1
          ? formatUtcDate(point.date)
          : `${shortDate(point.date)} – ${shortDate(
              new Date(
                Date.parse(`${point.date}T00:00:00Z`) +
                  (bucketDays - 1) * 86_400_000,
              )
                .toISOString()
                .slice(0, 10),
            )}`}
      </p>
      <p className="mt-1 font-mono text-sm tabular text-amber">
        {point.count} QSO{point.count === 1 ? "" : "s"}
      </p>
    </div>
  );
}

/**
 * QSO rate trend over time. A single amber area series on the recessed
 * instrument surface; the axis ticks stay quiet so the shape reads first.
 */
export function RateTrendChart({
  points,
  bucketDays,
  total,
}: RateTrendChartProps) {
  const data = useMemo(
    () => points.map((p) => ({ ...p, label: shortDate(p.date) })),
    [points],
  );

  const peak = useMemo(
    () => points.reduce((m, p) => Math.max(m, p.count), 0),
    [points],
  );

  return (
    <Panel
      label="QSO rate trend"
      data-ocid="dashboard.rate_panel"
      action={
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <span>{RANGE_LABEL[bucketDays] ?? `${bucketDays}-day`}</span>
          <span className="text-foreground/70">
            {total} total · peak {peak}
          </span>
        </div>
      }
    >
      <div
        className="h-56 w-full px-2 pb-3 pt-4"
        data-ocid="dashboard.rate_chart"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 4, right: 12, bottom: 0, left: -18 }}
          >
            <defs>
              <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="oklch(var(--chart-1))"
                  stopOpacity={0.42}
                />
                <stop
                  offset="100%"
                  stopColor="oklch(var(--chart-1))"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="2 4"
              stroke="oklch(var(--border))"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: "oklch(var(--border))" }}
              minTickGap={28}
              interval="preserveStartEnd"
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              cursor={{ stroke: "oklch(var(--primary))", strokeWidth: 1 }}
              content={<RateTooltip bucketDays={bucketDays} />}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="oklch(var(--chart-1))"
              strokeWidth={2}
              fill="url(#rateFill)"
              activeDot={{
                r: 3.5,
                fill: "oklch(var(--primary))",
                stroke: "oklch(var(--background))",
                strokeWidth: 2,
              }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-between border-t border-border px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>Oldest</span>
        <span className={cn("text-signal")}>UTC buckets</span>
        <span>Today</span>
      </div>
    </Panel>
  );
}
