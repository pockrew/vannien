import { expect, test } from "bun:test";

import { computeLunarYear } from "#src/astro.ts";
import { leapMonth } from "#src/calc.ts";
import { jdFromSolar } from "#src/jd.ts";
import { TABLE } from "#src/table.ts";
import { encodeYear, lunarYear } from "#src/year.ts";

import { preciseSky } from "../scripts/precise-sky.ts";
import { ourRange, solarRange } from "./support/range.ts";

test("table holds the calendar rules on the precise ephemeris", () => {
  const years = Array.from({ length: 400 }, (_, i) => 1800 + i);
  expect(years.map((year) => encodeYear(computeLunarYear(year, preciseSky))).join("")).toBe(TABLE);
});

test("table round-trips every day of 1800-2199", () => {
  const days = solarRange(jdFromSolar(1800, 1, 25), jdFromSolar(2200, 1, 1));
  expect(ourRange(days)).toHaveLength(days.length);
});

test("Meeus fallback matches the table except where a new moon or term is near midnight", () => {
  const years = Array.from({ length: 400 }, (_, i) => 1800 + i);
  const differing = years.filter(
    (year) => JSON.stringify(computeLunarYear(year)) !== JSON.stringify(lunarYear(year)),
  );
  expect(differing).toEqual([1938, 1944, 1967, 2077, 2085, 2174, 2175]);
});

test("1938 repeats month 7 (precise ephemeris; low-precision ones say 8)", () => {
  expect(leapMonth(1938)).toBe(7);
});
