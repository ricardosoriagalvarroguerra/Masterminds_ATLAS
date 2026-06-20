// LayoutChooser.tsx — the 8 mini layout schematics; picking one re-tiles the
// workspace grid.

import type { LayoutId } from "../types";
import { LAYOUTS, SCHEMATIC_CELLS, SCHEMATIC_CSS } from "../lib/layouts";

export function LayoutChooser({ value, onChange }: { value: LayoutId; onChange: (id: LayoutId) => void }) {
  return (
    <div className="atl-layout-grid">
      {LAYOUTS.map((l) => (
        <button
          key={l.id}
          className={`atl-layout-tile ${l.id === value ? "on" : ""}`}
          title={l.label}
          style={SCHEMATIC_CSS[l.id]}
          onClick={() => onChange(l.id)}
        >
          {Array.from({ length: SCHEMATIC_CELLS[l.id] }).map((_, i) => (
            <span
              key={i}
              className="cell"
              style={l.id === "1+2" && i === 0 ? { gridColumn: "1 / span 2" } : undefined}
            />
          ))}
        </button>
      ))}
    </div>
  );
}
