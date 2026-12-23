import { CHI } from "./canchi.ts";
import { at, integer, mod } from "./util.ts";

// Hạn tuổi for building a house or marrying: Vietnamese folk customs, not in Hiệp Kỷ. Rules as
// Vietnamese almanacs state them (vtcnews.vn, dienmayxanh.com, chogia.vn, read 2026-12-23).

/** Kim Lâu: who it is said to harm. */
export type KimLau = "Thân" | "Thê" | "Tử" | "Lục súc";

/** One of the six cung of Hoang Ốc. */
export interface HoangOc {
  /** 1-6. */
  index: number;
  /** e.g. "Tam Địa Sát". */
  name: string;
  /** Nhất Cát, Nhì Nghi, Tứ Tấn Tài. */
  lucky: boolean;
}

/** Hạn of an age in a lunar year. */
export interface AgeOmens {
  /** Tuổi mụ: the lunar year minus the birth year, plus one. */
  age: number;
  /** Kim Lâu, or null: tuổi mụ divided by 9 leaves 1, 3, 6 or 8. */
  kimLau: KimLau | null;
  /** The age's cung of Hoang Ốc. */
  hoangOc: HoangOc;
  /** The three Tam Tai years of the birth year's branch, e.g. ["Dần", "Mão", "Thìn"]. */
  tamTaiYears: string[];
  /** Whether `year` is one of them. */
  tamTai: boolean;
}

const KIM_LAU: Partial<Record<number, KimLau>> = { 1: "Thân", 3: "Thê", 6: "Tử", 8: "Lục súc" };
const HOANG_OC = [
  "Nhất Cát",
  "Nhì Nghi",
  "Tam Địa Sát",
  "Tứ Tấn Tài",
  "Ngũ Thọ Tử",
  "Lục Hoang Ốc",
];
const HOANG_OC_LUCKY = [true, true, false, true, false, false];
// First Tam Tai branch by the birth branch's tam hợp group (branch % 4): Thân Tý Thìn → Dần,
// Tỵ Dậu Sửu → Hợi, Dần Ngọ Tuất → Thân, Hợi Mão Mùi → Tỵ.
const TAM_TAI_FROM = [2, 11, 8, 5];

/**
 * Kim Lâu, Hoang Ốc and Tam Tai of someone born in lunar year `birthYear`, in lunar year `year`.
 * Folk customs for building a house (the owner's age) and marrying (Kim Lâu, the bride's age).
 * @throws RangeError when a year is not an integer or `year` is before `birthYear`
 */
export const ageOmens = (birthYear: number, year: number): AgeOmens => {
  const age = integer(year, "year") - integer(birthYear, "birth year") + 1;
  if (age < 1) throw new RangeError(`Year ${year} is before the birth year ${birthYear}`);
  // Hoang Ốc: tens start at cung 1 (10), 2 (20)…, then count on by the units (33 → cung 6).
  const cung = mod(Math.floor(age / 10) + (age % 10) - 1, 6);
  const first = at(TAM_TAI_FROM, mod(birthYear - 4, 12) % 4);
  const tamTai = [0, 1, 2].map((i) => mod(first + i, 12));
  return {
    age,
    kimLau: KIM_LAU[age % 9] ?? null,
    hoangOc: { index: cung + 1, name: at(HOANG_OC, cung), lucky: at(HOANG_OC_LUCKY, cung) },
    tamTaiYears: tamTai.map((chi) => at(CHI, chi)),
    tamTai: tamTai.includes(mod(year - 4, 12)),
  };
};
