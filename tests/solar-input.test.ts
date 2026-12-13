import { expect, test } from "bun:test";

import { toJd, toLunar } from "#src/convert.ts";

const TET_2026 = { year: 2026, month: 1, day: 1, leap: false };
const EVE_2026 = { year: 2025, month: 12, day: 29, leap: false };
const VN = { timeZone: "Asia/Ho_Chi_Minh" };
const LA = { timeZone: "America/Los_Angeles" };

test("an ISO string with an offset is an instant, read in the given zone", () => {
  // All the same instant: 03:00 on Feb 17 in Vietnam, still Feb 16 in Los Angeles.
  for (const text of [
    "2026-02-16T20:00:00Z",
    "2026-02-16T20:00:00.123Z",
    "2026-02-17T03:00:00+07:00",
    "2026-02-17T03:00+0700",
    "2026-02-16T15:00:00-05",
  ]) {
    expect(toLunar(text, VN)).toEqual(TET_2026);
    expect(toLunar(text, LA)).toEqual(EVE_2026);
  }
});

test("without a zone, an offset string reads like new Date(text) in the local zone", () => {
  const text = "2026-02-16T20:00:00Z";
  expect(toLunar(text)).toEqual(toLunar(new Date(text)));
});

test("a date or an offset-less date-time names its calendar day in every zone", () => {
  expect(toLunar("2026-02-17", LA)).toEqual(TET_2026);
  expect(toLunar("2026-02-17T23:30:00", LA)).toEqual(TET_2026);
  expect(toLunar("2026-02-17 00:15", VN)).toEqual(TET_2026);
});

test("rejects malformed or impossible strings instead of rolling them over", () => {
  for (const text of [
    "2026-02-30T10:00:00Z",
    "2026-02-17T24:00:00Z",
    "2026-02-17T10:60:00Z",
    "2026-02-17T10:00:00+24:00",
    "2026-2-17",
    "17/02/2026",
    "",
  ]) {
    expect(() => toLunar(text)).toThrow(RangeError);
  }
});

test("names the rejected day in the error", () => {
  expect(() => toLunar({ year: 2026, month: 2, day: 30 })).toThrow(
    'Invalid solar date: {"year":2026,"month":2,"day":30}',
  );
});

test("reads years before 1 in a time zone", () => {
  for (const year of [-100, 0, 1]) {
    const date = new Date(0);
    date.setUTCFullYear(year, 5, 1);
    date.setUTCHours(12);
    expect(toJd(date, { timeZone: "UTC" })).toBe(toJd({ year, month: 6, day: 1 }));
  }
});

test("reads solar strings laid out with the format option", () => {
  const tet = { year: 2026, month: 1, day: 1, leap: false };
  expect(toLunar("17/02/2026", { format: "DD/MM/YYYY" })).toEqual(tet);
  expect(toLunar("17-2-2026", { format: "D-M-YYYY" })).toEqual(tet);
  expect(toLunar("2026.02.17", { format: "YYYY.MM.DD" })).toEqual(tet);
  expect(toLunar("ngày 17 tháng 2 năm 2026", { format: "[ngày] D [tháng] M [năm] YYYY" })).toEqual(
    tet,
  );
  expect(toLunar("02/17/2026", { format: "MM/DD/YYYY" })).toEqual(tet);
  // The string names a day, so the time zone does not move it.
  expect(toLunar("17/02/2026", { format: "DD/MM/YYYY", timeZone: "America/Los_Angeles" })).toEqual(
    tet,
  );
});

test("the format option rejects bad formats, mismatches and impossible days", () => {
  expect(() => toLunar("17/02/2026", { format: "DD/MM/YY" })).toThrow(
    'Invalid solar format: "DD/MM/YY"',
  );
  expect(() => toLunar("17 Hai 2026", { format: "D MMMM YYYY" })).toThrow("Invalid solar format");
  expect(() => toLunar("2026-02-17", { format: "DD/MM/YYYY" })).toThrow(
    '"2026-02-17" does not match "DD/MM/YYYY"',
  );
  expect(() => toLunar("30/02/2026", { format: "DD/MM/YYYY" })).toThrow(
    'Invalid solar date: "30/02/2026"',
  );
  // Non-string inputs ignore the format.
  expect(toLunar({ year: 2026, month: 2, day: 17 }, { format: "DD/MM/YYYY" }).day).toBe(1);
});
