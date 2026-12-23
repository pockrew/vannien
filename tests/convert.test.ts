import { expect, test } from "bun:test";

import { endOfYear } from "#src/calc.ts";
import { isValid, toDate, toLunar, toSolar } from "#src/convert.ts";

const TET_2026 = { year: 2026, month: 1, day: 1, leap: false };
const EVE_2026 = { year: 2025, month: 12, day: 29, leap: false };

test("uses Vietnam time (UTC+7): Tết dates that differ from the Chinese calendar", () => {
  expect(toLunar("2007-02-17")).toEqual({ year: 2007, month: 1, day: 1, leap: false });
  expect(toLunar("1985-01-21")).toEqual({ year: 1985, month: 1, day: 1, leap: false });
  expect(toLunar({ year: 2026, month: 2, day: 17 })).toEqual({
    year: 2026,
    month: 1,
    day: 1,
    leap: false,
  });
});

test("before 1968 follows the Chinese calendar (UTC+8): every day of 1900-1967 matches ICU", () => {
  const chinese = new Intl.DateTimeFormat("en-u-ca-chinese", {
    timeZone: "UTC",
    month: "numeric",
    day: "numeric",
  });
  const differing: string[] = [];
  for (let t = Date.UTC(1900, 1, 1); t < Date.UTC(1968, 0, 1); t += 86_400_000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const parts = chinese.formatToParts(t);
    const month = parts.find((part) => part.type === "month")?.value ?? "";
    const day = Number(parts.find((part) => part.type === "day")?.value);
    const ours = toLunar(iso);
    if (ours.month !== parseInt(month) || ours.day !== day || ours.leap !== /bis/.test(month))
      differing.push(iso);
  }
  expect(differing).toEqual([]);
});

test("1968 switches to UTC+7: Tết Mậu Thân on 29/1, as the North kept it", () => {
  expect(toLunar("1968-01-29")).toEqual({ year: 1968, month: 1, day: 1, leap: false });
});

test("reads a Date by its local calendar day, and toDate gives local midnight", () => {
  expect(toLunar(new Date(2026, 1, 17, 23, 59))).toEqual({
    year: 2026,
    month: 1,
    day: 1,
    leap: false,
  });
  expect(toDate({ year: 2026, month: 1, day: 1, leap: false })).toEqual(new Date(2026, 1, 17));
});

test("converts a leap-month date to its solar day", () => {
  expect(toSolar({ year: 2023, month: 2, day: 1, leap: true })).toEqual({
    year: 2023,
    month: 3,
    day: 22,
  });
});

test("rejects days that do not exist", () => {
  expect(() => toLunar("2026-02-30")).toThrow(RangeError);
  expect(() => toLunar(new Date(Number.NaN))).toThrow(RangeError);
  expect(isValid({ year: 2023, month: 3, day: 1, leap: true })).toBe(false); // 2023 repeats month 2
  expect(isValid({ year: 2026, month: 2, day: 30, leap: false })).toBe(false); // month 2 of 2026 has 29 days
  expect(isValid({ year: 2026, month: 2, day: 29, leap: false })).toBe(true);
});

test("reads an instant in the given time zone, whatever the runtime zone", () => {
  const instant = new Date("2026-02-16T20:00:00Z"); // 03:00 on Feb 17 in Vietnam, Feb 16 in Los Angeles
  expect(toLunar(instant, { timeZone: "Asia/Ho_Chi_Minh" })).toEqual(TET_2026);
  expect(toLunar(instant, { timeZone: "America/Los_Angeles" })).toEqual(EVE_2026);
  expect(() => toLunar(instant, { timeZone: "Mars/Olympus" })).toThrow(RangeError);
});

test("converts the last days of the table, which fall in the next solar year", () => {
  expect(toLunar("2200-01-01")).toEqual({ year: 2199, month: 11, day: 15, leap: false });
  const last = endOfYear({ year: 2199, month: 1, day: 1, leap: false });
  expect(toLunar(toSolar(last))).toEqual(last);
});
