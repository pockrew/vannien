import { CAN, CHI, ZODIAC } from "./canchi.ts";
import { toLunar } from "./convert.ts";
import { MONTH_NAMES } from "./format.ts";
import { type Patterns, readTemplate } from "./template.ts";
import type { LunarDate } from "./types.ts";

const words = (list: readonly string[]): string => list.join("|");

let patterns: Patterns | undefined;

/** Token patterns, built on first use so bundles that never parse drop the names. */
const lunarPatterns = (): Patterns => {
  const canChi = `(?:${words(CAN)})\\s+(?:${words(CHI)})`;
  patterns ??= {
    YYYY: "\\d{1,4}",
    MMMM: words(MONTH_NAMES),
    MM: "\\d{1,2}",
    M: "\\d{1,2}",
    DD: "\\d{1,2}",
    D: "\\d{1,2}",
    L: "(?:nhuận)?",
    CY: canChi,
    CM: canChi,
    CD: canChi,
    Z: words(ZODIAC),
  };
  return patterns;
};

const monthNumber = (name: string): number =>
  MONTH_NAMES.findIndex((month) => month.toLowerCase() === name.toLowerCase()) + 1;

/**
 * Parses a lunar date written with the `format` tokens; case and spacing are lenient, and
 * `L` may be absent. Can chi and con giáp tokens must be real names but are not checked against
 * the date. Text over 200 characters is rejected.
 * @throws RangeError when the text does not match the template or the date does not exist
 */
export const parse = (text: string, template = "DD/MM/YYYY"): LunarDate => {
  const date: LunarDate = { year: Number.NaN, month: Number.NaN, day: Number.NaN, leap: false };
  for (const [token, value] of readTemplate(text, template, lunarPatterns())) {
    if (token === "YYYY") date.year = Number(value);
    else if (token === "MM" || token === "M") date.month = Number(value);
    else if (token === "MMMM") date.month = monthNumber(value);
    else if (token === "DD" || token === "D") date.day = Number(value);
    else if (token === "L") date.leap = value !== "";
  }
  return toLunar(date);
};
