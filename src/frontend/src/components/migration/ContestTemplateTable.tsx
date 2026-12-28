import { CONTEST_TEMPLATES } from "@/lib/cabrillo";

/**
 * Supported contest templates and the exchange each one expects. Read straight
 * from the shared template definitions so the guide never drifts from the
 * contest logger.
 */
export function ContestTemplateTable() {
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full border-collapse text-sm"
        data-ocid="migration.templates.table"
      >
        <thead>
          <tr className="border-b border-border text-left">
            <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Template
            </th>
            <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Cabrillo contest
            </th>
            <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Exchange
            </th>
            <th className="px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Serial
            </th>
          </tr>
        </thead>
        <tbody>
          {CONTEST_TEMPLATES.map((template, index) => (
            <tr
              key={template.id}
              data-ocid={`migration.template.${index + 1}`}
              className="border-b border-border/60 last:border-0 align-top"
            >
              <td className="px-4 py-3">
                <p className="font-display text-sm font-semibold text-foreground">
                  {template.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {template.duplicateRule}
                </p>
              </td>
              <td className="px-4 py-3">
                <code className="callsign rounded border border-border bg-muted/40 px-1.5 py-0.5 text-[11px] text-foreground">
                  {template.cabrilloName}
                </code>
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {template.exchanges.map((field) => (
                    <span
                      key={field.name}
                      className="rounded border border-border bg-muted/30 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                    >
                      {field.label}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-4 py-3 font-mono text-[11px] tabular text-muted-foreground">
                {template.serialSent || template.serialReceived
                  ? "Running"
                  : "None"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
