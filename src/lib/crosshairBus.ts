// crosshairBus.ts — a tiny pub/sub so charts that share an X dimension can show
// a synchronized vertical guide: hovering one broadcasts the category under the
// cursor; every subscribed chart that has that category draws a guide at it.

export interface CrosshairBus {
  emit(category: string | null): void;
  subscribe(fn: (category: string | null) => void): () => void;
}

export function makeCrosshairBus(): CrosshairBus {
  const subs = new Set<(c: string | null) => void>();
  return {
    emit(c) {
      subs.forEach((fn) => fn(c));
    },
    subscribe(fn) {
      subs.add(fn);
      return () => {
        subs.delete(fn);
      };
    },
  };
}
