import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  /** Number of skeleton rows to render. */
  rows?: number;
  className?: string;
  "data-ocid"?: string;
}

const SKELETON_IDS = Array.from({ length: 8 }, (_, i) => `loading-row-${i}`);

/** Layout-matched skeleton rows for dense log tables. */
export function LoadingState({
  rows = 6,
  className,
  "data-ocid": dataOcid,
}: LoadingStateProps) {
  return (
    <div
      data-ocid={dataOcid ?? "loading_state"}
      className={cn("divide-y divide-border", className)}
      aria-busy="true"
      aria-live="polite"
    >
      {SKELETON_IDS.slice(0, rows).map((id) => (
        <div key={id} className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="ml-auto h-5 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}
