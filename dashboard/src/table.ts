import { html } from "./dom";

/** Tabela com os mesmos números do gráfico, dentro de um "Ver tabela" recolhível. */
export function dataTable(caption: string, headers: string[], rows: (string | number)[][]): HTMLDetailsElement {
  const table = html("table", {}, html("caption", {}, caption));
  const head = html("tr");
  for (const h of headers) head.append(html("th", { scope: "col" }, h));
  table.append(html("thead", {}, head));
  const body = html("tbody");
  for (const row of rows) {
    const tr = html("tr");
    row.forEach((cell, i) => tr.append(i === 0 ? html("th", { scope: "row" }, String(cell)) : html("td", {}, String(cell))));
    body.append(tr);
  }
  table.append(body);
  return html("details", { class: "table-view" }, html("summary", {}, "Ver tabela"), html("div", { class: "table-scroll" }, table));
}
