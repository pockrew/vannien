import { expect, test } from "bun:test";

import { ageOmens, type KimLau } from "#src/ages.ts";

// vtcnews.vn's table for 2026 (Bính Ngọ), birth years 1956-2002, read 2026-12-23.
const HOANG_OC = [
  1958, 1961, 1962, 1964, 1967, 1970, 1971, 1973, 1976, 1977, 1979, 1980, 1982, 1985, 1986, 1988,
  1989, 1991, 1994, 1995, 1997, 1998, 2000,
];
const KIM_LAU: Partial<Record<number, KimLau>> = {
  1956: "Lục súc",
  1958: "Tử",
  1961: "Thê",
  1963: "Thân",
  1965: "Lục súc",
  1967: "Tử",
  1970: "Thê",
  1972: "Thân",
  1974: "Lục súc",
  1976: "Tử",
  1979: "Thê",
  1981: "Thân",
  1983: "Lục súc",
  1985: "Tử",
  1988: "Thê",
  1990: "Thân",
  1992: "Lục súc",
  1994: "Tử",
  1997: "Thê",
  1999: "Thân",
  2001: "Lục súc",
};
const TAM_TAI = [1959, 1963, 1967, 1971, 1975, 1979, 1983, 1987, 1991, 1995, 1999];

test("2026 matches a published table for every birth year of 1957-2002", () => {
  for (let born = 1957; born <= 2002; born++) {
    const omens = ageOmens(born, 2026);
    expect([born, omens.kimLau]).toEqual([born, KIM_LAU[born] ?? null]);
    expect([born, !omens.hoangOc.lucky]).toEqual([born, HOANG_OC.includes(born)]);
    expect([born, omens.tamTai]).toEqual([born, TAM_TAI.includes(born)]);
  }
});

test("Hoang Ốc counts the tens then the units: 33 is Lục Hoang Ốc, 71 Nhì Nghi", () => {
  expect(ageOmens(1994, 2026).hoangOc).toEqual({ index: 6, name: "Lục Hoang Ốc", lucky: false });
  // The table marks 1956 (71) as Hoang Ốc; counting 70 as Nhất Cát, as for 10, gives Nhì Nghi.
  expect(ageOmens(1956, 2026).hoangOc.name).toBe("Nhì Nghi");
});

test("Tam Tai years follow the birth branch's tam hợp group", () => {
  expect(ageOmens(1984, 2026).tamTaiYears).toEqual(["Dần", "Mão", "Thìn"]);
  expect(ageOmens(1990, 2026).tamTaiYears).toEqual(["Thân", "Dậu", "Tuất"]);
});

test("a year before the birth year has no age", () => {
  expect(() => ageOmens(2000, 1999)).toThrow(RangeError);
});
