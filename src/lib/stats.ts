// stats.ts — small statistical helpers used by the Análisis tab and overlays.

export function sum(a: number[]): number {
  return a.reduce((x, y) => x + y, 0);
}

export function mean(a: number[]): number {
  return a.length ? sum(a) / a.length : 0;
}

export function median(a: number[]): number {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function stdev(a: number[]): number {
  if (!a.length) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length);
}

export interface Regression {
  slope: number;
  inter: number;
}

/** Ordinary least-squares line fit. Returns null when undefined (n<2). */
export function regression(xs: number[], ys: number[]): Regression | null {
  const n = xs.length;
  if (n < 2) return null;
  const sx = sum(xs);
  const sy = sum(ys);
  const sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
  const sxx = xs.reduce((a, b) => a + b * b, 0);
  const d = n * sxx - sx * sx;
  if (d === 0) return null;
  const slope = (n * sxy - sx * sy) / d;
  const inter = (sy - slope * sx) / n;
  return { slope, inter };
}

/** Trailing moving average with the given window. */
export function movingAverage(data: number[], w: number): number[] {
  if (w <= 1) return data.slice();
  return data.map((_, i) => {
    const slice = data.slice(Math.max(0, i - w + 1), i + 1);
    return mean(slice);
  });
}
