// drawChart.ts — the D3 engine for the indicator model: time series (line /
// area / columns) over dates, and scatter (indicator vs indicator). Terminal
// aesthetic: monospaced numerics, fine dotted gridlines, framed axes with ticks,
// last-value tags, a synced crosshair, and interactive annotations.

import * as d3 from "d3";
import type { Annotation, AnnoTool, ChartSpec, Theme } from "../types";
import type { ResolvedChart } from "../lib/series";
import type { CrosshairBus } from "../lib/crosshairBus";
import { fmtAxisNum, fmtDateFull, fmtDateLabel, fmtNum } from "../lib/format";
import { paletteColors } from "../lib/palettes";
import { regression } from "../lib/stats";
import { tip } from "../lib/tooltip";

const MONO = "'IBM Plex Mono','JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace";
const GRID_DASH = "1 3";

interface ThemeCol {
  text: string;
  sub: string;
  axis: string;
  grid: string;
  faint: string;
  surf: string;
}
function tcol(theme: Theme): ThemeCol {
  return theme === "dark"
    ? { text: "#E7EDEF", sub: "#9aa9b0", axis: "#3a4d57", grid: "#1e2c34", faint: "#728289", surf: "#121E25" }
    : { text: "#1B2A33", sub: "#5f6a6e", axis: "#c2cccd", grid: "#e7eaea", faint: "#97a0a3", surf: "#ffffff" };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function gridStyle(sel: any, stroke: string) {
  sel.attr("stroke", stroke).attr("stroke-width", 1).attr("stroke-dasharray", GRID_DASH).attr("shape-rendering", "crispEdges");
}
function axisStyle(sel: any, stroke: string) {
  sel.attr("stroke", stroke).attr("shape-rendering", "crispEdges");
}

export interface DrawCtx {
  resolved: ResolvedChart;
  spec: ChartSpec;
  theme: Theme;
  bus?: CrosshairBus;
  annoTool?: AnnoTool;
  onAnnotate?: (a: Annotation) => void;
  onAnnoDone?: () => void;
}

export function drawChart(el: HTMLElement, ctx: DrawCtx): (() => void) | void {
  const { resolved, spec, theme } = ctx;
  el.innerHTML = "";
  const W = el.clientWidth;
  const H = el.clientHeight;
  if (W < 20 || H < 20) return;

  const tc = tcol(theme);
  const pal = paletteColors(spec.palette);
  const color = (i: number) => pal[i % pal.length];
  const accentCol = theme === "dark" ? "#57C2D2" : "#1E8FA3";
  const series = resolved.series;
  const vfAxis = (v: number) => fmtAxisNum(v, resolved.yDec, resolved.yUnit === "%" ? "%" : "");

  // Empty / insufficient state
  const emptyMsg =
    !resolved.indicators.length
      ? "Elegí una variable en el panel Datos"
      : resolved.kind === "scatter" && resolved.scatter.length < 2
        ? "La dispersión necesita 2 variables que compartan fechas"
        : resolved.kind === "time" && !resolved.cats.length
          ? "Sin datos en el rango"
          : "";
  if (emptyMsg) {
    el.innerHTML = `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:var(--ink-3);font-size:12px;padding:14px;text-align:center;font-family:${MONO}">${emptyMsg}</div>`;
    return;
  }

  const newSvg = (h: number) => d3.select(el).append("svg").attr("width", W).attr("height", h).style("font-family", MONO);

  const mkLegend = (items: { n: string; c: string }[]): number => {
    const lg = document.createElement("div");
    lg.style.cssText = `display:flex;flex-wrap:wrap;gap:12px;padding:0 2px 8px;font-family:${MONO};font-size:10px;color:${tc.sub};`;
    items.forEach((it) => {
      const s = document.createElement("span");
      s.style.cssText = "display:flex;align-items:center;gap:5px;";
      s.innerHTML = `<span style="width:8px;height:8px;border-radius:1px;background:${it.c};display:inline-block"></span>${it.n}`;
      lg.appendChild(s);
    });
    el.appendChild(lg);
    return lg.offsetHeight;
  };

  // ── SCATTER ──────────────────────────────────────────────────────────────
  if (resolved.kind === "scatter") {
    const xi = resolved.series[0];
    const yi = resolved.series[1];
    const svgH = H;
    const m = { t: 12, r: 16, b: 32, l: 52 };
    const iw = W - m.l - m.r;
    const ih = svgH - m.t - m.b;
    const svg = newSvg(svgH);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const xs = resolved.scatter.map((p) => p.x);
    const ys = resolved.scatter.map((p) => p.y);
    const x = d3.scaleLinear().domain(d3.extent(xs) as [number, number]).nice().range([0, iw]);
    const y = d3.scaleLinear().domain(d3.extent(ys) as [number, number]).nice().range([ih, 0]);
    const yt = y.ticks(5);
    const xt = x.ticks(6);
    gridStyle(g.selectAll("line.gy").data(yt).join("line").attr("x1", 0).attr("x2", iw).attr("y1", (d) => y(d)).attr("y2", (d) => y(d)), tc.grid);
    gridStyle(g.selectAll("line.gx").data(xt).join("line").attr("y1", 0).attr("y2", ih).attr("x1", (d) => x(d)).attr("x2", (d) => x(d)), tc.grid);
    g.selectAll("text.yl").data(yt).join("text").attr("x", -8).attr("y", (d) => y(d)).attr("dy", "0.32em").attr("text-anchor", "end").attr("fill", tc.sub).attr("font-size", "9.5").text((d) => fmtAxisNum(d, yi.dec));
    g.selectAll("text.xl").data(xt).join("text").attr("x", (d) => x(d)).attr("y", ih + 17).attr("text-anchor", "middle").attr("fill", tc.sub).attr("font-size", "9.5").text((d) => fmtAxisNum(d, xi.dec));
    axisStyle(g.append("line").attr("x1", 0).attr("x2", 0).attr("y1", 0).attr("y2", ih), tc.axis);
    axisStyle(g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", ih).attr("y2", ih), tc.axis);
    g.append("text").attr("x", iw).attr("y", ih + 28).attr("text-anchor", "end").attr("fill", tc.faint).attr("font-size", "9").text(xi.name + (xi.unit ? " · " + xi.unit : ""));
    g.append("text").attr("x", 0).attr("y", -3).attr("text-anchor", "start").attr("fill", tc.faint).attr("font-size", "9").text(yi.name + (yi.unit ? " · " + yi.unit : ""));
    g.selectAll("circle")
      .data(resolved.scatter)
      .join("circle")
      .attr("cx", (p) => x(p.x))
      .attr("cy", (p) => y(p.y))
      .attr("r", 3.2)
      .attr("fill", color(0))
      .attr("opacity", 0.55)
      .style("cursor", "pointer")
      .on("mousemove", (e: MouseEvent, p: { x: number; y: number; t: string }) => {
        d3.select(e.currentTarget as Element).attr("opacity", 1).attr("r", 5);
        tip.show(`${fmtDateFull(p.t)}<br>${xi.name}: <b>${fmtNum(p.x, xi.dec, xi.unit)}</b><br>${yi.name}: <b>${fmtNum(p.y, yi.dec, yi.unit)}</b>`, e);
      })
      .on("mouseleave", (e: MouseEvent) => {
        d3.select(e.currentTarget as Element).attr("opacity", 0.55).attr("r", 3.2);
        tip.hide();
      });
    if (spec.trend) {
      const rg = regression(xs, ys);
      if (rg) {
        const xd = x.domain();
        g.append("line").attr("x1", x(xd[0])).attr("y1", y(rg.slope * xd[0] + rg.inter)).attr("x2", x(xd[1])).attr("y2", y(rg.slope * xd[1] + rg.inter)).attr("stroke", accentCol).attr("stroke-width", 1.5).attr("stroke-dasharray", "5,4");
      }
    }
    return;
  }

  // ── TIME (line / area / bar) ───────────────────────────────────────────────
  const cats = resolved.cats; // ISO dates
  const multi = series.length > 1;
  let lh = 0;
  if (multi && spec.legend) lh = mkLegend(series.map((s, i) => ({ n: s.name, c: color(i) })));
  const svgH = H - lh;

  const flat: number[] = [];
  series.forEach((s) => s.data.forEach((v) => v != null && flat.push(v)));
  let dmin = d3.min(flat) ?? 0;
  let dmax = d3.max(flat) ?? 1;
  if (spec.type === "bar") dmin = Math.min(0, dmin);
  if (dmin === dmax) dmax = dmin + 1;

  const yTmp = d3.scaleLinear().domain([dmin, dmax]).nice();
  const yLabels = yTmp.ticks(5).map(vfAxis);
  const m = { t: 12, r: 16, b: 26, l: Math.max(34, (d3.max(yLabels, (s) => s.length) ?? 4) * 6.4 + 10) };
  const iw = W - m.l - m.r;
  const ih = svgH - m.t - m.b;
  const svg = newSvg(svgH);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
  let cleanup: (() => void) | undefined;

  const y = d3.scaleLinear().domain([dmin, dmax]).nice().range([ih, 0]);
  const yt = y.ticks(5);
  gridStyle(g.selectAll("line.gy").data(yt).join("line").attr("x1", 0).attr("x2", iw).attr("y1", (d) => y(d)).attr("y2", (d) => y(d)), tc.grid);
  g.selectAll("text.yl").data(yt).join("text").attr("x", -8).attr("y", (d) => y(d)).attr("dy", "0.32em").attr("text-anchor", "end").attr("fill", tc.sub).attr("font-size", "9.5").text((d) => vfAxis(d));
  axisStyle(g.selectAll("line.ty").data(yt).join("line").attr("x1", -3).attr("x2", 0).attr("y1", (d) => y(d)).attr("y2", (d) => y(d)), tc.axis);
  axisStyle(g.append("line").attr("x1", 0).attr("x2", 0).attr("y1", 0).attr("y2", ih), tc.axis);
  axisStyle(g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", ih).attr("y2", ih), tc.axis);
  if (spec.yAxisLabel || resolved.yUnit) {
    g.append("text").attr("x", 0).attr("y", -3).attr("text-anchor", "start").attr("fill", tc.faint).attr("font-size", "9").attr("letter-spacing", "0.3").text(spec.yAxisLabel || resolved.yUnit);
  }
  if (dmin < 0) axisStyle(g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", y(0)).attr("y2", y(0)), tc.axis);

  const isBar = spec.type === "bar";
  const xb = isBar ? d3.scaleBand<string>().domain(cats).range([0, iw]).padding(0.2) : null;
  const xp = !isBar ? d3.scalePoint<string>().domain(cats).range([0, iw]).padding(0.5) : null;
  const xAt = (i: number) => (isBar && xb ? (xb(cats[i]) ?? 0) + xb.bandwidth() / 2 : xp ? xp(cats[i]) ?? 0 : 0);

  // x date labels (width-aware thinning)
  const fit = Math.max(1, Math.floor(iw / 48));
  const step = Math.max(1, Math.ceil(cats.length / fit));
  g.selectAll("text.xl")
    .data(cats)
    .join("text")
    .attr("x", (_d, i: number) => xAt(i))
    .attr("y", ih + 16)
    .attr("text-anchor", "middle")
    .attr("fill", tc.sub)
    .attr("font-size", "9.5")
    .text((d, i: number) => (i % step ? "" : fmtDateLabel(d)));

  if (isBar && xb) {
    const y0 = y(Math.max(0, dmin));
    if (!multi) {
      const s = series[0];
      g.selectAll("rect")
        .data(s.data.map((v, i) => ({ v, i })).filter((d) => d.v != null) as { v: number; i: number }[])
        .join("rect")
        .attr("x", (d) => xb(cats[d.i]) ?? 0)
        .attr("width", xb.bandwidth())
        .attr("y", (d) => Math.min(y0, y(d.v)))
        .attr("height", (d) => Math.abs(y(d.v) - y0))
        .attr("rx", 1)
        .attr("fill", color(0))
        .style("cursor", "pointer")
        .on("mousemove", (e: MouseEvent, d: { v: number; i: number }) => {
          if (ctx.bus) ctx.bus.emit(cats[d.i]);
          tip.show(`${fmtDateFull(cats[d.i])}<br><b>${fmtNum(d.v, s.dec, s.unit)}</b>`, e);
        })
        .on("mouseleave", (e: MouseEvent) => {
          if (ctx.bus) ctx.bus.emit(null);
          tip.hide();
        });
    } else {
      const xi = d3.scaleBand<number>().domain(series.map((_s, i) => i)).range([0, xb.bandwidth()]).padding(0.08);
      series.forEach((s, si) =>
        g.selectAll("rect.s" + si)
          .data(s.data.map((v, i) => ({ v, i })).filter((d) => d.v != null) as { v: number; i: number }[])
          .join("rect")
          .attr("x", (d) => (xb(cats[d.i]) ?? 0) + (xi(si) ?? 0))
          .attr("width", xi.bandwidth())
          .attr("y", (d) => Math.min(y0, y(d.v)))
          .attr("height", (d) => Math.abs(y(d.v) - y0))
          .attr("fill", color(si))
          .on("mousemove", (e: MouseEvent, d: { v: number; i: number }) => tip.show(`${fmtDateFull(cats[d.i])} · ${s.name}<br><b>${fmtNum(d.v, s.dec, s.unit)}</b>`, e))
          .on("mouseleave", () => tip.hide()),
      );
    }
  } else if (xp) {
    const line = d3.line<number | null>().defined((d) => d != null).x((_d, i) => xp(cats[i]) ?? 0).y((d) => y(d as number));
    if (spec.smooth) line.curve(d3.curveMonotoneX);
    series.forEach((s, si) => {
      if (spec.type === "area") {
        const area = d3.area<number | null>().defined((d) => d != null).x((_d, i) => xp(cats[i]) ?? 0).y0(y(Math.max(0, dmin))).y1((d) => y(d as number));
        if (spec.smooth) area.curve(d3.curveMonotoneX);
        g.append("path").datum(s.data).attr("d", area).attr("fill", color(si)).attr("opacity", 0.13);
      }
      g.append("path").datum(s.data).attr("d", line).attr("fill", "none").attr("stroke", color(si)).attr("stroke-width", 1.7);
      if (spec.labels || cats.length <= 40) {
        g.selectAll("circle.c" + si)
          .data(s.data.map((v, i) => ({ v, i })).filter((d) => d.v != null) as { v: number; i: number }[])
          .join("circle")
          .attr("cx", (d) => xp(cats[d.i]) ?? 0)
          .attr("cy", (d) => y(d.v))
          .attr("r", 2.2)
          .attr("fill", color(si));
      }
    });
    if (spec.movingAvg > 0 && !multi) {
      const w = spec.movingAvg;
      const d0 = series[0].data;
      const ma = d0.map((_v, i) => {
        const sl = d0.slice(Math.max(0, i - w + 1), i + 1).filter((x) => x != null) as number[];
        return sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : null;
      });
      const ml = d3.line<number | null>().defined((d) => d != null).x((_d, i) => xp(cats[i]) ?? 0).y((d) => y(d as number)).curve(d3.curveMonotoneX);
      g.append("path").datum(ma).attr("d", ml).attr("fill", "none").attr("stroke", tc.faint).attr("stroke-width", 1.3).attr("stroke-dasharray", "2,3");
    }
    // last-value tags
    series.forEach((s, si) => {
      let li = -1;
      for (let i = s.data.length - 1; i >= 0; i--) if (s.data[i] != null) { li = i; break; }
      if (li < 0) return;
      const label = fmtNum(s.data[li] as number, s.dec, s.unit === "%" ? "%" : "");
      const tw = label.length * 6.2 + 10;
      const tagX = Math.min(iw - tw, (xp(cats[li]) ?? 0) + 5);
      const tg = g.append("g").attr("transform", `translate(${Math.max(0, tagX)},${y(s.data[li] as number)})`);
      tg.append("rect").attr("x", 0).attr("y", -8).attr("width", tw).attr("height", 16).attr("rx", 2).attr("fill", color(si));
      tg.append("text").attr("x", tw / 2).attr("y", 0).attr("dy", "0.32em").attr("text-anchor", "middle").attr("fill", "#fff").attr("font-size", "9.5").attr("font-weight", "600").text(label);
    });
  }

  // ── Synced crosshair ──
  const ch = g.append("g").style("display", "none").style("pointer-events", "none");
  const vline = ch.append("line").attr("y1", 0).attr("y2", ih).attr("stroke", tc.faint).attr("stroke-dasharray", "2 3").attr("shape-rendering", "crispEdges");
  const chDots = series.map((_s, si) => ch.append("circle").attr("r", 3).attr("fill", color(si)).attr("stroke", tc.surf).attr("stroke-width", 1.5));
  const place = (cat: string | null) => {
    const i = cat == null ? -1 : cats.indexOf(cat);
    if (i < 0) {
      ch.style("display", "none");
      return;
    }
    ch.style("display", null);
    vline.attr("x1", xAt(i)).attr("x2", xAt(i));
    chDots.forEach((dot, si) => {
      const v = series[si].data[i];
      if (v == null) dot.style("display", "none");
      else dot.style("display", null).attr("cx", xAt(i)).attr("cy", y(v));
    });
  };
  if (ctx.bus) cleanup = ctx.bus.subscribe(place);
  if (!isBar) {
    g.append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", iw)
      .attr("height", ih)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("mousemove", (e: MouseEvent) => {
        const mx = d3.pointer(e, g.node() as SVGGElement)[0];
        let best = 0;
        let bd = Infinity;
        cats.forEach((_c, i) => {
          const d = Math.abs(xAt(i) - mx);
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        if (ctx.bus) ctx.bus.emit(cats[best]);
        else place(cats[best]);
        const lines = series.map((s) => (s.data[best] == null ? "" : `${multi ? s.name + ": " : ""}<b>${fmtNum(s.data[best] as number, s.dec, s.unit)}</b>`)).filter(Boolean).join("<br>");
        tip.show(`${fmtDateFull(cats[best])}<br>${lines}`, e);
      })
      .on("mouseleave", () => {
        if (ctx.bus) ctx.bus.emit(null);
        else place(null);
        tip.hide();
      });
  }

  // ── Analysis overlays (first series) ──
  const d0 = series[0].data;
  const valid = d0.map((v, i) => ({ v, i })).filter((d) => d.v != null) as { v: number; i: number }[];
  if (spec.refMean && valid.length) {
    const mean = valid.reduce((a, b) => a + b.v, 0) / valid.length;
    g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", y(mean)).attr("y2", y(mean)).attr("stroke", tc.faint).attr("stroke-width", 1).attr("stroke-dasharray", "4,4");
    g.append("text").attr("x", iw).attr("y", y(mean) - 4).attr("text-anchor", "end").attr("fill", tc.faint).attr("font-size", "9").text("μ " + vfAxis(mean));
  }
  if (spec.trend && valid.length > 1) {
    const rg = regression(valid.map((d) => d.i), valid.map((d) => d.v));
    if (rg) {
      const i0 = valid[0].i;
      const i1 = valid[valid.length - 1].i;
      g.append("line").attr("x1", xAt(i0)).attr("y1", y(rg.slope * i0 + rg.inter)).attr("x2", xAt(i1)).attr("y2", y(rg.slope * i1 + rg.inter)).attr("stroke", accentCol).attr("stroke-width", 1.4).attr("stroke-dasharray", "5,4");
    }
  }
  if (spec.markExtremes && valid.length) {
    const mx = valid.reduce((a, b) => (b.v > a.v ? b : a));
    const mn = valid.reduce((a, b) => (b.v < a.v ? b : a));
    ([[mx, "#2E97A7"], [mn, "#B65A41"]] as [{ v: number; i: number }, string][]).forEach(([d, c]) => {
      g.append("circle").attr("cx", xAt(d.i)).attr("cy", y(d.v)).attr("r", 4).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2);
    });
  }

  // ── Annotations: render + interactive placement ──
  (spec.annotations || []).forEach((a) => {
    if (a.kind === "hline" && a.y != null) {
      g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", y(a.y)).attr("y2", y(a.y)).attr("stroke", accentCol).attr("stroke-width", 1).attr("stroke-dasharray", "4 3").attr("opacity", 0.85);
      g.append("text").attr("x", iw - 2).attr("y", y(a.y) - 3).attr("text-anchor", "end").attr("fill", accentCol).attr("font-size", "9").text(vfAxis(a.y));
    } else if (a.kind === "vline" && a.xi != null && a.xi < cats.length) {
      g.append("line").attr("x1", xAt(a.xi)).attr("x2", xAt(a.xi)).attr("y1", 0).attr("y2", ih).attr("stroke", accentCol).attr("stroke-width", 1).attr("stroke-dasharray", "4 3").attr("opacity", 0.85);
    } else if (a.kind === "trend" && a.xi != null && a.xi2 != null && a.y != null && a.y2 != null) {
      g.append("line").attr("x1", xAt(a.xi)).attr("y1", y(a.y)).attr("x2", xAt(a.xi2)).attr("y2", y(a.y2)).attr("stroke", accentCol).attr("stroke-width", 1.6).attr("stroke-dasharray", "5 3");
    } else if (a.kind === "text" && a.xi != null && a.y != null) {
      const tx = xAt(a.xi);
      const ty = y(a.y);
      const label = a.label || "";
      const tw = label.length * 6 + 10;
      g.append("rect").attr("x", tx - tw / 2).attr("y", ty - 9).attr("width", tw).attr("height", 17).attr("rx", 3).attr("fill", tc.surf).attr("stroke", accentCol).attr("stroke-width", 1);
      g.append("text").attr("x", tx).attr("y", ty).attr("dy", "0.32em").attr("text-anchor", "middle").attr("fill", tc.text).attr("font-size", "10").text(label);
    }
  });
  if (ctx.annoTool) {
    const tool = ctx.annoTool;
    const aid = () => "a-" + Math.random().toString(36).slice(2, 9);
    const nearestI = (mx: number) => {
      let best = 0;
      let bd = Infinity;
      cats.forEach((_c, i) => {
        const dd = Math.abs(xAt(i) - mx);
        if (dd < bd) {
          bd = dd;
          best = i;
        }
      });
      return best;
    };
    const ov = g.append("rect").attr("x", 0).attr("y", 0).attr("width", iw).attr("height", ih).attr("fill", "transparent").style("cursor", "crosshair");
    if (tool === "trend") {
      let p1: { xi: number; y: number } | null = null;
      const preview = g.append("line").attr("stroke", accentCol).attr("stroke-width", 1.6).attr("stroke-dasharray", "5 3").style("display", "none");
      ov.on("pointerdown", (e: PointerEvent) => {
        const [mx, my] = d3.pointer(e, g.node() as SVGGElement);
        p1 = { xi: nearestI(mx), y: y.invert(my) };
      });
      ov.on("pointermove", (e: PointerEvent) => {
        if (!p1) return;
        const [mx, my] = d3.pointer(e, g.node() as SVGGElement);
        preview.style("display", null).attr("x1", xAt(p1.xi)).attr("y1", y(p1.y)).attr("x2", mx).attr("y2", my);
      });
      ov.on("pointerup", (e: PointerEvent) => {
        if (!p1) return;
        const [mx, my] = d3.pointer(e, g.node() as SVGGElement);
        ctx.onAnnotate?.({ id: aid(), kind: "trend", xi: p1.xi, y: p1.y, xi2: nearestI(mx), y2: y.invert(my) });
        p1 = null;
        ctx.onAnnoDone?.();
      });
    } else {
      ov.on("click", (e: MouseEvent) => {
        const [mx, my] = d3.pointer(e, g.node() as SVGGElement);
        if (tool === "hline") ctx.onAnnotate?.({ id: aid(), kind: "hline", y: y.invert(my) });
        else if (tool === "vline") ctx.onAnnotate?.({ id: aid(), kind: "vline", xi: nearestI(mx) });
        else if (tool === "text") {
          const label = window.prompt("Texto de la anotación:");
          if (label) ctx.onAnnotate?.({ id: aid(), kind: "text", xi: nearestI(mx), y: y.invert(my), label });
        }
        ctx.onAnnoDone?.();
      });
    }
  }

  return cleanup;
}
