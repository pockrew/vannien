/** A Vietnamese lunar date. `leap` marks a day in a leap month (tháng nhuận). */
export interface LunarDate {
  year: number;
  month: number;
  day: number;
  leap: boolean;
}

/** A Gregorian calendar day, without time or time zone. */
export type SolarDate = Omit<LunarDate, "leap">;

/**
 * A solar day. A `SolarDate`, `YYYY-MM-DD` or a date-time without offset names its day as is. A `Date`
 * or an ISO string with an offset is an instant, read in a time zone. Other string layouts need
 * `InputOptions.format`.
 */
export type SolarInput = Date | SolarDate | string;

/** Any day: a lunar date or a solar input. */
export type DateInput = LunarDate | SolarInput;

/** How to read a solar input; options that do not apply to the input are ignored. */
export interface InputOptions {
  /** IANA zone whose calendar day an instant falls on, e.g. "Asia/Ho_Chi_Minh". Default: runtime local zone. */
  timeZone?: string | undefined;
  /**
   * Layout of a solar string, e.g. "DD/MM/YYYY", with `YYYY`, `MM`/`M`, `DD`/`D` and `[text]`; the
   * string then names a day. Default: ISO 8601.
   */
  format?: string | undefined;
}
