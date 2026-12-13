import { type CanChi, hourCanChi } from "./canchi.ts";
import { toJd } from "./convert.ts";
import { solarTerm } from "./solar-term.ts";
import type { DateInput, InputOptions } from "./types.ts";
import { at, mod } from "./util.ts";

// The 12 stars (thập nhị trực tinh) in cycle order; the bit mask marks the six hoàng đạo ones.
const STARS = [
  "Thanh Long",
  "Minh Đường",
  "Thiên Hình",
  "Chu Tước",
  "Kim Quỹ",
  "Thiên Đức",
  "Bạch Hổ",
  "Ngọc Đường",
  "Thiên Lao",
  "Huyền Vũ",
  "Tư Mệnh",
  "Câu Trận",
];
const LUCKY_MASK = 0b010010110011;

/** One of the 12 stars ruling a day or hour. */
export interface Star {
  /** Cycle position, 0 = Thanh Long. */
  index: number;
  name: string;
  /** True for hoàng đạo (auspicious), false for hắc đạo. */
  lucky: boolean;
}

/** A two-hour slot of the day: its can chi, clock hours `start`-`end` and ruling star. */
export type HourSlot = CanChi & { start: number; end: number; star: Star };

/**
 * Star on branch `chi` when the cycle is set by branch `anchor` (the month for days, the day
 * for hours): anchors Dần/Thân put Thanh Long on Tý, each next anchor pair moves it two branches.
 */
const starOf = (anchor: number, chi: number): Star => {
  const index = mod(chi - 2 * mod(anchor - 2, 6), 12);
  return { index, name: at(STARS, index), lucky: ((LUCKY_MASK >> index) & 1) === 1 };
};

/**
 * Star of a day: hoàng đạo or hắc đạo. The month is the solar-term month (tiết lệnh,
 * starting at Lập xuân), as in the traditional almanac, not the lunar month.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayStar = (input: DateInput, options?: InputOptions): Star => {
  // Lập xuân (term 21) opens the Dần month; every second term opens the next branch.
  const monthChi = mod(Math.floor((solarTerm(input, options).index + 1) / 2) + 3, 12);
  return starOf(monthChi, mod(toJd(input, options) + 1, 12));
};

/**
 * Giờ hoàng đạo: the six auspicious two-hour slots of a day.
 * @throws RangeError when the day does not exist or is out of range
 */
export const luckyHours = (input: DateInput, options?: InputOptions): HourSlot[] => {
  const dayChi = mod(toJd(input, options) + 1, 12);
  return Array.from({ length: 12 }, (_, chi) => {
    const start = (chi * 2 + 23) % 24;
    return {
      ...hourCanChi(input, chi * 2, options),
      start,
      end: (start + 2) % 24,
      star: starOf(dayChi, chi),
    };
  }).filter((slot) => slot.star.lucky);
};
