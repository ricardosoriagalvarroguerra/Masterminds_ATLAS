// chartSpec.ts — ChartSpec factory + chart-type metadata for the indicator model.

import type { ChartSpec, ChartType, Indicator } from "../types";

export const CHART_TYPES: { key: ChartType; label: string }[] = [
  { key: "line", label: "Líneas" },
  { key: "area", label: "Área" },
  { key: "bar", label: "Columnas" },
  { key: "scatter", label: "Dispersión" },
  { key: "table", label: "Tabla" },
];

export const CHART_TYPE_NAME: Record<ChartType, string> = {
  line: "Líneas",
  area: "Área",
  bar: "Columnas",
  scatter: "Dispersión",
  table: "Tabla",
};

export function defaultSpec(catalog: Indicator[], patch: Partial<ChartSpec> = {}): ChartSpec {
  const first = catalog[0]?.id ?? "";
  return {
    type: "line",
    indicators: first ? [first] : [],
    range: "2A",
    transform: "raw",
    palette: "brand",
    legend: true,
    grid: true,
    labels: false,
    smooth: false,
    trend: false,
    movingAvg: 0,
    refMean: false,
    markExtremes: false,
    title: "Gráfico",
    subtitle: "",
    note: "",
    yAxisLabel: "",
    annotations: [],
    ...patch,
  };
}

/** One-line summary, e.g. "Dólar Blue +2 · índice 100". */
export function describeSpec(spec: ChartSpec, catalog: Indicator[]): string {
  const byId = new Map(catalog.map((c) => [c.id, c]));
  const names = spec.indicators.map((id) => byId.get(id)?.name).filter((n): n is string => !!n);
  if (!names.length) return "Sin variable";
  const extra = names.length > 1 ? ` +${names.length - 1}` : "";
  const t = spec.transform === "index100" ? " · índice 100" : "";
  return `${names[0]}${extra}${t}`;
}

export function coerceForType(_spec: ChartSpec, type: ChartType): Partial<ChartSpec> {
  return { type };
}

export function isChartType(t: ChartType): boolean {
  return t !== "table";
}
