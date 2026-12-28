import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface MigrationStep {
  id: string;
  title: string;
  summary: string;
  detail: string;
  /** Where the operator performs this step in the app. */
  where: string;
  icon: LucideIcon;
}

interface MigrationStepsProps {
  steps: MigrationStep[];
}

/**
 * Numbered migration runbook. Each step reads like a procedure card on the
 * instrument panel: a dial number, the action, and where to perform it.
 */
export function MigrationSteps({ steps }: MigrationStepsProps) {
  return (
    <ol className="divide-y divide-border" data-ocid="migration.steps.list">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <li
            key={step.id}
            data-ocid={`migration.step.${index + 1}`}
            className="flex gap-4 px-4 py-4 sm:px-5"
          >
            <div className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10",
                  "font-mono text-xs font-semibold tabular text-amber",
                )}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="w-px flex-1 bg-border" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex items-center gap-2">
                <Icon
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h3 className="font-display text-sm font-semibold text-foreground">
                  {step.title}
                </h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {step.summary}
              </p>
              <p className="mt-1.5 text-sm text-foreground/80">{step.detail}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded border border-border bg-muted/40 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span className="signal-dot" aria-hidden="true" />
                {step.where}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
