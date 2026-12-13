import { dateAt, fromJd, locate, lunarJd } from "./convert.ts";
import type { LunarDate } from "./types.ts";
import { integer } from "./util.ts";
import { lunarYear, monthIndex } from "./year.ts";

/**
 * Adds days (negative to go back).
 * @throws RangeError when the date does not exist, the result is out of range, or `amount` is not an integer
 */
export const addDays = (date: LunarDate, amount: number): LunarDate =>
  fromJd(lunarJd(date) + integer(amount, "amount"));

/**
 * Adds lunar months; a leap month counts as a month. The day is clamped to the target month.
 * @throws RangeError when the date does not exist, the result is out of range, or `amount` is not an integer
 */
export const addMonths = (date: LunarDate, amount: number): LunarDate => {
  let { info, index } = locate(date);
  index += integer(amount, "amount");
  while (index < 0) {
    info = lunarYear(info.year - 1);
    index += info.lengths.length;
  }
  while (index >= info.lengths.length) {
    index -= info.lengths.length;
    info = lunarYear(info.year + 1);
  }
  return dateAt(info, index, date.day);
};

/**
 * Adds lunar years. A leap month stays leap only if the target year repeats the same month;
 * otherwise the date moves to the regular month. The day is clamped to the target month.
 * @throws RangeError when the date does not exist, the result is out of range, or `amount` is not an integer
 */
export const addYears = (date: LunarDate, amount: number): LunarDate => {
  locate(date);
  const info = lunarYear(date.year + integer(amount, "amount"));
  const leap = date.leap && info.leap === date.month;
  return dateAt(info, monthIndex(info, date.month, leap), date.day);
};

/**
 * Days from `right` to `left` (positive when `left` is later).
 * @throws RangeError when a date does not exist or is out of range
 */
export const differenceInDays = (left: LunarDate, right: LunarDate): number =>
  lunarJd(left) - lunarJd(right);

/**
 * Whole lunar months from `right` to `left`, leap months included.
 * @throws RangeError when a date does not exist or is out of range
 */
export const differenceInMonths = (left: LunarDate, right: LunarDate): number => {
  // 1. Count month starts between the two months.
  let months = locate(left).index - locate(right).index;
  for (let year = right.year; year < left.year; year++) months += lunarYear(year).lengths.length;
  for (let year = left.year; year < right.year; year++) months -= lunarYear(year).lengths.length;
  // 2. The last month only counts once its day is reached.
  if (months > 0 && left.day < right.day) return months - 1;
  if (months < 0 && left.day > right.day) return months + 1;
  return months;
};

/** Orders dates within a year: month, then leap after regular, then day. */
const yearPosition = (date: LunarDate): number =>
  (date.month * 2 + (date.leap ? 1 : 0)) * 32 + date.day;

/**
 * Whole lunar years from `right` to `left`.
 * @throws RangeError when a date does not exist or is out of range
 */
export const differenceInYears = (left: LunarDate, right: LunarDate): number => {
  locate(left);
  locate(right);
  const years = left.year - right.year;
  if (years > 0 && yearPosition(left) < yearPosition(right)) return years - 1;
  if (years < 0 && yearPosition(left) > yearPosition(right)) return years + 1;
  return years;
};

/**
 * First day of the date's month.
 * @throws RangeError when the date does not exist or is out of range
 */
export const startOfMonth = (date: LunarDate): LunarDate => {
  const { info, index } = locate(date);
  return dateAt(info, index, 1);
};

/**
 * Last day of the date's month.
 * @throws RangeError when the date does not exist or is out of range
 */
export const endOfMonth = (date: LunarDate): LunarDate => {
  const { info, index, days } = locate(date);
  return dateAt(info, index, days);
};

/**
 * Tết (1/1) of the date's year.
 * @throws RangeError when the date does not exist or is out of range
 */
export const startOfYear = (date: LunarDate): LunarDate => {
  const { info } = locate(date);
  return dateAt(info, 0, 1);
};

/**
 * Last day of the date's year (the eve of the next Tết).
 * @throws RangeError when the date does not exist or is out of range
 */
export const endOfYear = (date: LunarDate): LunarDate => {
  const { info } = locate(date);
  return dateAt(info, info.lengths.length - 1, 30);
};

/**
 * Days in the date's month (29 or 30).
 * @throws RangeError when the date does not exist or is out of range
 */
export const daysInMonth = (date: LunarDate): number => locate(date).days;

/**
 * Days in a lunar year (353-355, or 383-385 with a leap month).
 * @throws RangeError when the year is out of range
 */
export const daysInYear = (year: number): number =>
  lunarYear(year).lengths.reduce((sum, days) => sum + days, 0);

/**
 * Leap month of a lunar year, 0 when it has none.
 * @throws RangeError when the year is out of range
 */
export const leapMonth = (year: number): number => lunarYear(year).leap;

/**
 * -1, 0 or 1 as `left` is before, the same day as, or after `right`; fits `Array.sort`.
 * @throws RangeError when a date does not exist or is out of range
 */
export const compare = (left: LunarDate, right: LunarDate): number =>
  Math.sign(lunarJd(left) - lunarJd(right));

/** Whether `left` is an earlier day than `right`. */
export const isBefore = (left: LunarDate, right: LunarDate): boolean => compare(left, right) < 0;

/** Whether `left` is a later day than `right`. */
export const isAfter = (left: LunarDate, right: LunarDate): boolean => compare(left, right) > 0;

/** Whether both are the same day. */
export const isEqual = (left: LunarDate, right: LunarDate): boolean => compare(left, right) === 0;
