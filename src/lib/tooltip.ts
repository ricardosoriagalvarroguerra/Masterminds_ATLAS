// tooltip.ts — a single shared chart tooltip (one fixed div, reused by every
// chart). Mirrors the Atlas design's behavior; lives outside React so D3 event
// handlers can drive it directly without re-renders.

interface PointerLike {
  clientX: number;
  clientY: number;
}

let el: HTMLDivElement | null = null;

function ensure(): HTMLDivElement {
  if (!el) {
    el = document.createElement("div");
    el.className = "atl-tip";
    document.body.appendChild(el);
  }
  return el;
}

export const tip = {
  show(html: string, e: PointerLike): void {
    const t = ensure();
    t.innerHTML = html;
    t.style.opacity = "1";
    this.move(e);
  },
  move(e: PointerLike): void {
    const t = ensure();
    const x = e.clientX + 12;
    const y = e.clientY + 12;
    t.style.left = Math.min(x, window.innerWidth - t.offsetWidth - 8) + "px";
    t.style.top = y + "px";
  },
  hide(): void {
    if (el) el.style.opacity = "0";
  },
};
