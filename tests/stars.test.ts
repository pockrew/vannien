import { expect, test } from "bun:test";

import { jdFromSolar, solarFromJd } from "#src/jd.ts";
import { dayStar, luckyHours } from "#src/stars.ts";

// Giờ hoàng đạo by day branch (mod 6) as in traditional almanacs: 1 marks an auspicious hour, from Tý.
const ALMANAC_LUCKY_HOURS = [
  "110100101100",
  "001101001011",
  "110011010010",
  "101100110100",
  "001011001101",
  "010010110011",
];

test("giờ hoàng đạo match the almanac table for every day branch", () => {
  const tet = jdFromSolar(2026, 2, 17); // a Tuất day
  for (let i = 0; i < 12; i++) {
    const dayChi = (10 + i) % 12;
    const expected = [...(ALMANAC_LUCKY_HOURS[dayChi % 6] ?? "")].flatMap((flag, chi) =>
      flag === "1" ? [chi] : [],
    );
    expect(luckyHours(solarFromJd(tet + i)).map((slot) => slot.chi)).toEqual(expected);
  }
});

test("lists hour slots with can chi, clock hours and star", () => {
  const slot = luckyHours("2026-02-17")[0];
  expect(slot).toMatchObject({ name: "Nhâm Dần", start: 3, end: 5 });
  expect(slot?.star).toEqual({ index: 10, name: "Tư Mệnh", lucky: true });
});

test("day star follows the solar-term month, which turns at Lập xuân, not at Tết", () => {
  expect(dayStar("2026-02-03")).toEqual({ index: 10, name: "Tư Mệnh", lucky: true }); // Sửu month
  expect(dayStar("2026-02-04")).toEqual({ index: 9, name: "Huyền Vũ", lucky: false }); // Dần month
});
