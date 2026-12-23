import { CAN, CHI, type CanChi } from "./canchi.ts";
import { locate, toJd, toLunar } from "./convert.ts";
import { termMonthChi } from "./solar-term.ts";
import type { DateInput, InputOptions } from "./types.ts";
import { at, mod, show } from "./util.ts";

// Day facts of the Vietnamese almanac (lịch vạn niên). Rules are the fixed formulas almanacs share;
// tests check them against printed values (xemlicham.com) for dates in 2023-2026.

/** One of the five elements (ngũ hành). */
export type Element = "Mộc" | "Hỏa" | "Thổ" | "Kim" | "Thủy";

// Order of the khắc cycle: each element overcomes the one two places on.
const ELEMENTS: readonly Element[] = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];

export const TRUC = [
  "Kiến",
  "Trừ",
  "Mãn",
  "Bình",
  "Định",
  "Chấp",
  "Phá",
  "Nguy",
  "Thành",
  "Thu",
  "Khai",
  "Bế",
];

// Full names (mansion, weekday planet, animal); the bit mask marks the auspicious (kiết) ones.
const MANSIONS = [
  "Giác Mộc Giao",
  "Cang Kim Long",
  "Đê Thổ Lạc",
  "Phòng Nhật Thố",
  "Tâm Nguyệt Hồ",
  "Vĩ Hỏa Hổ",
  "Cơ Thủy Báo",
  "Đẩu Mộc Giải",
  "Ngưu Kim Ngưu",
  "Nữ Thổ Bức",
  "Hư Nhật Thử",
  "Nguy Nguyệt Yến",
  "Thất Hỏa Trư",
  "Bích Thủy Du",
  "Khuê Mộc Lang",
  "Lâu Kim Cẩu",
  "Vị Thổ Trĩ",
  "Mão Nhật Kê",
  "Tất Nguyệt Ô",
  "Chủy Hỏa Hầu",
  "Sâm Thủy Viên",
  "Tỉnh Mộc Hãn",
  "Quỷ Kim Dương",
  "Liễu Thổ Chương",
  "Tinh Nhật Mã",
  "Trương Nguyệt Lộc",
  "Dực Hỏa Xà",
  "Chẩn Thủy Dẫn",
];
const MANSION_LUCKY = 0b1010001101011011000011101001;

// Nạp âm of each sexagenary pair (Giáp Tý-Ất Sửu, Bính Dần-Đinh Mão, ...).
const NAP_AM = [
  "Hải Trung Kim",
  "Lư Trung Hỏa",
  "Đại Lâm Mộc",
  "Lộ Bàng Thổ",
  "Kiếm Phong Kim",
  "Sơn Đầu Hỏa",
  "Giản Hạ Thủy",
  "Thành Đầu Thổ",
  "Bạch Lạp Kim",
  "Dương Liễu Mộc",
  "Tuyền Trung Thủy",
  "Ốc Thượng Thổ",
  "Tích Lịch Hỏa",
  "Tùng Bách Mộc",
  "Trường Lưu Thủy",
  "Sa Trung Kim",
  "Sơn Hạ Hỏa",
  "Bình Địa Mộc",
  "Bích Thượng Thổ",
  "Kim Bạch Kim",
  "Phú Đăng Hỏa",
  "Thiên Hà Thủy",
  "Đại Trạch Thổ",
  "Thoa Xuyến Kim",
  "Tang Đố Mộc",
  "Đại Khê Thủy",
  "Sa Trung Thổ",
  "Thiên Thượng Hỏa",
  "Thạch Lựu Mộc",
  "Đại Hải Thủy",
];

const NE = "Đông Bắc";
const SE = "Đông Nam";
const SW = "Tây Nam";
const NW = "Tây Bắc";
const N = "Chính Bắc";
const S = "Chính Nam";
const E = "Chính Đông";
const W = "Chính Tây";
// Hỷ thần repeats every five stems; Tài thần by stem Giáp-Quý.
const HY_THAN = [NE, NW, SW, S, SE];
const TAI_THAN = [SE, SE, E, E, N, S, SW, SW, W, NW];
// Hạc thần from Kỷ Dậu: 6, 5, 6, 5... days on each side clockwise from Đông Bắc, then 16 in heaven.
const HAC_THAN = [NE, E, SE, S, SW, W, NW, N];

// Tiểu Lục Nhâm order; Đại An, Tốc Hỷ and Tiểu Cát are good.
const TRAVEL = ["Đại An", "Lưu Niên", "Tốc Hỷ", "Xích Khẩu", "Tiểu Cát", "Không Vong"];

const TAM_NUONG = [3, 7, 13, 18, 22, 27];
const NGUYET_KY = [5, 14, 23];
// Dương Công kỵ nhật as month * 100 + day.
const DUONG_CONG = [113, 211, 309, 407, 505, 603, 708, 729, 827, 925, 1023, 1121, 1219];

/** One of the 12 day officers (trực, thập nhị kiến trừ). */
export interface Officer {
  /** 0 = Kiến, then Trừ, Mãn, Bình, Định, Chấp, Phá, Nguy, Thành, Thu, Khai, Bế. */
  index: number;
  name: string;
}

/** One of the 28 lunar mansions (nhị thập bát tú). */
export interface Mansion {
  /** 0 = Giác, in the traditional order. */
  index: number;
  /** Short name, e.g. "Tâm". */
  name: string;
  /** Name with weekday planet and animal, e.g. "Tâm Nguyệt Hồ". */
  fullName: string;
  /** True for a kiết (auspicious) mansion. */
  lucky: boolean;
}

/** Nạp âm (sound element) of a can chi pair. */
export interface SoundElement {
  /** 0-29: the sexagenary pair, 0 = Giáp Tý-Ất Sửu. */
  index: number;
  /** e.g. "Đại Hải Thủy". */
  name: string;
  element: Element;
}

/** Directions of the travel gods for a day. */
export interface TravelDirections {
  /** Hỷ thần, the god of joy. */
  joy: string;
  /** Tài thần, the god of wealth. */
  wealth: string;
  /** Hạc thần, the direction to avoid; `null` on the 16 days it is in heaven. */
  avoid: string | null;
}

/** A two-hour slot with its Lý Thuần Phong travel omen. */
export interface TravelHour {
  /** Branch of the slot, 0 = Tý (23:00-01:00). */
  chi: number;
  start: number;
  end: number;
  /** 0 = Đại An, then Lưu Niên, Tốc Hỷ, Xích Khẩu, Tiểu Cát, Không Vong. */
  index: number;
  name: string;
  lucky: boolean;
}

/** A lunar day of the month that almanacs flag as unlucky. */
export type Taboo = "Tam nương" | "Nguyệt kỵ" | "Dương Công kỵ" | "Nguyệt tận";

const dayChi = (jd: number): number => mod(jd + 1, 12);

/**
 * Trực of a day: Kiến falls on the day whose branch is the solar-term month's (tiết lệnh), so the
 * day a new month begins repeats the trực before it.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayOfficer = (input: DateInput, options?: InputOptions): Officer => {
  const jd = toJd(input, options);
  const index = mod(dayChi(jd) - termMonthChi(jd), 12);
  return { index, name: at(TRUC, index) };
};

/**
 * Mansion (tú) of a day. The 28-day cycle keeps step with the week: Sundays are always Phòng, Hư,
 * Mão or Tinh.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayMansion = (input: DateInput, options?: InputOptions): Mansion => {
  // 2026-12-14 (JD 2461389, a Monday) is Tâm.
  const index = mod(toJd(input, options) + 11, 28);
  const fullName = at(MANSIONS, index);
  return {
    index,
    name: fullName.slice(0, fullName.indexOf(" ")),
    fullName,
    lucky: ((MANSION_LUCKY >> index) & 1) === 1,
  };
};

const isCanChi = (value: unknown): value is CanChi =>
  typeof value === "object" &&
  value !== null &&
  "can" in value &&
  "chi" in value &&
  typeof value.can === "number" &&
  typeof value.chi === "number" &&
  CAN[value.can] !== undefined &&
  CHI[value.chi] !== undefined &&
  (value.can - value.chi) % 2 === 0;

const elementOf = (name: string): Element =>
  at(
    ELEMENTS,
    ELEMENTS.findIndex((e) => name.endsWith(e)),
  );

/**
 * Nạp âm of a can chi, e.g. the day's (`soundElement(dayCanChi(day))`) or a birth year's mệnh.
 * @throws RangeError when `can`/`chi` are not a real pair (stem 0-9, branch 0-11, same parity)
 */
export const soundElement = (canChi: CanChi): SoundElement => {
  const { can, chi } = isCanChi(canChi) ? canChi : { can: -1, chi: -1 };
  if (can < 0) throw new RangeError(`Invalid can chi: ${show(canChi)}`);
  const index = Math.floor(mod(6 * can - 5 * chi, 60) / 2);
  const name = at(NAP_AM, index);
  return { index, name, element: elementOf(name) };
};

const pair = (can: number, chi: number): CanChi => ({
  can,
  chi,
  name: `${at(CAN, can)} ${at(CHI, chi)}`,
});

/**
 * Tuổi kỵ of a day (the almanac's "kỵ các tuổi"): ages on the clashing branch (lục xung) whose stem
 * the day's stem overcomes, or whose nạp âm the day's nạp âm overcomes. Usually two ages.
 * @throws RangeError when the day does not exist or is out of range
 */
export const clashingAges = (input: DateInput, options?: InputOptions): CanChi[] => {
  const jd = toJd(input, options);
  const can = mod(jd + 9, 10);
  const chi = mod(jd + 1, 12);
  const clash = mod(chi + 6, 12);
  const beaten = mod(ELEMENTS.indexOf(soundElement(pair(can, chi)).element) + 2, 5);
  // 1. Thiên khắc địa xung: the stem two elements on, same yin/yang.
  const ages = [pair(mod(can + 4, 10), clash)];
  // 2. The age on that branch whose nạp âm the day's overcomes.
  for (let stem = clash % 2; stem < 10; stem += 2) {
    const age = pair(stem, clash);
    if (stem !== ages[0]?.can && ELEMENTS.indexOf(soundElement(age).element) === beaten)
      ages.push(age);
  }
  return ages;
};

/** Tuổi hợp of a day: the branches in harmony with the day's. */
export interface HarmoniousAges {
  /** Lục hợp, e.g. Hợi for a Dần day. */
  six: string;
  /** Tam hợp, e.g. Ngọ and Tuất for a Dần day. */
  three: [string, string];
}

/**
 * Tuổi hợp of a day (the almanac's "tuổi hợp"): the branch in lục hợp with the day's and the two in
 * tam hợp with it.
 * @throws RangeError when the day does not exist or is out of range
 */
export const harmoniousAges = (input: DateInput, options?: InputOptions): HarmoniousAges => {
  const chi = dayChi(toJd(input, options));
  return {
    six: at(CHI, mod(1 - chi, 12)),
    three: [at(CHI, mod(chi + 4, 12)), at(CHI, mod(chi + 8, 12))],
  };
};

/**
 * Hướng xuất hành: Hỷ thần and Tài thần by the day's stem, Hạc thần by its can chi.
 * @throws RangeError when the day does not exist or is out of range
 */
export const travelDirections = (input: DateInput, options?: InputOptions): TravelDirections => {
  const jd = toJd(input, options);
  const can = mod(jd + 9, 10);
  // Days since Kỷ Dậu; each 11-day block holds a 6-day and a 5-day side.
  const k = mod(jd + 4, 60);
  const side = k < 44 ? Math.floor(k / 11) * 2 + (k % 11 < 6 ? 0 : 1) : -1;
  return {
    joy: at(HY_THAN, can % 5),
    wealth: at(TAI_THAN, can),
    avoid: side < 0 ? null : at(HAC_THAN, side),
  };
};

/**
 * Giờ xuất hành Lý Thuần Phong (Tiểu Lục Nhâm): count lunar month, day and hour from Đại An.
 * A leap month counts as its regular month. Returns the 12 slots from Tý.
 * @throws RangeError when the day does not exist or is out of range
 */
export const travelHours = (input: DateInput, options?: InputOptions): TravelHour[] => {
  const { month, day } = toLunar(input, options);
  return Array.from({ length: 12 }, (_, chi) => {
    const index = (month + day + chi - 2) % 6;
    const start = (chi * 2 + 23) % 24;
    return {
      chi,
      start,
      end: (start + 2) % 24,
      index,
      name: at(TRAVEL, index),
      lucky: index % 2 === 0,
    };
  });
};

/**
 * Unlucky days of the lunar month a day falls on: Tam nương, Nguyệt kỵ, Dương Công kỵ nhật and
 * Nguyệt tận (the month's last day). Empty on most days.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayTaboos = (input: DateInput, options?: InputOptions): Taboo[] => {
  const date = toLunar(input, options);
  const out: Taboo[] = [];
  if (TAM_NUONG.includes(date.day)) out.push("Tam nương");
  if (NGUYET_KY.includes(date.day)) out.push("Nguyệt kỵ");
  if (DUONG_CONG.includes(date.month * 100 + date.day)) out.push("Dương Công kỵ");
  if (date.day === locate(date).days) out.push("Nguyệt tận");
  return out;
};

/** One line of Bành Tổ bách kỵ: what not to do on a stem or branch day. */
export interface BanhToLine {
  /** The line as almanacs print it, in Chinese characters. */
  han: string;
  /** Can or chi, e.g. "Giáp". */
  name: string;
  /** Plain Vietnamese, e.g. "Không mở kho, của cải hao tán". */
  text: string;
}

// Bành Tổ bách kỵ, the stem lines then the branch lines (text as 6tail.cn prints it, in traditional
// characters). Not in Hiệp Kỷ: almanacs print it as a saying, and it never changes a day's verdict.
const BANH_TO: readonly [string, string][] = [
  ["甲不開倉財物耗散", "Không mở kho, của cải hao tán"],
  ["乙不栽植千株不長", "Không trồng cây, trồng nghìn gốc cũng không lớn"],
  ["丙不修灶必見災殃", "Không sửa bếp, dễ gặp tai ương"],
  ["丁不剃頭頭必生瘡", "Không cắt tóc, đầu dễ sinh nhọt"],
  ["戊不受田田主不祥", "Không nhận ruộng, chủ ruộng không lành"],
  ["己不破券二比並亡", "Không huỷ giấy tờ giao kèo, cả hai bên đều thiệt"],
  ["庚不經絡織機虛張", "Không mắc khung cửi, cửi dệt bỏ không"],
  ["辛不合醬主人不嘗", "Không làm tương, chủ nhà không được nếm"],
  ["壬不泱水更難提防", "Không tháo nước, khó mà đề phòng"],
  ["癸不詞訟理弱敵強", "Không kiện tụng, lý mình yếu, bên kia mạnh"],
  ["子不問卜自惹禍殃", "Không xem bói, tự rước tai hoạ"],
  ["丑不冠帶主不還鄉", "Không nhận chức, người đi khó về quê"],
  ["寅不祭祀神鬼不嘗", "Không cúng tế, thần linh không hưởng"],
  ["卯不穿井水泉不香", "Không đào giếng, nước không ngọt"],
  ["辰不哭泣必主重喪", "Không khóc than, dễ có tang chồng tang"],
  ["巳不遠行財物伏藏", "Không đi xa, của cải thất lạc"],
  ["午不苫蓋屋主更張", "Không lợp nhà, chủ nhà phải làm lại"],
  ["未不服藥毒氣入腸", "Không uống thuốc, độc khí vào ruột"],
  ["申不安床鬼祟入房", "Không kê giường, ma quỷ vào phòng"],
  ["酉不會客醉坐顛狂", "Không đãi khách, say sưa sinh chuyện"],
  ["戌不吃犬作怪上床", "Không ăn thịt chó, sinh chuyện lạ"],
  ["亥不嫁娶不利新郎", "Không cưới gả, bất lợi cho chú rể"],
];

const banhToLine = (index: number, name: string): BanhToLine => {
  const [han, text] = at(BANH_TO, index);
  return { han, name, text };
};

/**
 * Bành Tổ bách kỵ of a day: the saying for its stem and the one for its branch. A saying, not a rule
 * of Hiệp Kỷ: show it as such.
 * @throws RangeError when the day does not exist or is out of range
 */
export const dayBanhTo = (
  input: DateInput,
  options?: InputOptions,
): { stem: BanhToLine; branch: BanhToLine } => {
  const jd = toJd(input, options);
  const can = mod(jd + 9, 10);
  const chi = dayChi(jd);
  return { stem: banhToLine(can, at(CAN, can)), branch: banhToLine(10 + chi, at(CHI, chi)) };
};
