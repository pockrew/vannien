import { dayCanChi, monthCanChi, yearCanChi, zodiac } from "./canchi.ts";
import { locate } from "./convert.ts";
import type { LunarDate } from "./types.ts";
import { isToken, type Token, TOKENS } from "./template.ts";
import { at } from "./util.ts";

/** Traditional month names, Giêng (1) to Chạp (12). */
export const MONTH_NAMES = [
  "Giêng",
  "Hai",
  "Ba",
  "Tư",
  "Năm",
  "Sáu",
  "Bảy",
  "Tám",
  "Chín",
  "Mười",
  "Một",
  "Chạp",
];

const pad = (value: number): string => String(value).padStart(2, "0");

const TOKEN_VALUES: Record<Token, (date: LunarDate) => string> = {
  YYYY: (date) => String(date.year),
  MMMM: (date) => at(MONTH_NAMES, date.month - 1),
  MM: (date) => pad(date.month),
  M: (date) => String(date.month),
  DD: (date) => pad(date.day),
  D: (date) => String(date.day),
  CY: (date) => yearCanChi(date.year).name,
  CM: (date) => monthCanChi(date).name,
  CD: (date) => dayCanChi(date).name,
  L: (date) => (date.leap ? "nhuận" : ""),
  Z: (date) => zodiac(date.year),
};

/**
 * Formats a lunar date. Tokens: `YYYY`, `MMMM` (Giêng…Chạp), `MM`, `M`, `DD`, `D`,
 * `CY`/`CM`/`CD` (can chi of year/month/day), `L` ("nhuận" in a leap month), `Z` (con giáp).
 * Text in `[...]` is kept as is. A space before `L` is dropped when the month is not leap.
 * @throws RangeError when the date does not exist or is out of range
 */
export const format = (date: LunarDate, template = "DD/MM/YYYY"): string => {
  locate(date);
  return template.replace(TOKENS, (match: string, literal?: string) => {
    if (literal !== undefined) return literal;
    const token = match.trimStart();
    if (!isToken(token)) return match;
    // An empty value drops its leading space too: "D/M L/YYYY" gives "15/3/2023".
    const value = TOKEN_VALUES[token](date);
    return value && match.slice(0, match.length - token.length) + value;
  });
};
