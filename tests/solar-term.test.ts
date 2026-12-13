import { expect, test } from "bun:test";

import { jdFromSolar } from "#src/jd.ts";
import { sunSection } from "#src/ephemeris.ts";
import { solarTerm, solarTerms } from "#src/solar-term.ts";
import { TERM_FIXES } from "#src/table.ts";

import { preciseSky } from "../scripts/precise-sky.ts";
import { solarRange } from "./support/range.ts";

test("finds the first day of each solar term in Vietnam time", () => {
  const terms = solarTerms(2026);
  expect(terms).toHaveLength(24);
  expect(terms.find((term) => term.name === "Lập xuân")?.date).toEqual({
    year: 2026,
    month: 2,
    day: 4,
  });
  expect(terms.find((term) => term.name === "Đông chí")?.date).toEqual({
    year: 2026,
    month: 12,
    day: 22,
  });
  expect(solarTerm("2026-02-03").name).toBe("Đại hàn");
  expect(solarTerm("2026-02-04").name).toBe("Lập xuân");
});

test("solar term of every day in 1800-2199 matches the precise ephemeris", () => {
  const from = jdFromSolar(1800, 1, 1);
  const wrong = solarRange(from, jdFromSolar(2200, 1, 1)).filter(
    (day, i) => solarTerm(day).index !== preciseSky.sunSection(from + i + 1, 24),
  );
  expect(wrong).toEqual([]);
});

test("the low-accuracy sun misses few terms; the table fixes them", () => {
  const from = jdFromSolar(1800, 1, 1);
  const days = jdFromSolar(2200, 1, 1) - from;
  let missed = 0;
  for (let jd = from; jd < from + days; jd++) {
    if (sunSection(jd + 1, 24) !== preciseSky.sunSection(jd + 1, 24)) missed++;
  }
  expect(missed).toBe(TERM_FIXES.length / 5);
});
