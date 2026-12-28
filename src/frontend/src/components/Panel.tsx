import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
  /** Recessed instrument well instead of a raised card surface. */
  inset?: boolean;
  /** Optional section label rendered as a small uppercase caption. */
  label?: string;
  /** Optional right-aligned header content. */
  action?: ReactNode;
  "data-ocid"?: string;
}

/**
 * The shared surface for every screen: a bordered card with an optional
 * uppercase caption row. `inset` renders a recessed dial well for stat blocks.
 */
export function Panel({
  children,
  className,
  inset = false,
  label,
  action,
  "data-ocid": dataOcid,
}: PanelProps) {
  return (
    <section
      data-ocid={dataOcid}
      className={cn(
        "rounded-lg border border-border",
        inset ? "panel-inset" : "bg-card shadow-subtle",
        className,
      )}
    >
      {label || action ? (
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          {label ? (
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {label}
            </p>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
