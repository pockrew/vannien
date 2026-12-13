import { jdFromSolar, solarFromJd } from "./jd.ts";
import { type Patterns, readTemplate, tokensOf } from "./template.ts";
import type { InputOptions, SolarDate, SolarInput } from "./types.ts";
import { show } from "./util.ts";

// YYYY-MM-DD, optionally with a time ("T" or space), fraction and offset (Z, ±HH, ±HHMM, ±HH:MM).
const ISO =
  /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d)(?::(\d\d)(?:\.(\d+))?)?(Z|[+-]\d\d(?::?\d\d)?)?)?$/i;

const INVALID: SolarDate = { year: Number.NaN, month: 0, day: 0 };

// Zone names are case-insensitive, so user-supplied zones could grow a plain cache without end.
const formatters = new Map<string, Intl.DateTimeFormat>();
const MAX_FORMATTERS = 32;

/** Calendar day an instant falls on in an IANA time zone. */
const zonedDay = (date: Date, timeZone: string): SolarDate => {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      era: "short",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    if (formatters.size >= MAX_FORMATTERS) formatters.clear();
    formatters.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";
  // Years before 1 come as "101 BC"; the proleptic year is 1 - 101 = -100.
  const year = Number(read("year"));
  return {
    year: read("era") === "BC" ? 1 - year : year,
    month: Number(read("month")),
    day: Number(read("day")),
  };
};

/** Calendar day of a `Date` in `timeZone`, or in the local zone if omitted. */
const dayOf = (date: Date, timeZone?: string): SolarDate => {
  if (timeZone) return zonedDay(date, timeZone);
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
};

const isRealDay = (solar: SolarDate): boolean => {
  if (![solar.year, solar.month, solar.day].every(Number.isSafeInteger)) return false;
  const back = solarFromJd(jdFromSolar(solar.year, solar.month, solar.day));
  return back.year === solar.year && back.month === solar.month && back.day === solar.day;
};

const OFFSET = /^([+-])(\d\d):?(\d\d)?$/;

/** Offset in minutes of "Z", "±HH", "±HHMM" or "±HH:MM"; NaN when out of range. */
const offsetMinutes = (offset: string): number => {
  const match = OFFSET.exec(offset);
  if (!match) return 0; // "Z"
  const [, sign, hours = "0", minutes = "0"] = match;
  if (Number(hours) > 23 || Number(minutes) > 59) return Number.NaN;
  return (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
};

/**
 * Reads an ISO 8601 string. Without an offset it names a calendar day (the time is ignored);
 * with one it is an instant, read like a `Date`.
 */
const isoDay = (text: string, timeZone?: string): SolarDate => {
  const match = ISO.exec(text);
  if (!match) return INVALID;
  const [, year, month, day, hour = "0", minute = "0", second = "0", fraction = "", offset] = match;
  const solar = { year: Number(year), month: Number(month), day: Number(day) };
  // 1. Reject impossible parts up front; Date arithmetic would silently roll them over.
  if (!isRealDay(solar) || Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) {
    return INVALID;
  }
  if (!offset) return solar;
  const shift = offsetMinutes(offset);
  if (Number.isNaN(shift)) return INVALID;
  // 2. Build the instant in UTC (setUTCFullYear keeps years below 100 literal), then read its day.
  const instant = new Date(0);
  instant.setUTCFullYear(solar.year, solar.month - 1, solar.day);
  instant.setUTCHours(Number(hour), Number(minute) - shift, Number(second));
  instant.setUTCMilliseconds(Number(fraction.padEnd(3, "0").slice(0, 3)));
  return dayOf(instant, timeZone);
};

const DIGITS: Patterns = {
  YYYY: "\\d{1,4}",
  MM: "\\d{1,2}",
  M: "\\d{1,2}",
  DD: "\\d{1,2}",
  D: "\\d{1,2}",
};

/**
 * Reads a solar string laid out as `format`.
 * @throws RangeError when the format lacks a year, month or day token or has a lunar one, or the
 * text does not match
 */
const formattedDay = (text: string, format: string): SolarDate => {
  const tokens = tokensOf(String(format));
  const has = (...wanted: string[]): boolean => tokens.some((token) => wanted.includes(token));
  if (
    !tokens.every((token) => token in DIGITS) ||
    !has("YYYY") ||
    !has("MM", "M") ||
    !has("DD", "D")
  ) {
    throw new RangeError(`Invalid solar format: ${show(format)}`);
  }
  const solar = { year: Number.NaN, month: Number.NaN, day: Number.NaN };
  for (const [token, value] of readTemplate(text, format, DIGITS)) {
    if (token === "YYYY") solar.year = Number(value);
    else if (token === "MM" || token === "M") solar.month = Number(value);
    else solar.day = Number(value);
  }
  return solar;
};

/**
 * Julian Day Number of a solar day. A `Date` or an ISO string with an offset is an instant, read
 * in `timeZone` or the local zone; `YYYY-MM-DD`, offset-less date-times and strings read with
 * `format` name their day as is.
 * @throws RangeError when the day does not exist, the input or format is malformed, or the zone is unknown
 */
export const solarJd = (input: SolarInput, { timeZone, format }: InputOptions = {}): number => {
  let solar: SolarDate;
  if (input instanceof Date) solar = dayOf(input, timeZone);
  else if (typeof input === "string") {
    solar = format === undefined ? isoDay(input, timeZone) : formattedDay(input, format);
  } else if (typeof input === "object" && input !== null) solar = input;
  else solar = INVALID;
  if (isRealDay(solar)) return jdFromSolar(solar.year, solar.month, solar.day);
  throw new RangeError(`Invalid solar date: ${show(input)}`);
};
