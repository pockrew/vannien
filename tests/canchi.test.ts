import { expect, test } from "bun:test";

import { dayCanChi, hourCanChi, monthCanChi, yearCanChi, zodiac } from "#src/canchi.ts";

const TET_2026 = "2026-02-17";

test("names year, month and day can chi", () => {
  expect(yearCanChi(2026).name).toBe("Bính Ngọ");
  expect(zodiac(2026)).toBe("Ngựa");
  expect(monthCanChi(TET_2026).name).toBe("Canh Dần");
  expect(dayCanChi(TET_2026).name).toBe("Nhâm Tuất");
});

test("a leap month takes the can chi of its regular month", () => {
  const regular = monthCanChi({ year: 2023, month: 2, day: 1, leap: false });
  expect(monthCanChi({ year: 2023, month: 2, day: 1, leap: true })).toEqual(regular);
});

test("hour can chi follows the day stem, and 23:00 is the next day's Tý", () => {
  expect(hourCanChi(TET_2026, 0).name).toBe("Canh Tý"); // Nhâm day
  expect(hourCanChi(TET_2026, 13).name).toBe("Đinh Mùi");
  expect(hourCanChi(TET_2026, 23).name).toBe("Nhâm Tý"); // Quý day
});
