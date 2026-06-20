// ticker.ts — the status-bar tape: the most-observed (daily) indicators with
// their latest value and change, like a live market tape.

import type { Indicator, SeriesMap } from "../types";
import { fmtPct, fmtSigned } from "./headline";
import { latestValue, prevValue } from "./series";

export interface TickerItem {
  code: string;
  value: number;
  dec: number;
  unit: string;
  deltaLabel: string;
  up: boolean; // "good" direction, for coloring
}

export function tickerItems(catalog: Indicator[], series: SeriesMap): TickerItem[] {
  const ranked = [...catalog].sort((a, b) => (b.points ?? 0) - (a.points ?? 0)).slice(0, 16);
  const out: TickerItem[] = [];
  ranked.forEach((ind) => {
    const last = latestValue(series, ind.id);
    if (!last) return;
    const prev = prevValue(series, ind.id);
    const isRate = ind.unit === "%" || ind.unit === "pb";
    let deltaLabel = "";
    let good = true;
    if (prev != null) {
      const dAbs = last.v - prev;
      const up = dAbs >= 0;
      good = ind.sentido === "neg" ? !up : up;
      deltaLabel = isRate ? fmtSigned(dAbs, ind.dec) : prev !== 0 ? fmtPct(((last.v - prev) / Math.abs(prev)) * 100) : "";
    }
    out.push({ code: ind.code.toUpperCase().slice(0, 16), value: last.v, dec: ind.dec, unit: ind.unit, deltaLabel, up: good });
  });
  return out;
}
