import { cn } from "@/lib/utils";

export type StatusKind = "worked" | "confirmed" | "credited" | "missing";

const STATUS_CLASS: Record<StatusKind, string> = {
  worked: "status-worked",
  confirmed: "status-confirmed",
  credited: "status-credited",
  missing: "status-missing",
};

const STATUS_LABEL: Record<StatusKind, string> = {
  worked: "Worked",
  confirmed: "Confirmed",
  credited: "Credited",
  missing: "Missing",
};

interface StatusChipProps {
  status: StatusKind;
  /** Override the default label (e.g. "Sent", "Received"). */
  label?: string;
  className?: string;
  "data-ocid"?: string;
}

/**
 * Worked / confirmed / credited / missing status lamp. The four states are
 * visually distinct so award progress reads at a glance.
 */
export function StatusChip({
  status,
  label,
  className,
  "data-ocid": dataOcid,
}: StatusChipProps) {
  return (
    <span
      data-ocid={dataOcid}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
        STATUS_CLASS[status],
        className,
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}
