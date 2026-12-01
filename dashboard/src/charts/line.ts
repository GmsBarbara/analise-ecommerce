import { svg } from "../dom";
import { niceTicks } from "../format";
import { hideTooltip, showTooltip } from "../tooltip";
import { frame, yGrid } from "./frame";

export type LinePoint = { xLabel: string; value: number };

/** Linha com mira vertical: o ponteiro só precisa chegar perto do mês. */
export function line(container: HTMLElement, points: LinePoint[], color: string, name: string, format: (v: number) => string) {
  const margin = { top: 28, right: 16, bottom: 32, left: 52 };
  const { root, plot, width, height } = frame(container, 240, margin);
  const ticks = niceTicks(Math.max(...points.map((p) => p.value)));
  const max = ticks[ticks.length - 1];
  const x = (i: number) => (i / (points.length - 1)) * width;
  const y = (v: number) => height - (v / max) * height;
  yGrid(plot, ticks, y, width, format);

  const every = width < 360 ? 6 : 3;
  points.forEach((p, i) => {
    if (i % every === 0) plot.append(svg("text", { x: x(i), y: height + 20, class: "tick", "text-anchor": "middle" }, p.xLabel));
  });

  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.value)}`).join(" ");
  plot.append(svg("path", { d, fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));

  // Rótulo direto só no pico.
  const peak = points.reduce((best, p, i) => (p.value > points[best].value ? i : best), 0);
  const anchor = peak > points.length * 0.75 ? "end" : peak < points.length * 0.25 ? "start" : "middle";
  plot.append(svg("circle", { cx: x(peak), cy: y(points[peak].value), r: 4, fill: color, stroke: "var(--surface)", "stroke-width": 2 }));
  plot.append(
    svg("text", { x: x(peak), y: y(points[peak].value) - 10, class: "value-label", "text-anchor": anchor }, `${format(points[peak].value)} em ${points[peak].xLabel}`),
  );

  const crosshair = svg("line", { y1: 0, y2: height, class: "crosshair", visibility: "hidden" });
  const dot = svg("circle", { r: 4, fill: color, stroke: "var(--surface)", "stroke-width": 2, visibility: "hidden" });
  const hit = svg("rect", { x: 0, y: 0, width, height, class: "hit", tabindex: 0 });
  hit.setAttribute("aria-label", `${name} por mês. Use as setas para percorrer os meses.`);
  plot.append(crosshair, dot, hit);

  let current = points.length - 1;
  const show = (i: number, clientX: number, clientY: number) => {
    current = i;
    const px = String(x(i));
    crosshair.setAttribute("x1", px);
    crosshair.setAttribute("x2", px);
    dot.setAttribute("cx", px);
    dot.setAttribute("cy", String(y(points[i].value)));
    crosshair.setAttribute("visibility", "visible");
    dot.setAttribute("visibility", "visible");
    showTooltip(points[i].xLabel, [{ value: format(points[i].value), label: name, color }], clientX, clientY);
  };
  const hide = () => {
    crosshair.setAttribute("visibility", "hidden");
    dot.setAttribute("visibility", "hidden");
    hideTooltip();
  };
  hit.addEventListener("pointermove", (e) => {
    const box = root.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left - margin.left) / width) * (points.length - 1));
    show(Math.min(points.length - 1, Math.max(0, i)), e.clientX, e.clientY);
  });
  hit.addEventListener("pointerleave", hide);
  hit.addEventListener("blur", hide);
  const focusAt = (i: number) => {
    const box = root.getBoundingClientRect();
    show(i, box.left + margin.left + x(i), box.top + margin.top + y(points[i].value));
  };
  hit.addEventListener("focus", () => focusAt(current));
  hit.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    focusAt(Math.min(points.length - 1, Math.max(0, current + (e.key === "ArrowRight" ? 1 : -1))));
  });
}
