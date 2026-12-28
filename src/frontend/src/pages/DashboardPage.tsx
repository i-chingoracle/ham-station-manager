import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { UtcClock } from "@/components/UtcClock";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import {
  type DrilldownFilter,
  DrilldownFilters,
  EMPTY_FILTER,
} from "@/components/dashboard/DrilldownFilters";
import { RateTrendChart } from "@/components/dashboard/RateTrendChart";
import { StreakPanel } from "@/components/dashboard/StreakPanel";
import { Button } from "@/components/ui/button";
import { useQSOs } from "@/hooks/useQueries";
import {
  buildHeatmap,
  buildRateSeries,
  computeStreaks,
  distinctBands,
  distinctModes,
  normalizeQsoDate,
} from "@/lib/dashboardStats";
import { nowUtcDate } from "@/lib/utcTime";
import { cn } from "@/lib/utils";
import { CalendarRange, Radio, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import type { Page } from "../App";

const RATE_RANGES = [
  { key: "30d", label: "30 days", bucketDays: 1, bucketCount: 30 },
  { key: "12w", label: "12 weeks", bucketDays: 7, bucketCount: 12 },
  { key: "12m", label: "12 months", bucketDays: 30, bucketCount: 12 },
] as const;

type RangeKey = (typeof RATE_RANGES)[number]["key"];

function matchesFilter(
  qso: { date: string; band: string; mode: string },
  filter: DrilldownFilter,
): boolean {
  const date = normalizeQsoDate(qso.date);
  if (filter.fromDate && date < filter.fromDate) return false;
  if (filter.toDate && date > filter.toDate) return false;
  if (filter.band && qso.band !== filter.band) return false;
  if (filter.mode && qso.mode !== filter.mode) return false;
  return true;
}

function StatTile({
  label,
  value,
  hint,
  ocid,
}: {
  label: string;
  value: string;
  hint: string;
  ocid: string;
}) {
  return (
    <div
      data-ocid={ocid}
      className="panel-inset rounded-lg border border-border px-4 py-3"
    >
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-semibold tabular text-foreground">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

/**
 * Dashboard: QSO rate trend, UTC activity heatmap, logging streaks and
 * date/band/mode filters that drill down into the logbook.
 */
export function DashboardPage({
  onNavigate,
}: { onNavigate: (page: Page) => void }) {
  const { data: qsos, isLoading } = useQSOs(null);
  const [filter, setFilter] = useState<DrilldownFilter>(EMPTY_FILTER);
  const [range, setRange] = useState<RangeKey>("30d");

  const today = nowUtcDate();
  const allQsos = useMemo(() => qsos ?? [], [qsos]);

  const filtered = useMemo(
    () => allQsos.filter((q) => matchesFilter(q, filter)),
    [allQsos, filter],
  );

  const bands = useMemo(() => distinctBands(allQsos), [allQsos]);
  const modes = useMemo(() => distinctModes(allQsos), [allQsos]);

  const activeDates = useMemo(
    () =>
      new Set(filtered.map((q) => normalizeQsoDate(q.date)).filter(Boolean)),
    [filtered],
  );
  const streaks = useMemo(
    () => computeStreaks(activeDates, today),
    [activeDates, today],
  );

  const rangeConfig =
    RATE_RANGES.find((r) => r.key === range) ?? RATE_RANGES[0];
  const ratePoints = useMemo(
    () =>
      buildRateSeries(
        filtered,
        today,
        rangeConfig.bucketDays,
        rangeConfig.bucketCount,
      ),
    [filtered, today, rangeConfig.bucketDays, rangeConfig.bucketCount],
  );

  const heatmap = useMemo(() => buildHeatmap(filtered), [filtered]);

  const drilldown = () => {
    const params = new URLSearchParams();
    if (filter.fromDate) params.set("from", filter.fromDate);
    if (filter.toDate) params.set("to", filter.toDate);
    if (filter.band) params.set("band", filter.band);
    if (filter.mode) params.set("mode", filter.mode);
    const query = params.toString();
    if (query) window.history.replaceState(null, "", `#log?${query}`);
    onNavigate("log");
  };

  const header = (
    <PageHeader
      title="Dashboard"
      icon={Radio}
      status={<UtcClock />}
      subtitle="Rate trends, streaks and band activity for your station."
      actions={
        <Button
          type="button"
          data-ocid="dashboard.log_button"
          onClick={() => onNavigate("log")}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          Open the logbook
        </Button>
      }
    />
  );

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6" data-ocid="dashboard.page">
        {header}
        <Panel className="mt-6" label="Station overview">
          <LoadingState rows={6} data-ocid="dashboard.loading_state" />
        </Panel>
      </div>
    );
  }

  if (allQsos.length === 0) {
    return (
      <div className="p-4 sm:p-6" data-ocid="dashboard.page">
        {header}
        <Panel className="mt-6" label="Station overview">
          <EmptyState
            icon={Radio}
            data-ocid="dashboard.empty_state"
            title="No contacts logged yet"
            description="Log your first QSO or import an ADIF file, and your rate trends, UTC heatmap and streaks will appear here."
            action={
              <Button
                type="button"
                data-ocid="dashboard.empty_log_button"
                onClick={() => onNavigate("log")}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Log a contact
              </Button>
            }
          />
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 sm:p-6" data-ocid="dashboard.page">
      {header}

      <DrilldownFilters
        value={filter}
        bands={bands}
        modes={modes}
        matchCount={filtered.length}
        onChange={setFilter}
        onDrilldown={drilldown}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Contacts in view"
          value={String(filtered.length)}
          hint={`of ${allQsos.length} logged`}
          ocid="dashboard.stat.contacts"
        />
        <StatTile
          label="Active UTC days"
          value={String(activeDates.size)}
          hint="days with at least one QSO"
          ocid="dashboard.stat.active_days"
        />
        <StatTile
          label="Bands worked"
          value={String(new Set(filtered.map((q) => q.band)).size)}
          hint="distinct bands in view"
          ocid="dashboard.stat.bands"
        />
        <StatTile
          label="Modes worked"
          value={String(new Set(filtered.map((q) => q.mode)).size)}
          hint="distinct modes in view"
          ocid="dashboard.stat.modes"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp
                className="h-3.5 w-3.5 text-amber"
                strokeWidth={1.75}
              />
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Rate window
              </span>
            </div>
            <div
              className="flex items-center gap-1 rounded-md border border-border bg-muted/30 p-0.5"
              data-ocid="dashboard.rate_range.tabs"
            >
              {RATE_RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  data-ocid={`dashboard.rate_range.${r.key}`}
                  onClick={() => setRange(r.key)}
                  aria-pressed={range === r.key}
                  className={cn(
                    "rounded px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors duration-150",
                    range === r.key
                      ? "bg-primary/15 text-amber"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <RateTrendChart
            points={ratePoints}
            bucketDays={rangeConfig.bucketDays}
            total={filtered.length}
          />
        </div>

        <div className="space-y-4">
          <StreakPanel streaks={streaks} />
          <Panel label="Drill-down" data-ocid="dashboard.drilldown_panel">
            <div className="flex items-start gap-3 p-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
                <CalendarRange
                  className="h-4 w-4 text-amber"
                  strokeWidth={1.5}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-foreground">
                  {filtered.length} contact{filtered.length === 1 ? "" : "s"}{" "}
                  match the current filters.
                </p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                  Open the logbook to review, edit or export exactly these
                  records.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  data-ocid="dashboard.drilldown_open_button"
                  onClick={drilldown}
                  disabled={filtered.length === 0}
                  className="mt-3 h-8 gap-1.5 border-border text-xs hover:border-primary/40 hover:text-amber"
                >
                  Review in logbook
                </Button>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <ActivityHeatmap
        cells={heatmap.cells}
        max={heatmap.max}
        total={heatmap.total}
      />
    </div>
  );
}
