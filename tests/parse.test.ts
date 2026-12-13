import { expect, test } from "bun:test";

import { format } from "#src/format.ts";
import { parse } from "#src/parse.ts";

const LEAP = { year: 2023, month: 2, day: 15, leap: true };
const REGULAR = { year: 2023, month: 2, day: 15, leap: false };

test("reads back what format writes", () => {
  for (const template of [
    "DD/MM/YYYY",
    "D/M L/YYYY",
    "[ngày] D [tháng] MMMM L [năm] YYYY (CY, Z)",
  ]) {
    expect(parse(format(REGULAR, template), template)).toEqual(REGULAR);
  }
  expect(parse(format(LEAP, "D/M L/YYYY"), "D/M L/YYYY")).toEqual(LEAP);
});

test("is lenient on case and spacing, and L is optional", () => {
  expect(parse("15/2 NHUẬN/2023", "D/M L/YYYY")).toEqual(LEAP);
  expect(parse("15/2/2023", "D/M L/YYYY")).toEqual(REGULAR);
  expect(parse(" ngày 1 tháng giêng năm 2026 ", "[ngày] D [tháng] MMMM [năm] YYYY")).toEqual({
    year: 2026,
    month: 1,
    day: 1,
    leap: false,
  });
});

test("rejects text that does not match or a date that does not exist", () => {
  expect(() => parse("15-02-2023")).toThrow(RangeError);
  expect(() => parse("15/2 nhuận/2024", "D/M L/YYYY")).toThrow(RangeError); // 2024 has no leap month
  expect(() => parse("15/02")).toThrow(RangeError);
});

test("reads decomposed (NFD) Vietnamese", () => {
  expect(parse("15 Hai nhuận 2023".normalize("NFD"), "D MMMM L YYYY")).toEqual(LEAP);
  expect(parse("1 GIÊNG 2026".normalize("NFD"), "D MMMM YYYY").month).toBe(1);
});

test("rejects quickly on long or adversarial text", () => {
  const start = performance.now();
  for (const template of ["Z Z Z Z.", "CY CM CD.", "YYYY YYYY YYYY."]) {
    for (const text of ["a".repeat(200), "1".repeat(200), "a ".repeat(100), "x".repeat(1e5)]) {
      expect(() => parse(text, template)).toThrow(RangeError);
    }
  }
  expect(performance.now() - start).toBeLessThan(100);
  expect(() => parse("x".repeat(1e5))).toThrow(`"${"x".repeat(50)}…" does not match "DD/MM/YYYY"`);
});

test("can chi and con giáp must be real names", () => {
  expect(parse("1/1/2026 bính ngọ", "D/M/YYYY CY")).toEqual({
    year: 2026,
    month: 1,
    day: 1,
    leap: false,
  });
  expect(() => parse("1/1/2026 Foo Bar", "D/M/YYYY CY")).toThrow(RangeError);
});
