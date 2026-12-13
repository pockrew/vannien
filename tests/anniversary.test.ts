import { expect, test } from "bun:test";

import { anniversary, nextAnniversary } from "#src/anniversary.ts";

test("keeps a leap-month date in the regular month, and 30 becomes 29 in a 29-day month", () => {
  expect(anniversary({ year: 2023, month: 2, day: 15, leap: true }, 2025)).toEqual({
    year: 2025,
    month: 2,
    day: 15,
    leap: false,
  });
  // 2023 repeats month 2: the anniversary stays in the regular month 2, not the leap one.
  expect(anniversary({ year: 2020, month: 2, day: 15, leap: false }, 2023).leap).toBe(false);
  expect(anniversary({ year: 2024, month: 2, day: 30, leap: false }, 2025).day).toBe(29);
});

test("next anniversary counts the start day and rolls to next year once passed", () => {
  const birthday = { year: 1990, month: 3, day: 10, leap: false };
  const sameDay = { year: 2026, month: 3, day: 10, leap: false };
  expect(nextAnniversary(birthday, sameDay)).toEqual(sameDay);
  expect(nextAnniversary(birthday, { year: 2026, month: 3, day: 11, leap: false })).toEqual({
    year: 2027,
    month: 3,
    day: 10,
    leap: false,
  });
});
