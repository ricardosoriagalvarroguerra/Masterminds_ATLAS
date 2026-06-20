// StatusBar.tsx — bottom terminal status line: live pulse, clock, a ticker tape
// of the most-observed indicators, and meta.

import { useEffect, useMemo, useState } from "react";
import type { Indicator, SeriesMap } from "../types";
import { tickerItems } from "../lib/ticker";
import { fmtInt, fmtNum } from "../lib/format";

export function StatusBar({ catalog, series }: { catalog: Indicator[]; series: SeriesMap }) {
  const items = useMemo(() => tickerItems(catalog, series), [catalog, series]);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const clock = now.toLocaleTimeString("es", { hour12: false });

  return (
    <footer className="atl-statusbar">
      <span className="conn">
        <span className="pulse" />
        EN VIVO · LATAM
      </span>
      <span className="atl-sb-meta">{clock}</span>
      <span className="atl-sb-meta">·</span>
      <div className="ticker">
        {items.map((it, i) => (
          <span className="tick" key={i}>
            <span className="sym">{it.code}</span>
            <span className="px">{fmtNum(it.value, it.dec, it.unit === "%" ? "%" : "")}</span>
            {it.deltaLabel && <span className={it.up ? "up" : "down"}>{it.deltaLabel}</span>}
          </span>
        ))}
      </div>
      <span className="atl-sb-meta">{fmtInt(catalog.length)} indicadores</span>
    </footer>
  );
}
