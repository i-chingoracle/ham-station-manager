import type { ChallengeMatrix, DxccEntity } from "@/backend";
import { Panel } from "@/components/Panel";
import { cn } from "@/lib/utils";
import { Grid3x3 } from "lucide-react";
import { StatusLegend } from "./StatusLegend";
import { formatCount, statusKind } from "./awardUtils";

interface ChallengeMatrixPanelProps {
  matrix: ChallengeMatrix | null | undefined;
  entities: DxccEntity[];
}

const CELL_CLASS: Record<string, string> = {
  credited:
    "bg-[oklch(var(--status-credited))] text-[oklch(var(--primary-foreground))]",
  confirmed:
    "bg-[oklch(var(--status-confirmed))]/80 text-[oklch(var(--accent-foreground))]",
  worked: "bg-[oklch(var(--status-worked))]/70 text-foreground",
  missing: "bg-[oklch(var(--status-missing))]/40 text-muted-foreground",
};

const CELL_LABEL: Record<string, string> = {
  credited: "Credited",
  confirmed: "Confirmed",
  worked: "Worked",
  missing: "Missing",
};

/**
 * DXCC Challenge matrix: entities as rows, eligible bands as columns. Each
 * qualifying entity-band pair is counted once regardless of how many contacts
 * it holds.
 */
export function ChallengeMatrixPanel({
  matrix,
  entities,
}: ChallengeMatrixPanelProps) {
  const entityName = new Map(entities.map((e) => [e.code.toString(), e.name]));
  const bands = matrix?.bands ?? [];
  const entityCodes = matrix?.entityCodes ?? [];

  const cellMap = new Map<string, string>();
  for (const cell of matrix?.cells ?? []) {
    cellMap.set(
      `${cell.entityCode.toString()}|${cell.band}`,
      statusKind(cell.status),
    );
  }

  return (
    <Panel
      label="DXCC Challenge matrix"
      action={
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {formatCount(matrix?.qualifyingPairs ?? 0)} qualifying pairs
        </span>
      }
      data-ocid="awards.challenge.panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-2">
        <StatusLegend />
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {formatCount(entityCodes.length)} entities × {bands.length} bands
        </span>
      </div>

      {entityCodes.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center px-4 py-12 text-center"
          data-ocid="awards.challenge.empty_state"
        >
          <Grid3x3
            className="mb-2 h-5 w-5 text-muted-foreground"
            strokeWidth={1.5}
          />
          <p className="text-sm text-muted-foreground">
            Log contacts with a DXCC entity to build the Challenge matrix.
          </p>
        </div>
      ) : (
        <div className="max-h-[30rem] overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-card">
              <tr>
                <th className="sticky left-0 z-20 bg-card px-3 py-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Entity
                </th>
                {bands.map((b) => (
                  <th
                    key={b}
                    className="px-1 py-2 text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                  >
                    {b}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entityCodes.map((code, rowIdx) => (
                <tr
                  key={code.toString()}
                  className="border-t border-border"
                  data-ocid={`awards.challenge.row.${rowIdx + 1}`}
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 max-w-[12rem] truncate bg-card px-3 py-1.5 text-left text-xs font-normal text-foreground"
                  >
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {code.toString()}
                    </span>{" "}
                    {entityName.get(code.toString()) ?? "Unknown entity"}
                  </th>
                  {bands.map((band) => {
                    const kind =
                      cellMap.get(`${code.toString()}|${band}`) ?? "missing";
                    return (
                      <td key={band} className="p-0.5 text-center">
                        <span
                          className={cn(
                            "flex h-6 w-full min-w-[2rem] items-center justify-center rounded-sm font-mono text-[9px] uppercase",
                            CELL_CLASS[kind],
                          )}
                          title={`${entityName.get(code.toString()) ?? code.toString()} · ${band} · ${CELL_LABEL[kind]}`}
                          data-ocid={`awards.challenge.cell.${rowIdx + 1}.${band}`}
                        >
                          {kind === "missing" ? "" : CELL_LABEL[kind].charAt(0)}
                          <span className="sr-only">{CELL_LABEL[kind]}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
