// Guide text of the docs page in both languages; code lines run at build time.
import type { Lang } from "../../site/i18n.ts";

type Text = Record<Lang, string>;

export const QUICK_START = [
  'toLunar("2026-02-17")',
  "toSolar({ year: 2026, month: 8, day: 15, leap: false })",
  "addMonths({ year: 2023, month: 2, day: 15, leap: false }, 1)",
  'dayCanChi("2026-02-17").name',
  'format(toLunar("2026-02-17"), "D/M [năm] CY")',
];

export const CHAIN_START = ['lunar("2026-02-17").add(1, "month").endOf("month").format()'];

export const DATES = [
  'const date = toLunar("2026-02-17");',
  "date",
  "addDays(date, 14)",
  'dayCanChi("2026-02-17").name',
  'toLunar("17/02/2026", { format: "DD/MM/YYYY" })',
];

export const RULES: { text: Text; code: string[] }[] = [
  {
    text: {
      en: "Adding months counts a leap month as a month.",
      vi: "Khi cộng tháng, tháng nhuận tính là một tháng.",
    },
    code: ["addMonths({ year: 2023, month: 2, day: 15, leap: false }, 1)"],
  },
  {
    text: {
      en: "Days clamp to the month length: day 30 becomes 29 in a 29-day month.",
      vi: "Ngày được giới hạn theo độ dài tháng: ngày 30 thành 29 nếu tháng thiếu.",
    },
    code: ["addMonths({ year: 2026, month: 1, day: 30, leap: false }, 1)"],
  },
  {
    text: {
      en: "Anniversaries fall in the regular month, even for a date in a leap month.",
      vi: "Ngày giỗ, sinh nhật âm luôn rơi vào tháng thường, kể cả khi ngày gốc ở tháng nhuận.",
    },
    code: ["anniversary({ year: 2023, month: 2, day: 10, leap: true }, 2026)"],
  },
  {
    text: {
      en: "23:00 already belongs to the next day's Tý hour.",
      vi: "Từ 23:00 đã là giờ Tý của ngày hôm sau.",
    },
    code: ['hourCanChi("2026-02-17", 0).name', 'hourCanChi("2026-02-17", 23).name'],
  },
  {
    text: {
      en: "Day stars follow the solar-term month (from Lập xuân), as traditional almanacs do.",
      vi: "Sao của ngày tính theo tháng tiết khí (từ Lập xuân), như lịch vạn niên truyền thống.",
    },
    code: ['dayStar("2026-02-17")'],
  },
];

/** Sample date of the format token table; a leap month, so every token has a value. */
export const TOKEN_SAMPLE = { year: 2023, month: 2, day: 5, leap: true };

export const TOKEN_ROWS: { token: string; text: Text }[] = [
  { token: "YYYY", text: { en: "Lunar year", vi: "Năm âm" } },
  { token: "MMMM", text: { en: "Month name, Giêng…Chạp", vi: "Tên tháng, Giêng…Chạp" } },
  { token: "MM", text: { en: "Month, two digits", vi: "Tháng, hai chữ số" } },
  { token: "M", text: { en: "Month", vi: "Tháng" } },
  { token: "DD", text: { en: "Day, two digits", vi: "Ngày, hai chữ số" } },
  { token: "D", text: { en: "Day", vi: "Ngày" } },
  { token: "L", text: { en: "Only in a leap month, else empty", vi: "Chỉ có ở tháng nhuận" } },
  { token: "CY", text: { en: "Stem-branch of the year", vi: "Can chi của năm" } },
  { token: "CM", text: { en: "Stem-branch of the month", vi: "Can chi của tháng" } },
  { token: "CD", text: { en: "Stem-branch of the day", vi: "Can chi của ngày" } },
  { token: "Z", text: { en: "Zodiac animal of the year", vi: "Con giáp của năm" } },
  { token: "[năm]", text: { en: "Literal text", vi: "Chữ giữ nguyên" } },
];

export const RANGE = ["useAstronomical()", 'toLunar("2300-02-01")'];
