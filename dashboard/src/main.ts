import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "./style.css";
import { columns } from "./charts/columns";
import { heatmap } from "./charts/heatmap";
import { line } from "./charts/line";
import { ranking } from "./charts/ranking";
import { stacked } from "./charts/stacked";
import { html } from "./dom";
import {
  WEEKDAYS,
  formatDays,
  formatDecimal,
  formatInt,
  formatMoney,
  formatMonth,
  formatMonthYear,
  formatPercent,
  formatReview,
} from "./format";
import { dataTable } from "./table";
import type { Report } from "./types";

/** Cores do painel, validadas para daltonismo: vinho = atraso/destaque, azul = no prazo. */
const COLOR = { late: "#8f2a4b", onTime: "#2f6db3", seller: "#9a9a9a", approval: "#cfcfcf" };
const REPO = "https://github.com/GmsBarbara/analise-ecommerce";

const byId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} não existe na página`);
  return el;
};

function setText(id: string, text: string) {
  byId(id).textContent = text;
}

function kpis(report: Report) {
  const k = report.kpis;
  setText("periodo", `${formatMonthYear(k.first_purchase)} a ${formatMonthYear(k.last_purchase)}`);
  setText("kpi-pedidos", formatInt(k.orders));
  setText("kpi-faturamento", `${formatMoney(k.revenue)} em vendas, ticket médio de ${formatMoney(k.average_ticket)}`);
  setText("kpi-prazo", formatDays(k.average_delivery_days));
  setText("kpi-prometido", `contra ${formatDays(k.average_promised_days)} prometidos`);
  setText("kpi-atraso", formatPercent(k.late_rate));
  setText("kpi-atraso-nota", "entregues depois da data prometida");
  setText("kpi-nota", formatReview(k.average_review));
  setText("kpi-nota-nota", "de 5, na pesquisa enviada após a entrega");
}

function renderAll(report: Report) {
  const late = report.lateness;
  const first = late[0];
  const last = late[late.length - 1];
  setText(
    "lateness-lead",
    `Quem recebe antes do prazo dá nota ${formatReview(first.average_review)} em média. Com 8 dias ou mais de atraso, a nota cai para ${formatReview(last.average_review)}, e ${formatPercent(last.low_review_rate)} das avaliações são 1 ou 2.`,
  );
  columns(
    byId("chart-lateness"),
    late.map((b, i) => ({
      label: b.label,
      shortLabel: ["≤ −15", "−14 a −8", "−7 a −1", "0", "+1 a +3", "+4 a +7", "≥ +8"][i],
      value: b.average_review,
      valueLabel: formatReview(b.average_review),
      color: b.bucket >= 5 ? COLOR.late : COLOR.onTime,
      directLabel: b === first || b === last,
      tooltip: [
        { value: formatReview(b.average_review), label: "nota média" },
        { value: formatPercent(b.low_review_rate), label: "notas 1 ou 2" },
        { value: formatInt(b.orders), label: "pedidos" },
      ],
    })),
    5,
    [0, 1, 2, 3, 4, 5],
    (v) => String(v),
  );

  const lateStage = report.stages.find((s) => s.group_name === "late");
  const onTimeStage = report.stages.find((s) => s.group_name === "on_time");
  if (lateStage && onTimeStage) {
    const extra = lateStage.total_days - onTimeStage.total_days;
    const carrierShare = ((lateStage.carrier_days - onTimeStage.carrier_days) / extra) * 100;
    setText(
      "stages-lead",
      `Pedidos atrasados levam ${formatDecimal(extra)} dias a mais. ${formatPercent(carrierShare)} dessa diferença está no transporte, depois que o vendedor postou o pedido.`,
    );
    const rows = [
      { label: "No prazo", stage: onTimeStage },
      { label: "Atrasados", stage: lateStage },
    ].map(({ label, stage }) => ({
      label,
      total: formatDays(stage.total_days),
      values: { approval: stage.approval_days, seller: stage.seller_days, carrier: stage.carrier_days },
    }));
    stacked(
      byId("chart-stages"),
      rows,
      [
        { key: "approval", label: "aprovação do pagamento", color: COLOR.approval },
        { key: "seller", label: "vendedor até postar", color: COLOR.seller },
        { key: "carrier", label: "transporte", color: COLOR.late },
      ],
      (v) => (Number.isInteger(v) ? formatInt(v) : formatDecimal(v)),
    );
  }

  const states = report.states;
  const sp = states.find((s) => s.state === "SP");
  const slowest = states[0];
  if (sp) {
    setText(
      "states-lead",
      `Em São Paulo, metade dos pedidos chega em até ${formatDays(sp.median_delivery_days)}. No ${slowest.name}, a mediana é de ${formatDays(slowest.median_delivery_days)}, e o frete pesa mais no preço.`,
    );
  }
  ranking(
    byId("chart-states"),
    states.map((s, i) => ({
      label: `${s.name} (${s.state})`,
      shortLabel: s.state,
      value: s.median_delivery_days,
      valueLabel: formatDays(s.median_delivery_days),
      directLabel: i === 0 || i === states.length - 1 || s.state === "SP",
      tooltip: [
        { value: formatDays(s.median_delivery_days), label: "mediana do prazo" },
        { value: formatPercent(s.late_rate), label: "atrasados" },
        { value: formatPercent(s.freight_ratio), label: "frete sobre o valor dos itens" },
        { value: formatReview(s.average_review), label: "nota média" },
        { value: formatInt(s.orders), label: "pedidos" },
      ],
    })),
    COLOR.onTime,
    (v) => `${v}`,
  );

  const months = report.monthly.map((m) => ({ ...m, xLabel: formatMonth(m.month) }));
  line(byId("chart-orders"), months.map((m) => ({ xLabel: m.xLabel, value: m.orders })), COLOR.onTime, "pedidos", formatInt);
  line(byId("chart-late"), months.map((m) => ({ xLabel: m.xLabel, value: m.late_rate })), COLOR.late, "atrasados", (v) => formatPercent(v));

  heatmap(byId("chart-rhythm"), report.weeklyRhythm);
}

function tables(report: Report) {
  byId("table-lateness").append(
    dataTable(
      "Nota conforme a entrega chega antes ou depois do prometido",
      ["Entrega", "Nota média", "Notas 1 ou 2", "Pedidos"],
      report.lateness.map((b) => [b.label, formatReview(b.average_review), formatPercent(b.low_review_rate), formatInt(b.orders)]),
    ),
  );
  byId("table-stages").append(
    dataTable(
      "Dias em cada etapa (média)",
      ["Grupo", "Aprovação", "Vendedor", "Transporte", "Total", "Pedidos"],
      report.stages.map((s) => [
        s.group_name === "late" ? "Atrasados" : "No prazo",
        formatDecimal(s.approval_days),
        formatDecimal(s.seller_days),
        formatDecimal(s.carrier_days),
        formatDecimal(s.total_days),
        formatInt(s.orders),
      ]),
    ),
  );
  byId("table-states").append(
    dataTable(
      "Prazo por estado do cliente",
      ["Estado", "Mediana (dias)", "Média (dias)", "Atrasados", "Frete/itens", "Nota", "Pedidos"],
      report.states.map((s) => [
        s.name,
        formatDecimal(s.median_delivery_days),
        formatDecimal(s.average_delivery_days),
        formatPercent(s.late_rate),
        formatPercent(s.freight_ratio),
        formatReview(s.average_review),
        formatInt(s.orders),
      ]),
    ),
  );
  byId("table-monthly").append(
    dataTable(
      "Pedidos entregues e atrasos por mês da compra",
      ["Mês", "Pedidos", "Faturamento", "Atrasados", "Prazo médio", "Nota"],
      report.monthly.map((m) => [
        formatMonth(m.month),
        formatInt(m.orders),
        formatMoney(m.revenue),
        formatPercent(m.late_rate),
        formatDays(m.average_delivery_days),
        formatReview(m.average_review),
      ]),
    ),
  );
  byId("table-rhythm").append(
    dataTable(
      "Pedidos por dia da semana e hora",
      ["Dia", ...Array.from({ length: 24 }, (_, h) => `${h}h`)],
      WEEKDAYS.map((day, d) => [
        day,
        ...report.weeklyRhythm.filter((c) => c.weekday === d).sort((a, b) => a.hour - b.hour).map((c) => formatInt(c.orders)),
      ]),
    ),
  );
}

/** Tabela de categorias com uma barra de faturamento em cada linha. */
function categories(report: Report) {
  const max = Math.max(...report.categories.map((c) => c.revenue));
  const body = byId("categories-body");
  for (const c of report.categories) {
    const bar = html("span", { class: "inline-bar" }, html("span", { style: `width:${(c.revenue / max) * 100}%` }));
    body.append(
      html(
        "tr",
        {},
        html("th", { scope: "row" }, c.name),
        html("td", {}, html("div", { class: "revenue" }, html("span", {}, formatMoney(c.revenue)), bar)),
        html("td", {}, formatInt(c.orders)),
        html("td", {}, formatReview(c.average_review)),
        html("td", {}, formatPercent(c.late_rate)),
      ),
    );
  }
}

async function main() {
  const response = await fetch(`${import.meta.env.BASE_URL}data/report.json`);
  if (!response.ok) throw new Error(`Não consegui carregar os dados (${response.status}).`);
  const report = (await response.json()) as Report;

  kpis(report);
  categories(report);
  tables(report);
  renderAll(report);
  byId("source").setAttribute("href", report.source.url);
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-repo]")) {
    link.href = `${REPO}${link.dataset.repo ?? ""}`;
  }

  // Os gráficos acompanham a largura da tela.
  let width = window.innerWidth;
  let timer = 0;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => renderAll(report), 150);
  });
  document.body.classList.add("is-ready");
}

main().catch((error: unknown) => {
  const message = byId("error");
  message.hidden = false;
  message.textContent = error instanceof Error ? error.message : String(error);
});
