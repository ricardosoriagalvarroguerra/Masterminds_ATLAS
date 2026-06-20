// ViewsMenu.tsx — the saved-views dropdown in the top bar: load / overwrite /
// rename / delete a named snapshot, or save the current arrangement.

import { useEffect, useState } from "react";
import type { SavedView } from "../types";

interface ViewsMenuProps {
  views: SavedView[];
  activeViewId: string | null;
  onLoad: (id: string) => void;
  onSave: (name: string) => void;
  onOverwrite: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export function ViewsMenu({ views, activeViewId, onLoad, onSave, onOverwrite, onRename, onDelete }: ViewsMenuProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameName, setRenameName] = useState("");

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const id = setTimeout(() => document.addEventListener("click", close, { once: true }), 0);
    return () => {
      clearTimeout(id);
      document.removeEventListener("click", close);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setSaving(false);
      setSaveName("");
      setRenamingId(null);
    }
  }, [open]);

  const label = activeViewId ? views.find((v) => v.id === activeViewId)?.name ?? "Vista" : "Sin guardar";

  return (
    <div style={{ position: "relative" }}>
      <button
        className="atl-ds-picker"
        title="Vistas guardadas"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        <span className="lbl-k">VISTA·</span>
        {label.toUpperCase()}
        <span style={{ color: "var(--ink-3)", fontSize: 9 }}>▾</span>
      </button>
      {open && (
        <div className="atl-menu" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
          {views.length > 0 ? (
            <>
              <div className="atl-menu-label">Mis vistas</div>
              {views.map((v) =>
                renamingId === v.id ? (
                  <div key={v.id} className="atl-menu-edit">
                    <input
                      autoFocus
                      className="atl-input"
                      value={renameName}
                      onChange={(e) => setRenameName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          onRename(v.id, renameName.trim() || v.name);
                          setRenamingId(null);
                        } else if (e.key === "Escape") {
                          setRenamingId(null);
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div key={v.id} className={`atl-menu-row ${v.id === activeViewId ? "on" : ""}`}>
                    <button
                      className="atl-menu-load"
                      onClick={() => {
                        onLoad(v.id);
                        setOpen(false);
                      }}
                    >
                      <span className="nm">{v.name}</span>
                      <span className="meta">
                        {v.layoutId} · {v.panels.length}g
                      </span>
                    </button>
                    <div className="atl-menu-act">
                      <button title="Sobrescribir con la vista actual" onClick={() => onOverwrite(v.id)}>
                        ⤓
                      </button>
                      <button
                        title="Renombrar"
                        onClick={() => {
                          setRenamingId(v.id);
                          setRenameName(v.name);
                        }}
                      >
                        ✎
                      </button>
                      <button title="Eliminar" onClick={() => onDelete(v.id)}>
                        ✕
                      </button>
                    </div>
                  </div>
                ),
              )}
            </>
          ) : (
            <div className="atl-menu-empty">Aún no guardaste ninguna vista.</div>
          )}

          {saving ? (
            <div className="atl-menu-edit">
              <input
                autoFocus
                className="atl-input"
                placeholder="Nombre de la vista…"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && saveName.trim()) {
                    onSave(saveName.trim());
                    setSaving(false);
                    setSaveName("");
                  } else if (e.key === "Escape") {
                    setSaving(false);
                  }
                }}
              />
            </div>
          ) : (
            <button
              className="atl-menu-save"
              onClick={() => {
                setSaveName(`Vista ${views.length + 1}`);
                setSaving(true);
              }}
            >
              + Guardar vista actual
            </button>
          )}
        </div>
      )}
    </div>
  );
}
