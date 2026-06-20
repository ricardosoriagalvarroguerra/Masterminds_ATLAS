// types.ts — domain types for Atlas, an economic-indicator terminal. The data
// model is a catalog of named indicators, each a time series — you pick the
// variable directly (e.g. "Dólar Blue", "USD/BOB Paralelo", "Inflación YoY"),
// not a generic X-dimension / Y-measure pivot.

export type Country = "AR" | "BO";

export interface Indicator {
  id: string;
  code: string;
  name: string;
  country: Country;
  /** Cambiario · Precios · Actividad · Externo · Monetario · Fiscal · Mercados · Riesgo */
  category: string;
  unit: string;
  dec: number;
  /** Is "up" good, bad, or neutral for this indicator. */
  sentido: "pos" | "neg" | "neutral";
  /** diaria · mensual · trimestral · anual · semestral */
  frequency: string;
  definition?: string;
  source?: string;
  asof?: string;
  points?: number;
}

export interface SeriesPoint {
  t: string; // ISO date "YYYY-MM-DD"
  v: number;
}
export type SeriesMap = Record<string, SeriesPoint[]>;

// ── Chart spec (one per panel) ───────────────────────────────────────────────
export type ChartType = "line" | "area" | "bar" | "scatter" | "table";
export type Transform = "raw" | "index100";
export type RangeKey = "6M" | "1A" | "2A" | "5A" | "MAX";
export type PaletteKey = string;

export interface ChartSpec {
  type: ChartType;
  /** selected indicator ids (1+, scatter compares the first two) */
  indicators: string[];
  range: RangeKey;
  transform: Transform;
  // style
  palette: PaletteKey;
  legend: boolean;
  grid: boolean;
  labels: boolean;
  smooth: boolean;
  // analysis
  trend: boolean;
  movingAvg: number;
  refMean: boolean;
  markExtremes: boolean;
  // notes
  title: string;
  subtitle: string;
  note: string;
  yAxisLabel: string;
  // annotations
  annotations: Annotation[];
}

export interface Panel {
  id: string;
  w: number;
  h: number;
  spec: ChartSpec;
}

// ── Annotations (drawn on time/scatter charts) ───────────────────────────────
export type AnnoKind = "hline" | "vline" | "trend" | "text";
export type AnnoTool = AnnoKind | null;
export interface Annotation {
  id: string;
  kind: AnnoKind;
  xi?: number;
  xi2?: number;
  y?: number;
  y2?: number;
  label?: string;
}

// ── Appearance ───────────────────────────────────────────────────────────────
export type Theme = "light" | "dark";
export type Density = "compact" | "normal" | "comfy";

// ── Workspace layouts ────────────────────────────────────────────────────────
export type LayoutId = "1" | "2h" | "2v" | "1+2" | "3h" | "2x2" | "2x3" | "3x2";
export interface LayoutDef {
  id: LayoutId;
  className: string;
  slots: number;
  label: string;
}

// ── Saved views ──────────────────────────────────────────────────────────────
export interface SavedView {
  id: string;
  name: string;
  layoutId: LayoutId;
  panels: Panel[];
  createdAt: number;
  updatedAt: number;
}
