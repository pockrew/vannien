import { toJd, toLunar } from "./convert.ts";
import type { DateInput, InputOptions } from "./types.ts";
import { at, integer, mod, show } from "./util.ts";

export const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
export const CHI = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];
export const ZODIAC = [
  "Chuột",
  "Trâu",
  "Hổ",
  "Mèo",
  "Rồng",
  "Rắn",
  "Ngựa",
  "Dê",
  "Khỉ",
  "Gà",
  "Chó",
  "Lợn",
];

/** A sexagenary (can chi) pair: indexes into the 10 stems and 12 branches, plus its name. */
export interface CanChi {
  /** Stem index, 0 = Giáp. */
  can: number;
  /** Branch index, 0 = Tý. */
  chi: number;
  /** Vietnamese name, e.g. "Giáp Tý". */
  name: string;
}

const canChi = (can: number, chi: number): CanChi => ({
  can,
  chi,
  name: `${at(CAN, can)} ${at(CHI, chi)}`,
});

/**
 * Can chi of a lunar year, e.g. 2026 → Bính Ngọ.
 * @throws RangeError when the year is not an integer
 */
export const yearCanChi = (year: number): CanChi =>
  canChi(mod(integer(year, "year") + 6, 10), mod(year + 8, 12));

/**
 * Con giáp (zodiac animal) of a lunar year, e.g. 2026 → "Ngựa".
 * @throws RangeError when the year is not an integer
 */
export const zodiac = (year: number): string => at(ZODIAC, mod(integer(year, "year") + 8, 12));

/**
 * Can chi of a day's lunar month. A leap month takes the can chi of its regular month.
 * @throws RangeError when the day does not exist or is out of range
 */
export const monthCanChi = (input: DateInput, options?: InputOptions): CanChi => {
  const { year, month } = toLunar(input, options);
  return canChi(mod(year * 12 + month + 3, 10), mod(month + 1, 12));
};

/**
 * Can chi of a day.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayCanChi = (input: DateInput, options?: InputOptions): CanChi => {
  const jd = toJd(input, options);
  return canChi(mod(jd + 9, 10), mod(jd + 1, 12));
};

/**
 * Can chi of a clock hour (0-23). From 23:00 the hour is the Tý of the next day.
 * @throws RangeError when the hour or day is invalid
 */
export const hourCanChi = (input: DateInput, hour: number, options?: InputOptions): CanChi => {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new RangeError(`Invalid hour: ${show(hour)}`);
  }
  // 1. Each branch covers two hours, Tý from 23:00 to 01:00.
  const chi = Math.floor((hour + 1) / 2) % 12;
  const jd = toJd(input, options) + (hour === 23 ? 1 : 0);
  // 2. The day's stem fixes the stem of its Tý hour (Ngũ Thử Độn); later hours follow on.
  return canChi(mod((jd - 1) * 2 + chi, 10), chi);
};
