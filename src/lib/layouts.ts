// layouts.ts — the workspace grid layouts (1 → 6 panels) that FILL the viewport,
// terminal-style. Mirrors PlayGroundVPF; classNames map to .atl-l-* in index.css.

import type { CSSProperties } from "react";
import type { LayoutDef, LayoutId } from "../types";

export const LAYOUTS: LayoutDef[] = [
  { id: "1", className: "atl-l-1", slots: 1, label: "1" },
  { id: "2h", className: "atl-l-2h", slots: 2, label: "2H" },
  { id: "2v", className: "atl-l-2v", slots: 2, label: "2V" },
  { id: "1+2", className: "atl-l-1p2", slots: 3, label: "1+2" },
  { id: "3h", className: "atl-l-3h", slots: 3, label: "3" },
  { id: "2x2", className: "atl-l-2x2", slots: 4, label: "2×2" },
  { id: "2x3", className: "atl-l-2x3", slots: 6, label: "2×3" },
  { id: "3x2", className: "atl-l-3x2", slots: 6, label: "3×2" },
];

export function getLayout(id: LayoutId | string): LayoutDef {
  return LAYOUTS.find((l) => l.id === id) || LAYOUTS[5];
}

/** Most panels any layout can display. */
export const MAX_PANELS = Math.max(...LAYOUTS.map((l) => l.slots));

/** Smallest layout that can show `count` panels (largest one if none fits). */
export function layoutToFit(count: number): LayoutId {
  return (LAYOUTS.find((l) => l.slots >= count) || LAYOUTS[LAYOUTS.length - 1]).id;
}

/** grid-template for the mini schematic tiles in the layout chooser. */
export const SCHEMATIC_CSS: Record<LayoutId, CSSProperties> = {
  "1": { gridTemplateColumns: "1fr", gridTemplateRows: "1fr" },
  "2h": { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr" },
  "2v": { gridTemplateColumns: "1fr", gridTemplateRows: "1fr 1fr" },
  "1+2": { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" },
  "3h": { gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr" },
  "2x2": { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" },
  "2x3": { gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr" },
  "3x2": { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr 1fr" },
};

/** Cell count each schematic tile should render. */
export const SCHEMATIC_CELLS: Record<LayoutId, number> = {
  "1": 1,
  "2h": 2,
  "2v": 2,
  "1+2": 3,
  "3h": 3,
  "2x2": 4,
  "2x3": 6,
  "3x2": 6,
};
