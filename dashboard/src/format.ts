const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const twoDecimals = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatInt = (n: number) => integer.format(n);
export const formatDecimal = (n: number) => decimal.format(n);
export const formatReview = (n: number) => twoDecimals.format(n);
export const formatPercent = (n: number) => `${decimal.format(n)}%`;
export const formatDays = (n: number) => `${decimal.format(n)} ${n === 1 ? "dia" : "dias"}`;

/** R$ 15,4 mi / R$ 950 mil / R$ 159,83 */
export function formatMoney(n: number): string {
  if (n >= 1_000_000) return `R$ ${decimal.format(n / 1_000_000)} mi`;
  if (n >= 10_000) return `R$ ${integer.format(n / 1000)} mil`;
  return `R$ ${twoDecimals.format(n)}`;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2018-03" → "mar/18" */
export function formatMonth(month: string): string {
  const [year, m] = month.split("-");
  return `${MONTHS[Number(m) - 1]}/${year.slice(2)}`;
}

/** "2016-09-15" → "set/2016" */
export function formatMonthYear(date: string): string {
  const [year, m] = date.split("-");
  return `${MONTHS[Number(m) - 1]}/${year}`;
}

export const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** Valores "redondos" para o eixo: 0, passo, 2×passo... cobrindo o máximo. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v <= max + step * 0.0001; v += step) ticks.push(Number(v.toFixed(10)));
  if (ticks[ticks.length - 1] < max) ticks.push(Number((ticks[ticks.length - 1] + step).toFixed(10)));
  return ticks;
}
