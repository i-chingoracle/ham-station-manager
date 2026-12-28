import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  /** Right-aligned actions (buttons, filters). */
  actions?: ReactNode;
  /** Optional live status line rendered under the title (e.g. UTC clock). */
  status?: ReactNode;
  className?: string;
}

/**
 * Instrument-panel page header: title block on the left, actions on the right.
 * Used by every screen so the logbook reads as one continuous console.
 */
export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  actions,
  status,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        {Icon ? (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
            <Icon className="h-4 w-4 text-amber" strokeWidth={1.5} />
          </div>
        ) : null}
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {status ? <div className="mt-1">{status}</div> : null}
          {subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
