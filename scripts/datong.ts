// The Đại Thống method of the Ming, on which Vietnam's Vạn Toàn calendar (used until 1812) was made.
// Constants and steps from the calendar treatise of the Ming history; days are Chinese-style, counted
// from midnight at the capital, and a du is the sun's mean travel in a day.
// Checked on the months recorded for 1583-1644 (759 of 767 agree) and on dated entries of the Nguyễn
// annals (tests/history.test.ts).
import { jdFromSolar } from "#src/jd.ts";
import { at } from "#src/util.ts";
import type { LunarYear } from "#src/year.ts";

const YEAR = 365.2425;
const MONTH = 29.530593;
const ANOMALISTIC_MONTH = 27.5546;
/** The moon's equation is tabled by "limits" of this many days. */
const LIMIT = 0.082;

/** The winter solstice before 1384, the epoch: 55.0375 days into the can chi cycle. */
const SOLSTICE = jdFromSolar(1383, 12, 22) + 0.0375;
/** Days from the new moon before the epoch, and from the moon's last perigee, to the solstice. */
const MOON_AGE = 18.207018;
const ANOMALY = 20.969;

const mod = (a: number, b: number): number => ((a % b) + b) % b;
const cubic = (x: number, a: number, b: number, c: number): number =>
  (a * x - b * x * x - c * x ** 3) / 10000;

/** How far the true sun is ahead of the mean one, in du, `days` after a winter solstice. */
const sunAhead = (days: number): number => {
  const winter = (d: number): number => cubic(d, 513.32, 2.46, 0.0031);
  const summer = (d: number): number => cubic(d, 487.06, 2.21, 0.0027);
  const half = YEAR / 2;
  const day = mod(days, YEAR);
  if (day < half) return day <= 88.909225 ? winter(day) : summer(half - day);
  const past = day - half;
  return -(past <= 93.712025 ? summer(past) : winter(half - past));
};

/** How far the true moon is ahead of the mean one, in du, and how much that grows in a limit. */
const moonAhead = (days: number): { ahead: number; growth: number } => {
  const equation = (limits: number): number => cubic(limits, 1111, 2.81, 0.0325);
  const half = ANOMALISTIC_MONTH / 2 / LIMIT;
  const limits = mod(days, ANOMALISTIC_MONTH) / LIMIT;
  const past = limits % half;
  const rising = past <= 84;
  const x = Math.max(0, rising ? past : half - past);
  const growth = (equation(x + 0.5) - equation(x - 0.5)) * (rising ? 1 : -1);
  const sign = limits < half ? 1 : -1;
  return { ahead: sign * equation(x), growth: sign * growth };
};

/** Day number of new moon `k`, counted from the one before the epoch. */
const newMoonDay = (k: number): number => {
  const sinceSolstice = k * MONTH - MOON_AGE;
  const moon = moonAhead(sinceSolstice + ANOMALY);
  const gap = sunAhead(sinceSolstice) - moon.ahead;
  return Math.floor(SOLSTICE + sinceSolstice + (gap * LIMIT) / (1.0963 + moon.growth));
};

/** Day of major term `i` (0 the winter solstice) of the calendar year that starts in solar year `year`. */
const termDay = (year: number, i: number): number =>
  Math.floor(SOLSTICE + (year - 1383 + i / 12) * YEAR);

/** Number of the new moon that starts month 11, the month holding the solstice, of `year`. */
const month11 = (year: number): number => {
  const solstice = termDay(year, 0);
  let k = Math.ceil((solstice - SOLSTICE + MOON_AGE) / MONTH) + 1;
  while (newMoonDay(k) > solstice) k--;
  return k;
};

interface Month {
  start: number;
  month: number;
  leap: boolean;
}

/** The months from month 11 of `year` to the next one; the first without a major term is leap. */
const monthsFrom = (year: number): Month[] => {
  const first = month11(year);
  const count = month11(year + 1) - first;
  const starts = Array.from({ length: count + 1 }, (_, i) => newMoonDay(first + i));
  const terms = Array.from({ length: 13 }, (_, i) => termDay(year, i));
  const hasTerm = (i: number): boolean =>
    terms.some((day) => day >= at(starts, i) && day < at(starts, i + 1));
  const leapAt = count === 13 ? starts.findIndex((_, i) => i < count && !hasTerm(i)) : -1;
  return starts.slice(0, count).map((start, i) => {
    const order = leapAt >= 0 && i >= leapAt ? i - 1 : i;
    return { start, month: ((10 + order) % 12) + 1, leap: i === leapAt };
  });
};

const isTet = ({ month, leap }: Month): boolean => month === 1 && !leap;

/** Layout of a lunar year by the Đại Thống method. */
export const datongYear = (year: number): LunarYear => {
  const months = [...monthsFrom(year - 1), ...monthsFrom(year)];
  const first = months.findIndex(isTet);
  const next = months.findIndex((month, i) => i > first && isTet(month));
  const starts = months.slice(first, next + 1).map(({ start }) => start);
  return {
    year,
    start: at(starts, 0),
    leap: months.slice(first, next).find(({ leap }) => leap)?.month ?? 0,
    lengths: starts.slice(1).map((start, i) => start - at(starts, i)),
  };
};
