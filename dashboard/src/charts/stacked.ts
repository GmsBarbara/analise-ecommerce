import { svg } from "../dom";
import { niceTicks } from "../format";
import { bindTooltip } from "../tooltip";
import { barPath, frame } from "./frame";

export type Segment = { key: string; label: string; color: string };
export type StackRow = { label: string; values: Record<string, number>; total: string };

/** Barras horizontais empilhadas com 2px de respiro entre as partes. */
export function stacked(container: HTMLElement, rows: StackRow[], segments: Segment[], format: (v: number) => string) {
  const rowHeight = 48;
  const margin = { top: 8, right: 72, bottom: 28, left: 84 };
  const { plot, width, height } = frame(container, margin.top + margin.bottom + rows.length * rowHeight, margin);
  const totals = rows.map((r) => segments.reduce((sum, s) => sum + r.values[s.key], 0));
  const ticks = niceTicks(Math.max(...totals));
  const x = (v: number) => (v / ticks[ticks.length - 1]) * width;

  for (const t of ticks) {
    plot.append(svg("line", { x1: x(t), x2: x(t), y1: 0, y2: height, class: t === 0 ? "axis" : "grid" }));
    plot.append(svg("text", { x: x(t), y: height + 18, class: "tick", "text-anchor": "middle" }, format(t)));
  }

  rows.forEach((row, i) => {
    const y = i * rowHeight + 8;
    const h = rowHeight - 18;
    let start = 0;
    segments.forEach((segment, si) => {
      const value = row.values[segment.key];
      const isLast = si === segments.length - 1;
      const w = Math.max(0, x(value) - (isLast ? 0 : 2));
      const shape = isLast
        ? svg("path", { d: barPath(x(start), y, w, h, "right"), fill: segment.color, class: "mark" })
        : svg("rect", { x: x(start), y, width: w, height: h, fill: segment.color, class: "mark" });
      shape.setAttribute("aria-label", `${row.label}, ${segment.label}: ${format(value)}`);
      bindTooltip(shape, () => ({
        title: row.label,
        rows: segments.map((s) => ({ value: format(row.values[s.key]), label: s.label, color: s.color })),
      }));
      plot.append(shape);
      start += value;
    });
    plot.append(svg("text", { x: -10, y: y + h / 2, class: "row-label", "text-anchor": "end", "dominant-baseline": "middle" }, row.label));
    plot.append(svg("text", { x: x(totals[i]) + 8, y: y + h / 2, class: "value-label", "dominant-baseline": "middle" }, row.total));
  });
}
