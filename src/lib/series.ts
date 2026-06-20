// series.ts — resolves a ChartSpec (selected indicators + range + transform)
// into the data the chart engine plots: a time matrix (dates × indicators) or,
// for scatter, aligned (x, y) points. Pure; no D3, no React.

import type { ChartSpec, Indicator, RangeKey, SeriesMap } from "../types";

export interface RSeries {
  id: string;
  name: string;
  unit: string;
  dec: number;
  data: (number | null)[];
}
export interface ScatterPt {
  x: number;
  y: number;
  t: string;
}
export interface ResolvedChart {
  kind: "time" | "scatter";
  cats: string[]; // ISO dates (unique x domain) for the time kind
  series: RSeries[];
  scatter: ScatterPt[];
  yUnit: string;
  yDec: number;
  multiUnit: boolean;
  indicators: Indicator[];
}

const RANGE_MONTHS: Record<RangeKey, number> = { "6M": 6, "1A": 12, "2A": 24, "5A": 60, MAX: 100000 };

function isoMonthsBefore(iso: string, months: number): string {
  if (months >= 100000) return "0000-01-01";
  const y = +iso.slice(0, 4);
  const m = +iso.slice(5, 7);
  const d = iso.slice(8, 10);
  let mm = m - months;
  let yy = y;
  while (mm <= 0) {
    mm += 12;
    yy -= 1;
  }
  return `${String(yy).padStart(4, "0")}-${String(mm).padStart(2, "0")}-${d}`;
}

function indexTo100(data: (number | null)[]): (number | null)[] {
  const base = data.find((v): v is number => v != null && v !== 0);
  if (base == null) return data;
  return data.map((v) => (v == null ? null : (v / base) * 100));
}

export function resolveChart(spec: ChartSpec, catalog: Indicator[], series: SeriesMap): ResolvedChart {
  const byId = new Map(catalog.map((c) => [c.id, c]));
  const inds = spec.indicators.map((id) => byId.get(id)).filter((x): x is Indicator => !!x);
  const base: ResolvedChart = {
    kind: spec.type === "scatter" ? "scatter" : "time",
    cats: [],
    series: [],
    scatter: [],
    yUnit: "",
    yDec: 2,
    multiUnit: false,
    indicators: inds,
  };
  if (!inds.length) return base;

  let latest = "";
  inds.forEach((ind) => {
    const s = series[ind.id];
    if (s && s.length) {
      const t = s[s.length - 1].t;
      if (t > latest) latest = t;
    }
  });
  if (!latest) return base;
  const start = isoMonthsBefore(latest, RANGE_MONTHS[spec.range] ?? 100000);

  // ── Scatter: align two indicators by date ──
  if (spec.type === "scatter" && inds.length >= 2) {
    const a = series[inds[0].id] || [];
    const b = series[inds[1].id] || [];
    const bm = new Map(b.map((p) => [p.t, p.v]));
    const pts: ScatterPt[] = a
      .filter((p) => p.t >= start && bm.has(p.t))
      .map((p) => ({ x: p.v, y: bm.get(p.t) as number, t: p.t }));
    return {
      kind: "scatter",
      cats: [],
      series: inds.slice(0, 2).map(toRS),
      scatter: pts,
      yUnit: inds[1].unit,
      yDec: inds[1].dec,
      multiUnit: inds[0].unit !== inds[1].unit,
      indicators: inds,
    };
  }

  // ── Time: union of dates within the range ──
  const set = new Set<string>();
  inds.forEach((ind) =>
    (series[ind.id] || []).forEach((p) => {
      if (p.t >= start) set.add(p.t);
    }),
  );
  const cats = [...set].sort();
  const out: RSeries[] = inds.map((ind) => {
    const m = new Map((series[ind.id] || []).map((p) => [p.t, p.v]));
    let data: (number | null)[] = cats.map((t) => (m.has(t) ? (m.get(t) as number) : null));
    if (spec.transform === "index100") data = indexTo100(data);
    return { id: ind.id, name: ind.name, unit: ind.unit, dec: ind.dec, data };
  });
  const units = new Set(inds.map((i) => i.unit));
  const idx = spec.transform === "index100";
  return {
    kind: "time",
    cats,
    series: out,
    scatter: [],
    yUnit: idx ? "índice (100)" : inds[0].unit,
    yDec: idx ? 1 : inds[0].dec,
    multiUnit: units.size > 1,
    indicators: inds,
  };
}

function toRS(ind: Indicator): RSeries {
  return { id: ind.id, name: ind.name, unit: ind.unit, dec: ind.dec, data: [] };
}

// ── helpers for headline / ticker ──
export function latestValue(series: SeriesMap, id: string): { v: number; t: string } | null {
  const s = series[id];
  if (!s || !s.length) return null;
  const p = s[s.length - 1];
  return { v: p.v, t: p.t };
}
export function prevValue(series: SeriesMap, id: string): number | null {
  const s = series[id];
  if (!s || s.length < 2) return null;
  return s[s.length - 2].v;
}
