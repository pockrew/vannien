import { dateAt, locate, toJd, toLunar } from "./convert.ts";
import type { DateInput, InputOptions, LunarDate } from "./types.ts";
import { lunarYear, monthIndex } from "./year.ts";

/**
 * The yearly lunar anniversary (sinh nhật âm, ngày giỗ) of `date` in lunar `year`. It is kept in
 * the regular month even when `date` is in a leap month, and day 30 becomes 29 in a 29-day month.
 * @throws RangeError when the date does not exist or a year is out of range
 */
export const anniversary = (date: LunarDate, year: number): LunarDate => {
  locate(date);
  const info = lunarYear(year);
  return dateAt(info, monthIndex(info, date.month, false), date.day);
};

/**
 * The first anniversary of `date` on or after `from` (default: today).
 * @throws RangeError when a date does not exist or a year is out of range
 */
export const nextAnniversary = (
  date: LunarDate,
  from: DateInput = new Date(),
  options?: InputOptions,
): LunarDate => {
  const start = toLunar(from, options);
  const sameYear = anniversary(date, start.year);
  return toJd(sameYear) >= toJd(start) ? sameYear : anniversary(date, start.year + 1);
};
