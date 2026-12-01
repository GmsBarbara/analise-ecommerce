import { svg } from "../dom";
import { bindTooltip, type TooltipRow } from "../tooltip";
import { barPath, frame, yGrid } from "./frame";

export type Column = { label: string; shortLabel?: string; value: number; color: string; valueLabel: string; tooltip: TooltipRow[]; directLabel?: boolean };

/** Colunas verticais com escala fixa (ex.: nota de 0 a 5). */
export function columns(container: HTMLElement, data: Column[], max: number, ticks: number[], tickLabel: (v: number) => string) {
  const margin = { top: 24, right: 8, bottom: 48, left: 36 };
  const { plot, width, height } = frame(container, 300, margin);
  const y = (v: number) => height - (v / max) * height;
  yGrid(plot, ticks, y, width, tickLabel);

  const band = width / data.length;
  const barWidth = Math.min(56, band * 0.72);
  data.forEach((d, i) => {
    const x = i * band + (band - barWidth) / 2;
    const top = y(d.value);
    const bar = svg("path", { d: barPath(x, top, barWidth, height - top, "up"), fill: d.color, class: "mark" });
    bar.setAttribute("aria-label", `${d.label}: ${d.valueLabel}`);
    bindTooltip(bar, () => ({ title: d.label, rows: d.tooltip }));
    plot.append(bar);
    if (d.directLabel) {
      plot.append(svg("text", { x: x + barWidth / 2, y: top - 8, class: "value-label", "text-anchor": "middle" }, d.valueLabel));
    }
    // Rótulos do eixo x em até duas linhas quando a coluna é estreita.
    const text = band < 64 && d.shortLabel ? d.shortLabel : d.label;
    const words = text.split(" ");
    const mid = Math.ceil(words.length / 2);
    const lines = band < 110 && words.length > 1 ? [words.slice(0, mid).join(" "), words.slice(mid).join(" ")] : [text];
    lines.forEach((text, li) =>
      plot.append(svg("text", { x: x + barWidth / 2, y: height + 18 + li * 14, class: "tick", "text-anchor": "middle" }, text)),
    );
  });
}
