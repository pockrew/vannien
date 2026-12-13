import {
  addDays,
  addMonths,
  addYears,
  differenceInDays,
  differenceInMonths,
  differenceInYears,
  endOfMonth,
  endOfYear,
  startOfMonth,
  startOfYear,
} from "./calc.ts";
import { anniversary, nextAnniversary } from "./anniversary.ts";
import { type CanChi, dayCanChi, hourCanChi, monthCanChi, yearCanChi, zodiac } from "./canchi.ts";
import { toDate, toJd, toLunar, toSolar } from "./convert.ts";
import { format } from "./format.ts";
import { type SolarTerm, solarTerm } from "./solar-term.ts";
import { dayStar, type HourSlot, luckyHours, type Star } from "./stars.ts";
import type { DateInput, InputOptions, LunarDate, SolarDate } from "./types.ts";
import { integer, show } from "./util.ts";

/** Unit for `add`, `subtract` and `diff`. */
export type Unit = "day" | "month" | "year";

/** Unit for `startOf` and `endOf`. */
export type Period = Exclude<Unit, "day">;

type Step = (date: LunarDate, amount: number) => LunarDate;
type Measure = (left: LunarDate, right: LunarDate) => number;
type Bound = (date: LunarDate) => LunarDate;

const ADD: Record<Unit, Step> = { day: addDays, month: addMonths, year: addYears };
const DIFF: Record<Unit, Measure> = {
  day: differenceInDays,
  month: differenceInMonths,
  year: differenceInYears,
};
const START: Record<Period, Bound> = { month: startOfMonth, year: startOfYear };
const END: Record<Period, Bound> = { month: endOfMonth, year: endOfYear };

/** Reads a unit's function; `Object.hasOwn` keeps "toString" and friends out. */
const pick = <K extends string, F>(table: Record<K, F>, unit: K): F => {
  if (typeof unit === "string" && Object.hasOwn(table, unit)) return table[unit];
  throw new RangeError(`Invalid unit: ${show(unit)}`);
};

/** Immutable, chainable lunar date over the functional API. */
export class Lunar implements LunarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly leap: boolean;

  /** @throws RangeError when the day does not exist, is out of range, or the time zone is unknown */
  constructor(input: DateInput, options?: InputOptions) {
    const date = toLunar(input, options);
    this.year = date.year;
    this.month = date.month;
    this.day = date.day;
    this.leap = date.leap;
    Object.freeze(this);
  }

  /** Adds days, lunar months (leap months count) or lunar years. */
  add(amount: number, unit: Unit = "day"): Lunar {
    return new Lunar(pick(ADD, unit)(this, amount));
  }

  /** Subtracts days, lunar months or lunar years. */
  subtract(amount: number, unit: Unit = "day"): Lunar {
    return this.add(-integer(amount, "amount"), unit);
  }

  /** Whole units from `other` to this date. */
  diff(other: DateInput, unit: Unit = "day", options?: InputOptions): number {
    return pick(DIFF, unit)(this, toLunar(other, options));
  }

  /** First day of this month or year. */
  startOf(period: Period): Lunar {
    return new Lunar(pick(START, period)(this));
  }

  /** Last day of this month or year. */
  endOf(period: Period): Lunar {
    return new Lunar(pick(END, period)(this));
  }

  /** Whether this day is before `other`. */
  isBefore(other: DateInput, options?: InputOptions): boolean {
    return toJd(this) < toJd(other, options);
  }

  /** Whether this day is after `other`. */
  isAfter(other: DateInput, options?: InputOptions): boolean {
    return toJd(this) > toJd(other, options);
  }

  /** Whether this is the same day as `other`. */
  isSame(other: DateInput, options?: InputOptions): boolean {
    return toJd(this) === toJd(other, options);
  }

  /** Can chi of this day's year, month and day. */
  canChi(): Record<Unit, CanChi> {
    return { year: yearCanChi(this.year), month: monthCanChi(this), day: dayCanChi(this) };
  }

  /** Can chi of a clock hour of this day. */
  hourCanChi(hour: number): CanChi {
    return hourCanChi(this, hour);
  }

  /** Con giáp of this year. */
  zodiac(): string {
    return zodiac(this.year);
  }

  /** Giờ hoàng đạo of this day. */
  luckyHours(): HourSlot[] {
    return luckyHours(this);
  }

  /** Star of this day: hoàng đạo or hắc đạo. */
  dayStar(): Star {
    return dayStar(this);
  }

  /** This date's anniversary (sinh nhật âm, ngày giỗ) in a lunar year. */
  anniversary(year: number): Lunar {
    return new Lunar(anniversary(this, year));
  }

  /** This date's first anniversary on or after `from` (default: today). */
  nextAnniversary(from?: DateInput, options?: InputOptions): Lunar {
    return new Lunar(nextAnniversary(this, from, options));
  }

  /** Solar term this day belongs to. */
  solarTerm(): SolarTerm {
    return solarTerm(this);
  }

  /** Formats with the tokens of `format`. */
  format(template?: string): string {
    return format(this, template);
  }

  /** Gregorian date. */
  toSolar(): SolarDate {
    return toSolar(this);
  }

  /** Local-midnight `Date`. */
  toDate(): Date {
    return toDate(this);
  }

  /** `DD/MM/YYYY`, with " nhuận" after the month in a leap month. */
  toString(): string {
    return this.format(this.leap ? "DD/MM [nhuận]/YYYY" : "DD/MM/YYYY");
  }
}

/**
 * Wraps a day as a chainable `Lunar`; defaults to now, read in `options.timeZone` or the local zone.
 * @throws RangeError when the day does not exist, is out of range, or the time zone is unknown
 */
export const lunar = (input: DateInput = new Date(), options?: InputOptions): Lunar =>
  new Lunar(input, options);
