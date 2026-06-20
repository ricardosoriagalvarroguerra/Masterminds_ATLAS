// App.tsx — root state + terminal shell. Loads the indicator catalog + series
// via the DataSource seam; owns panels, layout, selection, theme, density,
// annotations, saved views, and the ⌘K palette.

import { useEffect, useMemo, useState } from "react";
import type { Annotation, AnnoTool, ChartSpec, Density, Indicator, LayoutId, Panel, SeriesMap, Theme } from "./types";
import { dataSource } from "./data";
import { CHART_TYPES, CHART_TYPE_NAME, coerceForType, defaultSpec } from "./lib/chartSpec";
import { getLayout, LAYOUTS, layoutToFit, MAX_PANELS } from "./lib/layouts";
import { makeCrosshairBus } from "./lib/crosshairBus";
import { loadJSON, saveJSON } from "./lib/storage";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useSavedViews } from "./hooks/useSavedViews";
import { Login } from "./components/Login";
import { TopBar } from "./components/TopBar";
import { StatusBar } from "./components/StatusBar";
import { EditorPanel } from "./components/EditorPanel";
import { PanelGrid } from "./components/PanelGrid";
import { CmdK, type Command } from "./components/CmdK";
import type { InspectorTab } from "./components/Inspector";

const DASH_KEY = "atlas.dashboard.econ.v3";

function uid(): string {
  return "p-" + Math.random().toString(36).slice(2, 9);
}

/** Seed dashboard from real indicators (falls back to the first catalog id). */
function initialPanels(catalog: Indicator[]): Panel[] {
  const ids = new Set(catalog.map((c) => c.id));
  const pick = (...cand: string[]) => cand.filter((id) => ids.has(id));
  const fallback = catalog[0] ? [catalog[0].id] : [];
  const seeds: Partial<ChartSpec>[] = [
    { type: "line", indicators: pick("ar.dolar_blue", "ar.dolar_mep", "ar.dolar_oficial"), range: "1A", title: "Dólar Argentina" },
    { type: "line", indicators: pick("ar.riesgo_pais"), range: "2A", title: "Riesgo País (EMBI+)" },
    { type: "line", indicators: pick("bo.usdbob_paralelo", "bo.usdbob_oficial"), range: "1A", title: "USD/BOB · oficial vs paralelo" },
    { type: "bar", indicators: pick("ar.ipc_mensual"), range: "1A", title: "IPC mensual (ARG)" },
  ];
  return seeds.map((s) => ({
    id: uid(),
    w: 6,
    h: 300,
    spec: defaultSpec(catalog, { ...s, indicators: s.indicators && s.indicators.length ? s.indicators : fallback }),
  }));
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ height: "100%", display: "grid", placeItems: "center", color: "var(--ink-3)", fontSize: 13, padding: 24, textAlign: "center" }}>
      {children}
    </div>
  );
}

export function App() {
  const [screen, setScreen] = useState<"login" | "app">("login");
  const [theme, setTheme] = useLocalStorage<Theme>("atlas.theme", "light");
  const [density, setDensity] = useLocalStorage<Density>("atlas.density", "normal");
  const [catalog, setCatalog] = useState<Indicator[]>([]);
  const [series, setSeries] = useState<SeriesMap>({});
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [err, setErr] = useState("");

  const [panels, setPanels] = useState<Panel[]>([]);
  const [layoutId, setLayoutId] = useState<LayoutId>("2x2");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [maximizedId, setMaximizedId] = useState<string | null>(null);
  const [tab, setTab] = useState<InspectorTab>("datos");
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [annoTool, setAnnoTool] = useState<AnnoTool>(null);
  const { views, saveView, updateView, renameView, deleteView } = useSavedViews();
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const bus = useMemo(() => makeCrosshairBus(), []);

  // Load the indicator catalog + series through the DataSource seam.
  useEffect(() => {
    let alive = true;
    setLoad("loading");
    Promise.all([dataSource.listIndicators(), dataSource.getSeries()])
      .then(([cat, ser]) => {
        if (!alive) return;
        setCatalog(cat);
        setSeries(ser);
        const saved = loadJSON<{ panels: Panel[]; layoutId?: LayoutId; selectedId: string | null } | null>(DASH_KEY, null);
        if (saved && saved.panels && saved.panels.length) {
          setPanels(saved.panels);
          setLayoutId(saved.layoutId ?? layoutToFit(saved.panels.length));
          setSelectedId(saved.selectedId ?? saved.panels[0].id);
        } else {
          const ps = initialPanels(cat);
          setPanels(ps);
          setLayoutId(layoutToFit(ps.length));
          setSelectedId(ps[0]?.id ?? null);
        }
        setLoad("ready");
      })
      .catch((e) => {
        if (!alive) return;
        setErr(String(e?.message ?? e));
        setLoad("error");
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.setAttribute("data-density", density);
  }, [density]);
  useEffect(() => {
    if (load === "ready") saveJSON(DASH_KEY, { panels, layoutId, selectedId });
  }, [panels, layoutId, selectedId, load]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (screen !== "app") return;
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdkOpen((o) => !o);
        return;
      }
      if (meta || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      const k = e.key.toLowerCase();
      if (k === "n") {
        e.preventDefault();
        addPanel();
      } else if (k === "d" && selectedId) {
        e.preventDefault();
        dupPanel(selectedId);
      } else if (e.key === "Escape") {
        if (drawerOpen) setDrawerOpen(false);
        else if (annoTool) setAnnoTool(null);
        else if (maximizedId) setMaximizedId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, selectedId, panels, catalog, maximizedId, layoutId, annoTool, drawerOpen]);

  // ── Panel operations ────────────────────────────────────────────────────────
  function patchSelected(patch: Partial<ChartSpec>) {
    setPanels((ps) => ps.map((p) => (p.id === selectedId ? { ...p, spec: { ...p.spec, ...patch } } : p)));
  }

  function growLayout(count: number) {
    if (count > getLayout(layoutId).slots) setLayoutId(layoutToFit(count));
  }
  function addPanel() {
    if (panels.length >= MAX_PANELS || !catalog.length) return;
    const np: Panel = { id: uid(), w: 6, h: 300, spec: defaultSpec(catalog, { title: "Nuevo gráfico", indicators: [] }) };
    const next = [...panels, np];
    setPanels(next);
    setSelectedId(np.id);
    setTab("datos");
    growLayout(next.length);
  }
  function dupPanel(id: string) {
    if (panels.length >= MAX_PANELS) return;
    const p = panels.find((x) => x.id === id);
    if (!p) return;
    const np: Panel = { ...p, id: uid(), spec: { ...p.spec, title: p.spec.title + " (copia)", indicators: [...p.spec.indicators], annotations: [...p.spec.annotations] } };
    const next = [...panels, np];
    setPanels(next);
    setSelectedId(np.id);
    growLayout(next.length);
  }
  function removePanel(id: string) {
    const next = panels.filter((p) => p.id !== id);
    setPanels(next);
    if (selectedId === id) setSelectedId(next.length ? next[0].id : null);
    if (maximizedId === id) setMaximizedId(null);
  }
  function reorderPanels(fromId: string, toId: string) {
    setPanels((ps) => {
      const a = ps.findIndex((p) => p.id === fromId);
      const b = ps.findIndex((p) => p.id === toId);
      if (a < 0 || b < 0 || a === b) return ps;
      const next = ps.slice();
      const [moved] = next.splice(a, 1);
      next.splice(b, 0, moved);
      return next;
    });
  }
  function setLayoutN(id: LayoutId) {
    setLayoutId(id);
    setMaximizedId(null);
  }
  function toggleMaximize(id: string) {
    setMaximizedId((m) => (m === id ? null : id));
  }
  function addAnnotation(panelId: string, a: Annotation) {
    setPanels((ps) => ps.map((p) => (p.id === panelId ? { ...p, spec: { ...p.spec, annotations: [...(p.spec.annotations || []), a] } } : p)));
  }
  function clearAnnos(panelId: string) {
    setPanels((ps) => ps.map((p) => (p.id === panelId ? { ...p, spec: { ...p.spec, annotations: [] } } : p)));
    setAnnoTool(null);
  }

  // ── Saved views ──────────────────────────────────────────────────────────────
  function loadView(id: string) {
    const v = views.find((x) => x.id === id);
    if (!v) return;
    const cloned = v.panels.map((p) => ({ ...structuredClone(p), id: uid() }));
    setPanels(cloned);
    setLayoutId(v.layoutId);
    setSelectedId(cloned[0]?.id ?? null);
    setMaximizedId(null);
    setActiveViewId(id);
  }
  function saveCurrentView(name: string) {
    setActiveViewId(saveView(name, layoutId, panels).id);
  }
  function overwriteView(id: string) {
    updateView(id, layoutId, panels);
    setActiveViewId(id);
  }
  function removeView(id: string) {
    deleteView(id);
    if (activeViewId === id) setActiveViewId(null);
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  if (screen === "login") return <Login onSignIn={() => setScreen("app")} />;
  if (load === "loading") return <Centered>Cargando indicadores…</Centered>;
  if (load === "error" || !catalog.length) return <Centered>No se pudieron cargar los indicadores.{err ? ` (${err})` : ""}</Centered>;

  const layout = getLayout(layoutId);
  const selected = panels.find((p) => p.id === selectedId) ?? null;

  const commands: Command[] = [
    { id: "add", section: "Acciones", label: "Añadir gráfico", sub: "N", run: addPanel },
    { id: "theme", section: "Acciones", label: theme === "dark" ? "Tema claro" : "Tema oscuro", run: () => setTheme(theme === "dark" ? "light" : "dark") },
    ...(["compact", "normal", "comfy"] as Density[]).map((d) => ({
      id: "dens-" + d,
      section: "Densidad",
      label: d === "compact" ? "Densidad compacta" : d === "comfy" ? "Densidad cómoda" : "Densidad normal",
      run: () => setDensity(d),
    })),
    ...LAYOUTS.map((l) => ({ id: "lay-" + l.id, section: "Disposición", label: "Layout " + l.label, sub: l.slots + "p", run: () => setLayoutN(l.id) })),
    ...panels.map((p) => ({ id: "go-" + p.id, section: "Ir a gráfico", label: p.spec.title, sub: CHART_TYPE_NAME[p.spec.type], run: () => { setMaximizedId(null); setSelectedId(p.id); } })),
    ...(selected
      ? CHART_TYPES.map((tt) => ({ id: "type-" + tt.key, section: "Tipo · " + selected.spec.title, label: tt.label, run: () => patchSelected(coerceForType(selected.spec, tt.key)) }))
      : []),
    ...(selected
      ? catalog.map((ind) => ({
          id: "var-" + ind.id,
          section: "Agregar variable",
          label: ind.name,
          sub: `${ind.country} · ${ind.unit}`,
          run: () => {
            if (!selected.spec.indicators.includes(ind.id)) patchSelected({ indicators: [...selected.spec.indicators, ind.id] });
          },
        }))
      : []),
  ];

  return (
    <div className="atl-app">
      <TopBar
        datasetLabel="Argentina · Bolivia"
        layoutId={layoutId}
        onLayout={setLayoutN}
        theme={theme}
        onTheme={setTheme}
        density={density}
        onDensity={setDensity}
        canAdd={panels.length < MAX_PANELS}
        onAdd={addPanel}
        onOpenCmdK={() => setCmdkOpen(true)}
        onLogout={() => setScreen("login")}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
        views={views}
        activeViewId={activeViewId}
        onLoadView={loadView}
        onSaveView={saveCurrentView}
        onOverwriteView={overwriteView}
        onRenameView={renameView}
        onDeleteView={removeView}
      />
      <div className="atl-body">
        <EditorPanel
          catalog={catalog}
          series={series}
          drawerOpen={drawerOpen}
          panels={panels}
          selectedId={selectedId}
          maxPanels={MAX_PANELS}
          tab={tab}
          onTab={setTab}
          onSelect={setSelectedId}
          onAdd={addPanel}
          onPatch={patchSelected}
        />
        <main className="atl-workspace">
          <PanelGrid
            layout={layout}
            panels={panels}
            activeId={selectedId}
            maximizedId={maximizedId}
            theme={theme}
            catalog={catalog}
            series={series}
            canDup={panels.length < MAX_PANELS}
            bus={bus}
            annoTool={annoTool}
            onActivate={setSelectedId}
            onDup={dupPanel}
            onRemove={removePanel}
            onMaximize={toggleMaximize}
            onReorder={reorderPanels}
            onSetAnnoTool={setAnnoTool}
            onAnnotate={addAnnotation}
            onClearAnnos={clearAnnos}
          />
        </main>
      </div>
      {drawerOpen && <div className="atl-backdrop" onClick={() => setDrawerOpen(false)} />}
      <StatusBar catalog={catalog} series={series} />
      <CmdK open={cmdkOpen} onClose={() => setCmdkOpen(false)} commands={commands} />
    </div>
  );
}
