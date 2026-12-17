import { CAN, CHI } from "./canchi.ts";
import { toJd } from "./convert.ts";
import { TRUC } from "./facts.ts";
import { type Day, readDay, type Spirit, spiritsOf } from "./spirits.ts";
import type { DateInput, InputOptions } from "./types.ts";
import { mod } from "./util.ts";

// Activities (việc nên / kiêng) of 欽定協紀辨方書: the 37 民用 activities with their 宜 and 忌
// lists from quyển 11 (用事), weighed by the rules of quyển 10 (宜忌, 鋪註條例). Months are
// solar-term months, numbered as in the book: 正月 = Dần = m 0.

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const OFFICERS = "建除滿平定執破危成收開閉";

const DE = "天德 月德 天德合 月德合";
const ER = `${DE} 天赦 天願`;
const BLESS = `${DE} 天赦 天願 月恩 四相 時德`;
const BUILD = `${BLESS} 三合 開日`;
const SOW = `天德 月德 天德合 月德合 天赦 母倉 天願 月恩 四相 時德 民日 開日 五富`;
const BREAKS = "月破 平日 收日";
const SHA = "劫煞 災煞 月煞 月刑";
const EARTH = "土符 地囊 土王用事";

// [han, Vietnamese name, 宜, 忌]. The last two are internal: their weighing spills over to 剃頭
// and 牧養 (鋪註條例) but they are not 民用 activities.
type Row = [han: string, name: string, good: string, bad: string];
const ROWS = (): Row[] => [
  ["祭祀", "Cúng tế", `${BLESS} 天巫 開日 普護 福生 聖心 益後 續世`, "天狗 寅日"],
  [
    "上表章",
    "Dâng biểu, nộp đơn",
    `${DE} 月空 天赦 天願 臨日 福德 開日 解神`,
    `月建 ${BREAKS} 閉日 ${SHA} 月害 月厭 大時 天吏 四廢 往亡 反支`,
  ],
  [
    "上官",
    "Nhậm chức",
    `${BLESS} 王日 官日 守日 相日 臨日 建日 吉期 天喜 開日`,
    `${BREAKS} 滿日 閉日 ${SHA} 月厭 大時 天吏 四廢 五墓 往亡`,
  ],
  ["入學", "Nhập học", "成日 開日", ""],
  ["冠帶", "Lễ trưởng thành", "定日", `${BREAKS} ${SHA} 月厭 大時 天吏 四廢 五墓 丑日`],
  [
    "結婚姻",
    "Dạm ngõ, đính hôn",
    `${BLESS} 民日 三合 天喜 六合 五合`,
    `月建 ${BREAKS} 滿日 閉日 ${SHA} 月害 月厭 大時 天吏 四廢 四忌 四窮 五墓 五離 八專`,
  ],
  [
    "會親友",
    "Họp mặt thân hữu",
    `${DE} 天恩 天赦 天願 月恩 四相 時德 王日 民日 三合 福德 天喜 開日 六合 五合`,
    `${BREAKS} 閉日 ${SHA} 月害 月厭 四廢 五離 酉日`,
  ],
  [
    "嫁娶",
    "Cưới gả",
    `${ER} 三合 天喜 六合 不將`,
    `${BREAKS} 閉日 ${SHA} 月害 月厭 厭對 大時 天吏 四廢 四忌 四窮 五墓 往亡 八專 亥日`,
  ],
  [
    "進人口",
    "Nhận người, thuê người",
    "天願 民日 三合 滿日 收日 六合 天倉",
    `月破 平日 死神 閉日 ${SHA} 月害 月厭 大時 天吏 四廢 四窮 五墓 九空 往亡`,
  ],
  [
    "出行",
    "Xuất hành",
    `${BLESS} 王日 驛馬 天馬 建日 吉期 天喜 開日`,
    `${BREAKS} 閉日 ${SHA} 月厭 大時 天吏 天賊 四廢 五墓 往亡 巳日`,
  ],
  [
    "移徙",
    "Chuyển nhà",
    `${BLESS} 民日 驛馬 天馬 成日 開日`,
    `${BREAKS} 閉日 ${SHA} 月厭 大時 天吏 四廢 五墓 歸忌 往亡`,
  ],
  ["安牀", "Kê giường", "危日", `${BREAKS} 閉日 ${SHA} 月厭 大時 天吏 四廢 五墓 申日`],
  // 忌伏社日 skipped: phục xã is not computed (owner decision 2026-12-17).
  ["沐浴", "Tắm gội", "除日 解神 除神 亥日 子日", ""],
  ["剃頭", "Cắt tóc", "除日 解神 除神", `月建 月破 ${SHA} 月厭 丁日 十二日 十五日`],
  // 忌朔弦望: 朔 (day 1) only; 十五日 stands in for 望, huyền/vọng are not computed (owner decision 2026-12-17).
  [
    "療病",
    "Chữa bệnh",
    `${DE} 天赦 月恩 四相 時德 天后 除日 破日 天醫 開日 解神 除神`,
    `月建 平日 死神 收日 滿日 閉日 ${SHA} 月害 月厭 大時 遊禍 天吏 死氣 四廢 五墓 往亡 未日 十五日 朔日`,
  ],
  ["裁衣", "May mặc", `${BLESS} 王日 三合 滿日 開日 復日`, `${BREAKS} ${SHA} 月厭 四廢`],
  [
    "修造",
    "Sửa chữa, xây nhà",
    BUILD,
    `月建 土府 ${BREAKS} 閉日 ${SHA} 月厭 大時 天吏 四廢 五墓 ${EARTH}`,
  ],
  ["動土", "Động thổ", BUILD, `月建 土府 ${BREAKS} 閉日 ${SHA} 月厭 大時 天吏 四廢 五墓 ${EARTH}`],
  [
    "豎柱上梁",
    "Dựng cột, gác đòn dông",
    BUILD,
    `月建 ${BREAKS} 閉日 ${SHA} 月厭 大時 天吏 四廢 五墓`,
  ],
  ["經絡", "Dệt, quay tơ", "天願 三合 滿日 六合 五富", `${BREAKS} ${SHA} 月害 月厭 四廢 庚日`],
  [
    "開市",
    "Khai trương",
    "天願 民日 滿日 成日 開日 五富",
    `月破 大耗 平日 收日 閉日 ${SHA} 月害 月厭 大時 天吏 小耗 四耗 四廢 四窮 五墓 九空`,
  ],
  [
    "立券交易",
    "Ký kết, giao dịch",
    "天願 民日 三合 滿日 六合 五富 五合",
    `月破 大耗 平日 收日 ${SHA} 月害 月厭 大時 天吏 小耗 四耗 四廢 四窮 五墓 九空 五離`,
  ],
  [
    "納財",
    "Nạp tài",
    "母倉 天願 月恩 四相 時德 民日 三合 滿日 收日 六合 五富 天倉",
    `月破 大耗 平日 ${SHA} 月害 月厭 大時 天吏 小耗 四耗 四廢 四窮 九空`,
  ],
  [
    "修置産室",
    "Sửa phòng sinh",
    "開日",
    `月建 土府 月破 平日 死神 收日 閉日 ${SHA} 月害 月厭 大時 天吏 死氣 四廢 五墓 ${EARTH}`,
  ],
  // 壬日止忌開渠, 卯日止忌穿井: one row, so either day marks it.
  [
    "開渠穿井",
    "Đào mương, đào giếng",
    "開日",
    `土府 ${BREAKS} 閉日 ${SHA} 月厭 四廢 ${EARTH} 壬日 卯日`,
  ],
  ["安碓磑", "Đặt cối xay, cối giã", "三合 開日", `土府 月破 ${SHA} 月厭 四廢 ${EARTH}`],
  ["掃舍宇", "Quét dọn nhà", "除日 除神", ""],
  ["平治道塗", "Sửa đường", "平日", `土府 月厭 ${EARTH}`],
  ["破屋壞垣", "Phá dỡ nhà, tường", "月破", `月建 土府 ${SHA} 月厭 ${EARTH}`],
  // 宜 only from Lập đông to Lập xuân (see `seasonal`).
  ["伐木", "Chặt cây", "危日 午日 申日", "月建 月破 月厭 生氣"],
  ["捕捉", "Truy bắt", "執日 收日", "往亡"],
  // 宜 only from Sương giáng to Lập xuân (see `seasonal`).
  ["畋獵", "Săn bắn", "執日 危日 收日", `${DE} 天赦 生氣 往亡`],
  [
    "栽種",
    "Trồng trọt",
    SOW,
    `月建 土府 月破 平日 死神 ${SHA} 月厭 地火 大時 天吏 死氣 四廢 五墓 九焦 乙日 土符 地囊 土王用事`,
  ],
  ["牧養", "Chăn nuôi", SOW, `月破 平日 死神 ${SHA} 月害 月厭 大時 天吏 四廢 五墓`],
  [
    "破土",
    "Phá thổ (đào huyệt)",
    "鳴吠 鳴吠對",
    `月建 土府 ${BREAKS} ${SHA} 月害 月厭 四廢 五墓 ${EARTH} 復日 重日`,
  ],
  [
    "安葬",
    "An táng",
    `${DE} 天赦 天願 六合 鳴吠`,
    `月建 ${BREAKS} ${SHA} 月害 月厭 四廢 四忌 四窮 五墓 復日 重日`,
  ],
  ["啓攢", "Cải táng", "鳴吠對", `月建 ${BREAKS} ${SHA} 月害 月厭 四廢 五墓 復日 重日`],
  [
    "解除",
    "Giải trừ",
    `${DE} 天赦 月恩 四相 時德 除日 開日 解神 除神`,
    `月建 平日 死神 收日 ${SHA} 月厭 大時 遊禍 天吏 死氣 四廢 五墓`,
  ],
  [
    "納畜",
    "Mua gia súc",
    `${DE} 天赦 母倉 天願 民日 三合 收日 六合 五富 天倉`,
    `月破 平日 死神 ${SHA} 月害 月厭 大時 天吏 四廢 五墓`,
  ],
];
const PUBLIC = 37;

// How a 忌 entry acts on a day (quyển 10): forbid what it lists, nothing, both 宜 and 忌 dropped
// (吉凶相抵), everything (諸事皆忌), only some of its list, or all activities but some.
const NORMAL = 1;
const NONE = 0;
const CANCEL = 2;
const ALL = 3;
type Effect = number | { only: string } | { except: string };

const HEAL = { only: "療病" };
// 月厭 with a 德 in Dần, Thân, Sửu, Mùi months: 止忌行幸…上官…結婚姻…嫁娶…療病…般移…栽種.
const YAN_ONLY = { only: "出行 上官 結婚姻 嫁娶 療病 移徙 栽種" };
// 月破 with a 德 in Tý, Ngọ, Mùi, Thân months still forbids 解除, 療病 and 破屋壞垣.
const BREAK_FREE = { except: "祭祀 入學 沐浴 掃舍宇 平治道塗 捕捉 畋獵" };

// Days by solar-term month (正月 first), as can chi pairs.
const byMonth = (text: string): number[][] =>
  text
    .split("|")
    .map((month) =>
      Array.from({ length: month.length / 2 }, (_, i) =>
        mod(6 * STEMS.indexOf(month[i * 2]!) - 5 * BRANCHES.indexOf(month[i * 2 + 1]!), 60),
      ),
    );
// 諸事皆忌 (月建, 月破, 月厭 notes): 陰陽大會/小會, 陰位, 陰陽交破, 陰陽擊衝, 陽破陰衝, 陰道衝陽,
// 三陰, 陰錯 on a 月破 day, 絕陰/絕陽.
const SPECIAL = (): number[][][] => [
  byMonth(
    "甲戌辛酉|乙酉己卯己酉辛酉|戊辰庚辰|己巳癸亥戊辰|丙午戊午壬子|丁巳癸丑|庚辰乙卯|辛卯己酉己卯乙卯|戊戌甲戌|己亥丁巳戊戌|壬子戊子丙午|癸亥丁未",
  ),
  // 陽錯: 從建所忌 even with a 德.
  byMonth("甲寅|乙卯|甲辰|丁巳||丁未己未|庚申|辛酉|庚戌|癸亥||癸丑"),
  // 陰錯: 從厭所忌 even with a 德.
  byMonth("庚戌||庚申|丁未己未||己巳|甲辰||甲寅|癸丑||"),
  // 歲薄, 逐陣: 從月厭所忌, and 天吏/大時 keep their full weight.
  byMonth("|||丙午戊午||丙午戊午||||壬子戊子||壬子戊子"),
  // 不從德(合/願)所宜.
  byMonth("|||丙午||戊午己未己巳||||||"),
  // 德合與赦願所會之辰: 諸事不忌.
  byMonth("|甲戌||丙申||甲子|戊申|庚辰|辛卯|甲子||甲子"),
];
let special: number[][][] | undefined;

/** What the book says about each activity on a day. */
export interface ActivityNote {
  /** Name in the book, in Chinese characters. */
  han: string;
  /** Vietnamese name, e.g. "Cưới gả". */
  name: string;
  /** Marked nên làm. */
  suitable: boolean;
  /** Marked kiêng. */
  avoid: boolean;
  /** The day's spirits and day signs the book lists as nên for it. */
  favour: Spirit[];
  /** The day's spirits and day signs the book lists as kiêng for it. */
  oppose: Spirit[];
}

/** One activity. */
export interface Activity {
  /** Name in the book, in Chinese characters. */
  han: string;
  /** Vietnamese name, e.g. "Cưới gả". */
  name: string;
}

/** Activities of a day, in the book's order. */
export interface DayActivities {
  /** Marked nên làm. */
  suitable: Activity[];
  /** Marked kiêng. */
  avoid: Activity[];
  /** All 37 activities. */
  notes: ActivityNote[];
}

interface Context {
  d: Day;
  has: (names: string) => boolean;
  at: (branches: string) => boolean;
  /** 陽錯, 陰錯: 月建, 月厭 keep their full weight. */
  yangCuo: boolean;
  yinCuo: boolean;
  /** 歲薄, 逐陣 or 四廢: 天吏 and 大時 keep their full weight. */
  heavy: boolean;
}

/** The weight of a 忌 entry on this day (quyển 10, 表例). */
const effect = (token: string, c: Context): Effect => {
  const { has, at } = c;
  const de = has(DE);
  switch (token) {
    case "月建":
      if (c.yangCuo) return NORMAL;
      if ((at("子午") && has("月厭")) || (at("辰午酉亥") && has("月刑"))) return NONE;
      return has(`${DE} 天赦 月恩 四相`)
        ? { only: "修造 動土 修置産室 開渠穿井 安碓磑 平治道塗 破屋壞垣 伐木 栽種 破土" }
        : NORMAL;
    case "月破":
    case "大耗":
      if (at("卯酉")) return ALL;
      if (at("子午未申")) return has("月德 天德合 月德合") ? BREAK_FREE : ALL;
      return NORMAL;
    case "平日":
    case "死神":
      if (at("亥")) return HEAL;
      if (at("申")) return has("天德 月德合") ? HEAL : NORMAL;
      if (at("卯酉")) return has("月德") ? CANCEL : NORMAL;
      if (at("午")) return has("月德合") ? CANCEL : NORMAL;
      return NONE; // Dần, Tỵ, Tý: 從月刑論; Thìn, Tuất, Sửu, Mùi: 從月煞論.
    case "收日":
      if (at("子午")) return has("月德合") ? CANCEL : NORMAL;
      if (at("酉")) return has("月德") ? CANCEL : NORMAL;
      if (at("辰未")) return de ? HEAL : NORMAL;
      return NONE; // Dần, Thân, Tỵ, Hợi: 從劫煞論; Mão, Sửu, Tuất: 從月刑論.
    case "滿日":
      if (at("寅申子午卯酉")) return has("月德 天德合 月德合 月恩 四相") ? NONE : NORMAL;
      return NONE; // Thìn, Tuất, Sửu, Mùi: 從災煞論; Tỵ, Hợi: 從月厭論.
    case "閉日":
      if (at("寅申巳亥")) return NONE; // 從月煞論
      return has(ER) ? CANCEL : NORMAL;
    case "劫煞":
      if (at("寅申")) return HEAL;
      if (at("巳亥")) return has("月德 天德合") ? HEAL : NORMAL;
      if (at("辰戌丑未")) return de ? HEAL : CANCEL;
      return has("月德 月德合") ? CANCEL : NORMAL;
    case "災煞":
      if (at("寅申巳亥")) return de ? HEAL : CANCEL;
      if (at("辰戌丑未")) return de ? HEAL : NORMAL;
      return NONE; // 從月破論
    case "月煞":
      if (at("卯酉")) return has("月德 天願") ? HEAL : CANCEL;
      if (at("子午")) return has("月德合") ? CANCEL : NORMAL;
      return de ? NORMAL : ALL;
    case "月刑":
      if (at("巳")) return has("月德 天德合 天願") ? HEAL : CANCEL;
      if (at("寅辰酉亥丑戌")) return de ? CANCEL : NORMAL;
      if (at("子卯未申")) return de ? NORMAL : ALL;
      return NONE; // 從月厭論
    case "月害":
      if (at("卯酉丑未")) return has("天德 月德") ? HEAL : NORMAL;
      if (at("辰戌")) return has("天德合 月德合") ? CANCEL : NORMAL;
      return NONE; // 從重論
    case "月厭":
    case "地火":
      if (c.yinCuo) return NORMAL;
      if (at("寅申丑未")) return has("月德 天德合 月德合") ? YAN_ONLY : NORMAL;
      if (at("辰戌巳亥")) return has("天德 月德 月德合") ? CANCEL : NORMAL;
      if (at("子午")) return has("天赦") ? NORMAL : ALL;
      return ALL;
    case "厭對":
      return has(`${DE} 天赦`) ? NONE : NORMAL;
    case "大時":
      if (c.heavy) return NORMAL;
      if (at("寅申巳亥辰戌")) return NONE;
      if (at("丑未")) return has("天德 月德") ? NONE : NORMAL;
      if (at("子午")) return has("月德合") ? CANCEL : NORMAL;
      if (at("酉")) return has("月德") ? CANCEL : NORMAL;
      return NONE; // 從月刑論
    case "天吏":
      if (c.heavy) return NORMAL;
      if (at("寅申巳亥")) return de ? HEAL : NORMAL;
      if (at("辰戌丑未")) return has(ER) ? CANCEL : NORMAL;
      return NONE; // 從平日論
    case "死氣":
      return de && !(at("辰戌") && has("月厭")) ? HEAL : NORMAL;
    case "小耗":
      return has(`${DE} 天願`) && !(at("子午卯酉") && has("劫煞")) ? NONE : NORMAL;
    case "四耗":
      return (at("辰") && has("天德 月德")) ||
        (at("寅申") && has("天德合")) ||
        (at("巳") && has("月德合")) ||
        (at("辰戌丑未") && has("三合"))
        ? NONE
        : NORMAL;
    case "四廢":
      return has("月破") ? ALL : NORMAL;
    case "四忌":
    case "四窮":
      return c.d.m === 0 && c.d.gz === 11 && has("天願") ? NONE : NORMAL;
    case "五墓":
      return at("子午") && has("月德") ? NONE : NORMAL;
    case "九空":
      return at("寅申子午卯酉") && !de ? NORMAL : NONE;
    case "復日":
    case "重日":
      return has(`${DE} 天赦 六合`) ? CANCEL : NORMAL;
    case "五離":
      return has(`${DE} 天赦 三合 六合`) ? NONE : NORMAL;
    case "八專":
      return has("天願") ? NONE : NORMAL;
    default:
      return NORMAL;
  }
};

// Entries whose weight the 德 can change; every other 忌 holds (猶忌, 專忌) when 吉凶相抵 spreads.
const SOFT =
  "月建 月破 大耗 平日 死神 收日 滿日 閉日 劫煞 災煞 月煞 月刑 月害 月厭 地火 厭對 大時 天吏 死氣 小耗 四耗 五墓 九空 復日 重日 五離";

// 吉凶相抵 on one activity keeps its kin free of 忌 too (鋪註條例).
const KIN: [string, string][] = [
  ["結婚姻", "冠帶 嫁娶 進人口"],
  ["嫁娶", "冠帶 結婚姻 進人口 移徙 安牀"],
  ["移徙", "安牀"],
  ["安牀", "移徙"],
  ["解除", "剃頭"],
  ["修造", "豎柱上梁 修置産室 開渠穿井 安碓磑 平治道塗 破屋壞垣"],
  ["動土", "豎柱上梁 修置産室 開渠穿井 安碓磑 平治道塗 破屋壞垣"],
  ["豎柱上梁", "修造 動土 修置産室 開渠穿井 安碓磑 平治道塗 破屋壞垣"],
  ["開市", "立券交易 納財"],
  ["立券交易", "開市 納財"],
  ["納財", "開市 立券交易"],
  ["牧養", "納畜"],
  ["納畜", "牧養"],
];

// 祿 of each stem, for 無祿 days whose 祿 is filled (填實) by the year, month or sun.
const LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
// 歲德合/月德合 and 天德合/歲德 meetings, by year stem mod 5: month branches then the day.
const MEET = [
  "亥卯未己丑",
  "巳酉丑乙巳 亥庚辰",
  "寅午戌辛巳 巳丙申",
  "申子辰丁亥 寅壬申",
  "申戊戌",
];

const noLu = (d: Day, has: (names: string) => boolean): boolean => {
  if (d.gz === 59) return true; // 癸亥: 干支俱盡, never lifted.
  const lu = LU[d.stem]!;
  const sun = mod(10 - Math.floor(d.term / 2), 12);
  const monthStem = mod(2 * d.yearStem + 2 + d.m, 10);
  if (has("天德 月德") || d.yearBranch === lu || d.mb === lu || sun === lu) return false;
  if (d.yearStem === d.stem || monthStem === d.stem) return false;
  return !MEET[d.yearStem % 5]!.split(" ").some((meet) => {
    const day = meet.slice(-2);
    return (
      meet.slice(0, -2).includes(BRANCHES[d.mb]!) &&
      STEMS.indexOf(day[0]!) === d.stem &&
      BRANCHES.indexOf(day[1]!) === d.branch
    );
  });
};

// Rule strings are split once and kept.
const split = new Map<string, string[]>();
const words = (text: string): string[] => {
  let list = split.get(text);
  if (!list) split.set(text, (list = text ? text.split(" ") : []));
  return list;
};
const inList = (text: string, han: string): boolean => words(text).includes(han);
let rowCache: Row[] | undefined;

/**
 * Việc nên làm and việc kiêng of a day, for the 37 everyday activities (dân dụng) of
 * Khâm định Hiệp Kỷ Biện Phương Thư (1739), weighed by the book's rules. Each note also lists the day's spirits behind it.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayActivities = (input: DateInput, options?: InputOptions): DayActivities => {
  const d = readDay(toJd(input, options));
  const spirits = spiritsOf(d);
  const signs = new Map<string, string>();
  for (const s of [...spirits.lucky, ...spirits.unlucky]) signs.set(s.han, s.name);
  if (signs.has("氣往亡")) signs.set("往亡", signs.get("氣往亡")!);
  signs.set(`${OFFICERS[d.officer]}日`, `Trực ${TRUC[d.officer]}`);
  signs.set(`${STEMS[d.stem]}日`, `Ngày ${CAN[d.stem]}`);
  signs.set(`${BRANCHES[d.branch]}日`, `Ngày ${CHI[d.branch]}`);
  if (d.lunarDay === 1) signs.set("朔日", "Mùng 1");
  if (d.lunarDay === 12) signs.set("十二日", "Ngày 12");
  if (d.lunarDay === 15) signs.set("十五日", "Ngày 15");

  special ??= SPECIAL();
  const day = (list: number[][]): boolean => list[d.m]?.includes(d.gz) ?? false;
  const [allDays, yangCuo, yinCuo, suiBo, noDe, free] = special.map(day) as boolean[];
  const has = (names: string): boolean => words(names).some((name) => signs.has(name));
  const c: Context = {
    d,
    has,
    yangCuo: yangCuo!,
    yinCuo: yinCuo!,
    at: (branches) => branches.includes(BRANCHES[d.mb]!),
    heavy: suiBo! || has("四廢"),
  };
  // 歲薄/逐陣 follow 月厭 without being 月厭 days.
  if (suiBo) signs.set("月厭", "Nguyệt Yếm");

  // Only 忌 entries the 德 can weigh need working out; the rest forbid as listed.
  const effects = new Map<string, Effect>();
  for (const token of words(SOFT)) if (signs.has(token)) effects.set(token, effect(token, c));
  if (signs.has("四廢")) effects.set("四廢", effect("四廢", c));
  const all = allDays || [...effects.values()].includes(ALL);
  const breaks: [string, string][] = [];
  for (const [w, e] of effects)
    if (typeof e === "object" && "except" in e) breaks.push([w, e.except]);
  const sign = (han: string): Spirit => ({ han, name: signs.get(han)! });
  const winter = d.m >= 9 || (d.m === 8 && d.term === 14);

  rowCache ??= ROWS();
  const rows = rowCache.map(([han, name, good, bad]) => {
    let favour = words(good).filter((w) => signs.has(w));
    if ((han === "伐木" && d.m < 9) || (han === "畋獵" && !winter)) favour = [];
    if (noDe) favour = favour.filter((w) => !inList(ER, w));
    const oppose = words(bad).filter((w) => signs.has(w));
    if (han === "上表章" && !oppose.includes("反支") && signs.has("反支")) oppose.push("反支");
    const forbid: string[] = [];
    let cancel = false;
    for (const w of oppose) {
      const e = effects.get(w) ?? NORMAL;
      if (e === CANCEL) cancel = true;
      else if (
        e === NORMAL ||
        (typeof e === "object" && ("only" in e ? inList(e.only, han) : !inList(e.except, han)))
      )
        forbid.push(w);
    }
    // 月破 with a 德 forbids 解除, 療病 and 破屋壞垣 though they do not list it.
    for (const [w, except] of breaks)
      if (!inList(except, han) && !forbid.includes(w)) forbid.push(w);
    return { han, name, favour, oppose, forbid, cancel, avoid: all || forbid.length > 0 };
  });

  // 德合與赦願所會之辰 諸事不忌: what a 德 can weigh is dropped; 猶忌 entries hold.
  if (free && !all)
    for (const r of rows) {
      r.forbid = r.forbid.filter((w) => !inList(SOFT, w));
      r.avoid = r.forbid.length > 0;
    }
  // 吉凶相抵 spreads to kin activities: their 忌 from entries a 德 can weigh is dropped too.
  const byHan = new Map(rows.map((r) => [r.han, r]));
  for (const [source, kin] of KIN) {
    const s = byHan.get(source)!;
    if (s.avoid || !s.cancel) continue;
    for (const r of rows) {
      if (all || !inList(kin, r.han) || !r.avoid) continue;
      r.forbid = r.forbid.filter((w) => !inList(SOFT, w));
      r.avoid = r.forbid.length > 0;
    }
  }

  const notes: ActivityNote[] = rows.slice(0, PUBLIC).map((r) => ({
    han: r.han,
    name: r.name,
    suitable: !r.avoid && !r.cancel && r.favour.length > 0,
    avoid: r.avoid,
    favour: r.favour.map(sign),
    oppose: r.oppose.map(sign),
  }));
  const note = (han: string): ActivityNote => notes.find((n) => n.han === han)!;
  const only = (list: string, fn: (n: ActivityNote) => void): void =>
    notes.forEach((n) => !inList(list, n.han) && fn(n));
  const mark = (list: string, fn: (n: ActivityNote) => void): void =>
    notes.forEach((n) => inList(list, n.han) && fn(n));
  const unsuited = (n: ActivityNote): void => void (n.suitable = false);

  // 有宜安葬不註忌啟攢, 有宜啟攢不註忌安葬.
  if (note("安葬").suitable) note("啓攢").avoid = false;
  if (note("啓攢").suitable) note("安葬").avoid = false;
  // 開日不註宜破土安葬啟攢; 四忌四窮遇鳴吠亦不註宜破土啟攢.
  if (signs.has("開日")) mark("破土 安葬 啓攢", unsuited);
  if (has("四忌 四窮")) mark("破土 啓攢", unsuited);
  // 上朔, 四離, 四絕: 止不忌祭祀解除沐浴整容剃頭…; 晦日 rests the same, without 忌.
  const rest = "祭祀 沐浴 剃頭 掃舍宇 平治道塗 破屋壞垣 伐木";
  if (has("上朔 四離 四絕"))
    only(rest, (n) => {
      n.suitable = false;
      n.avoid = true;
    });
  if (has("晦日")) only(rest, unsuited);
  if (signs.has("無祿") && noLu(d, has)) only(rest, unsuited);
  if (has("月忌")) only("祭祀 會親友 沐浴 剃頭 療病 掃舍宇 平治道塗", unsuited);
  if (has("分至")) {
    mark("上表章 會親友 出行 上官 結婚姻 嫁娶 進人口 移徙 開市 立券交易 捕捉 畋獵", unsuited);
    if (d.term === 18) mark("伐木", unsuited);
  }

  const pick = (key: "suitable" | "avoid"): Activity[] =>
    notes.filter((n) => n[key]).map(({ han, name }) => ({ han, name }));
  return { suitable: pick("suitable"), avoid: pick("avoid"), notes };
};
