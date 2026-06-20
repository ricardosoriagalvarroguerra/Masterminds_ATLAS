// PivotTable — the "Tabla" type: the resolved time matrix (dates × indicators),
// latest first.

import type { CSSProperties } from "react";
import type { ChartProps } from "./ChartCanvas";
import { resolveChart } from "../lib/series";
import { fmtDateFull, fmtNum } from "../lib/format";

export function PivotTable({ spec, catalog, series }: ChartProps) {
  const r = resolveChart(spec, catalog, series);
  const th: CSSProperties = {
    padding: "7px 9px",
    fontSize: "10.5px",
    fontWeight: 600,
    color: "var(--ink-3)",
    textAlign: "right",
    borderBottom: "1px solid var(--border)",
    whiteSpace: "nowrap",
    position: "sticky",
    top: 0,
    background: "var(--surface)",
    textTransform: "uppercase",
    letterSpacing: ".3px",
  };
  const td: CSSProperties = {
    padding: "5px 9px",
    fontSize: "12px",
    color: "var(--ink)",
    textAlign: "right",
    borderBottom: "1px solid var(--border-2)",
    fontFamily: "var(--mono)",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  };

  if (!r.indicators.length || !r.cats.length) {
    return (
      <div style={{ padding: "26px 16px", textAlign: "center", color: "var(--ink-3)", fontSize: 12 }}>
        Elegí una variable en el panel Datos.
      </div>
    );
  }

  // latest first, capped for sanity
  const idx = r.cats.map((_c, i) => i).reverse().slice(0, 300);

  return (
    <div className="atl-scroll" style={{ overflow: "auto", height: "100%" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: "left" }}>Fecha</th>
            {r.series.map((s) => (
              <th key={s.id} style={th} title={`${s.name} · ${s.unit}`}>
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {idx.map((i) => (
            <tr key={r.cats[i]}>
              <td style={{ ...td, textAlign: "left", color: "var(--ink-2)" }}>{fmtDateFull(r.cats[i])}</td>
              {r.series.map((s) => (
                <td key={s.id} style={td}>
                  {s.data[i] == null ? "·" : fmtNum(s.data[i] as number, s.dec, s.unit === "%" ? "%" : "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
