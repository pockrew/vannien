# @pockrew/vannien

Lightweight Vietnamese lunar calendar (âm lịch) as a date library: conversion, lunar date arithmetic,
can chi, solar terms, hoàng đạo days and hours, anniversaries, format and parse, plus lịch vạn niên facts of a day
(trực, 28 tú, sao tốt/xấu, việc nên/kiêng) on a separate entry.
Zero dependencies, ESM, tree-shakable (`toLunar` alone ≈ 4 KB gzip, everything ≈ 7 KB).

Docs, playground and troubleshooting: https://pockrew.github.io/vannien/ (English and Vietnamese).

```sh
npm install @pockrew/vannien   # or: pnpm add / yarn add / bun add @pockrew/vannien
deno add npm:@pockrew/vannien
```

ESM only: Node.js 18+, Bun, Deno, modern browsers. TypeScript needs `moduleResolution` `bundler`, `node16` or
`nodenext`.

## Usage

```ts
import { addMonths, dayCanChi, format, toLunar, toSolar } from "@pockrew/vannien";

const tet = toLunar("2026-02-17"); // { year: 2026, month: 1, day: 1, leap: false }
toSolar({ year: 2023, month: 2, day: 1, leap: true }); // { year: 2023, month: 3, day: 22 }
addMonths({ year: 2023, month: 2, day: 15, leap: false }, 1); // 15/2 nhuận/2023
dayCanChi(tet).name; // "Nhâm Tuất"
format(tet, "D/M/YYYY, [năm] CY Z"); // "1/1/2026, năm Bính Ngọ Ngựa"
```

Chainable wrapper, a separate entry:

```ts
import { lunar } from "@pockrew/vannien/chain";

lunar("2026-02-17").add(1, "month").endOf("month").format(); // "29/02/2026"
```

## API

| Area         | Functions                                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Convert      | `toLunar`, `toSolar`, `toDate`, `today`, `isValid`, `toJd`, `fromJd`                                                                                                                |
| Arithmetic   | `addDays/Months/Years`, `differenceInDays/Months/Years`, `startOf/endOfMonth`, `startOf/endOfYear`, `daysInMonth`, `daysInYear`, `leapMonth`, `compare`, `isBefore/isAfter/isEqual` |
| Can chi      | `yearCanChi`, `monthCanChi`, `dayCanChi`, `hourCanChi`, `zodiac`                                                                                                                    |
| Terms, stars | `solarTerm`, `solarTerms(year)`, `dayStar` (hoàng đạo/hắc đạo), `luckyHours` (giờ hoàng đạo)                                                                                        |
| Anniversary  | `anniversary(date, year)`, `nextAnniversary(date, from?)`: sinh nhật âm, ngày giỗ                                                                                                   |
| Text         | `format(date, template)`, `parse(text, template)`                                                                                                                                   |

Format tokens: `YYYY`, `MMMM` (Giêng…Chạp), `MM`, `M`, `DD`, `D`, `L` ("nhuận"), `CY`/`CM`/`CD` (can chi of year/month/day),
`Z` (con giáp); `[text]` is literal. Invalid dates, non-integer numbers and unsupported years throw `RangeError`.

Rules worth knowing:

- Adding months counts a leap month as a month; days clamp to the month length (30 → 29).
- Anniversaries always fall in the regular month, even for a leap-month date.
- Day stars follow the solar-term month (from Lập xuân), as traditional almanacs do.
- 23:00 belongs to the next day's Tý hour.

## Almanac (lịch vạn niên)

A separate entry, so the main one stays small:

```ts
import { clashingAges, dayActivities, dayOfficer, daySpirits } from "@pockrew/vannien/almanac";

dayOfficer("2026-12-14").name; // "Khai" (6/11 Bính Ngọ, a Nhâm Tuất day)
clashingAges("2026-12-14").map((age) => age.name); // ["Bính Thìn", "Giáp Thìn"]
daySpirits("2026-12-14").lucky.map((s) => s.name); // ["Nguyệt Đức", "Thời Dương", "Sinh Khí"]
dayActivities("2026-12-14").suitable[0]?.name; // "Cúng tế"
nextGoodDay("Cưới gả", "2026-12-23", { birthYear: 1995 }); // the next day fit for a wedding, not kỵ that age
ageOmens(1988, 2026).kimLau; // "Thê"
```

| Area       | Functions                                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| Day facts  | `dayOfficer` (trực), `dayMansion` (28 tú), `soundElement(canChi)` (nạp âm), `dayTaboos` (Tam nương, …), `dayBanhTo`     |
| Ages       | `clashingAges` (kỵ tuổi), `harmoniousAges` (lục hợp, tam hợp), `ageOmens(birthYear, year)` (Kim Lâu, Hoang Ốc, Tam Tai) |
| Travel     | `travelDirections` (Hỷ thần, Tài thần, Hạc thần), `travelHours` (giờ xuất hành Lý Thuần Phong)                          |
| Spirits    | `daySpirits`: sao tốt (cát thần) and sao xấu (hung sát) of the day                                                      |
| Activities | `dayActivities`: việc nên làm and việc kiêng among the book's 37 dân dụng activities, each with the spirits behind it   |
| Search     | `nextGoodDay(activity, from, { birthYear, within, skipTaboos })`: the next day nên for an activity                      |

Sources and rules:

- Sao tốt/xấu and việc nên/kiêng follow Khâm định Hiệp Kỷ Biện Phương Thư (1739). Spirits are tested
  against the book's own month tables; activities are weighed by the book's rules (quyển 10, 11) and tested clause by
  clause, since its day-by-day tables are not online. Folk almanacs are laxer and mark nên on many days the book
  weighs as kiêng.
- Trực and sao tốt/xấu follow the solar-term month (tiết lệnh), as the book and xemlicham.com do.
- Trực, 28 tú, kỵ tuổi, hướng xuất hành and giờ xuất hành match xemlicham.com; other sites disagree with it and each other.
- Folk sayings, never part of a verdict: Bành Tổ bách kỵ (`dayBanhTo`, the text almanacs print) and Kim Lâu, Hoang Ốc,
  Tam Tai (`ageOmens`, rules as Vietnamese almanacs state them; 2026 matches vtcnews.vn's table for 46 of 47 birth
  years, the odd one being their own slip).
- `nextGoodDay` takes the book's nên and kiêng, then skips taboo days and, with a birth year, the days kỵ that age.
- Size: facts ≈ 7 KB gzip, `daySpirits` ≈ 9 KB, `dayActivities` ≈ 14 KB.

## Time zones

The calendar is Vietnam's (UTC+7; UTC+8 before 1968, as Vietnam then followed the Chinese calendar) everywhere; a solar day maps to the same lunar day on any machine.
What depends on the zone is which day an instant is:

| Input                                                                               | Day used                                                       |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Date`, ISO string with offset (`2026-02-16T20:00:00Z`, `…+07:00`)                  | the instant's day in `timeZone`, else the runtime's local zone |
| `YYYY-MM-DD`, offset-less date-time (`2026-02-17T10:00`)                            | that calendar day, in every zone                               |
| other layouts with `{ format }` (`toLunar("17/02/2026", { format: "DD/MM/YYYY" })`) | that calendar day, in every zone                               |
| `SolarDate`, `LunarDate`                                                            | that day                                                       |

Pass the zone when the runtime's zone is not the user's, e.g. a server answering for Vietnam:
`toLunar("2026-02-16T20:00:00Z", { timeZone: "Asia/Ho_Chi_Minh" })` is Tết, while a UTC server reading it locally
gets the day before. Also: `today("Asia/Ho_Chi_Minh")`, `lunar(input, { timeZone })`.

- Malformed or impossible strings (`2026-02-30`, `T24:00`, `+24:00`) throw instead of rolling over.
- `format` takes `YYYY`, `MM`/`M`, `DD`/`D` and `[text]`; every function that takes a day accepts `{ timeZone, format }`.
- Avoid `new Date("2026-02-17")`: JavaScript reads it as UTC midnight, the previous day west of UTC.
  Pass the string itself.

## Accuracy and range

Lunar years 1800–2199 come from a built-in table generated with Hồ Ngọc Đức's rules on a precise ephemeris
(astronomy-engine). It agrees with his amlich.js except where that program's lower-precision astronomy gives another day: 1938
(leap month 7, not 8) and one month start in 2072, 2085, 2130, 2150, 2159, 2198 and 2199. Solar terms are also exact for every
day in that range.

Other years throw `RangeError` unless you opt in:

```ts
import { useAstronomical } from "@pockrew/vannien/astro";
useAstronomical(); // computes years 1–9999 with Meeus' algorithms (lower precision)
```

The fallback matches the table in 393 of its 400 years and drifts further from the present (ΔT is only
extrapolated there). Before 1968 Vietnam followed the Chinese (UTC+8) calendar, and so does this library: every day of 1900–1967 matches
ICU's Chinese calendar. The South kept UTC+8 until 1975; that is not modelled.

## Credits

- Calendar rules (UTC+7, UTC+8 before 1968, month 11 holds the winter solstice, the first month without a major term is leap) as
  described by Hồ Ngọc Đức.
- Ephemeris written from Jean Meeus, _Astronomical Algorithms_ (2nd ed., 1998); ΔT from Espenak & Meeus (NASA).
- The 1800–2199 table is generated with [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT), a
  development dependency only.

## License

MIT

## Development

`bun install` · `bun run check` (typecheck, UI rules, format, tests in three time zones) · `bun run gen:table` ·
`bun run size` · `bun run build` · `bun run docs:serve` (API docs + playground at http://127.0.0.1:4173, deployed
to GitHub Pages by `.github/workflows/pages.yml`). Design notes: [docs/DECISIONS.md](docs/DECISIONS.md).
