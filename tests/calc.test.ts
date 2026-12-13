import { expect, test } from "bun:test";

import {
  addDays,
  addMonths,
  addYears,
  differenceInDays,
  differenceInMonths,
  differenceInYears,
  endOfMonth,
  endOfYear,
  leapMonth,
} from "#src/calc.ts";
import type { LunarDate } from "#src/types.ts";

const date = (year: number, month: number, day: number, leap = false): LunarDate => ({
  year,
  month,
  day,
  leap,
});

test("addMonths counts a leap month as a month, both directions", () => {
  expect(addMonths(date(2023, 2, 15), 1)).toEqual(date(2023, 2, 15, true));
  expect(addMonths(date(2023, 2, 15), 2)).toEqual(date(2023, 3, 15));
  expect(addMonths(date(2023, 3, 15), -1)).toEqual(date(2023, 2, 15, true));
  expect(addMonths(date(2022, 12, 15), 3)).toEqual(date(2023, 2, 15, true));
});

test("addMonths and addYears clamp day 30 to a 29-day month", () => {
  expect(addMonths(date(2026, 1, 30), 1)).toEqual(date(2026, 2, 29));
  expect(addYears(date(2024, 2, 30), 1)).toEqual(date(2025, 2, 29));
});

test("addYears keeps a leap month only when the target year repeats it", () => {
  expect(addYears(date(2023, 2, 15, true), 1)).toEqual(date(2024, 2, 15));
  expect(leapMonth(2023)).toBe(2);
});

test("differenceInMonths counts leap months and only whole months", () => {
  expect(differenceInMonths(date(2023, 3, 15), date(2023, 2, 15))).toBe(2);
  expect(differenceInMonths(date(2023, 3, 14), date(2023, 2, 15))).toBe(1);
  expect(differenceInMonths(date(2023, 2, 15), date(2023, 3, 15))).toBe(-2);
  expect(differenceInMonths(date(2024, 1, 15), date(2022, 1, 15))).toBe(25);
});

test("differenceInYears counts only whole years, leap month after its regular month", () => {
  expect(differenceInYears(date(2024, 2, 15), date(2023, 2, 15, true))).toBe(0);
  expect(differenceInYears(date(2024, 2, 16), date(2023, 2, 15))).toBe(1);
  expect(differenceInYears(date(2023, 2, 15), date(2024, 2, 16))).toBe(-1);
});

test("day arithmetic crosses the year boundary at Tết", () => {
  expect(addDays(date(2026, 1, 1), -1)).toEqual(endOfYear(date(2025, 5, 5)));
  expect(differenceInDays(date(2026, 1, 1), date(2025, 1, 1))).toBe(384); // 2025 has leap month 6
  expect(endOfMonth(date(2026, 2, 3))).toEqual(date(2026, 2, 29));
});
