// useSavedViews — named dashboard snapshots persisted in localStorage.

import type { LayoutId, Panel, SavedView } from "../types";
import { useLocalStorage } from "./useLocalStorage";

const KEY = "atlas.views.v1";

function vid(): string {
  return "v-" + Math.random().toString(36).slice(2, 9);
}

export function useSavedViews() {
  const [views, setViews] = useLocalStorage<SavedView[]>(KEY, []);

  function saveView(name: string, layoutId: LayoutId, panels: Panel[]): SavedView {
    const now = Date.now();
    const v: SavedView = { id: vid(), name, layoutId, panels: structuredClone(panels), createdAt: now, updatedAt: now };
    setViews((vs) => [...vs, v]);
    return v;
  }
  function updateView(id: string, layoutId: LayoutId, panels: Panel[]) {
    setViews((vs) => vs.map((v) => (v.id === id ? { ...v, layoutId, panels: structuredClone(panels), updatedAt: Date.now() } : v)));
  }
  function renameView(id: string, name: string) {
    setViews((vs) => vs.map((v) => (v.id === id ? { ...v, name, updatedAt: Date.now() } : v)));
  }
  function deleteView(id: string) {
    setViews((vs) => vs.filter((v) => v.id !== id));
  }

  return { views, saveView, updateView, renameView, deleteView };
}
