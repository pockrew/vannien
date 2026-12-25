import { meeusSky, nearestNewMoon, type Sky, SYNODIC_MONTH } from "./ephemeris.ts";
import { jdFromSolar } from "./jd.ts";
import type { LunarDate } from "./types.ts";
import { at, integer } from "./util.ts";
import { type LunarYear, setFallback } from "./year.ts";

export type { Sky } from "./ephemeris.ts";
export type { LunarYear } from "./year.ts";

type LabelledMonth = Pick<LunarDate, "month" | "leap"> & { start: number };

/** Start day of lunar month 11 (the month holding the December solstice) of solar year `year`. */
const month11 = (sky: Sky, year: number): number => {
  // The new moon nearest the solstice starts month 11 unless the sun has already passed 270°.
  const k = nearestNewMoon(jdFromSolar(year, 12, 21));
  const moon = sky.newMoonDay(k);
  return sky.sunSection(moon, 12) >= 9 ? sky.newMoonDay(k - 1) : moon;
};

/** Offset from month 11 to the leap month: the first month with no major solar term. */
const leapOffset = (sky: Sky, month11Start: number): number => {
  const k = nearestNewMoon(month11Start);
  const section = (i: number): number => sky.sunSection(sky.newMoonDay(k + i), 12);
  for (let i = 1; i < 13; i++) {
    if (section(i) === section(i + 1)) return i;
  }
  return 13;
};

/** Labels the months from the month 11 starting at `from` up to the one starting at `to`. */
const labelMonths = (sky: Sky, from: number, to: number): LabelledMonth[] => {
  const k = nearestNewMoon(from);
  const count = Math.round((to - from) / SYNODIC_MONTH);
  // Only a 13-month span has a leap month; it repeats the number of the month before it.
  const leapAt = count === 13 ? leapOffset(sky, from) : -1;
  return Array.from({ length: count }, (_, i) => {
    const order = leapAt > 0 && i >= leapAt ? i - 1 : i;
    return { start: sky.newMoonDay(k + i), month: ((10 + order) % 12) + 1, leap: i === leapAt };
  });
};

const isTet = (month: LabelledMonth): boolean => month.month === 1 && !month.leap;

/**
 * Computes a lunar year's layout from sun and moon positions with the Vietnamese calendar's rules (UTC+7; UTC+8 before 1968, Beijing mean time before 1929).
 * @param sky - ephemeris; the built-in table was generated with a precise one
 * Limited to years 1-9999: the ephemeris drifts further out, and functions that walk year by year
 * (`addMonths`, `differenceInMonths`) must stay bounded on untrusted input.
 * @throws RangeError when the year is not an integer or is outside 1-9999
 */
export const computeLunarYear = (year: number, sky: Sky = meeusSky): LunarYear => {
  if (integer(year, "year") < 1 || year > 9999) {
    throw new RangeError(`Lunar year ${year} is outside 1-9999`);
  }
  // 1. Label every month from month 11 of year-1 to month 11 of year+1.
  const solstices = [month11(sky, year - 1), month11(sky, year), month11(sky, year + 1)];
  const months = [
    ...labelMonths(sky, at(solstices, 0), at(solstices, 1)),
    ...labelMonths(sky, at(solstices, 1), at(solstices, 2)),
  ];
  // 2. The year runs from its Tết up to the next Tết.
  const first = months.findIndex(isTet);
  const next = months.findIndex((month, i) => i > first && isTet(month));
  const own = months.slice(first, next);
  const starts = months.slice(first, next + 1).map((month) => month.start);
  return {
    year,
    start: at(starts, 0),
    leap: own.find((month) => month.leap)?.month ?? 0,
    lengths: starts.slice(1).map((start, i) => start - at(starts, i)),
  };
};

/**
 * Lets every function handle lunar years 1-9999 outside 1800-2199 by computing them on demand with
 * the Meeus ephemeris (lower precision than the built-in table, drifting further from the present).
 */
export const useAstronomical = (): void => setFallback((year) => computeLunarYear(year));
