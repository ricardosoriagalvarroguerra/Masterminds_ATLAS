// TopBar.tsx — the terminal top bar: Masterminds brand, active dataset, ⌘K
// search, layout chooser, add, settings (density/theme), theme toggle, user.

import { useEffect, useState } from "react";
import type { Density, LayoutId, SavedView, Theme } from "../types";
import { LayoutChooser } from "./LayoutChooser";
import { SettingsPopover } from "./SettingsPopover";
import { ViewsMenu } from "./ViewsMenu";

interface TopBarProps {
  datasetLabel: string;
  layoutId: LayoutId;
  onLayout: (id: LayoutId) => void;
  theme: Theme;
  onTheme: (t: Theme) => void;
  density: Density;
  onDensity: (d: Density) => void;
  canAdd: boolean;
  onAdd: () => void;
  onOpenCmdK: () => void;
  onLogout: () => void;
  onToggleDrawer: () => void;
  views: SavedView[];
  activeViewId: string | null;
  onLoadView: (id: string) => void;
  onSaveView: (name: string) => void;
  onOverwriteView: (id: string) => void;
  onRenameView: (id: string, name: string) => void;
  onDeleteView: (id: string) => void;
}

export function TopBar({
  datasetLabel,
  layoutId,
  onLayout,
  theme,
  onTheme,
  density,
  onDensity,
  canAdd,
  onAdd,
  onOpenCmdK,
  onLogout,
  onToggleDrawer,
  views,
  activeViewId,
  onLoadView,
  onSaveView,
  onOverwriteView,
  onRenameView,
  onDeleteView,
}: TopBarProps) {
  const [pop, setPop] = useState<null | "layout" | "settings">(null);

  // close popovers on any outside click
  useEffect(() => {
    if (!pop) return;
    const close = () => setPop(null);
    const id = setTimeout(() => document.addEventListener("click", close, { once: true }), 0);
    return () => {
      clearTimeout(id);
      document.removeEventListener("click", close);
    };
  }, [pop]);

  return (
    <header className="atl-topbar" onMouseDown={(e) => e.stopPropagation()}>
      <button className="atl-topicon atl-drawer-toggle" title="Panel de edición" onClick={onToggleDrawer}>
        ☰
      </button>
      <div className="atl-brand">
        <img className="mark" src="/masterminds-logo.jpeg" alt="Masterminds" />
        <span className="nm">Atlas</span>
      </div>

      <button className="atl-ds-picker" title="Dataset activo">
        <span className="dot" />
        <span className="lbl-k">DS·</span>
        {datasetLabel}
      </button>

      <ViewsMenu
        views={views}
        activeViewId={activeViewId}
        onLoad={onLoadView}
        onSave={onSaveView}
        onOverwrite={onOverwriteView}
        onRename={onRenameView}
        onDelete={onDeleteView}
      />

      <button className="atl-cmdk" onClick={onOpenCmdK}>
        <span className="grow">Buscar acción, gráfico, variable…</span>
        <span className="atl-kbd">⌘K</span>
      </button>

      <div className="atl-topbar-spacer" />

      <button
        className={`atl-topicon atl-hide-phone ${pop === "layout" ? "active" : ""}`}
        title="Disposición"
        onClick={(e) => {
          e.stopPropagation();
          setPop(pop === "layout" ? null : "layout");
        }}
      >
        ▦
      </button>
      <button className="atl-topicon" title="Añadir gráfico (N)" disabled={!canAdd} onClick={onAdd}>
        +
      </button>
      <button
        className={`atl-topicon atl-hide-phone ${pop === "settings" ? "active" : ""}`}
        title="Ajustes"
        onClick={(e) => {
          e.stopPropagation();
          setPop(pop === "settings" ? null : "settings");
        }}
      >
        ⚙
      </button>
      <button className="atl-topicon" title="Cambiar tema" onClick={() => onTheme(theme === "dark" ? "light" : "dark")}>
        {theme === "dark" ? "☀" : "☾"}
      </button>
      <button className="atl-user" title="Cerrar sesión" onClick={onLogout}>
        <span>R. Soria</span>
        <span className="av">RS</span>
      </button>

      {pop === "layout" && (
        <div className="atl-pop" onMouseDown={(e) => e.stopPropagation()}>
          <LayoutChooser
            value={layoutId}
            onChange={(id) => {
              onLayout(id);
              setPop(null);
            }}
          />
        </div>
      )}
      {pop === "settings" && (
        <div className="atl-pop" style={{ width: 250 }} onMouseDown={(e) => e.stopPropagation()}>
          <SettingsPopover theme={theme} onTheme={onTheme} density={density} onDensity={onDensity} />
        </div>
      )}
    </header>
  );
}
