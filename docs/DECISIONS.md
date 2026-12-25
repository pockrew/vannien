# Design decisions

Goal: the lightest Vietnamese lunar calendar for JS/TS that works as a full date library (convert, arithmetic,
compare, can chi, solar terms, format). Zero runtime dependencies, ESM only, tree-shakable.

Why: an app needs lunar arithmetic (add/diff/startOf), leap-aware month math and token formatting next to conversion, on
the Vietnamese calendar. A calendar computed for another time zone can start a month a day apart (e.g. Tết 1985, 2007).

## Decided

| #   | Topic           | Decision                                                                                                                                                           |
| --- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | API             | Functional, tree-shakable core (date-fns style) on plain `LunarDate {year, month, day, leap}`. Thin immutable class on a separate entry `@pockrew/vannien/chain`.  |
| 2   | Core            | Hybrid. Bit-packed table for lunar years 1800–2199. Other years: the same rules on a Meeus ephemeris, opt-in via `@pockrew/vannien/astro`; otherwise `RangeError`. |
| 3   | Leap month math | A leap month counts as one month: 15/2/2023 + 1 month = 15/2 nhuận/2023. Day clamps to the month length (30 → 29).                                                 |
| 4   | Tooling         | bun (install, `bun build`, `bun:test`), `tsc` for `.d.ts` only, Prettier.                                                                                          |

## Calendar and input

- Time zone: UTC+7 from 1968-01-01 (Quyết định 121-CP, 8/8/1967: official time and the lunar calendar at UTC+7; Tết Mậu
  Thân is 29/1/1968); UTC+8 in 1929–1967; Beijing mean time (UTC+7:46) before. The South kept UTC+8 until 1975 (Tết
  1968 on 30/1 there); not modelled.
- Years before 1968 hold the calendar in use, not only the rules (`scripts/recorded-year.ts`, see Sources).
- Solar input: a `Date` or an ISO string with an offset is an instant, read as its calendar day in `{ timeZone }`
  (via `Intl`) or the local zone. `YYYY-MM-DD` and offset-less date-times name their day as is. Malformed or impossible
  strings throw. Tests run in 3 zones. Proleptic Gregorian.
- Solar string layouts: an `InputOptions.format` option (`YYYY`, `MM`/`M`, `DD`/`D`, `[text]`) on every function that
  takes a day, rather than a separate `parseSolar`. A formatted string names a day; `timeZone` does not move it.
  `format`, `parse` and this option share `src/template.ts`.
- Bad input never returns a day: every public function throws `RangeError` naming the value (fractional, `NaN` or
  string numbers, objects without `leap` where a `LunarDate` is typed, unknown chain units).
  `tests/validation.test.ts` fails until a new export or `Lunar` method is listed there.
- Untrusted input stays cheap: the fallback is limited to lunar years 1–9999 (bounds year-by-year loops and the year
  cache), template reading takes at most 200 characters with exact-word patterns (no ReDoS), and the time-zone
  formatter cache is capped.

## Table and accuracy

- Table: 4 chars/year in a base64 alphabet, 22 bits = month lengths (13) + leap month (4) + Tết offset from Jan 20 (5).
  `tests/year.test.ts` regenerates it (`scripts/recorded-year.ts`) and round-trips every day. The table (1.1 KB gzip)
  buys speed, not bytes; years are cached after first use.
- From 1912 the table applies the calendar rules (README, Credits) to a precise ephemeris (astronomy-engine, a dev
  dependency for `gen:table` and tests only). Month starts within a minute or two of midnight are the ones another
  ephemeris may place a day apart. Solar terms: the Meeus sun plus 19 generated day fixes, so every day in 1800–2199
  matches the precise ephemeris.
- `src/ephemeris.ts` is written from Meeus, _Astronomical Algorithms_ (2nd ed.): ch. 25 sun, ch. 49 new moons with
  planetary terms, and Espenak & Meeus ΔT. New moons are within 1 minute of
  the precise ephemeris in 1800–2200, the sun within 15. The fallback matches the table in 374 of 400 years;
  20 of the others are recorded years before 1912, 6 hinge on a new moon or term next to midnight.
- A truncated VSOP87 sun cut term fixes to 5 but cost ~1.2 KB gzip and changed no month, so it was dropped. Revisit if
  solar terms after 2199 need it.

## Sources of the years before 1968

| Years     | Calendar in use                        | In the table                                                                 |
| --------- | -------------------------------------- | ---------------------------------------------------------------------------- |
| 1800–1801 | country divided; two calendars         | the printed Chinese calendar                                                 |
| 1802–1812 | Vạn Toàn, on the Ming Đại Thống method | reconstructed with that method (`scripts/datong.ts`)                         |
| 1813–1945 | Hiệp Kỷ, computed in Huế, Qing method  | the printed Chinese calendar: 13 months of 1813–1911 differ from computation |
| 1946–1967 | the Chinese calendar                   | the rules at UTC+8                                                           |

- Vạn Toàn: leap months 1/1803, 8/1805, 6/1808, 2/1811, the four years in which Vietnamese studies say it parted from the
  Qing calendar (2/1803, 6/1805, 5/1808, 3/1811). The method gives 759 of the 767 month starts recorded for 1583–1644
  and every dated entry of the Nguyễn annals tried: leap 1/1803, 9/1803, leap 8/1805, days in 1802, 1804 and 1807. The
  leap months of 1808 and 1811 were not read in the annals.
- Hiệp Kỷ is said to differ from the Chinese calendar in four month starts over its 133 years; no source found names
  them, so those months may be a day off.
- Printed Chinese calendar: a published table of 1800–1928, checked in full against the computation at the Beijing
  meridian, and for ten years between 1902 and 1926 against the Hong Kong Observatory's tables. All 13 differing months
  have a new moon within 19 minutes of midnight.
- 1946–1967: no printed Vietnamese calendar was checked month by month.

## Rules

- `addYears` from a leap month into a year without that leap month lands on the regular month.
- `differenceInMonths/Years`: whole units, date-fns style.
- Can chi: year `(y+6)%10, (y+8)%12`; month `(12y+m+3)%10, (m+1)%12`, and a leap month uses its regular month's;
  day `(jd+9)%10, (jd+1)%12`. Hour 23:00 counts as the next day's Tý.
- Solar term of a day = sun longitude section at the end of that local day.
- Anniversary (sinh nhật âm, giỗ): always in the regular month, even for a leap-month date; day 30 → 29 in a 29-day month.
- Day star (hoàng đạo/hắc đạo): 12-star cycle anchored on the solar-term month (tiết lệnh, from Lập xuân), not the
  lunar month. Giờ hoàng đạo use the same cycle anchored on the day branch.
- Almanac facts (`src/facts.ts`, entry `@pockrew/vannien/almanac`), checked against published almanac pages for 13 days in 2023-2026 (sources in the tests):
  - Trực: Kiến on the day whose branch is the solar-term month's, so a new tiết month repeats the trực.
  - 28 tú: fixed to the week (JD 2461389, 2026-12-14, is Tâm). Kiết/hung as the classic list.
  - Kỵ tuổi: the clashing branch with the stem the day's stem overcomes, plus the age whose nạp âm the day's
    overcomes. Almanacs use several "tuổi xung" lists; this one is the printed "kỵ các tuổi".
  - Hỷ thần by stem mod 5, Tài thần by stem (Vietnamese table), Hạc thần from Kỷ Dậu
    (6/5 days per side, 16 in heaven).
  - Lý Thuần Phong: Tiểu Lục Nhâm, `(month + day + hour - 3) % 6`, leap month as its regular month.
  - Taboo days: Tam nương, Nguyệt kỵ, Dương Công kỵ nhật (13 fixed dates, also in a leap month), Nguyệt tận.
  - Bành Tổ bách kỵ (2026-12-23): the 22 lines by the day's stem and branch, text as almanacs print it; a saying, it never
    changes a verdict.
  - Kim Lâu, Hoang Ốc, Tam Tai (`src/ages.ts`, 2026-12-23): Vietnamese folk rules on tuổi mụ. Hoang Ốc counts the
    tens from Nhất Cát, then the units (33 → Lục Hoang Ốc). Checked against a published 2026 table for
    birth years 1957-2002.
  - `nextGoodDay` (2026-12-23): the first day the book marks nên and not kiêng, minus taboo days and, with a birth
    year, kỵ tuổi days. No hoàng đạo filter: the book's weighing already decides.
- Day spirits (`src/spirits.ts`): the cát thần / hung sát list of Khâm định Hiệp Kỷ Biện Phương Thư quyển 10, rules
  from quyển 4-7 and 9, rule data kept as the book's characters. Months are solar-term months, as in the book; an
  almanac that uses lunar months differs when the two disagree. Tests read the book's month tables (quyển
  20-31, fixture from Wikisource): 12 headers over 120 days each and ~675 printed day rows (trực,
  bảo/nghĩa/chế/chuyên/phạt, nạp âm order). Not computed (owner decision 2026-12-17): trường/đoản tinh, phục xã,
  huyền/vọng. Khí vãng vong counts N days after the term day (+N); the book does not show a worked example. Where the
  book's notes (án, Khảo nguyên) correct the older Lịch lệ text, the correction wins: Bát phong, Địa nang (23 of 48
  characters miscopied), Phục nhật (one stem a month). An independent table (used only for testing, not a dependency) agrees on all 720 month ×
  can chi cells for the spirits both compute, apart from a few cells where the book decides.
- Activities (`src/activities.ts`, owner decision 2026-12-14: two layers): the 37 dân dụng activities. Layer 1 lists
  the day's nên/kiêng signs per activity from quyển 11, exactly as printed. Layer 2 weighs them by the quyển 10 notes
  (chỉ kỵ, bất chú nghi diệc bất chú kỵ, chư sự giai kỵ, do kỵ, tòng trọng luận) and Phô chú điều lệ. The book's
  day-by-day month tables and Nghi kỵ đẳng đệ biểu are not transcribed online (only the day headers are), so layer 2 is tested clause by clause, not against printed days. Almanacs on another tradition can mark nên on days
  the book weighs as kiêng. Two readings:
  "Thiên Đức Nguyệt Đức hợp" is read as the listed spirits, not as all four Đức; "Đức hợp, Thiên xá, Thiên nguyện
  meet: nothing is avoided" drops only what a Đức can weigh, so Vãng vong and Tứ ly still hold. Without phục xã and
  huyền/vọng (owner decision 2026-12-17): Tắm gội skips its phục xã rule; Chữa bệnh avoids day 1 and day 15 (as vọng),
  not the huyền days.
- Nạp âm names follow Vietnamese almanacs; the book has Tỉnh Tuyền Thủy, Sa Thạch Kim, Đại Dịch Thổ for Tuyền Trung
  Thủy, Sa Trung Kim, Đại Trạch Thổ.
- `parse` is the inverse of `format`: case and space lenient, `L` optional, can chi / con giáp must be real names but
  are not checked against the date.
- Format tokens: `YYYY MMMM MM M DD D L CY CM CD Z`, `[...]` escapes. `MMMM` = Giêng…Chạp (month 11 = "Một"),
  `L` = "nhuận".

## Build

- Modules: `types` · `util` · `jd` · `template` · `solar-input` · `ephemeris` · `year` (table codec) · `convert` ·
  `calc` · `canchi` · `stars` · `facts` · `spirits` · `activities` · `ages` · `good-day` · `anniversary` · `solar-term` · `format` · `parse` ·
  `astro` (entry) · `chain` (entry) · `almanac` (entry: facts + spirits + activities + ages + good-day, owner decision 2026-12-14: kept
  in the lib, off the main entry).
- `"sideEffects": ["./src/**"]`, not `false`: with `false`, `bun build --splitting` emits dangling exports
  (`Export 'A' is not defined`). `src` is not published, so consumers still see `dist` as side-effect free.
  `scripts/check-dist.mjs` loads `dist` in Node before publish and in CI.
- `.d.ts` import paths are rewritten from `.ts` to `.js` (`scripts/dts-extensions.ts`) so TypeScript 4.7–4.9 accepts them.

## Docs site

- Static page in `_site/` (GitHub Pages via Actions), in reading order: getting started, playground, guide, API.
  No runtime framework.
- The API reference is generated from `dist/*.d.ts`. Every function has an example in `scripts/site/api-examples.ts`;
  results are computed at build time, and the build fails on a missing or failing example.
- Playground: one card, two tabs. "Pick a day" keeps one selected day shown by the solar selects, the lunar selects, the
  calendar and the facts. "Write code" runs as you type in a Web Worker (`site/runner.ts`, stopped after 2 s) and
  understands real `import` lines. "Try" on any example opens it there.
- Install: tabs for npm, pnpm, yarn, bun and deno (choice remembered), plus a CDN `<script type="module">`.
- Troubleshooting: one entry per error message (`scripts/site/troubleshoot.ts`), plus setup errors and results that
  look wrong. The build runs each failing example and fails unless it throws the message the entry is filed under; a
  playground error links to its entry. A new `throw` in `src` needs an entry there.
- Styling: Tailwind v4 CLI with semantic tokens in `site/style.css` (`.dark` swap), no arbitrary values or raw colours
  (`bun run check:ui`), class recipes + `cn()` in `site/ui.ts`, Hugeicons, ≥ 40px targets, works from 320px, reduced
  motion respected.
- One language per page: `/` English, `/vi/` Vietnamese, switch remembered in localStorage; Vietnamese browsers land
  on `/vi/`. UI strings in `site/i18n.ts`; Vietnamese API text in `scripts/site/api-vi.ts`, and the build fails when a
  TSDoc lacks a translation. Library output stays Vietnamese.
- Selects are a custom select-only combobox (`site/select.ts`, WAI-ARIA APG keyboard model, type-ahead).

## Later

- Size budget in `check`.
