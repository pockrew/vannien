// Precise ephemeris (astronomy-engine, VSOP87 + ELP) behind the `Sky` interface.
import { MakeTime, SearchMoonPhase, SunPosition } from "astronomy-engine";

import { type Sky, zoneAt, zoneOfDay } from "#src/ephemeris.ts";

const J2000 = 2451545;

/** Julian date of mean new moon `k` in Meeus' numbering (0 = 2000-01-06), as `Sky` counts. */
const meanNewMoon = (k: number): number => 2451550.09766 + 29.530588861 * k;

const newMoonDays = new Map<number, number>();

/** Precise sky in Vietnam calendar time (UTC+8 before 1968, UTC+7 since). Slow; for the table only. */
export const preciseSky: Sky = {
  newMoonDay: (k) => {
    const cached = newMoonDays.get(k);
    if (cached !== undefined) return cached;
    // The true new moon is within a day of the mean one; search a window around it.
    const moon = SearchMoonPhase(0, MakeTime(meanNewMoon(k) - J2000 - 3), 6);
    if (!moon) throw new Error(`New moon ${k} not found`);
    const jd = moon.ut + J2000;
    const day = Math.floor(jd + 0.5 + zoneAt(jd));
    newMoonDays.set(k, day);
    return day;
  },
  sunSection: (jdn, parts) => {
    const midnight = jdn - 0.5 - zoneOfDay(jdn);
    return Math.floor((SunPosition(MakeTime(midnight - J2000)).elon / 360) * parts);
  },
};
