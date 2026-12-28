import type { QSLStatus } from "@/backend";
import { cn } from "@/lib/utils";

const QSL_CLASS: Record<string, string> = {
  No: "status-missing",
  Queued: "status-worked",
  Sent: "status-worked",
  Requested: "status-worked",
  Received: "status-confirmed",
  Confirmed: "status-credited",
};

interface QslChipProps {
  status: QSLStatus;
  className?: string;
  "data-ocid"?: string;
}

/** Compact QSL status lamp for the log table. */
export function QslChip({
  status,
  className,
  "data-ocid": dataOcid,
}: QslChipProps) {
  return (
    <span
      data-ocid={dataOcid}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider",
        QSL_CLASS[status] ?? "status-missing",
        className,
      )}
    >
      <span className="h-1 w-1 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
