import { BANDS, EMPTY_FILTER, MODES } from "@/components/logbook/types";
import type { LogFilterState } from "@/components/logbook/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";

const ALL = "__all__";

interface LogFiltersProps {
  value: LogFilterState;
  onChange: (next: LogFilterState) => void;
  resultCount: number;
  totalCount: number;
}

/**
 * Search, date range, band and mode filters for the log. The current selection
 * is what the export action serialises, so the count is shown alongside.
 */
export function LogFilters({
  value,
  onChange,
  resultCount,
  totalCount,
}: LogFiltersProps) {
  const set = (patch: Partial<LogFilterState>) =>
    onChange({ ...value, ...patch });

  const active =
    value.search.trim() !== "" ||
    value.fromDate !== "" ||
    value.toDate !== "" ||
    value.band !== "" ||
    value.mode !== "";

  return (
    <div className="flex flex-col gap-2 px-4 py-3" data-ocid="log.filters">
      <div className="flex flex-wrap items-end gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            data-ocid="log.search_input"
            aria-label="Search by call sign or text"
            placeholder="Search call sign or notes…"
            value={value.search}
            onChange={(e) => set({ search: e.target.value })}
            className="h-8 border-border bg-muted/30 pl-8 font-mono text-sm focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Input
            data-ocid="log.from_date_input"
            type="date"
            aria-label="From date (UTC)"
            value={value.fromDate}
            onChange={(e) => set({ fromDate: e.target.value })}
            className="h-8 w-[9.5rem] border-border bg-muted/30 font-mono text-xs focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <Input
            data-ocid="log.to_date_input"
            type="date"
            aria-label="To date (UTC)"
            value={value.toDate}
            onChange={(e) => set({ toDate: e.target.value })}
            className="h-8 w-[9.5rem] border-border bg-muted/30 font-mono text-xs focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40"
          />
        </div>

        <Select
          value={value.band || ALL}
          onValueChange={(v) => set({ band: v === ALL ? "" : v })}
        >
          <SelectTrigger
            data-ocid="log.band_select"
            aria-label="Filter by band"
            className="h-8 w-[7rem] border-border bg-muted/30 font-mono text-xs"
          >
            <SelectValue placeholder="Band" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All bands</SelectItem>
            {BANDS.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={value.mode || ALL}
          onValueChange={(v) => set({ mode: v === ALL ? "" : v })}
        >
          <SelectTrigger
            data-ocid="log.mode_select"
            aria-label="Filter by mode"
            className="h-8 w-[7rem] border-border bg-muted/30 font-mono text-xs"
          >
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All modes</SelectItem>
            {MODES.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-ocid="log.clear_filters_button"
          onClick={() => onChange(EMPTY_FILTER)}
          disabled={!active}
          className={cn(
            "h-8 gap-1.5 text-xs text-muted-foreground",
            active && "text-foreground",
          )}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </Button>
      </div>

      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {active
          ? `${resultCount} of ${totalCount} contacts match`
          : `${totalCount} contacts`}
      </p>
    </div>
  );
}
