// The lunar years of the built-in table, as the calendars in use had them (docs/DECISIONS.md, Sources).
import { computeLunarYear } from "#src/astro.ts";
import type { Sky } from "#src/ephemeris.ts";
import { jdFromSolar } from "#src/jd.ts";
import type { LunarYear } from "#src/year.ts";

import { datongYear } from "./datong.ts";
import { preciseSky } from "./precise-sky.ts";

/** Last year of the Vạn Toàn calendar; Hiệp Kỷ replaced it in 1813. */
const VAN_TOAN = { first: 1802, last: 1812 };

// Months of 1813-1911 that the printed calendars start on another day than the ephemeris: the new
// moon falls within 19 minutes of midnight, less than the tables of the time could tell apart.
// [computed day, printed day]
const PRINTED: [[number, number, number], [number, number, number]][] = [
  [
    [1813, 4, 30],
    [1813, 5, 1],
  ],
  [
    [1817, 10, 10],
    [1817, 10, 11],
  ],
  [
    [1820, 12, 5],
    [1820, 12, 6],
  ],
  [
    [1823, 5, 10],
    [1823, 5, 11],
  ],
  [
    [1842, 1, 12],
    [1842, 1, 11],
  ],
  [
    [1842, 11, 2],
    [1842, 11, 3],
  ],
  [
    [1849, 9, 16],
    [1849, 9, 17],
  ],
  [
    [1856, 11, 27],
    [1856, 11, 28],
  ],
  [
    [1861, 11, 2],
    [1861, 11, 3],
  ],
  [
    [1869, 5, 11],
    [1869, 5, 12],
  ],
  [
    [1880, 11, 2],
    [1880, 11, 3],
  ],
  [
    [1887, 3, 24],
    [1887, 3, 25],
  ],
  [
    [1906, 4, 23],
    [1906, 4, 24],
  ],
];

const printed = new Map(PRINTED.map(([from, to]) => [jdFromSolar(...from), jdFromSolar(...to)]));

const recordedSky: Sky = {
  ...preciseSky,
  newMoonDay: (k) => {
    const day = preciseSky.newMoonDay(k);
    return printed.get(day) ?? day;
  },
};

/** Layout of a lunar year of the table (1800-2199). */
export const recordedYear = (year: number): LunarYear =>
  year >= VAN_TOAN.first && year <= VAN_TOAN.last
    ? datongYear(year)
    : computeLunarYear(year, recordedSky);
