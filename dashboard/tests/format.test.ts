import { describe, expect, it } from "vitest";
import { RAMP, rampStep } from "../src/charts/heatmap";
import { formatDays, formatMoney, formatMonth, formatMonthYear, formatPercent, niceTicks } from "../src/format";

describe("formatação", () => {
  it("usa o padrão brasileiro", () => {
    expect(formatPercent(6.8)).toBe("6,8%");
    expect(formatDays(12.6)).toBe("12,6 dias");
    expect(formatMonth("2018-03")).toBe("mar/18");
    expect(formatMonthYear("2016-09-15")).toBe("set/2016");
  });

  it("resume valores em reais", () => {
    expect(formatMoney(15_418_394.83)).toBe("R$ 15,4 mi");
    expect(formatMoney(954_673.55)).toBe("R$ 955 mil");
    expect(formatMoney(159.83)).toBe("R$ 159,83");
  });
});

describe("eixos e cores", () => {
  it("escolhe marcas redondas que cobrem o máximo", () => {
    expect(niceTicks(25.9)).toEqual([0, 10, 20, 30]);
    expect(niceTicks(7288)).toEqual([0, 2000, 4000, 6000, 8000]);
    expect(niceTicks(19)).toEqual([0, 5, 10, 15, 20]);
    expect(niceTicks(0)).toEqual([0]);
  });

  it("distribui os valores pela rampa sem passar do último tom", () => {
    expect(rampStep(0, 100)).toBe(0);
    expect(rampStep(50, 100)).toBe(3);
    expect(rampStep(100, 100)).toBe(RAMP.length - 1);
  });
});
