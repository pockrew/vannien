import { dayActivities } from "./activities.ts";
import { yearCanChi } from "./canchi.ts";
import { fromJd, toJd } from "./convert.ts";
import { clashingAges, dayTaboos } from "./facts.ts";
import type { DateInput, InputOptions, LunarDate } from "./types.ts";
import { integer } from "./util.ts";

/** Options of {@link nextGoodDay}. */
export interface GoodDayOptions extends InputOptions {
  /** Days to look through from `from` on: default 366, at most 3660. */
  within?: number;
  /** Lunar birth year: skips the days kỵ that age ({@link clashingAges}). */
  birthYear?: number;
  /** Skips Tam nương, Nguyệt kỵ, Dương Công kỵ and Nguyệt tận days ({@link dayTaboos}); default true. */
  skipTaboos?: boolean;
}

/**
 * The first day on or after `from` that Hiệp Kỷ marks nên làm, and not kiêng, for an activity, or
 * null if none comes within `options.within` days.
 * @param activity - its Vietnamese name ("Cưới gả") or its name in the book, as {@link dayActivities} lists them
 * @throws RangeError when the activity is unknown, an input is invalid or a day is out of range
 */
export const nextGoodDay = (
  activity: string,
  from: DateInput = new Date(),
  options: GoodDayOptions = {},
): LunarDate | null => {
  const { within = 366, birthYear, skipTaboos = true } = options;
  if (integer(within, "within") < 1 || within > 3660) {
    throw new RangeError(`within must be 1-3660, not ${within}`);
  }
  const age = birthYear === undefined ? null : yearCanChi(birthYear).name;
  const start = toJd(from, options);
  const known = dayActivities(fromJd(start)).notes.some(
    (n) => n.name === activity || n.han === activity,
  );
  if (!known) throw new RangeError(`Unknown activity: ${activity}`);
  for (let jd = start; jd < start + within; jd++) {
    const day = fromJd(jd);
    const note = dayActivities(day).notes.find((n) => n.name === activity || n.han === activity);
    if (!note?.suitable || note.avoid) continue;
    if (skipTaboos && dayTaboos(day).length > 0) continue;
    if (age && clashingAges(day).some((a) => a.name === age)) continue;
    return day;
  }
  return null;
};
