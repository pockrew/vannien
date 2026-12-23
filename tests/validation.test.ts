// Every public function must reject bad input with a RangeError, never return a wrong day or crash
// with a TypeError. New exports and `Lunar` methods fail the coverage test until listed here.
import { expect, test } from "bun:test";

import * as almanac from "#src/almanac.ts";
import * as astro from "#src/astro.ts";
import * as chain from "#src/chain.ts";
import * as main from "#src/index.ts";
import { show } from "#src/util.ts";

type Kind =
  "number" | "lunar" | "input" | "optionalInput" | "unit" | "zone" | "text" | "format" | "canChi";
type Call = (bad: never) => unknown;

const DAY = { year: 2026, month: 1, day: 1, leap: false };
const DAY_ON = (bad: unknown) => ({ ...DAY, ...(bad as object) });

const BAD: Record<Kind, unknown[]> = {
  number: [1.5, -0.5, Number.NaN, Infinity, -Infinity, 2 ** 53, "1", undefined, null, {}],
  lunar: [
    undefined,
    null,
    42,
    "2026-02-17",
    new Date(2026, 1, 17),
    { year: 2026, month: 1, day: 1 },
    ...[
      { day: 1.5 },
      { day: 0 },
      { day: 31 },
      { month: 1.5 },
      { month: 13 },
      { month: "1" },
      { year: 2026.5 },
      { year: "2026" },
      { year: Number.NaN },
      { leap: "false" },
      { leap: undefined },
      { leap: true },
    ].map(DAY_ON),
  ],
  input: [
    undefined,
    null,
    42,
    Number.NaN,
    "17/02/2026",
    "2026-02-30",
    "2026-02-17T25:00",
    new Date(Number.NaN),
    {},
    { year: 2026, month: 2, day: 1.5 },
    { year: 2026, month: "2", day: 1 },
    { ...DAY, day: 1.5 },
    { ...DAY, leap: "false" },
  ],
  optionalInput: [null, 42, "17/02/2026", { ...DAY, day: 31 }],
  canChi: [
    undefined,
    null,
    42,
    "Giáp Tý",
    {},
    { can: 0, chi: 1 },
    { can: 10, chi: 0 },
    { can: 0, chi: 12 },
    { can: -2, chi: 0 },
    { can: 0.5, chi: 0.5 },
    { can: "0", chi: "0" },
  ],
  unit: ["days", "week", "toString", "constructor", null, 1],
  zone: ["Asia/Hanoi", "GMT+7"],
  format: ["DD/MM/YY", "D MMMM YYYY", "DD/MM/YYYY L", "", null, 42],
  text: [
    "",
    "30/2/2026",
    "1.5/1/2026",
    "1/13/2026",
    "1/1/2026.5",
    "1/1/99999999999999999999",
    null,
  ],
};

const lunar = chain.lunar(DAY);
type Cases = Record<string, [Kind, Call][]>;

const FUNCTIONS: Cases = {
  anniversary: [
    ["lunar", (b) => main.anniversary(b, 2026)],
    ["number", (b) => main.anniversary(DAY, b)],
  ],
  nextAnniversary: [
    ["lunar", (b) => main.nextAnniversary(b, DAY)],
    ["optionalInput", (b) => main.nextAnniversary(DAY, b)],
  ],
  addDays: [
    ["lunar", (b) => main.addDays(b, 1)],
    ["number", (b) => main.addDays(DAY, b)],
  ],
  addMonths: [
    ["lunar", (b) => main.addMonths(b, 1)],
    ["number", (b) => main.addMonths(DAY, b)],
  ],
  addYears: [
    ["lunar", (b) => main.addYears(b, 1)],
    ["number", (b) => main.addYears(DAY, b)],
  ],
  compare: [
    ["lunar", (b) => main.compare(b, DAY)],
    ["lunar", (b) => main.compare(DAY, b)],
  ],
  isBefore: [["lunar", (b) => main.isBefore(b, DAY)]],
  isAfter: [["lunar", (b) => main.isAfter(DAY, b)]],
  isEqual: [["lunar", (b) => main.isEqual(b, DAY)]],
  differenceInDays: [
    ["lunar", (b) => main.differenceInDays(b, DAY)],
    ["lunar", (b) => main.differenceInDays(DAY, b)],
  ],
  differenceInMonths: [
    ["lunar", (b) => main.differenceInMonths(b, DAY)],
    ["lunar", (b) => main.differenceInMonths(DAY, b)],
  ],
  differenceInYears: [
    ["lunar", (b) => main.differenceInYears(b, DAY)],
    ["lunar", (b) => main.differenceInYears(DAY, b)],
  ],
  daysInMonth: [["lunar", (b) => main.daysInMonth(b)]],
  startOfMonth: [["lunar", (b) => main.startOfMonth(b)]],
  endOfMonth: [["lunar", (b) => main.endOfMonth(b)]],
  startOfYear: [["lunar", (b) => main.startOfYear(b)]],
  endOfYear: [["lunar", (b) => main.endOfYear(b)]],
  daysInYear: [["number", (b) => main.daysInYear(b)]],
  leapMonth: [["number", (b) => main.leapMonth(b)]],
  yearCanChi: [["number", (b) => main.yearCanChi(b)]],
  zodiac: [["number", (b) => main.zodiac(b)]],
  monthCanChi: [["input", (b) => main.monthCanChi(b)]],
  dayCanChi: [["input", (b) => main.dayCanChi(b)]],
  hourCanChi: [
    ["input", (b) => main.hourCanChi(b, 0)],
    ["number", (b) => main.hourCanChi(DAY, b)],
  ],
  fromJd: [["number", (b) => main.fromJd(b)]],
  toDate: [["lunar", (b) => main.toDate(b)]],
  toSolar: [["lunar", (b) => main.toSolar(b)]],
  toJd: [["input", (b) => main.toJd(b)]],
  toLunar: [
    ["input", (b) => main.toLunar(b)],
    ["format", (b) => main.toLunar("17/02/2026", { format: b })],
  ],
  today: [["zone", (b) => main.today(b)]],
  format: [["lunar", (b) => main.format(b)]],
  parse: [["text", (b) => main.parse(b)]],
  solarTerm: [["input", (b) => main.solarTerm(b)]],
  solarTerms: [["number", (b) => main.solarTerms(b)]],
  dayStar: [["input", (b) => main.dayStar(b)]],
  dayOfficer: [["input", (b) => almanac.dayOfficer(b)]],
  dayMansion: [["input", (b) => almanac.dayMansion(b)]],
  soundElement: [["canChi", (b) => almanac.soundElement(b)]],
  clashingAges: [["input", (b) => almanac.clashingAges(b)]],
  harmoniousAges: [["input", (b) => almanac.harmoniousAges(b)]],
  travelDirections: [["input", (b) => almanac.travelDirections(b)]],
  travelHours: [["input", (b) => almanac.travelHours(b)]],
  dayTaboos: [["input", (b) => almanac.dayTaboos(b)]],
  daySpirits: [["input", (b) => almanac.daySpirits(b)]],
  dayActivities: [["input", (b) => almanac.dayActivities(b)]],
  dayBanhTo: [["input", (b) => almanac.dayBanhTo(b)]],
  ageOmens: [
    ["number", (b) => almanac.ageOmens(b, 2026)],
    ["number", (b) => almanac.ageOmens(1990, b)],
  ],
  nextGoodDay: [
    ["text", (b) => almanac.nextGoodDay(b, DAY)],
    ["optionalInput", (b) => almanac.nextGoodDay("Cưới gả", b)],
  ],
  luckyHours: [["input", (b) => main.luckyHours(b)]],
  lunar: [["optionalInput", (b) => chain.lunar(b)]],
  Lunar: [["input", (b) => new chain.Lunar(b)]],
  computeLunarYear: [["number", (b) => astro.computeLunarYear(b)]],
};

const METHODS: Cases = {
  add: [
    ["number", (b) => lunar.add(b)],
    ["unit", (b) => lunar.add(1, b)],
  ],
  subtract: [
    ["number", (b) => lunar.subtract(b)],
    ["unit", (b) => lunar.subtract(1, b)],
  ],
  diff: [
    ["input", (b) => lunar.diff(b)],
    ["unit", (b) => lunar.diff(DAY, b)],
  ],
  startOf: [["unit", (b) => lunar.startOf(b)]],
  endOf: [["unit", (b) => lunar.endOf(b)]],
  isBefore: [["input", (b) => lunar.isBefore(b)]],
  isAfter: [["input", (b) => lunar.isAfter(b)]],
  isSame: [["input", (b) => lunar.isSame(b)]],
  hourCanChi: [["number", (b) => lunar.hourCanChi(b)]],
  anniversary: [["number", (b) => lunar.anniversary(b)]],
  nextAnniversary: [["optionalInput", (b) => lunar.nextAnniversary(b)]],
};

// No input to check: `isValid` answers false (tested below), `format` takes any template text.
const NO_INPUT = new Set(["isValid", "useAstronomical"]);
const NO_INPUT_METHODS = new Set([
  "constructor",
  "canChi",
  "zodiac",
  "luckyHours",
  "dayStar",
  "solarTerm",
  "format",
  "toSolar",
  "toDate",
  "toString",
]);

const failures = (cases: Cases): string[] =>
  Object.entries(cases).flatMap(([name, calls]) =>
    calls.flatMap(([kind, call]) =>
      BAD[kind].flatMap((bad) => {
        try {
          return [`${name}(${show(bad)}) returned ${show(call(bad as never))}`];
        } catch (error) {
          return error instanceof RangeError ? [] : [`${name}(${show(bad)}) threw ${error}`];
        }
      }),
    ),
  );

test("every exported function rejects bad input with a RangeError", () => {
  expect(failures(FUNCTIONS)).toEqual([]);
});

test("every Lunar method rejects bad input with a RangeError", () => {
  expect(failures(METHODS)).toEqual([]);
});

test("isValid answers false instead of throwing", () => {
  expect(BAD.lunar.filter((bad) => main.isValid(bad as never))).toEqual([]);
});

test("every export and Lunar method is covered", () => {
  const exported = [main, chain, astro, almanac].flatMap((module) =>
    Object.entries(module)
      .filter(([, value]) => typeof value === "function")
      .map(([name]) => name),
  );
  const methods = Object.getOwnPropertyNames(chain.Lunar.prototype);
  expect(exported.filter((name) => !FUNCTIONS[name] && !NO_INPUT.has(name))).toEqual([]);
  expect(methods.filter((name) => !METHODS[name] && !NO_INPUT_METHODS.has(name))).toEqual([]);
});

test("errors name the bad value", () => {
  expect(() => main.addDays(DAY, 1.5)).toThrow("Invalid amount: 1.5");
  expect(() => main.leapMonth("2026" as never)).toThrow('Invalid year: "2026"');
  expect(() => main.addMonths("2026-02-17" as never, 1)).toThrow(
    'Invalid lunar date: "2026-02-17"',
  );
  expect(() => main.toSolar({ year: 2026, month: 8, day: 15 } as never)).toThrow(
    'Invalid lunar date: {"year":2026,"month":8,"day":15}',
  );
  expect(() => main.toLunar(undefined as never)).toThrow("Invalid solar date: undefined");
  expect(() => lunar.add(1, "months" as never)).toThrow('Invalid unit: "months"');
});

test("every function taking a day passes the format option on", () => {
  const options = { format: "DD/MM/YYYY" };
  const text = "17/02/2026";
  const iso = "2026-02-17";
  const pairs: [unknown, unknown][] = [
    [main.toJd(text, options), main.toJd(iso)],
    [main.toLunar(text, options), main.toLunar(iso)],
    [main.monthCanChi(text, options), main.monthCanChi(iso)],
    [main.dayCanChi(text, options), main.dayCanChi(iso)],
    [main.hourCanChi(text, 23, options), main.hourCanChi(iso, 23)],
    [main.solarTerm(text, options), main.solarTerm(iso)],
    [main.dayStar(text, options), main.dayStar(iso)],
    [main.luckyHours(text, options), main.luckyHours(iso)],
    [almanac.dayOfficer(text, options), almanac.dayOfficer(iso)],
    [almanac.dayMansion(text, options), almanac.dayMansion(iso)],
    [almanac.clashingAges(text, options), almanac.clashingAges(iso)],
    [almanac.harmoniousAges(text, options), almanac.harmoniousAges(iso)],
    [almanac.travelDirections(text, options), almanac.travelDirections(iso)],
    [almanac.travelHours(text, options), almanac.travelHours(iso)],
    [almanac.dayTaboos(text, options), almanac.dayTaboos(iso)],
    [almanac.daySpirits(text, options), almanac.daySpirits(iso)],
    [almanac.dayActivities(text, options), almanac.dayActivities(iso)],
    [main.nextAnniversary(DAY, text, options), main.nextAnniversary(DAY, iso)],
    [chain.lunar(text, options).toString(), chain.lunar(iso).toString()],
    [lunar.diff(text, "day", options), lunar.diff(iso)],
    [lunar.isBefore(text, options), lunar.isBefore(iso)],
    [lunar.isAfter(text, options), lunar.isAfter(iso)],
    [lunar.isSame(text, options), lunar.isSame(iso)],
    [lunar.nextAnniversary(text, options).toString(), lunar.nextAnniversary(iso).toString()],
  ];
  for (const [withFormat, plain] of pairs) expect(withFormat).toEqual(plain);
});
