import { expect, test } from "bun:test";

import { clashingAges, dayActivities, dayTaboos, nextGoodDay } from "#src/almanac.ts";
import { differenceInDays, toLunar, yearCanChi } from "#src/index.ts";

const FROM = toLunar("2026-12-23");

test("finds the first day Hiệp Kỷ marks nên and not kiêng, skipping kỵ days", () => {
  for (const activity of ["Cưới gả", "Động thổ", "Khai trương", "An táng", "嫁娶"]) {
    const day = nextGoodDay(activity, FROM);
    expect(day).not.toBeNull();
    if (!day) continue;
    const note = dayActivities(day).notes.find((n) => n.name === activity || n.han === activity);
    expect([activity, note?.suitable, note?.avoid, dayTaboos(day)]).toEqual([
      activity,
      true,
      false,
      [],
    ]);
    // Nothing earlier qualifies.
    for (let i = 0; i < differenceInDays(day, FROM); i++) {
      const earlier = nextGoodDay(activity, FROM, { within: i + 1 });
      expect(earlier).toBeNull();
    }
  }
});

test("a birth year skips the days kỵ that age; taboo days can be kept", () => {
  for (let born = 1960; born < 1972; born++) {
    const day = nextGoodDay("Cưới gả", FROM, { birthYear: born });
    const age = yearCanChi(born).name;
    expect([born, day && clashingAges(day).some((a) => a.name === age)]).toEqual([born, false]);
  }
  const any = nextGoodDay("Cưới gả", FROM, { skipTaboos: false });
  const plain = nextGoodDay("Cưới gả", FROM);
  expect(any && plain && differenceInDays(plain, any)).toBeGreaterThanOrEqual(0);
});

test("rejects an unknown activity or a search window outside 1-3660", () => {
  expect(() => nextGoodDay("Đi chợ", FROM)).toThrow(RangeError);
  for (const within of [0, 3661, 1.5]) {
    expect(() => nextGoodDay("Cưới gả", FROM, { within })).toThrow(RangeError);
  }
});
