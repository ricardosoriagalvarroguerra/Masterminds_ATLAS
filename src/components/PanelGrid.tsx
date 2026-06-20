// PanelGrid.tsx — arranges panels into the active layout (filling the viewport),
// with a maximized single-panel mode and drag-to-reorder.

import { useRef, type DragEvent } from "react";
import type { Annotation, AnnoTool, Indicator, LayoutDef, Panel as PanelType, SeriesMap, Theme } from "../types";
import type { CrosshairBus } from "../lib/crosshairBus";
import { Panel } from "./Panel";

interface PanelGridProps {
  layout: LayoutDef;
  panels: PanelType[];
  activeId: string | null;
  maximizedId: string | null;
  theme: Theme;
  catalog: Indicator[];
  series: SeriesMap;
  canDup: boolean;
  bus?: CrosshairBus;
  annoTool: AnnoTool;
  onActivate: (id: string) => void;
  onDup: (id: string) => void;
  onRemove: (id: string) => void;
  onMaximize: (id: string) => void;
  onReorder: (fromId: string, toId: string) => void;
  onSetAnnoTool: (t: AnnoTool) => void;
  onAnnotate: (panelId: string, a: Annotation) => void;
  onClearAnnos: (panelId: string) => void;
}

export function PanelGrid({
  layout,
  panels,
  activeId,
  maximizedId,
  theme,
  catalog,
  series,
  canDup,
  bus,
  annoTool,
  onActivate,
  onDup,
  onRemove,
  onMaximize,
  onReorder,
  onSetAnnoTool,
  onAnnotate,
  onClearAnnos,
}: PanelGridProps) {
  const dragRef = useRef<string | null>(null);
  const common = { theme, catalog, series, canDup, bus, annoTool, onActivate, onDup, onRemove, onMaximize, onSetAnnoTool, onAnnotate, onClearAnnos };

  if (maximizedId) {
    const p = panels.find((x) => x.id === maximizedId);
    if (p) {
      return (
        <div className="atl-grid atl-l-1">
          <Panel panel={p} active isMaximized {...common} />
        </div>
      );
    }
  }

  const onDragStart = (e: DragEvent, id: string) => {
    dragRef.current = id;
    e.dataTransfer.effectAllowed = "move";
  };
  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const onDrop = (e: DragEvent, id: string) => {
    e.preventDefault();
    const from = dragRef.current;
    if (from && from !== id) onReorder(from, id);
    dragRef.current = null;
  };

  return (
    <div className={`atl-grid ${layout.className}`}>
      {panels.slice(0, layout.slots).map((p) => (
        <Panel
          key={p.id}
          panel={p}
          active={p.id === activeId}
          isMaximized={false}
          {...common}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDrop={onDrop}
        />
      ))}
    </div>
  );
}
