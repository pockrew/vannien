import { expect, test } from "bun:test";

import { useAstronomical } from "#src/astro.ts";
import { addMonths } from "#src/calc.ts";
import { toLunar, toSolar } from "#src/convert.ts";
import { jdFromSolar } from "#src/jd.ts";

import { ourRange, solarRange } from "./support/range.ts";

test("years outside the table throw until useAstronomical(), then round-trip", () => {
  expect(() => toLunar("1799-06-01")).toThrow(RangeError);
  expect(() => toLunar("2200-06-01")).toThrow(RangeError);

  useAstronomical();
  const days = [
    ...solarRange(jdFromSolar(1700, 1, 1), jdFromSolar(1800, 3, 1), 3),
    ...solarRange(jdFromSolar(2199, 12, 1), jdFromSolar(2300, 1, 1), 3),
  ];
  expect(ourRange(days)).toHaveLength(days.length);
  // Tết Kỷ Dậu 1789 (its 5th day, the battle of Đống Đa, was 1789-01-30), and the day after the table.
  expect(toSolar({ year: 1789, month: 1, day: 1, leap: false })).toEqual({
    year: 1789,
    month: 1,
    day: 26,
  });
  expect(toSolar({ year: 2200, month: 1, day: 1, leap: false })).toEqual({
    year: 2200,
    month: 2,
    day: 15,
  });
});

test("the fallback stops at 1-9999, so year-by-year walks stay bounded", () => {
  useAstronomical();
  expect(toLunar({ year: 9999, month: 12, day: 31 }).year).toBe(9999);
  expect(() => toLunar("0000-06-01")).toThrow("Lunar year 0 is outside 1-9999");
  const start = performance.now();
  expect(() => addMonths({ year: 2026, month: 1, day: 1, leap: false }, 1e9)).toThrow(
    "Lunar year 10000 is outside 1-9999",
  );
  expect(performance.now() - start).toBeLessThan(2000);
});
