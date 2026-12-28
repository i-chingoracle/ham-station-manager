import { nowUtcClock } from "@/lib/utcTime";
import { useEffect, useState } from "react";

/**
 * Live UTC clock with an RX status lamp — the instrument-panel status line
 * shared by page headers.
 */
export function UtcClock() {
  const [clock, setClock] = useState(nowUtcClock);

  useEffect(() => {
    const id = window.setInterval(() => setClock(nowUtcClock()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
      <span className="tabular text-foreground/80">{clock} UTC</span>
      <span className="flex items-center gap-1.5">
        <span className="signal-dot animate-pulse-signal" aria-hidden="true" />
        <span className="uppercase tracking-wider text-signal">RX Online</span>
      </span>
    </div>
  );
}
