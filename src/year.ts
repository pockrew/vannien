import { jdFromSolar } from "./jd.ts";
import { FIRST_YEAR, TABLE } from "./table.ts";
import type { LunarDate } from "./types.ts";
import { integer } from "./util.ts";

/** Month layout of one lunar year. */
export interface LunarYear {
  year: number;
  /** Day number (JDN) of Tết, day 1 of month 1. */
  start: number;
  /** Leap month number, 0 when the year has none. */
  leap: number;
  /** Days in each month in calendar order, leap month included (12 or 13 entries). */
  lengths: number[];
}

/** Produces the layout of a lunar year. */
export type YearSource = (year: number) => LunarYear;

// Table record, 22 bits written as 4 base-64 digits:
// bits 0-12 month i has 30 days · bits 13-16 leap month · bits 17-21 Tết's day of year - 20.
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const RECORD = 4;
const TET_MIN = 20;

let fallback: YearSource | undefined;
const cache = new Map<number, LunarYear>();

/** Sets where years outside the built-in table come from (`useAstronomical` in `@pockrew/vannien/astro`). */
export const setFallback = (source: YearSource): void => {
  fallback = source;
};

/**
 * Encodes a year layout as a table record; used by `scripts/gen-table.ts`.
 * @throws RangeError when Tết falls outside the encodable window
 */
export const encodeYear = (info: LunarYear): string => {
  const tet = info.start - jdFromSolar(info.year, 1, 1) - TET_MIN;
  if (tet < 0 || tet > 31) throw new RangeError(`Tết of ${info.year} cannot be encoded`);
  const long = info.lengths.reduce((bits, days, i) => (days === 30 ? bits | (1 << i) : bits), 0);
  const value = long | (info.leap << 13) | (tet << 17);
  return [18, 12, 6, 0].map((shift) => DIGITS.charAt((value >> shift) & 63)).join("");
};

const decodeYear = (year: number, record: string): LunarYear => {
  const value = [...record].reduce((acc, char) => acc * 64 + DIGITS.indexOf(char), 0);
  const leap = (value >> 13) & 15;
  const lengths = Array.from({ length: leap ? 13 : 12 }, (_, i) => 29 + ((value >> i) & 1));
  const start = jdFromSolar(year, 1, 1) + TET_MIN + (value >> 17);
  return { year, start, leap, lengths };
};

const readYear = (year: number): LunarYear => {
  const offset = (year - FIRST_YEAR) * RECORD;
  const record = TABLE.slice(offset, offset + RECORD);
  if (offset >= 0 && record.length === RECORD) return decodeYear(year, record);
  if (fallback) return fallback(year);
  const last = FIRST_YEAR + TABLE.length / RECORD - 1;
  throw new RangeError(
    `Lunar year ${year} is outside ${FIRST_YEAR}-${last}; call useAstronomical() from "@pockrew/vannien/astro" to extend`,
  );
};

/**
 * Month layout of a lunar year, from the table or the fallback source; cached, so do not mutate it.
 * @throws RangeError when the year is not an integer, or is outside the table and no fallback is set
 */
export const lunarYear = (year: number): LunarYear => {
  integer(year, "year");
  const cached = cache.get(year);
  if (cached) return cached;
  const info = readYear(year);
  cache.set(year, info);
  return info;
};

/** Position of a month in its year's month order, or -1 when the year has no such month. */
export const monthIndex = (info: LunarYear, month: number, leap: boolean): number => {
  if (!Number.isInteger(month) || month < 1 || month > 12) return -1;
  if (leap && info.leap !== month) return -1;
  const afterLeap = info.leap > 0 && (month > info.leap || leap);
  return afterLeap ? month : month - 1;
};

/** Month number and leap flag at a position of the year's month order. */
export const monthAt = (info: LunarYear, index: number): Pick<LunarDate, "month" | "leap"> => {
  if (info.leap && index === info.leap) return { month: info.leap, leap: true };
  return { month: info.leap && index > info.leap ? index : index + 1, leap: false };
};

/** Day number of the first day of the month at `index`. */
export const monthStart = (info: LunarYear, index: number): number => {
  let jd = info.start;
  for (let i = 0; i < index; i++) jd += info.lengths[i] ?? 0;
  return jd;
};
