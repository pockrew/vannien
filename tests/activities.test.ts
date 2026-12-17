import { expect, test } from "bun:test";

import { type ActivityNote, dayActivities } from "#src/activities.ts";
import { dayCanChi } from "#src/canchi.ts";
import { dayOfficer } from "#src/facts.ts";
import { jdFromSolar, solarFromJd } from "#src/jd.ts";
import { termMonthChi } from "#src/solar-term.ts";
import { daySpirits } from "#src/spirits.ts";

// Clauses of 協紀辨方書 quyển 10 (宜忌 表例, 鋪註條例), each checked on every day of 2000-2030 it
// applies to. Months are named by branch; 正月 = Dần.

const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const STEMS = "甲乙丙丁戊己庚辛壬癸";

interface Probe {
  iso: string;
  month: string;
  gz: string;
  officer: string;
  spirits: Set<string>;
  notes: Map<string, ActivityNote>;
}

const DAYS: Probe[] = [];
for (let jd = jdFromSolar(2000, 1, 1); jd < jdFromSolar(2031, 1, 1); jd++) {
  const { year, month, day } = solarFromJd(jd);
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const { can, chi } = dayCanChi(iso);
  const { lucky, unlucky } = daySpirits(iso);
  DAYS.push({
    iso,
    month: BRANCHES[termMonthChi(jd)]!,
    gz: STEMS[can]! + BRANCHES[chi]!,
    officer: "建除滿平定執破危成收開閉"[dayOfficer(iso).index]!,
    spirits: new Set([...lucky, ...unlucky].map((s) => s.han)),
    notes: new Map(dayActivities(iso).notes.map((n) => [n.han, n])),
  });
}

const has = (p: Probe, names: string): boolean => names.split(" ").some((n) => p.spirits.has(n));
const where = (pred: (p: Probe) => boolean): Probe[] => {
  const days = DAYS.filter(pred);
  expect(days.length).toBeGreaterThan(0);
  return days;
};
const allAvoided = (p: Probe): boolean =>
  [...p.notes.values()].every((n) => n.avoid && !n.suitable);
const DE = "天德 月德 天德合 月德合";
// Entries a 德 can weigh; all others hold (猶忌, 專忌, day signs).
const SOFT = new Set(
  "月建 月破 大耗 平日 死神 收日 滿日 閉日 劫煞 災煞 月煞 月刑 月害 月厭 地火 厭對 大時 天吏 死氣 小耗 四耗 五墓 九空 復日 重日 五離".split(
    " ",
  ),
);

test("lists the 37 民用 activities and never marks one both 宜 and 忌", () => {
  const notes = [...DAYS[0]!.notes.values()];
  expect(notes).toHaveLength(37);
  expect(notes.map((n) => n.han).slice(0, 3)).toEqual(["祭祀", "上表章", "上官"]);
  for (const p of DAYS) for (const n of p.notes.values()) expect(n.suitable && n.avoid).toBe(false);
});

test("宜 needs a listed 宜 sign of the day", () => {
  for (const p of DAYS)
    for (const n of p.notes.values()) if (n.suitable) expect(n.favour.length).toBeGreaterThan(0);
});

test("月破: 卯酉月 諸事皆忌; 子午未申月 諸事皆忌 unless with 月德/德合, then still 忌療病", () => {
  for (const p of where((p) => p.officer === "破" && "卯酉".includes(p.month)))
    expect([p.iso, allAvoided(p)]).toEqual([p.iso, true]);
  for (const p of where((p) => p.officer === "破" && "子午未申".includes(p.month))) {
    if (has(p, "月德 天德合 月德合")) {
      expect([p.iso, p.notes.get("療病")!.avoid]).toEqual([p.iso, true]);
      expect([p.iso, p.notes.get("祭祀")!.avoid]).toEqual([
        p.iso,
        has(p, "天狗") || p.gz[1] === "寅",
      ]);
    } else expect([p.iso, allAvoided(p)]).toEqual([p.iso, true]);
  }
});

test("子午月厭建會: 諸事皆忌, but 如常例 with 天赦", () => {
  for (const p of where((p) => "子午".includes(p.month) && p.officer === "建")) {
    if (has(p, "天赦")) {
      expect(p.notes.get("祭祀")!.avoid).toBe(false);
      expect(p.notes.get("嫁娶")!.avoid).toBe(true);
    } else expect([p.iso, allAvoided(p)]).toEqual([p.iso, true]);
  }
});

test("劫煞 寅申月 (收日, 長生, 六合): 止忌軍事療病", () => {
  for (const p of where(
    (p) => "寅申".includes(p.month) && has(p, "劫煞") && !has(p, "上朔 四離 四絕"),
  )) {
    expect(p.notes.get("療病")!.avoid).toBe(true);
    // 冠帶 lists only 收日 and 劫煞 of the day's signs here; neither forbids it.
    const crown = p.notes.get("冠帶")!;
    if (crown.oppose.every((s) => s.han === "收日" || s.han === "劫煞"))
      expect([p.iso, crown.avoid]).toEqual([p.iso, false]);
  }
});

test("劫煞 辰戌丑未月 without a 德: 凡所忌者則不註宜所宜者亦不註忌", () => {
  // 剃頭 is 宜 on 除日, which 劫煞 is in these months, and lists 劫煞 among its 忌.
  for (const p of where((p) => "辰戌丑未".includes(p.month) && has(p, "劫煞") && !has(p, DE))) {
    const shave = p.notes.get("剃頭")!;
    if (shave.oppose.length === 1)
      expect([p.iso, shave.suitable, shave.avoid]).toEqual([p.iso, false, false]);
  }
});

test("special days: 三陰 正月辛酉 and 陰陽大會 諸事皆忌; 德合赦願所會之辰 諸事不忌", () => {
  for (const p of where((p) => p.month === "寅" && (p.gz === "辛酉" || p.gz === "甲戌")))
    expect([p.iso, allAvoided(p)]).toEqual([p.iso, true]);
  for (const p of where((p) => p.month === "卯" && p.gz === "甲戌" && !has(p, "上朔 四離 四絕")))
    for (const n of p.notes.values())
      if (n.avoid)
        expect([p.iso, n.han, n.oppose.some((s) => !SOFT.has(s.han))]).toEqual([
          p.iso,
          n.han,
          true,
        ]);
});

test("無祿 癸亥 is never lifted: 止註祭祀解除沐浴…", () => {
  const rest = "祭祀 沐浴 剃頭 掃舍宇 平治道塗 破屋壞垣 伐木".split(" ");
  for (const p of where((p) => p.gz === "癸亥"))
    for (const n of p.notes.values()) if (!rest.includes(n.han)) expect(n.suitable).toBe(false);
});

test("上朔, 四離, 四絕: 止不忌祭祀解除沐浴…餘事皆忌", () => {
  for (const p of where((p) => has(p, "上朔 四離 四絕"))) {
    expect(p.notes.get("嫁娶")!.avoid).toBe(true);
    expect(p.notes.get("開市")!.avoid).toBe(true);
  }
});

test("開日不註宜破土安葬啟攢; 伐木 宜 only from Lập đông to Lập xuân", () => {
  for (const p of where((p) => p.officer === "開"))
    for (const han of ["破土", "安葬", "啓攢"]) expect(p.notes.get(han)!.suitable).toBe(false);
  for (const p of where((p) => p.notes.get("伐木")!.suitable)) expect("亥子丑").toContain(p.month);
});

test("吉凶相抵 on 結婚姻 leaves 嫁娶 忌 only for entries that hold (猶忌, 專忌)", () => {
  const cancelled = where((p) => {
    const n = p.notes.get("結婚姻")!;
    const special = has(p, "上朔 四離 四絕 晦日 無祿 月忌 分至");
    return !special && !n.avoid && !n.suitable && n.oppose.length > 0 && n.favour.length > 0;
  });
  for (const p of cancelled) {
    const wed = p.notes.get("嫁娶")!;
    if (wed.avoid && !has(p, "上朔 四離 四絕"))
      expect([p.iso, wed.oppose.some((s) => !SOFT.has(s.han))]).toEqual([p.iso, true]);
  }
});

test("2026-12-14, Nhâm Tuất, Khai, Tý month with 月德: 九空 lifted, 往亡 holds", () => {
  const { suitable, avoid } = dayActivities("2026-12-14");
  const names = (list: { han: string }[]) => list.map((a) => a.han);
  // 子午卯酉月值開日與月德…併則不忌 (九空): 開市 stays 宜.
  expect(names(suitable)).toContain("開市");
  expect(names(suitable)).toContain("結婚姻");
  // 往亡 與德合赦願併猶忌.
  expect(names(avoid)).toEqual(expect.arrayContaining(["嫁娶", "移徙", "出行", "捕捉"]));
  // 開日: 破土, 安葬, 啓攢 neither 宜 nor 忌.
  for (const han of ["破土", "安葬", "啓攢"]) {
    expect(names(suitable)).not.toContain(han);
    expect(names(avoid)).not.toContain(han);
  }
});
