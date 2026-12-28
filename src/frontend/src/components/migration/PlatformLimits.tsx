import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface PlatformLimit {
  id: string;
  title: string;
  body: string;
  icon: LucideIcon;
  /** "limit" reads as a caution, "fact" as neutral guidance. */
  tone: "limit" | "fact";
}

interface PlatformLimitsProps {
  limits: PlatformLimit[];
}

const TONE_CLASS: Record<PlatformLimit["tone"], string> = {
  limit: "border-warning/40 bg-warning/10 text-warning",
  fact: "border-border bg-muted/40 text-muted-foreground",
};

/**
 * Platform limits and ownership facts that affect privacy, portability and
 * self-ownership. Each card states one constraint plainly.
 */
export function PlatformLimits({ limits }: PlatformLimitsProps) {
  return (
    <div
      className="grid gap-3 p-4 sm:grid-cols-2"
      data-ocid="migration.limits.list"
    >
      {limits.map((limit, index) => {
        const Icon = limit.icon;
        return (
          <div
            key={limit.id}
            data-ocid={`migration.limit.${index + 1}`}
            className="rounded-lg border border-border bg-background/40 p-3.5"
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                  TONE_CLASS[limit.tone],
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              <h3 className="font-display text-sm font-semibold text-foreground">
                {limit.title}
              </h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{limit.body}</p>
          </div>
        );
      })}
    </div>
  );
}
