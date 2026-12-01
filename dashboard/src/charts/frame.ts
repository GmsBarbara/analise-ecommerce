import { svg } from "../dom";

export type Margin = { top: number; right: number; bottom: number; left: number };

/** SVG do tamanho do container, com a área de plotagem já deslocada pelas margens. */
export function frame(container: HTMLElement, height: number, margin: Margin) {
  const width = Math.max(280, container.clientWidth);
  const root = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "chart" });
  const plot = svg("g", { transform: `translate(${margin.left},${margin.top})` });
  root.append(plot);
  container.replaceChildren(root);
  return {
    root,
    plot,
    width: width - margin.left - margin.right,
    height: height - margin.top - margin.bottom,
  };
}

/** Linhas de grade horizontais com rótulos no eixo y. */
export function yGrid(plot: SVGGElement, ticks: number[], y: (v: number) => number, width: number, label: (v: number) => string) {
  for (const t of ticks) {
    plot.append(svg("line", { x1: 0, x2: width, y1: y(t), y2: y(t), class: t === 0 ? "axis" : "grid" }));
    plot.append(svg("text", { x: -8, y: y(t), class: "tick", "text-anchor": "end", "dominant-baseline": "middle" }, label(t)));
  }
}

/** Caminho de barra com cantos arredondados só na ponta (4px), presa à base. */
export function barPath(x: number, y: number, w: number, h: number, orientation: "up" | "right", r = 4): string {
  const radius = Math.max(0, Math.min(r, orientation === "up" ? w / 2 : h / 2, orientation === "up" ? h : w));
  if (orientation === "up") {
    return `M${x},${y + h} V${y + radius} Q${x},${y} ${x + radius},${y} H${x + w - radius} Q${x + w},${y} ${x + w},${y + radius} V${y + h} Z`;
  }
  return `M${x},${y} H${x + w - radius} Q${x + w},${y} ${x + w},${y + radius} V${y + h - radius} Q${x + w},${y + h} ${x + w - radius},${y + h} H${x} Z`;
}
