// The table against calendars and dates written down at the time (docs/DECISIONS.md, Sources).
import { expect, test } from "bun:test";

import { leapMonth } from "#src/calc.ts";
import { dayCanChi } from "#src/canchi.ts";
import { toLunar, toSolar } from "#src/convert.ts";

const day = (year: number, month: number, date: number, leap = false): string => {
  const solar = toSolar({ year, month, day: date, leap });
  return [solar.year, solar.month, solar.day].map((n) => String(n).padStart(2, "0")).join("-");
};

test("1802-1812 follow the Vạn Toàn calendar: its four leap months", () => {
  const leaps = Array.from({ length: 11 }, (_, i) => [1802 + i, leapMonth(1802 + i)]);
  expect(leaps.filter(([, month]) => month)).toEqual([
    [1803, 1],
    [1805, 8],
    [1808, 6],
    [1811, 2],
  ]);
});

test("days of the Nguyễn annals, 1802-1807", () => {
  expect(day(1803, 1, 1, true)).toBe("1803-02-22");
  expect(day(1803, 9, 1)).toBe("1803-10-16");
  expect(dayCanChi({ year: 1802, month: 5, day: 1, leap: false }).name).toBe("Canh Ngọ");
  expect(dayCanChi({ year: 1804, month: 12, day: 25, leap: false }).name).toBe("Canh Thìn");
  // A solar eclipse, 1807-06-06.
  expect(day(1807, 5, 1)).toBe("1807-06-06");
  expect(dayCanChi({ year: 1807, month: 5, day: 1, leap: false }).name).toBe("Nhâm Dần");
});

test("1813-1911 months start on the printed day where the new moon is close to midnight", () => {
  expect([
    day(1813, 4, 1),
    day(1817, 9, 1),
    day(1820, 11, 1),
    day(1823, 4, 1),
    day(1841, 12, 1),
    day(1842, 10, 1),
    day(1849, 8, 1),
    day(1856, 11, 1),
    day(1861, 10, 1),
    day(1869, 4, 1),
    day(1880, 10, 1),
    day(1887, 3, 1),
    day(1906, 4, 1),
  ]).toEqual([
    "1813-05-01",
    "1817-10-11",
    "1820-12-06",
    "1823-05-11",
    "1842-01-11",
    "1842-11-03",
    "1849-09-17",
    "1856-11-28",
    "1861-11-03",
    "1869-05-12",
    "1880-11-03",
    "1887-03-25",
    "1906-04-24",
  ]);
});

test("before 1929 the day starts at Beijing mean time: Tết 1896 and 1916", () => {
  expect(day(1896, 1, 1)).toBe("1896-02-13");
  expect(day(1916, 1, 1)).toBe("1916-02-03");
});

test("month starts of 1900-1967 are those of the Chinese calendar at UTC+8, but for three", () => {
  const chinese = new Intl.DateTimeFormat("en-u-ca-chinese", {
    timeZone: "UTC",
    month: "numeric",
    day: "numeric",
  });
  const differing: string[] = [];
  for (let t = Date.UTC(1900, 1, 1); t < Date.UTC(1968, 0, 1); t += 86_400_000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const ours = toLunar(iso);
    if (ours.day !== 1) continue;
    const parts = chinese.formatToParts(t);
    const month = parts.find((part) => part.type === "month")?.value ?? "";
    const date = Number(parts.find((part) => part.type === "day")?.value);
    if (ours.month !== parseInt(month) || date !== 1 || ours.leap !== /bis/.test(month))
      differing.push(iso);
  }
  expect(differing).toEqual(["1914-11-17", "1916-02-03", "1920-11-10"]);
});
