// headline.ts — the instrument "print" for a panel header: the primary
// indicator's latest value + its change vs the previous observation.

import type { ChartSpec, Indicator, SeriesMap } from "../types";
import { latestValue, prevValue } from "./series";

export interface Headline {
  value: number;
  unit: string;
  dec: number;
  /** change vs previous point — absolute (pp) for rates, percent for levels */
  delta: number | null;
  deltaAbs: boolean;
  /** whether the move is "good" given the indicator's sentido (for coloring) */
  good: boolean | null;
}

function isRateUnit(unit: string): boolean {
  return unit === "%" || unit === "pb" || unit.includes("%");
}

export function headline(spec: ChartSpec, catalog: Indicator[], series: SeriesMap): Headline | null {
  const id = spec.indicators[0];
  if (!id) return null;
  const ind = catalog.find((c) => c.id === id);
  if (!ind) return null;
  const last = latestValue(series, id);
  if (!last) return null;
  const prev = prevValue(series, id);
  const isRate = isRateUnit(ind.unit);
  let delta: number | null = null;
  if (prev != null) delta = isRate ? last.v - prev : prev !== 0 ? ((last.v - prev) / Math.abs(prev)) * 100 : null;
  let good: boolean | null = null;
  if (delta != null && delta !== 0) {
    const up = delta > 0;
    good = ind.sentido === "neg" ? !up : up; // pos & neutral: up is good
  }
  return { value: last.v, unit: ind.unit, dec: ind.dec, delta, deltaAbs: isRate, good };
}

export function fmtPct(pct: number): string {
  const s = Math.abs(pct).toLocaleString("es", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (pct >= 0 ? "+" : "−") + s + "%";
}
export function fmtSigned(v: number, dec: number): string {
  const s = Math.abs(v).toLocaleString("es", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return (v >= 0 ? "+" : "−") + s;
}
