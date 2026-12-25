// Troubleshooting entries: one per error message, plus results that look wrong. Library code in
// `fails` and `fix` runs at build time; the build checks that `fails` throws `message`.
import type { Lang } from "../../site/i18n.ts";

type Text = Record<Lang, string>;

export type IssueGroup = "setup" | "runtime" | "wrong";

export interface Issue {
  id: string;
  group: IssueGroup;
  /** The message users see (`…` = varying part); for "wrong" entries, a short description. */
  title: Text | string;
  cause: Text;
  /** Library code that shows the problem. */
  fails?: string[];
  /** Regex source matching the message, when `title` is too loose (default: `title` with `…` as any text). */
  pattern?: string;
  /** Message shown for `fails` when it differs by engine or build; the build only checks a throw. */
  shown?: string;
  fix: Text;
  /** Fixed library code, run at build time. */
  fixCode?: string[];
  /** Code that cannot run here (config, CommonJS), shown as is. */
  block?: string;
}

export const ISSUES: Issue[] = [
  // 1. Installing and importing.
  {
    id: "ts-cannot-find-module",
    group: "setup",
    title: "Cannot find module '@pockrew/vannien' or its corresponding type declarations.",
    cause: {
      en: "TypeScript resolves packages the old Node 10 way (`moduleResolution` is `node`/`node10`, or `module` is `commonjs`), which ignores the `exports` field this package uses.",
      vi: "TypeScript đang tìm package theo kiểu Node 10 cũ (`moduleResolution` là `node`/`node10`, hoặc `module` là `commonjs`), cách này bỏ qua trường `exports` mà package dùng.",
    },
    fix: {
      en: "Use `bundler` resolution with a bundler (Vite, Next.js, webpack, esbuild), or `nodenext` for plain Node.",
      vi: "Dùng `bundler` khi có bundler (Vite, Next.js, webpack, esbuild), hoặc `nodenext` khi chạy Node trực tiếp.",
    },
    block: `// tsconfig.json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler" // plain Node: "module": "nodenext", "moduleResolution": "nodenext"
  }
}`,
  },
  {
    id: "require-esm",
    group: "setup",
    title: "Error [ERR_REQUIRE_ESM]: require() of ES Module … not supported.",
    cause: {
      en: "The package is ESM only. Node.js before 20.19 (or 22.0–22.11) cannot `require()` an ES module.",
      vi: "Package chỉ có ESM. Node.js trước 20.19 (hoặc 22.0–22.11) không `require()` được ES module.",
    },
    fix: {
      en: 'Use `import` (an `.mjs` file or `"type": "module"`), load it with `import()` from CommonJS, or upgrade Node.js to 20.19+ / 22.12+ where `require()` works.',
      vi: 'Dùng `import` (file `.mjs` hoặc `"type": "module"`), nạp bằng `import()` trong CommonJS, hoặc nâng Node.js lên 20.19+ / 22.12+ để `require()` chạy được.',
    },
    block: `// CommonJS
import("@pockrew/vannien").then(({ toLunar }) => {
  console.log(toLunar("2026-02-17"));
});`,
  },
  {
    id: "jest-esm",
    group: "setup",
    title: "Must use import to load ES Module (Jest)",
    cause: {
      en: "Jest runs tests as CommonJS and does not transform `node_modules`. Older Jest versions say `SyntaxError: Cannot use import statement outside a module` instead.",
      vi: "Jest chạy test dưới dạng CommonJS và không biên dịch `node_modules`. Jest bản cũ báo `SyntaxError: Cannot use import statement outside a module`.",
    },
    fix: {
      en: "Let Jest transform this package (needs a Babel config with `@babel/preset-env`), run Jest 30 on Node.js 24.9+, or use Vitest.",
      vi: "Cho Jest biên dịch package này (cần cấu hình Babel với `@babel/preset-env`), chạy Jest 30 trên Node.js 24.9+, hoặc dùng Vitest.",
    },
    block: `// jest.config.js
module.exports = {
  transformIgnorePatterns: ["/node_modules/(?!@pockrew/vannien/)"],
};`,
  },

  // 2. Errors the library throws.
  {
    id: "invalid-solar-date",
    group: "runtime",
    title: "RangeError: Invalid solar date: …",
    cause: {
      en: "The solar day does not exist (`2026-02-30`) or is not in an accepted form. Accepted: `YYYY-MM-DD` (optionally with time and offset), a valid `Date`, `{ year, month, day }`, or a string in the layout given by `format`. Timestamps are not accepted. `undefined` or `null` usually means a missing field from an API or form.",
      vi: "Ngày dương không tồn tại (`2026-02-30`) hoặc sai dạng. Nhận: `YYYY-MM-DD` (có thể kèm giờ và offset), `Date` hợp lệ, `{ year, month, day }`, hoặc chuỗi theo bố cục trong `format`. Không nhận timestamp. `undefined` hoặc `null` thường do thiếu trường từ API hoặc form.",
    },
    fails: ['toLunar("17/02/2026")'],
    fix: {
      en: "Pass one of the accepted forms, or name the layout with `format`; wrap a timestamp in a `Date`.",
      vi: "Truyền một trong các dạng được nhận, hoặc khai báo bố cục bằng `format`; timestamp thì bọc trong `Date`.",
    },
    fixCode: [
      'toLunar("17/02/2026", { format: "DD/MM/YYYY" })',
      'toLunar("2026-02-17")',
      "toLunar({ year: 2026, month: 2, day: 17 })",
      'toLunar(new Date(1771286400000), { timeZone: "Asia/Ho_Chi_Minh" })',
    ],
  },
  {
    id: "invalid-lunar-date",
    group: "runtime",
    title: "RangeError: Invalid lunar date: …",
    cause: {
      en: "Either that lunar day does not exist (day 30 of a 29-day month, `leap: true` in a year without that leap month, a month outside 1–12), or the function got something that is not a lunar date: a solar string, a `Date`, or an object without `leap`. Month lengths and leap months change every year.",
      vi: "Ngày âm đó không tồn tại (ngày 30 của tháng thiếu, `leap: true` trong năm không nhuận tháng đó, tháng ngoài 1–12), hoặc hàm nhận thứ không phải ngày âm: chuỗi ngày dương, `Date`, hay object thiếu `leap`. Độ dài tháng và tháng nhuận thay đổi theo từng năm.",
    },
    fails: [
      "toSolar({ year: 2026, month: 2, day: 30, leap: false })",
      'addMonths("2026-02-17", 1)',
    ],
    fix: {
      en: "Convert solar input with `toLunar` first. Check user input with `isValid`; read the month length with `daysInMonth` and the leap month with `leapMonth`.",
      vi: "Chuyển ngày dương bằng `toLunar` trước. Kiểm tra dữ liệu người dùng bằng `isValid`; xem độ dài tháng bằng `daysInMonth` và tháng nhuận bằng `leapMonth`.",
    },
    fixCode: [
      'addMonths(toLunar("2026-02-17"), 1)',
      "const date = { year: 2026, month: 2, day: 30, leap: false };",
      "isValid(date)",
      "daysInMonth({ ...date, day: 1 })",
    ],
  },
  {
    id: "year-out-of-range",
    group: "runtime",
    title: "RangeError: Lunar year … is outside 1800-2199; call useAstronomical() …",
    pattern: "^RangeError: Lunar year -?\\d+ is outside",
    cause: {
      en: "The built-in table covers lunar years 1800–2199; with `useAstronomical()` the limit is 1–9999 (`Lunar year 10000 is outside 1-9999`).",
      vi: "Bảng có sẵn chỉ gồm năm âm 1800–2199; khi bật `useAstronomical()` giới hạn là 1–9999 (`Lunar year 10000 is outside 1-9999`).",
    },
    fails: ['toLunar("2300-02-01")'],
    fix: {
      en: "Turn on the astronomical fallback once, at startup. It is slower and less precise than the table.",
      vi: "Bật thuật toán thiên văn một lần khi khởi động. Cách này chậm hơn và kém chính xác hơn bảng.",
    },
    fixCode: ["useAstronomical()", 'toLunar("2300-02-01")'],
  },
  {
    id: "invalid-number",
    group: "runtime",
    title: "RangeError: Invalid amount: … (or year, birth year, within, Julian day)",
    pattern: "^RangeError: Invalid (amount|year|birth year|within|Julian day): ",
    cause: {
      en: 'A whole number was expected but the value was a fraction (often from a division), `NaN`, `Infinity`, or a number in a string (`"2026"` from a form or URL).',
      vi: 'Cần số nguyên nhưng giá trị là số lẻ (thường do phép chia), `NaN`, `Infinity`, hoặc số dạng chuỗi (`"2026"` từ form hoặc URL).',
    },
    fails: ['addDays(toLunar("2026-02-17"), 1.5)', 'leapMonth("2026")'],
    fix: {
      en: "Round with `Math.trunc` or `Math.round`; convert strings with `Number`.",
      vi: "Làm tròn bằng `Math.trunc` hoặc `Math.round`; đổi chuỗi bằng `Number`.",
    },
    fixCode: ['addDays(toLunar("2026-02-17"), Math.round(1.5))', 'leapMonth(Number("2026"))'],
  },
  {
    id: "does-not-match",
    group: "runtime",
    title: 'RangeError: "…" does not match "…"',
    cause: {
      en: "The text does not follow its template: the one given to `parse` (lunar dates, `DD/MM/YYYY` by default) or the `format` option of a solar input. Text over 200 characters never matches. `parse` does not read ISO solar dates.",
      vi: "Chuỗi không khớp mẫu: mẫu truyền cho `parse` (ngày âm, mặc định `DD/MM/YYYY`) hoặc tùy chọn `format` của ngày dương. Chuỗi dài quá 200 ký tự không bao giờ khớp. `parse` không đọc ngày dương dạng ISO.",
    },
    fails: ['parse("2026-02-17")'],
    fix: {
      en: "Use `toLunar` for solar dates; give `parse` the template the text is written in.",
      vi: "Dùng `toLunar` cho ngày dương; truyền cho `parse` đúng mẫu của chuỗi.",
    },
    fixCode: ['toLunar("2026-02-17")', 'parse("1/1/2026", "D/M/YYYY")'],
  },
  {
    id: "invalid-solar-format",
    group: "runtime",
    title: "RangeError: Invalid solar format: …",
    cause: {
      en: "The `format` option needs one year (`YYYY`), month (`MM`, `M`) and day (`DD`, `D`) token, and only those plus `[text]`. Two-digit years and lunar tokens (`MMMM`, `L`, can chi) are not accepted.",
      vi: "Tùy chọn `format` cần đúng một token năm (`YYYY`), tháng (`MM`, `M`) và ngày (`DD`, `D`), ngoài ra chỉ có `[text]`. Không nhận năm hai chữ số và token âm lịch (`MMMM`, `L`, can chi).",
    },
    fails: ['toLunar("17/02/26", { format: "DD/MM/YY" })'],
    fix: {
      en: "Write the year with four digits; read lunar text with `parse`.",
      vi: "Viết năm đủ bốn chữ số; chuỗi ngày âm thì đọc bằng `parse`.",
    },
    fixCode: ['toLunar("17/02/2026", { format: "DD/MM/YYYY" })'],
  },
  {
    id: "invalid-time-zone",
    group: "runtime",
    title: "RangeError: Invalid time zone specified: …",
    cause: {
      en: "`timeZone` must be an IANA zone. `Asia/Hanoi`, `ICT` and `GMT+7` are not. Safari and Bun say `invalid time zone`.",
      vi: "`timeZone` phải là múi giờ IANA. `Asia/Hanoi`, `ICT` và `GMT+7` đều không phải. Safari và Bun báo `invalid time zone`.",
    },
    fails: ['toLunar("2026-02-16T20:00:00Z", { timeZone: "Asia/Hanoi" })'],
    shown: "RangeError: Invalid time zone specified: Asia/Hanoi",
    fix: {
      en: "Vietnam is `Asia/Ho_Chi_Minh`. A fixed offset is `+07:00`, or `Etc/GMT-7` (the sign is inverted).",
      vi: "Việt Nam là `Asia/Ho_Chi_Minh`. Offset cố định là `+07:00`, hoặc `Etc/GMT-7` (dấu bị đảo ngược).",
    },
    fixCode: ['toLunar("2026-02-16T20:00:00Z", { timeZone: "Asia/Ho_Chi_Minh" })'],
  },
  {
    id: "invalid-hour",
    group: "runtime",
    title: "RangeError: Invalid hour: …",
    cause: {
      en: "`hourCanChi` takes a clock hour, a whole number from 0 to 23, not a branch index.",
      vi: "`hourCanChi` nhận giờ đồng hồ, số nguyên từ 0 đến 23, không phải chỉ số địa chi.",
    },
    fails: ['hourCanChi("2026-02-17", 24)'],
    fix: {
      en: "Pass 0–23, e.g. `new Date().getHours()`. 23:00 already counts as the next day's Tý hour.",
      vi: "Truyền 0–23, ví dụ `new Date().getHours()`. 23:00 đã tính là giờ Tý của ngày hôm sau.",
    },
    fixCode: ['hourCanChi("2026-02-17", 0).name'],
  },
  {
    id: "invalid-can-chi",
    group: "runtime",
    title: "RangeError: Invalid can chi: …",
    cause: {
      en: "`soundElement` takes a `CanChi` object (`can` 0–9, `chi` 0–11, both even or both odd), not a name string.",
      vi: "`soundElement` nhận object `CanChi` (`can` 0–9, `chi` 0–11, cùng chẵn hoặc cùng lẻ), không nhận chuỗi tên.",
    },
    fails: ['soundElement("Giáp Tý")'],
    fix: {
      en: "Pass the result of `yearCanChi`, `monthCanChi`, `dayCanChi` or `hourCanChi`.",
      vi: "Truyền kết quả của `yearCanChi`, `monthCanChi`, `dayCanChi` hoặc `hourCanChi`.",
    },
    fixCode: ["soundElement(yearCanChi(1990)).name"],
  },
  {
    id: "unknown-activity",
    group: "runtime",
    title: "RangeError: Unknown activity: …",
    cause: {
      en: "`nextGoodDay` got a name that is not one of the book's 37 activities. The spelling must match, including capitals and accents.",
      vi: "`nextGoodDay` nhận tên không thuộc 37 việc trong sách. Tên phải viết đúng, kể cả chữ hoa và dấu.",
    },
    fails: ['nextGoodDay("Đám cưới", "2026-12-23")'],
    fix: {
      en: "Take the name from `dayActivities`, whose `notes` list all 37.",
      vi: "Lấy tên từ `dayActivities`: `notes` liệt kê đủ 37 việc.",
    },
    fixCode: [
      'dayActivities("2026-12-23").notes.slice(0, 5).map((note) => note.name)',
      'nextGoodDay("Cưới gả", "2026-12-23")',
    ],
  },
  {
    id: "search-window",
    group: "runtime",
    title: "RangeError: within must be 1-3660, not …",
    cause: {
      en: "`nextGoodDay` looks through at most 3660 days (about ten years) in one call.",
      vi: "Mỗi lần gọi, `nextGoodDay` chỉ tìm tối đa 3660 ngày (khoảng mười năm).",
    },
    fails: ['nextGoodDay("Cưới gả", "2026-12-23", { within: 5000 })'],
    fix: {
      en: "Pass a smaller `within`; to go on, call again from the day after the last one searched.",
      vi: "Truyền `within` nhỏ hơn; muốn tìm tiếp thì gọi lại từ ngày kế sau ngày cuối đã tìm.",
    },
    fixCode: ['nextGoodDay("Cưới gả", "2026-12-23", { within: 366 })'],
  },
  {
    id: "year-before-birth",
    group: "runtime",
    title: "RangeError: Year … is before the birth year …",
    cause: {
      en: "`ageOmens` takes the birth year first, then the year to look at.",
      vi: "`ageOmens` nhận năm sinh trước, năm cần xem sau.",
    },
    fails: ["ageOmens(2026, 1988)"],
    fix: {
      en: "Swap the two arguments. Both are lunar years, so someone born before Tết counts in the year before.",
      vi: "Đổi chỗ hai tham số. Cả hai đều là năm âm, nên người sinh trước Tết tính vào năm trước.",
    },
    fixCode: ["ageOmens(1988, 2026).age"],
  },
  {
    id: "invalid-unit",
    group: "runtime",
    title: 'RangeError: Invalid unit: "…"',
    cause: {
      en: '`add`, `subtract`, `diff`, `startOf` and `endOf` got an unknown unit, such as `"months"` or `"week"`. TypeScript reports it as a type error.',
      vi: '`add`, `subtract`, `diff`, `startOf` và `endOf` nhận đơn vị không hỗ trợ, như `"months"` hay `"week"`. TypeScript báo lỗi kiểu cho trường hợp này.',
    },
    fails: ['lunar("2026-02-17").add(1, "months")'],
    fix: {
      en: 'Units are singular: `"day"`, `"month"`, `"year"` (`startOf`/`endOf`: `"month"`, `"year"`).',
      vi: 'Đơn vị viết số ít: `"day"`, `"month"`, `"year"` (`startOf`/`endOf`: `"month"`, `"year"`).',
    },
    fixCode: ['lunar("2026-02-17").add(1, "month").toString()'],
  },

  // 3. No error, but the result looks wrong.
  {
    id: "off-by-one-day",
    group: "wrong",
    title: { en: "The date is one day early", vi: "Ngày bị lùi mất một ngày" },
    cause: {
      en: 'JavaScript reads `new Date("2026-02-17")` as midnight UTC, which is still the day before west of UTC (the Americas).',
      vi: 'JavaScript đọc `new Date("2026-02-17")` là nửa đêm UTC, mà ở phía tây UTC (châu Mỹ) lúc đó vẫn là ngày hôm trước.',
    },
    fix: {
      en: "Pass the string itself, or `{ year, month, day }`.",
      vi: "Truyền thẳng chuỗi, hoặc `{ year, month, day }`.",
    },
    block: `// America/Los_Angeles
toLunar(new Date("2026-02-17")); // { year: 2025, month: 12, day: 29, leap: false }
toLunar("2026-02-17"); // { year: 2026, month: 1, day: 1, leap: false }`,
  },
  {
    id: "server-wrong-day",
    group: "wrong",
    title: {
      en: "The server returns yesterday or tomorrow",
      vi: "Server trả về ngày hôm qua hoặc ngày mai",
    },
    cause: {
      en: "`today()` and `Date` inputs use the runtime's zone, usually UTC on servers. Between 00:00 and 07:00 in Vietnam, UTC is still on the previous day.",
      vi: "`today()` và đầu vào `Date` dùng múi giờ của máy chạy, trên server thường là UTC. Từ 0 giờ đến 7 giờ sáng ở Việt Nam, UTC vẫn đang ở ngày hôm trước.",
    },
    fix: {
      en: "Pass the user's zone.",
      vi: "Truyền múi giờ của người dùng.",
    },
    fixCode: ['today("Asia/Ho_Chi_Minh")', 'toLunar(new Date(), { timeZone: "Asia/Ho_Chi_Minh" })'],
  },
  {
    id: "leap-month-hidden",
    group: "wrong",
    title: {
      en: "A leap-month date looks like a regular one",
      vi: "Ngày tháng nhuận hiển thị như tháng thường",
    },
    cause: {
      en: "The default template `DD/MM/YYYY` has no leap marker.",
      vi: "Mẫu mặc định `DD/MM/YYYY` không có dấu tháng nhuận.",
    },
    fails: ["const date = { year: 2023, month: 2, day: 15, leap: true };", "format(date)"],
    fix: {
      en: 'Add `L`, which prints "nhuận" only in a leap month.',
      vi: 'Thêm `L`, token này chỉ in "nhuận" khi là tháng nhuận.',
    },
    fixCode: [
      "const date = { year: 2023, month: 2, day: 15, leap: true };",
      'format(date, "DD/MM L/YYYY")',
    ],
  },
  {
    id: "differs-from-other-calendars",
    group: "wrong",
    title: {
      en: "A date differs from another calendar or app",
      vi: "Một ngày khác với lịch hoặc ứng dụng khác",
    },
    cause: {
      en: "Calendars differ when they are computed for another time zone (Tết 1985 and 2007 fell on another day at UTC+8), when a new moon falls close to midnight, or when they follow other rules for years before 1968.",
      vi: "Các lịch có thể lệch nhau khi tính theo múi giờ khác (Tết 1985 và 2007 rơi vào ngày khác nếu tính theo UTC+8), khi trăng mới rơi sát nửa đêm, hoặc khi dùng quy tắc khác cho các năm trước 1968.",
    },
    fix: {
      en: "Check which time zone and period the other calendar uses. This library uses UTC+7 from 1968 and the calendars in use before that; see Range and accuracy.",
      vi: "Xem lịch kia dùng múi giờ nào và áp dụng cho giai đoạn nào. Thư viện này dùng UTC+7 từ năm 1968, trước đó theo lịch đang dùng thời ấy; xem Phạm vi và độ chính xác.",
    },
  },
];
