// SettingsPopover.tsx — appearance controls: density + theme.

import type { Density, Theme } from "../types";

const sect: React.CSSProperties = {
  fontSize: 9.5,
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "var(--ink-3)",
  margin: "2px 0 8px",
};

export function SettingsPopover({
  theme,
  onTheme,
  density,
  onDensity,
}: {
  theme: Theme;
  onTheme: (t: Theme) => void;
  density: Density;
  onDensity: (d: Density) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div style={sect}>Densidad</div>
        <div className="atl-seg-row">
          {(["compact", "normal", "comfy"] as Density[]).map((d) => (
            <button key={d} className={`atl-segc ${density === d ? "on" : ""}`} onClick={() => onDensity(d)}>
              {d === "compact" ? "Compacta" : d === "comfy" ? "Cómoda" : "Normal"}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div style={sect}>Tema</div>
        <div className="atl-seg-row">
          {(["light", "dark"] as Theme[]).map((t) => (
            <button key={t} className={`atl-segc ${theme === t ? "on" : ""}`} onClick={() => onTheme(t)}>
              {t === "light" ? "Claro" : "Oscuro"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
