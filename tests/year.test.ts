import { expect, test } from "bun:test";

import { computeLunarYear } from "#src/astro.ts";
import { leapMonth } from "#src/calc.ts";
import { jdFromSolar } from "#src/jd.ts";
import { TABLE } from "#src/table.ts";
import { encodeYear, lunarYear } from "#src/year.ts";

import { recordedYear } from "../scripts/recorded-year.ts";
import { ourRange, solarRange } from "./support/range.ts";

test("table holds the recorded calendars and the rules on the precise ephemeris", () => {
  const years = Array.from({ length: 400 }, (_, i) => 1800 + i);
  expect(years.map((year) => encodeYear(recordedYear(year))).join("")).toBe(TABLE);
});

test("table round-trips every day of 1800-2199", () => {
  const days = solarRange(jdFromSolar(1800, 1, 25), jdFromSolar(2200, 1, 1));
  expect(ourRange(days)).toHaveLength(days.length);
});

test("Meeus fallback matches the table except recorded years and new moons or terms near midnight", () => {
  const years = Array.from({ length: 400 }, (_, i) => 1800 + i);
  const differing = years.filter(
    (year) => JSON.stringify(computeLunarYear(year)) !== JSON.stringify(lunarYear(year)),
  );
  expect(differing).toEqual([
    // Vạn Toàn, then months printed on another day.
    1803, 1804, 1805, 1807, 1808, 1809, 1811, 1813, 1817, 1820, 1823, 1841, 1842, 1849, 1856, 1861,
    1869, 1880, 1887, 1906,
    // Near midnight.
    1917, 1922, 2077, 2085, 2174, 2175,
  ]);
});

test("1938 repeats month 7 (precise ephemeris; low-precision ones say 8)", () => {
  expect(leapMonth(1938)).toBe(7);
});
