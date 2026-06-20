// CmdK.tsx — a minimal command palette (⌘K): fuzzy-filter a flat list of
// commands grouped by section, navigate with arrows, run with Enter.

import { useEffect, useMemo, useState } from "react";

export interface Command {
  id: string;
  section: string;
  label: string;
  sub?: string;
  run: () => void;
}

export function CmdK({
  open,
  onClose,
  commands,
}: {
  open: boolean;
  onClose: () => void;
  commands: Command[];
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return commands;
    return commands.filter((c) => `${c.label} ${c.sub ?? ""} ${c.section}`.toLowerCase().includes(s));
  }, [q, commands]);

  useEffect(() => {
    setActive((a) => Math.min(a, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  if (!open) return null;

  const run = (c: Command) => {
    onClose();
    c.run();
  };

  const groups: { section: string; items: Command[] }[] = [];
  filtered.forEach((c) => {
    let g = groups.find((x) => x.section === c.section);
    if (!g) {
      g = { section: c.section, items: [] };
      groups.push(g);
    }
    g.items.push(c);
  });

  let flat = -1;
  return (
    <div className="atl-modal" onMouseDown={onClose}>
      <div className="atl-cmdk-box" onMouseDown={(e) => e.stopPropagation()}>
        <div className="atl-cmdk-input">
          <span>⌘K</span>
          <input
            autoFocus
            value={q}
            placeholder="Buscar acción, gráfico, variable…"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, filtered.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (filtered[active]) run(filtered[active]);
              }
            }}
          />
          <span className="atl-kbd">esc</span>
        </div>
        <div className="atl-cmdk-list">
          {filtered.length === 0 && <div className="atl-cmdk-empty">Sin resultados</div>}
          {groups.map((g) => (
            <div key={g.section}>
              <div className="atl-cmdk-sect">{g.section}</div>
              {g.items.map((c) => {
                flat += 1;
                const idx = flat;
                return (
                  <button
                    key={c.id}
                    className={`atl-cmdk-item ${idx === active ? "on" : ""}`}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => run(c)}
                  >
                    <span className="lbl">{c.label}</span>
                    {c.sub && <span className="sub">{c.sub}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
