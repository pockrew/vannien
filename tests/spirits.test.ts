import { expect, test } from "bun:test";

import { dayOfficer, soundElement } from "#src/facts.ts";
import { dayCanChi } from "#src/canchi.ts";
import { jdFromSolar, solarFromJd } from "#src/jd.ts";
import { termMonthChi } from "#src/solar-term.ts";
import { daySpirits } from "#src/spirits.ts";

import book from "./fixtures/xieji-months.json";

// Month tables of 欽定協紀辨方書 (quyển 20-31), see scripts/xieji-fixture.ts.
const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const OFFICERS = "建除滿平定執破危成收開閉";
const RELATION: Record<string, string> = {
  寶: "寶日",
  寳: "寶日",
  義: "義日",
  制: "制日",
  專: "專日",
  専: "專日",
  伐: "伐日",
};
// Header names (as printed, with variant characters) and the spirit they place.
const HEADER: [RegExp, string][] = [
  [/天[徳德]在(.)/, "天德"],
  [/天[徳德]合在(.)/, "天德合"],
  [/月[徳德]在(.)/, "月德"],
  [/月[徳德]合在(.)/, "月德合"],
  [/月空在(.)/, "月空"],
  [/月建在(.)/, "月建"],
  [/月破在(.)/, "月破"],
  [/月厭在(.)/, "月厭"],
  [/月刑在(.)/, "月刑"],
  [/月害在(.)/, "月害"],
  [/[劫刼]煞在(.)/, "劫煞"],
  [/災煞在(.)/, "災煞"],
  [/月煞在(.)/, "月煞"],
];
const STEM_SPIRITS = ["天德", "天德合", "月德", "月德合", "月空"];
// Book nạp âm in pair order; Vietnamese almanacs say Tuyền Trung Thủy, Sa Trung Kim and Đại Trạch
// Thổ for 井泉水, 砂石金 and 大驛土.
const BOOK_NAP_AM =
  "海中金鑪中火大林木路傍土劒鋒金山頭火澗下水城頭土白鑞金楊柳木井泉水屋上土霹靂火松柏木長流水" +
  "砂石金山下火平地木壁上土金箔金覆燈火天河水大驛土釵釧金桑柘木大溪水沙中土天上火石榴木大海水";
const normal = (text: string): string =>
  text.replace(/[劔]/g, "劒").replace(/[栁]/g, "柳").replace(/[栢]/g, "柏");

const gz = (pair: string): number => {
  const s = STEMS.indexOf(pair.charAt(0));
  const b = BRANCHES.indexOf(pair.charAt(1));
  return (((6 * s - 5 * b) % 60) + 60) % 60;
};
const has = (day: string, han: string): boolean => {
  const { lucky, unlucky } = daySpirits(day);
  return [...lucky, ...unlucky].some((spirit) => spirit.han === han);
};

// Every day of 2000-2030 in each solar-term month: enough to meet all 60 can chi in each.
const DAYS = new Map<number, string[]>();
for (let jd = jdFromSolar(2000, 1, 1); jd < jdFromSolar(2031, 1, 1); jd++) {
  const m = (termMonthChi(jd) + 10) % 12;
  const { year, month, day } = solarFromJd(jd);
  const list = DAYS.get(m) ?? [];
  list.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  DAYS.set(m, list);
}

test.each(book.months.map((month, m) => [month.volume, m, month.header] as const))(
  "quyển %i: header spirits land on the printed stem or branch",
  (_, m, header) => {
    const days = (DAYS.get(m) ?? []).slice(0, 120);
    for (const [pattern, han] of HEADER) {
      const printed = pattern.exec(header)?.[1]?.replace("夘", "卯");
      if (!printed || "坤乾艮巽".includes(printed)) continue;
      // The text mixes up 己 and 巳: the five virtues are stems, the rest branches.
      const target = STEM_SPIRITS.includes(han)
        ? printed.replace("巳", "己")
        : printed.replace("己", "巳");
      for (const day of days) {
        const { can, chi } = dayCanChi(day);
        const expected = STEM_SPIRITS.includes(han)
          ? STEMS.charAt(can) === target
          : BRANCHES.charAt(chi) === target;
        if (has(day, han) !== expected) throw new Error(`${han} on ${day}, month ${m}`);
      }
    }
  },
);

test.each(book.months.map((month, m) => [month.volume, m, month.days] as const))(
  "quyển %i: every printed day row has its trực, bảo/nghĩa/chế/chuyên/phạt and nạp âm",
  (_, m, rows) => {
    const byGz = new Map(
      (DAYS.get(m) ?? []).map((day) => {
        const { can, chi } = dayCanChi(day);
        return [gz(STEMS.charAt(can) + BRANCHES.charAt(chi)), day];
      }),
    );
    const names = new Map<number, string>();
    for (const [pair = "", napAm = "", relation = "", officer = ""] of rows) {
      const day = byGz.get(gz(pair.replace("夘", "卯")));
      if (!day) throw new Error(`no ${pair} in month ${m}`);
      expect(dayOfficer(day).index).toBe(OFFICERS.indexOf(officer));
      expect(has(day, RELATION[relation] ?? "")).toBe(true);
      names.set(soundElement(dayCanChi(day)).index, normal(napAm));
    }
    for (const [index, name] of names)
      expect(name).toBe(BOOK_NAP_AM.slice(index * 3, index * 3 + 3));
  },
);

// Where the book's notes (按, 考原) correct the older 歴例 tables, the corrected table wins.
test.each([
  // 卷4 八風 按: spring 丁丑丁巳 (not 己酉), autumn 丁未丁亥 (not 辛未).
  [
    "八風",
    "丁丑丁巳|丁丑丁巳|丁丑丁巳|甲申甲辰|甲申甲辰|甲申甲辰|丁未丁亥|丁未丁亥|丁未丁亥|甲戌甲寅|甲戌甲寅|甲戌甲寅",
  ],
  // 卷4 地囊 考原: 23 of the 48 old characters were miscopied.
  [
    "地囊",
    "庚子庚午|乙未癸丑|甲子壬午|己卯己酉|壬戌甲辰|丙辰丙戌|丁巳丁亥|丙寅丙申|辛丑辛未|戊寅戊申|辛卯辛酉|癸酉乙卯",
  ],
] as const)("%s follows the corrected table", (han, table) => {
  const months = table.split("|");
  for (const [m, days] of DAYS) {
    const want = new Set([0, 2].map((i) => gz(months[m]!.slice(i, i + 2))));
    for (const day of days.slice(0, 120)) {
      const { can, chi } = dayCanChi(day);
      expect([day, has(day, han)]).toEqual([day, want.has(gz(STEMS[can]! + BRANCHES[chi]!))]);
    }
  }
});

test("term-day spirits follow the printed offsets", () => {
  // Lập xuân 2026: Feb 4. Tứ tuyệt the day before, khí vãng vong 7 days after.
  expect(has("2026-02-03", "四絕")).toBe(true);
  expect(has("2026-02-11", "氣往亡")).toBe(true);
  expect(has("2026-02-10", "氣往亡")).toBe(false);
  // Xuân phân 2026: Mar 20. Tứ ly the day before; the day itself is Phân Chí.
  expect(has("2026-03-19", "四離")).toBe(true);
  expect(has("2026-03-20", "分至")).toBe(true);
  // Tiểu hàn 2026 (Jan 5) + 30 days lands in the next month.
  expect(has("2026-02-04", "氣往亡")).toBe(true);
});

test("Thổ vượng dụng sự runs from sun longitude 297° to Lập xuân and adds Tỵ/Ngọ to Mẫu Thương", () => {
  expect(has("2026-01-16", "土王用事")).toBe(false);
  expect(has("2026-01-17", "土王用事")).toBe(true);
  expect(has("2026-02-03", "土王用事")).toBe(true);
  expect(has("2026-02-04", "土王用事")).toBe(false);
  expect(has("2026-01-19", "母倉")).toBe(true); // Quý Tỵ, inside Thổ vượng
  expect(has("2026-01-07", "母倉")).toBe(false); // Tân Tỵ, before it
});

test("matches the Ngọc Hạp lists of a Vietnamese almanac when lunar and solar-term months agree", () => {
  // ngaydep.com; it adds no bảo/nghĩa/chuyên/phạt, phản chi, vô lộc or nguyệt kỵ.
  const names = (day: string): string[][] => {
    const { lucky, unlucky } = daySpirits(day);
    return [lucky.map((s) => s.name), unlucky.map((s) => s.name)];
  };
  expect(names("2026-12-14")).toEqual([
    ["Nguyệt Đức", "Thời Dương", "Sinh Khí"],
    ["Ngũ Hư", "Cửu Không", "Vãng Vong", "Phạt Nhật", "Thiên Hình"],
  ]);
  expect(names("2026-02-17")[0]).toEqual([
    "Thiên Đức Hợp",
    "Nguyệt Không",
    "Dương Đức",
    "Tam Hợp",
    "Thiên Hỷ",
    "Thiên Y",
    "Tư Mệnh",
  ]);
  expect(names("2023-09-28")[0]).toEqual(["Mẫu Thương", "Tam Hợp", "Thời Âm", "Kim Đường"]);
});
