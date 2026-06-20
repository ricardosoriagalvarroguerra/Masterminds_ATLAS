// Panel.tsx — a terminal chart panel: instrument header (title + latest value +
// Δ of the primary indicator), tools, annotation toolbar, and the chart body.

import { useMemo, useRef, type DragEvent, type MouseEvent as ReactMouseEvent } from "react";
import type { Annotation, AnnoTool, Indicator, Panel as PanelType, SeriesMap, Theme } from "../types";
import type { CrosshairBus } from "../lib/crosshairBus";
import { isChartType } from "../lib/chartSpec";
import { fmtNum } from "../lib/format";
import { fmtPct, fmtSigned, headline } from "../lib/headline";
import { exportSvgPng } from "../lib/exportChart";
import { ChartRenderer } from "../charts/ChartRenderer";

const ANNO_TYPES = new Set(["bar", "line", "area"]);

interface PanelProps {
  panel: PanelType;
  active: boolean;
  isMaximized: boolean;
  theme: Theme;
  catalog: Indicator[];
  series: SeriesMap;
  canDup: boolean;
  bus?: CrosshairBus;
  annoTool: AnnoTool;
  onActivate: (id: string) => void;
  onDup: (id: string) => void;
  onRemove: (id: string) => void;
  onMaximize: (id: string) => void;
  onSetAnnoTool: (t: AnnoTool) => void;
  onAnnotate: (panelId: string, a: Annotation) => void;
  onClearAnnos: (panelId: string) => void;
  onDragStart?: (e: DragEvent, id: string) => void;
  onDragOver?: (e: DragEvent, id: string) => void;
  onDrop?: (e: DragEvent, id: string) => void;
}

export function Panel({
  panel,
  active,
  isMaximized,
  theme,
  catalog,
  series,
  canDup,
  bus,
  annoTool,
  onActivate,
  onDup,
  onRemove,
  onMaximize,
  onSetAnnoTool,
  onAnnotate,
  onClearAnnos,
  onDragStart,
  onDragOver,
  onDrop,
}: PanelProps) {
  const { spec } = panel;
  const rootRef = useRef<HTMLDivElement>(null);
  const hl = useMemo(() => headline(spec, catalog, series), [spec, catalog, series]);
  const chart = isChartType(spec.type);

  function exportPng(e: ReactMouseEvent) {
    e.stopPropagation();
    const svg = rootRef.current?.querySelector("svg");
    if (svg) exportSvgPng(svg as SVGSVGElement, `${spec.title || "grafico"}.png`, theme === "dark" ? "#121E25" : "#ffffff");
  }

  return (
    <div ref={rootRef} className={`atl-panel ${active ? "active" : ""}`} onMouseDown={() => onActivate(panel.id)}>
      <div
        className="atl-panel-head"
        draggable={!isMaximized}
        onDoubleClick={() => onMaximize(panel.id)}
        onDragStart={(e) => onDragStart?.(e, panel.id)}
        onDragOver={(e) => onDragOver?.(e, panel.id)}
        onDrop={(e) => onDrop?.(e, panel.id)}
      >
        <div className="atl-panel-title">
          <span className="ttl">{spec.title}</span>
          {hl && <span className="last">{fmtNum(hl.value, hl.dec, hl.unit === "%" ? "%" : "")}</span>}
          {hl && hl.delta != null && (
            <span className={`delta ${hl.good ? "up" : "down"}`}>{hl.deltaAbs ? fmtSigned(hl.delta, hl.dec) : fmtPct(hl.delta)}</span>
          )}
        </div>
        <div className="atl-panel-tools" onMouseDown={(e) => e.stopPropagation()}>
          {chart && (
            <button title="Exportar PNG" onClick={exportPng}>
              ⤓
            </button>
          )}
          <button title={canDup ? "Duplicar" : "Máximo de gráficos"} disabled={!canDup} onClick={(e) => { e.stopPropagation(); onDup(panel.id); }}>
            ⧉
          </button>
          <button title={isMaximized ? "Restaurar" : "Maximizar"} onClick={(e) => { e.stopPropagation(); onMaximize(panel.id); }}>
            {isMaximized ? "⤡" : "⤢"}
          </button>
          <button className="danger" title="Eliminar" onClick={(e) => { e.stopPropagation(); onRemove(panel.id); }}>
            ✕
          </button>
        </div>
      </div>
      <div className="atl-panel-body">
        {active && ANNO_TYPES.has(spec.type) && (
          <div className="atl-annobar" onMouseDown={(e) => e.stopPropagation()}>
            <button className={annoTool === "trend" ? "on" : ""} title="Tendencia (clic-arrastrar)" onClick={() => onSetAnnoTool(annoTool === "trend" ? null : "trend")}>↗</button>
            <button className={annoTool === "hline" ? "on" : ""} title="Línea horizontal" onClick={() => onSetAnnoTool(annoTool === "hline" ? null : "hline")}>―</button>
            <button className={annoTool === "vline" ? "on" : ""} title="Línea vertical" onClick={() => onSetAnnoTool(annoTool === "vline" ? null : "vline")}>│</button>
            <button className={annoTool === "text" ? "on" : ""} title="Texto" onClick={() => onSetAnnoTool(annoTool === "text" ? null : "text")}>T</button>
            <button title="Limpiar anotaciones" onClick={() => onClearAnnos(panel.id)}>✕</button>
          </div>
        )}
        <div style={{ flex: 1, minHeight: 0 }}>
          <ChartRenderer
            spec={spec}
            catalog={catalog}
            series={series}
            theme={theme}
            bus={bus}
            annoTool={active ? annoTool : undefined}
            onAnnotate={(a) => onAnnotate(panel.id, a)}
            onAnnoDone={() => onSetAnnoTool(null)}
          />
        </div>
        {spec.note && (
          <div title={spec.note} style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--ink-3)", paddingTop: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {spec.note}
          </div>
        )}
      </div>
    </div>
  );
}
