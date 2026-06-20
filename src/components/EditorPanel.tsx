// EditorPanel.tsx — the single editor rail: the chart list (create / select) and
// the indicator editor for the selected chart.

import type { ChartSpec, Indicator, Panel, SeriesMap } from "../types";
import { ChartIcon } from "./Icon";
import { Inspector, type InspectorTab } from "./Inspector";

interface EditorPanelProps {
  catalog: Indicator[];
  series: SeriesMap;
  panels: Panel[];
  selectedId: string | null;
  maxPanels: number;
  tab: InspectorTab;
  onTab: (t: InspectorTab) => void;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onPatch: (patch: Partial<ChartSpec>) => void;
  drawerOpen: boolean;
}

export function EditorPanel({ catalog, series, panels, selectedId, maxPanels, tab, onTab, onSelect, onAdd, onPatch, drawerOpen }: EditorPanelProps) {
  const selected = panels.find((p) => p.id === selectedId) ?? null;
  const full = panels.length >= maxPanels;

  return (
    <aside className={`atl-editor ${drawerOpen ? "drawer-open" : ""}`} style={{ display: "flex", flexDirection: "column", minHeight: 0, background: "var(--surface)", borderRight: "1px solid var(--border)" }}>
      {/* Chart list + create */}
      <div style={{ padding: "12px 12px 10px", borderBottom: "1px solid var(--border)", flex: "0 0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px 8px" }}>
          <div style={{ fontSize: 9, letterSpacing: ".8px", color: "var(--ink-3)", textTransform: "uppercase" }}>Gráficos</div>
          <div style={{ fontSize: 10, color: "var(--ink-3)", fontFamily: "var(--mono)" }}>
            {panels.length} / {maxPanels}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {panels.map((p) => {
            const active = p.id === selectedId;
            return (
              <button key={p.id} className={`atl-list-item ${active ? "active" : ""}`} onClick={() => onSelect(p.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", border: "none", borderRadius: 8, padding: "7px 8px", cursor: "pointer", background: "transparent" }}>
                <span style={{ width: 22, height: 22, borderRadius: 6, flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", color: active ? "var(--accent)" : "var(--ink-3)" }}>
                  <ChartIcon type={p.spec.type} size={15} />
                </span>
                <span style={{ flex: 1, minWidth: 0, textAlign: "left", fontSize: 12.5, color: "var(--ink)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.spec.title}</span>
              </button>
            );
          })}
          <button
            className="atl-list-add"
            onClick={onAdd}
            disabled={full}
            title={full ? "Máximo de gráficos" : "Añadir gráfico (N)"}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", marginTop: 6, border: "1px dashed var(--border)", background: "transparent", color: "var(--accent)", borderRadius: 8, padding: 8, fontSize: 12, fontWeight: 600, cursor: full ? "not-allowed" : "pointer", opacity: full ? 0.4 : 1 }}
          >
            + Añadir gráfico
          </button>
        </div>
      </div>

      {/* Editor for the selected chart */}
      <div className="atl-scroll" style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
        <Inspector panel={selected} catalog={catalog} series={series} tab={tab} onTab={onTab} onPatch={onPatch} />
      </div>
    </aside>
  );
}
