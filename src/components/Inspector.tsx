// Inspector.tsx — the editor for the selected panel. The Datos tab is a direct
// indicator picker (search + grouped list + selected chips), not an X/Y axis
// chooser. Estilo / Análisis / Notas adapt the rest.

import { useMemo, useState } from "react";
import type { ChartSpec, ChartType, Indicator, Panel, RangeKey, SeriesMap, Transform } from "../types";
import { CHART_TYPES, coerceForType } from "../lib/chartSpec";
import { resolveChart } from "../lib/series";
import { PALETTES, PALETTE_KEYS } from "../lib/palettes";
import { fmtInt, fmtNum } from "../lib/format";
import { ChartIcon } from "./Icon";
import { Toggle } from "./Toggle";

export type InspectorTab = "datos" | "estilo" | "analisis" | "notas";

interface InspectorProps {
  panel: Panel | null;
  catalog: Indicator[];
  series: SeriesMap;
  tab: InspectorTab;
  onTab: (t: InspectorTab) => void;
  onPatch: (patch: Partial<ChartSpec>) => void;
}

const TABS: { key: InspectorTab; label: string }[] = [
  { key: "datos", label: "Datos" },
  { key: "estilo", label: "Estilo" },
  { key: "analisis", label: "Análisis" },
  { key: "notas", label: "Notas" },
];

const COUNTRY_NAME: Record<string, string> = { AR: "Argentina", BO: "Bolivia" };
const SENT_COLOR: Record<string, string> = { pos: "#3E875F", neg: "#B65A41", neutral: "#97a0a3" };

const labelCss: React.CSSProperties = { display: "block", fontSize: 10.5, fontWeight: 600, color: "var(--ink-2)", marginBottom: 6 };
const sectCss: React.CSSProperties = { fontSize: 9.5, letterSpacing: ".7px", textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 11 };

export function Inspector({ panel, catalog, series, tab, onTab, onPatch }: InspectorProps) {
  const b = panel?.spec ?? null;
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const s = q.trim().toLowerCase();
    const filtered = catalog.filter((c) => !s || `${c.name} ${c.code} ${c.category} ${COUNTRY_NAME[c.country] ?? c.country}`.toLowerCase().includes(s));
    const byKey: Record<string, Indicator[]> = {};
    filtered.forEach((c) => {
      const k = `${c.country}·${c.category}`;
      (byKey[k] ||= []).push(c);
    });
    return Object.keys(byKey)
      .sort()
      .map((k) => {
        const [cc, cat] = k.split("·");
        return { label: `${COUNTRY_NAME[cc] ?? cc} · ${cat}`, items: byKey[k] };
      });
  }, [catalog, q]);

  const stats = useMemo(() => {
    if (!b) return [];
    const r = resolveChart(b, catalog, series);
    const s0 = r.series[0];
    const vals = (s0?.data ?? []).filter((v): v is number => v != null);
    if (!s0 || !vals.length) return [];
    const n = vals.length;
    const mean = vals.reduce((a, c) => a + c, 0) / n;
    const variance = vals.reduce((a, c) => a + (c - mean) * (c - mean), 0) / n;
    const u = r.yUnit === "%" ? "%" : s0.unit;
    return [
      { label: "Observaciones", value: fmtInt(n) },
      { label: "Último", value: fmtNum(vals[vals.length - 1], s0.dec, u) },
      { label: "Promedio", value: fmtNum(mean, s0.dec, u) },
      { label: "Máximo", value: fmtNum(Math.max(...vals), s0.dec, u) },
      { label: "Mínimo", value: fmtNum(Math.min(...vals), s0.dec, u) },
      { label: "Desv. σ", value: fmtNum(Math.sqrt(variance), s0.dec, u) },
    ];
  }, [b, catalog, series]);

  if (!b || !panel) {
    return (
      <div style={{ padding: "26px 16px", textAlign: "center", color: "var(--ink-3)" }}>
        <div style={{ fontSize: 13, color: "var(--ink-2)", marginBottom: 6 }}>Seleccioná un gráfico</div>
        <div style={{ fontSize: 11.5 }}>o creá uno con “+ Añadir gráfico”.</div>
      </div>
    );
  }

  const byId = new Map(catalog.map((c) => [c.id, c]));
  const selected = b.indicators.map((id) => byId.get(id)).filter((x): x is Indicator => !!x);
  const DEFAULT_TITLES = ["Gráfico", "Nuevo gráfico", ""];

  function toggleIndicator(id: string) {
    if (!b) return;
    const has = b.indicators.includes(id);
    const next = has ? b.indicators.filter((x) => x !== id) : [...b.indicators, id];
    const patch: Partial<ChartSpec> = { indicators: next };
    if (!has && DEFAULT_TITLES.includes(b.title.trim())) {
      const ind = byId.get(id);
      if (ind) patch.title = ind.name;
    }
    onPatch(patch);
  }

  const rangeOpts: { v: RangeKey; l: string }[] = [
    { v: "6M", l: "6M" },
    { v: "1A", l: "1A" },
    { v: "2A", l: "2A" },
    { v: "5A", l: "5A" },
    { v: "MAX", l: "Máx" },
  ];

  return (
    <div>
      {/* Title */}
      <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ ...sectCss, marginBottom: 8 }}>Editando</div>
        <input
          value={b.title}
          onChange={(e) => onPatch({ title: e.target.value })}
          className="serif"
          style={{ width: "100%", background: "transparent", border: "none", borderBottom: "1px solid var(--border)", padding: "4px 0", fontSize: 15, fontWeight: 600, color: "var(--ink)", outline: "none" }}
        />
      </div>

      {/* Type grid */}
      <div style={{ padding: "16px 16px 10px" }}>
        <div style={sectCss}>Tipo</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6 }}>
          {CHART_TYPES.map((t) => (
            <button key={t.key} className={`atl-type-btn ${b.type === t.key ? "on" : ""}`} title={t.label} onClick={() => onPatch(coerceForType(b, t.key as ChartType))}>
              <ChartIcon type={t.key} />
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, padding: "6px 16px 0", borderBottom: "1px solid var(--border)" }}>
        {TABS.map((t) => (
          <button key={t.key} className={`atl-tab ${tab === t.key ? "on" : ""}`} onClick={() => onTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: 16 }}>
        {/* ── DATOS ── */}
        {tab === "datos" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={labelCss}>
                Variables{b.type === "scatter" ? " (X, Y)" : ""}
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {selected.map((ind) => (
                  <button key={ind.id} className="atl-var-chip" title={ind.definition} onClick={() => toggleIndicator(ind.id)}>
                    {ind.name}
                    <span className="x">✕</span>
                  </button>
                ))}
                {!selected.length && <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>Elegí abajo…</span>}
              </div>
            </div>

            <div>
              <input className="atl-input" placeholder="Buscar indicador…" value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="atl-pick-list">
                {groups.map((grp) => (
                  <div key={grp.label}>
                    <div className="atl-pick-group">{grp.label}</div>
                    {grp.items.map((ind) => {
                      const on = b.indicators.includes(ind.id);
                      return (
                        <button key={ind.id} className={`atl-pick-row ${on ? "on" : ""}`} title={ind.definition} onClick={() => toggleIndicator(ind.id)}>
                          <span className="pk-dot" style={{ background: SENT_COLOR[ind.sentido] ?? "var(--ink-3)" }} />
                          <span className="pk-name">{ind.name}</span>
                          <span className="pk-unit">{ind.unit}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
                {!groups.length && <div style={{ padding: 14, color: "var(--ink-3)", fontSize: 12, textAlign: "center" }}>Sin resultados</div>}
              </div>
            </div>

            <div>
              <label style={labelCss}>Rango</label>
              <div className="atl-seg-row">
                {rangeOpts.map((o) => (
                  <button key={o.v} className={`atl-segc ${b.range === o.v ? "on" : ""}`} onClick={() => onPatch({ range: o.v })}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={labelCss}>Transformación</label>
              <div className="atl-seg-row">
                {([["raw", "Nivel"], ["index100", "Índice 100"]] as [Transform, string][]).map(([v, l]) => (
                  <button key={v} className={`atl-segc ${b.transform === v ? "on" : ""}`} onClick={() => onPatch({ transform: v })}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ESTILO ── */}
        {tab === "estilo" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ ...labelCss, marginBottom: 8 }}>Paleta</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {PALETTE_KEYS.map((k) => {
                  const p = PALETTES[k];
                  const active = b.palette === k;
                  return (
                    <button key={k} className={`atl-palette-btn ${active ? "on" : ""}`} onClick={() => onPatch({ palette: k })}>
                      <span style={{ display: "flex", gap: 3 }}>
                        {p.colors.slice(0, 6).map((c, i) => (
                          <span key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
                        ))}
                      </span>
                      <span style={{ fontSize: 11.5, color: "var(--ink)", flex: 1, textAlign: "left" }}>{p.label}</span>
                      {active && <span style={{ color: "var(--accent)", fontSize: 12 }}>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Toggle on={b.legend} onChange={() => onPatch({ legend: !b.legend })} label="Leyenda" />
              <Toggle on={b.labels} onChange={() => onPatch({ labels: !b.labels })} label="Marcadores de punto" />
              <Toggle on={b.smooth} onChange={() => onPatch({ smooth: !b.smooth })} label="Líneas suaves" />
            </div>
          </div>
        )}

        {/* ── ANÁLISIS ── */}
        {tab === "analisis" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Toggle on={b.trend} onChange={() => onPatch({ trend: !b.trend })} label="Línea de tendencia" desc="Regresión lineal" />
            <Toggle on={b.refMean} onChange={() => onPatch({ refMean: !b.refMean })} label="Línea de media (μ)" desc="Promedio del rango" />
            <Toggle on={b.markExtremes} onChange={() => onPatch({ markExtremes: !b.markExtremes })} label="Marcar máx / mín" desc="Resalta los extremos" />
            <div style={{ marginTop: 13 }}>
              <label style={labelCss}>Media móvil</label>
              <select className="atl-select" value={b.movingAvg} onChange={(e) => onPatch({ movingAvg: +e.target.value })}>
                <option value={0}>Desactivada</option>
                <option value={7}>7 períodos</option>
                <option value={20}>20 períodos</option>
                <option value={50}>50 períodos</option>
              </select>
            </div>
            <div style={{ borderTop: "1px solid var(--border)", marginTop: 16, paddingTop: 14 }}>
              <div style={sectCss}>Estadísticos (variable principal)</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {stats.map((s) => (
                  <div key={s.label} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border-2)" }}>
                    <span style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{s.label}</span>
                    <span className="serif" style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>{s.value}</span>
                  </div>
                ))}
                {!stats.length && <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>Elegí una variable.</span>}
              </div>
            </div>
          </div>
        )}

        {/* ── NOTAS ── */}
        {tab === "notas" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <div>
              <label style={labelCss}>Subtítulo</label>
              <input className="atl-input" value={b.subtitle} placeholder="Opcional" onChange={(e) => onPatch({ subtitle: e.target.value })} />
            </div>
            <div>
              <label style={labelCss}>Etiqueta eje Y</label>
              <input className="atl-input" value={b.yAxisLabel} placeholder="Auto (unidad)" onChange={(e) => onPatch({ yAxisLabel: e.target.value })} />
            </div>
            <div>
              <label style={labelCss}>Nota al pie</label>
              <textarea className="atl-input" value={b.note} rows={3} placeholder="Fuente, comentario…" onChange={(e) => onPatch({ note: e.target.value })} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
