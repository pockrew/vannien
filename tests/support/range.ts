import { fromJd, toJd } from "#src/convert.ts";
import { solarFromJd } from "#src/jd.ts";
import type { SolarDate } from "#src/types.ts";

/** Solar dates from `from` (inclusive) to `to` (exclusive) day numbers, every `step` days. */
export const solarRange = (from: number, to: number, step = 1): SolarDate[] =>
  Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => solarFromJd(from + i * step));

/** Our lunar dates for the days, as `d/m[n]/y`; throws if one does not convert back. */
export const ourRange = (days: SolarDate[]): string[] =>
  days.map((solar) => {
    const jd = toJd(solar);
    const lunar = fromJd(jd);
    if (toJd(lunar) !== jd) throw new Error(`Round trip failed for ${JSON.stringify(solar)}`);
    return `${lunar.day}/${lunar.month}${lunar.leap ? "n" : ""}/${lunar.year}`;
  });
