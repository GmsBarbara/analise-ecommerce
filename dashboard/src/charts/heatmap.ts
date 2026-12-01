import { html, svg } from "../dom";
import { WEEKDAYS, formatInt } from "../format";
import { bindTooltip } from "../tooltip";
import { frame } from "./frame";

/** Rampa de uma cor só (vinho), do claro ao escuro. */
export const RAMP = ["#f6e4ea", "#ecc3d0", "#dc97ad", "#c66788", "#a8436a", "#8f2a4b", "#5e1530"];

/** Índice da faixa de cor para um valor entre 0 e o máximo. */
export function rampStep(value: number, max: number): number {
  return Math.min(RAMP.length - 1, Math.floor((value / max) * RAMP.length));
}

/** Dia da semana × hora, cor por faixa de pedidos. */
export function heatmap(container: HTMLElement, cells: { weekday: number; hour: number; orders: number }[]) {
  const margin = { top: 4, right: 4, bottom: 28, left: 40 };
  const { plot, width, height } = frame(container, 7 * 28 + margin.top + margin.bottom, margin);
  const cellW = width / 24;
  const cellH = height / 7;
  const max = Math.max(...cells.map((c) => c.orders));

  WEEKDAYS.forEach((day, d) =>
    plot.append(svg("text", { x: -8, y: d * cellH + cellH / 2, class: "tick", "text-anchor": "end", "dominant-baseline": "middle" }, day)),
  );
  for (let hour = 0; hour < 24; hour += width < 400 ? 6 : 3) {
    plot.append(svg("text", { x: hour * cellW + cellW / 2, y: height + 18, class: "tick", "text-anchor": "middle" }, `${hour}h`));
  }

  for (const c of cells) {
    const rect = svg("rect", {
      x: c.hour * cellW + 1,
      y: c.weekday * cellH + 1,
      width: Math.max(1, cellW - 2),
      height: cellH - 2,
      rx: 3,
      fill: RAMP[rampStep(c.orders, max)],
      class: "mark",
    });
    rect.setAttribute("aria-label", `${WEEKDAYS[c.weekday]}, ${c.hour}h: ${formatInt(c.orders)} pedidos`);
    bindTooltip(rect, () => ({
      title: `${WEEKDAYS[c.weekday]}, das ${c.hour}h às ${c.hour + 1}h`,
      rows: [{ value: formatInt(c.orders), label: "pedidos" }],
    }));
    plot.append(rect);
  }

  const legend = html("div", { class: "scale-legend" }, html("span", {}, "menos pedidos"));
  for (const color of RAMP) legend.append(html("span", { class: "scale-step", style: `background:${color}` }));
  legend.append(html("span", {}, "mais pedidos"));
  container.append(legend);
}
