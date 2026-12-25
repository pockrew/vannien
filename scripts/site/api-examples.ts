// Examples of the API reference, by export. The build runs them and prints the results, and fails
// when a function or class has none.

const D = "const date = { year: 2023, month: 2, day: 15, leap: false };";
const PAIR = ['const tet2026 = toLunar("2026-02-17");', 'const tet2025 = toLunar("2025-01-29");'];

export const API_EXAMPLES: Record<string, readonly string[]> = {
  toJd: ['toJd("2026-02-17")'],
  fromJd: ["fromJd(2461089)"],
  toLunar: [
    'toLunar("2026-02-17")',
    'toLunar("2026-02-16T20:00:00Z", { timeZone: "Asia/Ho_Chi_Minh" })',
    'toLunar("17/02/2026", { format: "DD/MM/YYYY" })',
  ],
  toSolar: ["toSolar({ year: 2026, month: 8, day: 15, leap: false })"],
  toDate: ["toDate({ year: 2026, month: 1, day: 1, leap: false })"],
  isValid: [
    "isValid({ year: 2023, month: 2, day: 1, leap: true })",
    "isValid({ year: 2024, month: 2, day: 1, leap: true })",
  ],
  today: ['today("Asia/Ho_Chi_Minh")'],

  addDays: [D, "addDays(date, 30)", "addDays(date, -15)"],
  addMonths: [D, "addMonths(date, 1)", "addMonths(date, 2)"],
  addYears: [D, "addYears(date, 1)"],
  differenceInDays: [...PAIR, "differenceInDays(tet2026, tet2025)"],
  differenceInMonths: [...PAIR, "differenceInMonths(tet2026, tet2025)"],
  differenceInYears: [...PAIR, "differenceInYears(tet2026, tet2025)"],
  startOfMonth: [D, "startOfMonth(date)"],
  endOfMonth: [D, "endOfMonth(date)"],
  startOfYear: [D, "startOfYear(date)"],
  endOfYear: [D, "endOfYear(date)"],
  daysInMonth: [D, "daysInMonth(date)"],
  daysInYear: ["daysInYear(2025)", "daysInYear(2026)"],
  leapMonth: ["leapMonth(2025)", "leapMonth(2026)"],
  compare: [...PAIR, "compare(tet2026, tet2025)", "[tet2026, tet2025].sort(compare)"],
  isBefore: [...PAIR, "isBefore(tet2025, tet2026)"],
  isAfter: [...PAIR, "isAfter(tet2025, tet2026)"],
  isEqual: [...PAIR, 'isEqual(tet2026, toLunar("2026-02-17"))'],

  yearCanChi: ["yearCanChi(2026)"],
  zodiac: ["zodiac(2026)"],
  monthCanChi: ['monthCanChi("2026-02-17").name'],
  dayCanChi: ['dayCanChi("2026-02-17").name'],
  hourCanChi: ['hourCanChi("2026-02-17", 9).name', 'hourCanChi("2026-02-17", 23).name'],

  solarTerm: ['solarTerm("2026-12-22")'],
  solarTerms: ["solarTerms(2026).slice(0, 3)"],

  dayStar: ['dayStar("2026-02-17")'],
  luckyHours: ['luckyHours("2026-02-17").length', 'luckyHours("2026-02-17")[0]'],

  dayOfficer: ['dayOfficer("2026-12-14")'],
  dayMansion: ['dayMansion("2026-12-14")'],
  soundElement: ['soundElement(dayCanChi("2026-12-14"))', "soundElement(yearCanChi(1990)).name"],
  clashingAges: ['clashingAges("2026-12-14").map((age) => age.name)'],
  harmoniousAges: ['harmoniousAges("2026-12-14")'],
  travelDirections: ['travelDirections("2026-12-14")'],
  travelHours: ['travelHours("2026-12-14")[0]'],
  daySpirits: ['daySpirits("2026-12-14")'],
  dayActivities: ['dayActivities("2026-12-14").suitable'],
  dayTaboos: ['dayTaboos("2026-01-06")'],
  dayBanhTo: ['dayBanhTo("2026-12-14").stem.text', 'dayBanhTo("2026-12-14").branch.text'],
  ageOmens: ["ageOmens(1988, 2026)"],
  nextGoodDay: [
    'nextGoodDay("Cưới gả", "2026-12-23")',
    'nextGoodDay("Cưới gả", "2026-12-23", { birthYear: 1986 })',
    'nextGoodDay("Cưới gả", "2026-12-25", { within: 7 })',
  ],

  anniversary: ["anniversary({ year: 2023, month: 2, day: 10, leap: true }, 2026)"],
  nextAnniversary: [
    'nextAnniversary({ year: 1990, month: 3, day: 10, leap: false }, "2026-06-01")',
  ],

  format: [
    'const tet = toLunar("2026-02-17");',
    "format(tet)",
    'format(tet, "[Ngày] D [tháng] MMMM [năm] CY")',
  ],
  parse: ['parse("15/08/2026")', 'parse("5 tháng Chạp 2025", "D [tháng] MMMM YYYY")'],

  Lunar: ['new Lunar("2026-02-17").add(1, "month")'],
  lunar: [
    'lunar("2026-02-17").add(1, "month").endOf("month").format()',
    'lunar("2026-02-17").canChi().day.name',
  ],

  computeLunarYear: ["computeLunarYear(2300)"],
  useAstronomical: ["useAstronomical()", 'toLunar("2300-02-01")'],
};
