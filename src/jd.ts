import type { SolarDate } from "./types.ts";

const floor = Math.floor;

/** Julian Day Number of a proleptic Gregorian date. */
export const jdFromSolar = (year: number, month: number, day: number): number => {
  const a = floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    floor((153 * m + 2) / 5) +
    365 * y +
    floor(y / 4) -
    floor(y / 100) +
    floor(y / 400) -
    32045
  );
};

/** Proleptic Gregorian date of a Julian Day Number. */
export const solarFromJd = (jd: number): SolarDate => {
  const a = jd + 32044;
  const b = floor((4 * a + 3) / 146097);
  const c = a - floor((146097 * b) / 4);
  const d = floor((4 * c + 3) / 1461);
  const e = c - floor((1461 * d) / 4);
  const m = floor((5 * e + 2) / 153);
  return {
    year: 100 * b + d - 4800 + floor(m / 10),
    month: m + 3 - 12 * floor(m / 10),
    day: e - floor((153 * m + 2) / 5) + 1,
  };
};
