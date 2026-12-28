import type { DxccEntity, DxccSource } from "@/backend";
import { Panel } from "@/components/Panel";
import { StatusChip } from "@/components/StatusChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatCount } from "./awardUtils";

interface DxccEntityListProps {
  entities: DxccEntity[];
  deletedEntities: DxccEntity[];
  source: DxccSource | null;
  /** Entity codes that have at least one worked contact. */
  workedCodes: Set<string>;
}

const PAGE_SIZE = 40;

/** The complete DXCC entity reference list with provenance and deleted entities. */
export function DxccEntityList({
  entities,
  deletedEntities,
  source,
  workedCodes,
}: DxccEntityListProps) {
  const [query, setQuery] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const list = showDeleted ? deletedEntities : entities;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.prefix.toLowerCase().includes(q) ||
        e.code.toString() === q,
    );
  }, [list, query]);

  const visible = filtered.slice(0, limit);

  return (
    <Panel
      label="DXCC entity list"
      action={
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {source
            ? `${source.sourceName} · rev ${source.revisionDate}`
            : "Reference list"}
        </span>
      }
      data-ocid="awards.dxcc.panel"
    >
      <div className="flex flex-col gap-3 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-md border border-border bg-muted/30 p-0.5">
          <Button
            type="button"
            size="sm"
            variant={showDeleted ? "ghost" : "secondary"}
            className="h-7 px-3 text-xs"
            onClick={() => {
              setShowDeleted(false);
              setLimit(PAGE_SIZE);
            }}
            data-ocid="awards.dxcc.current.tab"
          >
            Current · {formatCount(entities.length)}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showDeleted ? "secondary" : "ghost"}
            className="h-7 px-3 text-xs"
            onClick={() => {
              setShowDeleted(true);
              setLimit(PAGE_SIZE);
            }}
            data-ocid="awards.dxcc.deleted.tab"
          >
            Deleted · {formatCount(deletedEntities.length)}
          </Button>
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder="Search name, prefix or code"
            className="h-8 pl-8 text-sm bg-muted/30 border-border"
            data-ocid="awards.dxcc.search_input"
          />
        </div>
      </div>

      <div className="max-h-[28rem] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2 font-medium">Code</th>
              <th className="px-3 py-2 font-medium">Entity</th>
              <th className="px-3 py-2 font-medium">Prefix</th>
              <th className="px-3 py-2 font-medium">Cont</th>
              <th className="px-3 py-2 text-right font-medium">CQ</th>
              <th className="px-3 py-2 text-right font-medium">ITU</th>
              <th className="px-3 py-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visible.map((e, i) => {
              const worked = workedCodes.has(e.code.toString());
              return (
                <tr
                  key={e.code.toString()}
                  className="log-row"
                  data-ocid={`awards.dxcc.row.${i + 1}`}
                >
                  <td className="px-3 py-1.5 font-mono tabular text-muted-foreground">
                    {e.code.toString()}
                  </td>
                  <td className="px-3 py-1.5 text-foreground">{e.name}</td>
                  <td className="callsign px-3 py-1.5 text-muted-foreground">
                    {e.prefix}
                  </td>
                  <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">
                    {e.continent}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono tabular text-muted-foreground">
                    {e.cqZone.toString()}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono tabular text-muted-foreground">
                    {e.ituZone.toString()}
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    {showDeleted ? (
                      <StatusChip status="missing" label="Deleted" />
                    ) : worked ? (
                      <StatusChip status="worked" />
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        —
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-10 text-center text-sm text-muted-foreground"
                  data-ocid="awards.dxcc.empty_state"
                >
                  No entities match “{query}”.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {filtered.length > limit ? (
        <div className="flex items-center justify-between border-t border-border px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Showing {formatCount(visible.length)} of{" "}
            {formatCount(filtered.length)}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => setLimit((l) => l + PAGE_SIZE)}
            data-ocid="awards.dxcc.load_more_button"
          >
            Load more
          </Button>
        </div>
      ) : null}
    </Panel>
  );
}
