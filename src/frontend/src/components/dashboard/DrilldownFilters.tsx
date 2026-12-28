import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ArrowRight, Filter, RotateCcw } from "lucide-react";

export interface DrilldownFilter {
  fromDate: string;
  toDate: string;
  band: string;
  mode: string;
}

export const EMPTY_FILTER: DrilldownFilter = {
  fromDate: "",
  toDate: "",
  band: "",
  mode: "",
};

const ALL = "__all__";

interface DrilldownFiltersProps {
  value: DrilldownFilter;
  bands: string[];
  modes: string[];
  matchCount: number;
  onChange: (next: DrilldownFilter) => void;
  onDrilldown: () => void;
}

const controlClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

/**
 * Date / band / mode filters that scope the dashboard and drill down into the
 * logbook for the matching contacts.
 */
export function DrilldownFilters({
  value,
  bands,
  modes,
  matchCount,
  onChange,
  onDrilldown,
}: DrilldownFiltersProps) {
  const isFiltered =
    value.fromDate !== "" ||
    value.toDate !== "" ||
    value.band !== "" ||
    value.mode !== "";

  const set = (patch: Partial<DrilldownFilter>) =>
    onChange({ ...value, ...patch });

  return (
    <div
      data-ocid="dashboard.filters"
      className="rounded-lg border border-border bg-card shadow-subtle"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <Filter className="h-3.5 w-3.5 text-amber" strokeWidth={1.75} />
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Drill down
        </p>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <span className="text-foreground/80">{matchCount}</span> match
          {matchCount === 1 ? "" : "es"}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <div className="min-w-0">
          <Label
            htmlFor="dash-from"
            className="mb-1.5 block text-[11px] text-muted-foreground"
          >
            From (UTC)
          </Label>
          <Input
            id="dash-from"
            type="date"
            data-ocid="dashboard.filter.from_input"
            value={value.fromDate}
            max={value.toDate || undefined}
            onChange={(e) => set({ fromDate: e.target.value })}
            className={cn("h-9 font-mono text-xs", controlClass)}
          />
        </div>
        <div className="min-w-0">
          <Label
            htmlFor="dash-to"
            className="mb-1.5 block text-[11px] text-muted-foreground"
          >
            To (UTC)
          </Label>
          <Input
            id="dash-to"
            type="date"
            data-ocid="dashboard.filter.to_input"
            value={value.toDate}
            min={value.fromDate || undefined}
            onChange={(e) => set({ toDate: e.target.value })}
            className={cn("h-9 font-mono text-xs", controlClass)}
          />
        </div>
        <div className="min-w-0">
          <Label className="mb-1.5 block text-[11px] text-muted-foreground">
            Band
          </Label>
          <Select
            value={value.band || ALL}
            onValueChange={(v) => set({ band: v === ALL ? "" : v })}
          >
            <SelectTrigger
              data-ocid="dashboard.filter.band_select"
              className={cn("h-9 w-full font-mono text-xs", controlClass)}
            >
              <SelectValue placeholder="All bands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All bands</SelectItem>
              {bands.map((band) => (
                <SelectItem key={band} value={band}>
                  {band}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0">
          <Label className="mb-1.5 block text-[11px] text-muted-foreground">
            Mode
          </Label>
          <Select
            value={value.mode || ALL}
            onValueChange={(v) => set({ mode: v === ALL ? "" : v })}
          >
            <SelectTrigger
              data-ocid="dashboard.filter.mode_select"
              className={cn("h-9 w-full font-mono text-xs", controlClass)}
            >
              <SelectValue placeholder="All modes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All modes</SelectItem>
              {modes.map((mode) => (
                <SelectItem key={mode} value={mode}>
                  {mode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-2 flex items-end gap-2 sm:col-span-4 lg:col-span-1">
          {isFiltered ? (
            <Button
              type="button"
              variant="ghost"
              data-ocid="dashboard.filter.reset_button"
              onClick={() => onChange(EMPTY_FILTER)}
              className="h-9 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              Reset
            </Button>
          ) : null}
          <Button
            type="button"
            data-ocid="dashboard.filter.drilldown_button"
            onClick={onDrilldown}
            disabled={matchCount === 0}
            className="h-9 flex-1 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 lg:flex-none"
          >
            Open in logbook
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Button>
        </div>
      </div>
    </div>
  );
}
