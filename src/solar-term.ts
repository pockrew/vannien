import { toJd } from "./convert.ts";
import { sunSection } from "./ephemeris.ts";
import { jdFromSolar, solarFromJd } from "./jd.ts";
import { TERM_BASE, TERM_FIXES } from "./table.ts";
import type { DateInput, InputOptions, SolarDate } from "./types.ts";
import { at, integer, mod } from "./util.ts";

const TERMS = [
  "Xuân phân",
  "Thanh minh",
  "Cốc vũ",
  "Lập hạ",
  "Tiểu mãn",
  "Mang chủng",
  "Hạ chí",
  "Tiểu thử",
  "Đại thử",
  "Lập thu",
  "Xử thử",
  "Bạch lộ",
  "Thu phân",
  "Hàn lộ",
  "Sương giáng",
  "Lập đông",
  "Tiểu tuyết",
  "Đại tuyết",
  "Đông chí",
  "Tiểu hàn",
  "Đại hàn",
  "Lập xuân",
  "Vũ thủy",
  "Kinh trập",
];

/** One of the 24 solar terms (tiết khí). */
export interface SolarTerm {
  /** 0 = Xuân phân (March equinox), then every 15° of sun longitude. */
  index: number;
  /** Vietnamese name. */
  name: string;
}

let fixes: Map<number, number> | undefined;

/** Days (1800-2199) where the precise ephemeris corrects the Meeus term, decoded on first use. */
const termFixes = (): Map<number, number> => {
  fixes ??= new Map(
    Array.from({ length: TERM_FIXES.length / 5 }, (_, i): [number, number] => {
      const record = TERM_FIXES.slice(i * 5, i * 5 + 5);
      return [TERM_BASE + parseInt(record.slice(0, 4), 36), parseInt(record.slice(4), 36)];
    }),
  );
  return fixes;
};

/** Index of the term in effect at the end of a day (precise in 1800-2199). */
export const termIndex = (jd: number): number => termFixes().get(jd) ?? sunSection(jd + 1, 24);

/** Branch of the solar-term month (tiết lệnh) a day is in: Lập xuân opens Dần, every second term the next. */
export const termMonthChi = (jd: number): number =>
  mod(Math.floor((termIndex(jd) + 1) / 2) + 3, 12);

const term = (index: number): SolarTerm => ({ index, name: at(TERMS, index) });

/**
 * Solar term a day belongs to.
 * @throws RangeError when the day does not exist or is out of range
 */
export const solarTerm = (input: DateInput, options?: InputOptions): SolarTerm =>
  term(termIndex(toJd(input, options)));

/**
 * The 24 solar terms starting in a Gregorian year, with their first day.
 * @throws RangeError when the year is not an integer
 */
export const solarTerms = (year: number): (SolarTerm & { date: SolarDate })[] => {
  integer(year, "year");
  const out: (SolarTerm & { date: SolarDate })[] = [];
  let previous = termIndex(jdFromSolar(year, 1, 1) - 1);
  for (let jd = jdFromSolar(year, 1, 1); jd < jdFromSolar(year + 1, 1, 1); jd++) {
    const index = termIndex(jd);
    if (index !== previous) out.push({ ...term(index), date: solarFromJd(jd) });
    previous = index;
  }
  return out;
};
