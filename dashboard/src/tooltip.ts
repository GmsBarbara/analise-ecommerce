import { html } from "./dom";

export type TooltipRow = { value: string; label: string; color?: string };

let tip: HTMLDivElement | null = null;

function element(): HTMLDivElement {
  if (!tip) {
    tip = html("div", { class: "tooltip", role: "status", "aria-live": "polite" });
    tip.hidden = true;
    document.body.append(tip);
  }
  return tip;
}

/** Mostra a dica perto do ponto (x, y) da janela. O valor vem em destaque; o rótulo, depois. */
export function showTooltip(title: string, rows: TooltipRow[], x: number, y: number) {
  const el = element();
  el.replaceChildren(html("div", { class: "tooltip-title" }, title));
  for (const row of rows) {
    const line = html("div", { class: "tooltip-row" });
    if (row.color) line.append(html("span", { class: "tooltip-key", style: `background:${row.color}` }));
    line.append(html("strong", {}, row.value), html("span", { class: "tooltip-label" }, row.label));
    el.append(line);
  }
  el.hidden = false;
  const { width, height } = el.getBoundingClientRect();
  const left = Math.min(Math.max(8, x + 14), window.innerWidth - width - 8);
  const top = y - height - 14 < 8 ? y + 18 : y - height - 14;
  el.style.transform = `translate(${left}px, ${top}px)`;
}

export function hideTooltip() {
  if (tip) tip.hidden = true;
}

/** Liga hover e foco de teclado de uma marca à mesma dica. */
export function bindTooltip(target: SVGElement, content: () => { title: string; rows: TooltipRow[] }) {
  target.setAttribute("tabindex", "0");
  const show = (x: number, y: number) => {
    const { title, rows } = content();
    showTooltip(title, rows, x, y);
    target.classList.add("is-active");
  };
  target.addEventListener("pointermove", (e) => show(e.clientX, e.clientY));
  target.addEventListener("focus", () => {
    const box = target.getBoundingClientRect();
    show(box.left + box.width / 2, box.top);
  });
  const hide = () => {
    hideTooltip();
    target.classList.remove("is-active");
  };
  target.addEventListener("pointerleave", hide);
  target.addEventListener("blur", hide);
}
