import { fromJd, locate, toJd } from "./convert.ts";
import { sunSection } from "./ephemeris.ts";
import { solarFromJd } from "./jd.ts";
import { termIndex, termMonthChi } from "./solar-term.ts";
import { starOf } from "./stars.ts";
import type { DateInput, InputOptions } from "./types.ts";
import { mod } from "./util.ts";

// Day spirits (thần sát) of 欽定協紀辨方書 (Hiệp Kỷ Biện Phương Thư, 1739), the list in quyển 10
// (宜忌) with rules from quyển 4-7 and 9. Rule data is the book's own text: a 12-character string
// is one entry per solar-term month from Dần, a "|" string one per season.
// Source: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";

/** A day's facts every rule reads. */
export interface Day {
  jd: number;
  /** Solar-term month, 0 = Dần (from Lập xuân). */
  m: number;
  /** Month branch. */
  mb: number;
  stem: number;
  branch: number;
  /** Sexagenary index, 0 = Giáp Tý. */
  gz: number;
  season: number;
  /** Trực, 0 = Kiến. */
  officer: number;
  /** Hoàng đạo / hắc đạo star, 0 = Thanh Long. */
  star: number;
  lunarDay: number;
  lastDay: boolean;
  firstDayBranch: number;
  /** Term index that starts today, or -1. */
  termStart: number;
  /** Term index that starts tomorrow, or -1. */
  termNext: number;
  earthKing: boolean;
  /** Term index in force (0 = Xuân phân). */
  term: number;
  /** Stem and branch of the solar year (from Lập xuân). */
  yearStem: number;
  yearBranch: number;
}

type Rule = (day: Day) => boolean;

const stem = (char: string | undefined): number => (char ? STEMS.indexOf(char) : -1);
const branch = (char: string | undefined): number => (char ? BRANCHES.indexOf(char) : -1);
const gzOf = (s: number, b: number): number => mod(6 * s - 5 * b, 60);
const pairs = (text: string): number[] =>
  Array.from({ length: text.length / 2 }, (_, i) =>
    gzOf(stem(text[i * 2]), branch(text[i * 2 + 1])),
  );

const monthBranch =
  (text: string): Rule =>
  (d) =>
    branch(text[d.m]) === d.branch;
const monthStem =
  (text: string): Rule =>
  (d) =>
    stem(text[d.m]) === d.stem;
const monthStems = (text: string): Rule => {
  const months = text.split("|");
  return (d) => (months[d.m] ?? "").includes(STEMS.charAt(d.stem));
};
const monthPairs = (text: string): Rule => {
  const months = text.split("|").map(pairs);
  return (d) => months[d.m]?.includes(d.gz) ?? false;
};
const seasonBranches = (text: string): Rule => {
  const seasons = text.split("|");
  return (d) => (seasons[d.season] ?? "").includes(BRANCHES.charAt(d.branch));
};
const seasonStems = (text: string): Rule => {
  const seasons = text.split("|");
  return (d) => (seasons[d.season] ?? "").includes(STEMS.charAt(d.stem));
};
const seasonPairs = (text: string): Rule => {
  const seasons = text.split("|").map(pairs);
  return (d) => seasons[d.season]?.includes(d.gz) ?? false;
};
const dayPairs = (text: string): Rule => {
  const set = pairs(text);
  return (d) => set.includes(d.gz);
};
const dayBranches =
  (text: string): Rule =>
  (d) =>
    text.includes(BRANCHES.charAt(d.branch));
const officer =
  (index: number): Rule =>
  (d) =>
    d.officer === index;
const star =
  (index: number): Rule =>
  (d) =>
    d.star === index;
// Moving one branch a month from `start`, backward when `step` is -1.
const walk =
  (start: string, step: number): Rule =>
  (d) =>
    d.branch === mod(branch(start) + step * d.m, 12);
// The nine "an" spirits (quyển 6): two months per branch pair, starting from `start`.
const paired =
  (start: string): Rule =>
  (d) =>
    d.branch === mod(branch(start) + (d.m >> 1) + (d.m & 1) * 6, 12);

// Ngũ hành of stem and branch (Mộc, Hỏa, Thổ, Kim, Thủy) for bảo/nghĩa/chế/chuyên/phạt days.
const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const relation = (d: Day): number => mod((BRANCH_ELEMENT[d.branch] ?? 0) - (d.stem >> 1), 5);
// 0 same (chuyên), 1 stem feeds branch (bảo), 2 stem beats branch (chế), 3 branch beats stem
// (phạt), 4 branch feeds stem (nghĩa).
const byRelation =
  (value: number): Rule =>
  (d) =>
    relation(d) === value;

// Yang months put Thiên Cương on Bình and Hà Khôi on Thu; yin months swap them (quyển 4).
const yangMonth = (d: Day): boolean => d.mb % 2 === 0;

// Khí vãng vong: days after each month's opening term, from Lập xuân (quyển 6).
const QI_WANG_WANG = [7, 14, 21, 8, 16, 24, 9, 18, 27, 10, 20, 30];

// True when the day is the given month's opening day plus its count (30 after Tiểu hàn can spill over).
const qiWangWang = (d: Day, m: number): boolean => {
  const mb = mod(m + 2, 12);
  const start = d.jd - (QI_WANG_WANG[mod(m, 12)] ?? 0);
  return termMonthChi(start) === mb && termMonthChi(start - 1) !== mb;
};

type Entry = [han: string, name: string, rule: Rule];

// Built on first use: top-level calls would keep the tables in bundles that never ask for spirits.
const lucky = (): Entry[] => [
  ["天德", "Thiên Đức", monthStem("丁坤壬辛乾甲癸艮丙乙巽庚")],
  ["月德", "Nguyệt Đức", monthStem("丙甲壬庚丙甲壬庚丙甲壬庚")],
  ["天德合", "Thiên Đức Hợp", monthStem("壬・丁丙・己戊・辛庚・乙")],
  ["月德合", "Nguyệt Đức Hợp", monthStem("辛己丁乙辛己丁乙辛己丁乙")],
  ["月空", "Nguyệt Không", monthStem("壬庚丙甲壬庚丙甲壬庚丙甲")],
  ["天恩", "Thiên Ân", dayPairs("甲子乙丑丙寅丁卯戊辰己卯庚辰辛巳壬午癸未己酉庚戌辛亥壬子癸丑")],
  ["天赦", "Thiên Xá", seasonPairs("戊寅|甲午|戊申|甲子")],
  [
    "母倉",
    "Mẫu Thương",
    (d) => seasonBranches("亥子|寅卯|辰戌丑未|申酉")(d) || (d.earthKing && dayBranches("巳午")(d)),
  ],
  [
    "天願",
    "Thiên Nguyện",
    monthPairs("乙亥|甲戌|乙酉|丙申|丁未|戊午|己巳|庚辰|辛卯|壬寅|癸丑|甲子"),
  ],
  ["月恩", "Nguyệt Ân", monthStem("丙丁庚己戊辛壬癸庚乙甲辛")],
  ["四相", "Tứ Tướng", seasonStems("丙丁|戊己|壬癸|甲乙")],
  ["時德", "Thời Đức", seasonBranches("午|辰|子|寅")],
  ["陽德", "Dương Đức", monthBranch("戌子寅辰午申戌子寅辰午申")],
  ["陰德", "Âm Đức", monthBranch("酉未巳卯丑亥酉未巳卯丑亥")],
  ["王日", "Vương Nhật", seasonBranches("寅|巳|申|亥")],
  ["官日", "Quan Nhật", seasonBranches("卯|午|酉|子")],
  ["守日", "Thủ Nhật", seasonBranches("辰|未|戌|丑")],
  ["相日", "Tướng Nhật", seasonBranches("巳|申|亥|寅")],
  ["民日", "Dân Nhật", seasonBranches("午|酉|子|卯")],
  ["三合", "Tam Hợp", (d) => d.officer === 4 || d.officer === 8],
  ["臨日", "Lâm Nhật", monthBranch("午亥申丑戌卯子巳寅未辰酉")],
  ["驛馬", "Dịch Mã", monthBranch("申巳寅亥申巳寅亥申巳寅亥")],
  ["天后", "Thiên Hậu", monthBranch("申巳寅亥申巳寅亥申巳寅亥")],
  ["天馬", "Thiên Mã", monthBranch("午申戌子寅辰午申戌子寅辰")],
  ["兵福", "Binh Phúc", officer(0)],
  ["吉期", "Cát Kỳ", officer(1)],
  ["兵寶", "Binh Bảo", officer(1)],
  ["天巫", "Thiên Vu", officer(2)],
  ["福德", "Phúc Đức", officer(2)],
  ["時陰", "Thời Âm", officer(4)],
  ["天喜", "Thiên Hỷ", officer(8)],
  ["天醫", "Thiên Y", officer(8)],
  ["時陽", "Thời Dương", officer(10)],
  ["生氣", "Sinh Khí", officer(10)],
  ["兵吉", "Binh Cát", (d) => mod(d.branch + d.m, 12) < 4],
  ["六合", "Lục Hợp", (d) => mod(d.branch + d.mb, 12) === 1],
  ["六儀", "Lục Nghi", walk("辰", -1)],
  ["五富", "Ngũ Phú", monthBranch("亥寅巳申亥寅巳申亥寅巳申")],
  ["天倉", "Thiên Thương", walk("寅", -1)],
  [
    "不將",
    "Bất Tương",
    monthPairs(
      "辛亥辛丑辛卯庚子庚寅己亥己丑己卯丁亥丁丑丁卯丙子丙寅|" +
        "庚戌庚子庚寅己亥己丑丁亥丁丑丙戌丙子丙寅乙亥乙丑|" +
        "己酉己亥己丑丁酉丁亥丁丑丙戌丙子乙酉乙亥乙丑甲戌甲子|" +
        "丁酉丁亥丙申丙戌丙子乙酉乙亥甲申甲戌甲子戊申戊戌戊子|" +
        "丙申丙戌乙未乙酉乙亥甲申甲戌戊申戊戌癸未癸酉癸亥|" +
        "乙未乙酉甲午甲申甲戌戊午戊申戊戌癸未癸酉壬午壬申壬戌|" +
        "乙巳乙未乙酉甲午甲申戊午戊申癸巳癸未癸酉壬午壬申|" +
        "甲辰甲午甲申戊辰戊午戊申癸巳癸未壬辰壬午壬申辛巳辛未|" +
        "戊辰戊午癸卯癸巳癸未壬辰壬午辛卯辛巳辛未庚辰庚午|" +
        "癸卯癸巳壬寅壬辰壬午辛卯辛巳庚寅庚辰庚午己卯己巳|" +
        "壬寅壬辰辛丑辛卯辛巳庚寅庚辰己丑己卯己巳丁丑丁卯丁巳|" +
        "辛丑辛卯庚子庚寅庚辰己丑己卯丁丑丁卯丙子丙寅丙辰",
    ),
  ],
  ["要安", "Yếu An", paired("寅")],
  ["玉宇", "Ngọc Vũ", paired("卯")],
  ["金堂", "Kim Đường", paired("辰")],
  ["敬安", "Kính An", paired("未")],
  ["普護", "Phổ Hộ", paired("申")],
  ["福生", "Phúc Sinh", paired("酉")],
  ["聖心", "Thánh Tâm", paired("亥")],
  ["益後", "Ích Hậu", paired("子")],
  ["續世", "Tục Thế", paired("丑")],
  ["解神", "Giải Thần", monthBranch("申申戌戌子子寅寅辰辰午午")],
  ["除神", "Trừ Thần", dayBranches("申酉")],
  ["五合", "Ngũ Hợp", dayBranches("寅卯")],
  ["寶日", "Bảo Nhật", byRelation(1)],
  ["義日", "Nghĩa Nhật", byRelation(4)],
  ["制日", "Chế Nhật", byRelation(2)],
  ["青龍", "Thanh Long", star(0)],
  ["明堂", "Minh Đường", star(1)],
  ["金匱", "Kim Quỹ", star(4)],
  ["寶光", "Bảo Quang", star(5)],
  ["玉堂", "Ngọc Đường", star(7)],
  ["司命", "Tư Mệnh", star(10)],
  ["鳴吠", "Minh Phệ", dayPairs("甲午丙午庚午壬午甲申丙申庚申壬申乙酉丁酉己酉辛酉癸酉")],
  ["鳴吠對", "Minh Phệ Đối", dayPairs("丙子庚子壬子甲寅丙寅庚寅壬寅乙卯丁卯辛卯癸卯")],
];

const unlucky = (): Entry[] => [
  ["月建", "Nguyệt Kiến", officer(0)],
  ["小時", "Tiểu Thời", officer(0)],
  ["土府", "Thổ Phủ", officer(0)],
  ["月破", "Nguyệt Phá", officer(6)],
  ["大耗", "Đại Hao", officer(6)],
  ["死神", "Tử Thần", officer(3)],
  ["天罡", "Thiên Cương", (d) => d.officer === (yangMonth(d) ? 3 : 9)],
  ["河魁", "Hà Khôi", (d) => d.officer === (yangMonth(d) ? 9 : 3)],
  // Only the Mãn day of the Thân month, a Tuất day (quyển 4 and 10).
  ["天狗", "Thiên Cẩu", (d) => d.m === 6 && d.officer === 2],
  ["血支", "Huyết Chi", officer(11)],
  ["劫煞", "Kiếp Sát", monthBranch("亥申巳寅亥申巳寅亥申巳寅")],
  ["災煞", "Tai Sát", monthBranch("子酉午卯子酉午卯子酉午卯")],
  ["天火", "Thiên Hỏa", monthBranch("子酉午卯子酉午卯子酉午卯")],
  ["月煞", "Nguyệt Sát", monthBranch("丑戌未辰丑戌未辰丑戌未辰")],
  ["月虛", "Nguyệt Hư", monthBranch("丑戌未辰丑戌未辰丑戌未辰")],
  ["月刑", "Nguyệt Hình", monthBranch("巳子辰申午丑寅酉未亥卯戌")],
  ["月害", "Nguyệt Hại", (d) => d.branch === mod(7 - d.mb, 12)],
  ["月厭", "Nguyệt Yếm", walk("戌", -1)],
  ["地火", "Địa Hỏa", walk("戌", -1)],
  ["厭對", "Yếm Đối", walk("辰", -1)],
  ["招搖", "Chiêu Dao", walk("辰", -1)],
  ["大時", "Đại Thời", monthBranch("卯子酉午卯子酉午卯子酉午")],
  ["大敗", "Đại Bại", monthBranch("卯子酉午卯子酉午卯子酉午")],
  ["咸池", "Hàm Trì", monthBranch("卯子酉午卯子酉午卯子酉午")],
  ["遊禍", "Du Họa", monthBranch("巳寅亥申巳寅亥申巳寅亥申")],
  ["天吏", "Thiên Lại", monthBranch("酉午卯子酉午卯子酉午卯子")],
  ["致死", "Trí Tử", monthBranch("酉午卯子酉午卯子酉午卯子")],
  ["死氣", "Tử Khí", officer(4)],
  ["小耗", "Tiểu Hao", officer(5)],
  ["天賊", "Thiên Tặc", walk("丑", -1)],
  ["四擊", "Tứ Kích", seasonBranches("戌|丑|辰|未")],
  ["四耗", "Tứ Hao", seasonPairs("壬子|乙卯|戊午|辛酉")],
  ["四廢", "Tứ Phế", seasonPairs("庚申辛酉|壬子癸亥|甲寅乙卯|丙午丁巳")],
  ["四忌", "Tứ Kỵ", seasonPairs("甲子|丙子|庚子|壬子")],
  ["四窮", "Tứ Cùng", seasonPairs("乙亥|丁亥|辛亥|癸亥")],
  ["五虛", "Ngũ Hư", seasonBranches("巳酉丑|申子辰|亥卯未|寅午戌")],
  // The book's corrections (按, 考原) override the older 歴例 text for 八風, 地囊 and 復日.
  ["八風", "Bát Phong", seasonPairs("丁丑丁巳|甲申甲辰|丁未丁亥|甲戌甲寅")],
  ["五墓", "Ngũ Mộ", monthPairs("乙未|乙未|戊辰|丙戌|丙戌|戊辰|辛丑|辛丑|戊辰|壬辰|壬辰|戊辰")],
  ["九空", "Cửu Không", monthBranch("辰丑戌未辰丑戌未辰丑戌未")],
  ["九坎", "Cửu Khảm", monthBranch("辰丑戌未卯子酉午寅亥申巳")],
  ["九焦", "Cửu Tiêu", monthBranch("辰丑戌未卯子酉午寅亥申巳")],
  ["土符", "Thổ Phù", monthBranch("丑巳酉寅午戌卯未亥辰申子")],
  [
    "地囊",
    "Địa Nang",
    monthPairs(
      "庚子庚午|乙未癸丑|甲子壬午|己卯己酉|壬戌甲辰|丙辰丙戌|丁巳丁亥|丙寅丙申|辛丑辛未|戊寅戊申|辛卯辛酉|癸酉乙卯",
    ),
  ],
  ["兵禁", "Binh Cấm", monthBranch("寅子戌申午辰寅子戌申午辰")],
  ["大煞", "Đại Sát", monthBranch("戌巳午未寅卯辰亥子丑申酉")],
  ["歸忌", "Quy Kỵ", monthBranch("丑寅子丑寅子丑寅子丑寅子")],
  ["血忌", "Huyết Kỵ", paired("丑")],
  ["往亡", "Vãng Vong", monthBranch("寅巳申亥卯午酉子辰未戌丑")],
  ["氣往亡", "Khí Vãng Vong", (d) => qiWangWang(d, d.m) || qiWangWang(d, d.m - 1)],
  ["復日", "Phục Nhật", monthStems("甲|乙|戊|丙|丁|己|庚|辛|戊|壬|癸|己")],
  ["重日", "Trùng Nhật", dayBranches("巳亥")],
  ["五離", "Ngũ Ly", dayBranches("申酉")],
  ["八專", "Bát Chuyên", dayPairs("甲寅丁未己未庚申癸丑")],
  ["觸水龍", "Xúc Thủy Long", dayPairs("丙子癸未癸丑")],
  ["專日", "Chuyên Nhật", byRelation(0)],
  ["伐日", "Phạt Nhật", byRelation(3)],
  ["天刑", "Thiên Hình", star(2)],
  ["朱雀", "Chu Tước", star(3)],
  ["白虎", "Bạch Hổ", star(6)],
  ["天牢", "Thiên Lao", star(8)],
  ["元武", "Huyền Vũ", star(9)],
  ["勾陳", "Câu Trận", star(11)],
  ["無祿", "Vô Lộc", dayPairs("甲辰乙巳丙申丁亥戊戌己丑庚辰辛巳壬申癸亥")],
  // The day the run of branches ends: Tuất-Hợi new moons on day 1, back to Tý-Sửu on day 6.
  ["反支", "Phản Chi", (d) => d.lunarDay === 6 - (d.firstDayBranch >> 1)],
  // Giáp years Quý Hợi, each next stem six pairs on.
  ["上朔", "Thượng Sóc", (d) => d.gz === mod(59 + 6 * d.yearStem, 60)],
  ["四離", "Tứ Ly", (d) => d.termNext >= 0 && d.termNext % 6 === 0],
  ["四絕", "Tứ Tuyệt", (d) => d.termNext >= 0 && d.termNext % 6 === 3],
  ["晦日", "Hối Nhật", (d) => d.lastDay],
  ["分至", "Phân Chí", (d) => d.termStart >= 0 && d.termStart % 6 === 0],
  ["土王用事", "Thổ Vương Dụng Sự", (d) => d.earthKing],
  ["月忌", "Nguyệt Kỵ", (d) => d.lunarDay === 5 || d.lunarDay === 14 || d.lunarDay === 23],
];

/** One of the day's spirits (thần sát). */
export interface Spirit {
  /** Hán-Việt name, e.g. "Thiên Đức". */
  name: string;
  /** Name in the book, in Chinese characters. */
  han: string;
}

/** Lucky (cát thần) and unlucky (hung sát) spirits of a day. */
export interface DaySpirits {
  lucky: Spirit[];
  unlucky: Spirit[];
}

export const readDay = (jd: number): Day => {
  const mb = termMonthChi(jd);
  const m = mod(mb - 2, 12);
  const stemIndex = mod(jd + 9, 10);
  const branchIndex = mod(jd + 1, 12);
  const lunar = fromJd(jd);
  const term = termIndex(jd);
  const next = termIndex(jd + 1);
  const solar = solarFromJd(jd);
  // The solar year starts at Lập xuân: Tý and Sửu months in Jan-Feb still belong to the last one.
  const year = solar.year - (m >= 10 && solar.month <= 2 ? 1 : 0);
  return {
    jd,
    m,
    mb,
    stem: stemIndex,
    branch: branchIndex,
    gz: gzOf(stemIndex, branchIndex),
    season: Math.floor(m / 3),
    officer: mod(branchIndex - mb, 12),
    star: starOf(mb, branchIndex).index,
    lunarDay: lunar.day,
    lastDay: lunar.day === locate(lunar).days,
    firstDayBranch: mod(jd - lunar.day + 2, 12),
    termStart: termIndex(jd - 1) === term ? -1 : term,
    termNext: next === term ? -1 : next,
    // Thổ vượng: the last 18 days or so before each Lập, from sun longitude 27°, 117°, 207°, 297°.
    earthKing: m % 3 === 2 && sunSection(jd + 1, 120) % 30 >= 9,
    term,
    yearStem: mod(year - 4, 10),
    yearBranch: mod(year - 4, 12),
  };
};

let tables: [Entry[], Entry[]] | undefined;

const pick = (entries: Entry[], day: Day): Spirit[] =>
  entries.filter(([, , rule]) => rule(day)).map(([han, name]) => ({ name, han }));

/**
 * Lucky and unlucky spirits (thần sát) ruling a day, by the rules of Khâm định Hiệp Kỷ Biện Phương Thư (1739),
 * in the book's order. Months are solar-term months (tiết lệnh).
 * @throws RangeError when the day does not exist or is out of range
 */
export const daySpirits = (input: DateInput, options?: InputOptions): DaySpirits =>
  spiritsOf(readDay(toJd(input, options)));

export const spiritsOf = (day: Day): DaySpirits => {
  tables ??= [lucky(), unlucky()];
  return { lucky: pick(tables[0], day), unlucky: pick(tables[1], day) };
};
