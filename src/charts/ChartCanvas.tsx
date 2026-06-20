// ChartCanvas — resolves the spec into chart data and renders it via the D3
// engine, redrawing only this panel on spec/data/theme/size change.

import { useEffect, useRef } from "react";
import type { Annotation, AnnoTool, ChartSpec, Indicator, SeriesMap, Theme } from "../types";
import type { CrosshairBus } from "../lib/crosshairBus";
import { resolveChart } from "../lib/series";
import { drawChart } from "./drawChart";

export interface ChartProps {
  spec: ChartSpec;
  catalog: Indicator[];
  series: SeriesMap;
  theme: Theme;
  bus?: CrosshairBus;
  annoTool?: AnnoTool;
  onAnnotate?: (a: Annotation) => void;
  onAnnoDone?: () => void;
}

export function ChartCanvas({ spec, catalog, series, theme, bus, annoTool, onAnnotate, onAnnoDone }: ChartProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let cleanup: (() => void) | void;
    const redraw = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (cleanup) {
          cleanup();
          cleanup = undefined;
        }
        try {
          const resolved = resolveChart(spec, catalog, series);
          cleanup = drawChart(el, { resolved, spec, theme, bus, annoTool, onAnnotate, onAnnoDone });
        } catch (err) {
          el.innerHTML =
            '<div style="display:flex;height:100%;align-items:center;justify-content:center;color:var(--ink-3);font-size:12px;padding:12px;text-align:center;">No se pudo dibujar el gráfico.</div>';
          console.error("drawChart error", err);
        }
      });
    };
    redraw();
    const ro = new ResizeObserver(redraw);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      if (cleanup) cleanup();
    };
  }, [spec, catalog, series, theme, bus, annoTool, onAnnotate, onAnnoDone]);

  return <div ref={ref} style={{ width: "100%", height: "100%", minHeight: 150 }} />;
}
