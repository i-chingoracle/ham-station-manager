import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}

/**
 * One labelled control in the entry form. The label is always visible so the
 * form reads like a panel of labelled dials rather than placeholder-only inputs.
 */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label
        htmlFor={htmlFor}
        className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/** Shared input styling for the dense entry form. */
export const fieldInputClass =
  "h-8 bg-muted/30 border-border font-mono text-sm tabular focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";
