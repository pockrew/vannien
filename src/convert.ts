import { solarFromJd } from "./jd.ts";
import { solarJd } from "./solar-input.ts";
import type { DateInput, InputOptions, LunarDate, SolarDate } from "./types.ts";
import { at, integer, show } from "./util.ts";
import { type LunarYear, lunarYear, monthAt, monthIndex, monthStart } from "./year.ts";

/** A valid lunar date resolved against its year layout. */
export interface Located {
  info: LunarYear;
  /** Position of the month in the year's month order. */
  index: number;
  /** Days in the month. */
  days: number;
}

/**
 * Resolves a lunar date against its year layout.
 * @throws RangeError when the date does not exist or its year is out of range
 */
export const locate = (date: LunarDate): Located => {
  // Checked before the year lookup so that a string or `{ year: "2026" }` is named as the bad input.
  const shaped =
    typeof date === "object" &&
    date !== null &&
    Number.isSafeInteger(date.year) &&
    typeof date.leap === "boolean";
  if (shaped) {
    const info = lunarYear(date.year);
    const index = monthIndex(info, date.month, date.leap);
    const days = info.lengths[index];
    if (days && Number.isInteger(date.day) && date.day >= 1 && date.day <= days) {
      return { info, index, days };
    }
  }
  throw new RangeError(`Invalid lunar date: ${show(date)}`);
};

/** Builds the lunar date at a month position, clamping `day` to the month length. */
export const dateAt = (info: LunarYear, index: number, day: number): LunarDate => {
  const { month, leap } = monthAt(info, index);
  return { year: info.year, month, day: Math.min(day, at(info.lengths, index)), leap };
};

const isLunar = (input: DateInput): input is LunarDate =>
  typeof input === "object" && input !== null && !(input instanceof Date) && "leap" in input;

/**
 * Julian Day Number of any day.
 * @throws RangeError when the day does not exist, is out of range, or the time zone is unknown
 */
export const toJd = (input: DateInput, options?: InputOptions): number =>
  isLunar(input) ? lunarJd(input) : solarJd(input, options);

/**
 * Julian Day Number of a lunar date only, for functions typed `LunarDate`: an object without
 * `leap` is rejected rather than read as a solar day.
 * @throws RangeError when the date does not exist or is out of range
 */
export const lunarJd = (date: LunarDate): number => {
  const { info, index } = locate(date);
  return monthStart(info, index) + date.day - 1;
};

/** Lunar year a day falls in; reads only the years it needs, so the last supported days convert. */
const yearOf = (jd: number): LunarYear => {
  const { year, month } = solarFromJd(jd);
  if (month > 2) return lunarYear(year);
  let current: LunarYear;
  try {
    current = lunarYear(year);
  } catch (error) {
    // `year` is past the supported range, but early January still belongs to the year before.
    const previous = lunarYear(year - 1);
    if (jd < previous.start + previous.lengths.reduce((sum, days) => sum + days, 0))
      return previous;
    throw error;
  }
  return jd < current.start ? lunarYear(year - 1) : current;
};

/**
 * Lunar date of a Julian Day Number.
 * @throws RangeError when the day is out of range or `jd` is not an integer
 */
export const fromJd = (jd: number): LunarDate => {
  // 1. Tết falls in January or February, so the lunar year is this solar year or the one before.
  const info = yearOf(integer(jd, "Julian day"));
  // 2. Walk the months until the day falls inside one.
  let rest = jd - info.start;
  let index = 0;
  for (const days of info.lengths) {
    if (rest < days) break;
    rest -= days;
    index++;
  }
  return dateAt(info, index, rest + 1);
};

/**
 * Lunar date of a day. A lunar input comes back validated as a plain object.
 * @throws RangeError when the day does not exist, is out of range, or the time zone is unknown
 */
export const toLunar = (input: DateInput, options?: InputOptions): LunarDate =>
  fromJd(toJd(input, options));

/**
 * Gregorian date of a lunar date.
 * @throws RangeError when the date does not exist or is out of range
 */
export const toSolar = (date: LunarDate): SolarDate => solarFromJd(lunarJd(date));

/**
 * Local-midnight `Date` of a lunar date.
 * @throws RangeError when the date does not exist or is out of range
 */
export const toDate = (date: LunarDate): Date => {
  const solar = toSolar(date);
  const result = new Date(1970, 0, 1);
  result.setFullYear(solar.year, solar.month - 1, solar.day);
  return result;
};

/** Whether a lunar date exists and its year is supported. */
export const isValid = (date: LunarDate): boolean => {
  try {
    locate(date);
    return true;
  } catch {
    return false;
  }
};

/**
 * Today's lunar date: today's calendar day in `timeZone`, or in the local zone if omitted.
 * Servers serving Vietnam should pass "Asia/Ho_Chi_Minh".
 * @throws RangeError when the time zone is unknown
 */
export const today = (timeZone?: string): LunarDate => toLunar(new Date(), { timeZone });
