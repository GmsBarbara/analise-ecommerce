import { svg } from "../dom";
import { niceTicks } from "../format";
import { bindTooltip, type TooltipRow } from "../tooltip";
import { barPath, frame } from "./frame";

export type Rank = { label: string; shortLabel: string; value: number; valueLabel: string; tooltip: TooltipRow[]; directLabel?: boolean };

/** Barras horizontais ordenadas, uma por linha (ex.: estados). */
export function ranking(container: HTMLElement, data: Rank[], color: string, axisLabel: (v: number) => string) {
  const rowHeight = 22;
  const narrow = container.clientWidth < 520;
  const margin = { top: 8, right: 64, bottom: 28, left: narrow ? 44 : 150 };
  const { plot, width, height } = frame(container, margin.top + margin.bottom + data.length * rowHeight, margin);
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)));
  const max = ticks[ticks.length - 1];
  const x = (v: number) => (v / max) * width;

  for (const t of ticks) {
    plot.append(svg("line", { x1: x(t), x2: x(t), y1: 0, y2: height, class: t === 0 ? "axis" : "grid" }));
    plot.append(svg("text", { x: x(t), y: height + 18, class: "tick", "text-anchor": "middle" }, axisLabel(t)));
  }

  data.forEach((d, i) => {
    const y = i * rowHeight + 2;
    const h = rowHeight - 6;
    const label = narrow ? d.shortLabel : d.label;
    // A área de interação é a linha inteira, não só a barra.
    const hit = svg("rect", { x: -margin.left, y: y - 2, width: width + margin.left + margin.right, height: rowHeight, class: "hit" });
    hit.setAttribute("aria-label", `${d.label}: ${d.valueLabel}`);
    bindTooltip(hit, () => ({ title: d.label, rows: d.tooltip }));
    plot.append(
      svg("path", { d: barPath(0, y, Math.max(2, x(d.value)), h, "right"), fill: color, class: "mark" }),
      svg("text", { x: -10, y: y + h / 2, class: "row-label", "text-anchor": "end", "dominant-baseline": "middle" }, label),
    );
    if (d.directLabel) {
      plot.append(svg("text", { x: x(d.value) + 6, y: y + h / 2, class: "value-label", "dominant-baseline": "middle" }, d.valueLabel));
    }
    plot.append(hit);
  });
}
