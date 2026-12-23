import { expect, test } from "bun:test";

import {
  clashingAges,
  dayBanhTo,
  harmoniousAges,
  dayMansion,
  dayTaboos,
  dayOfficer,
  soundElement,
  travelDirections,
  travelHours,
} from "#src/facts.ts";
import { dayCanChi, yearCanChi } from "#src/canchi.ts";
import { jdFromSolar, solarFromJd } from "#src/jd.ts";

// Printed values from xemlicham.com (fetched 2026-12-14): trực, tú, nạp âm, kỵ tuổi, Hỷ/Tài/Hạc
// thần, the Lý Thuần Phong omen of the Tý slot, and taboo days.
type Row = [string, string, string, string, string, string, string, string | null, string];
const ALMANAC: Row[] = [
  [
    "2026-12-14",
    "Khai",
    "Tâm",
    "Đại Hải Thủy",
    "Bính Thìn,Giáp Thìn",
    "Chính Nam",
    "Chính Tây",
    "Đông Nam",
    "Xích Khẩu",
  ],
  [
    "2026-02-17",
    "Thành",
    "Thất",
    "Đại Hải Thủy",
    "Bính Thìn,Giáp Thìn",
    "Chính Nam",
    "Chính Tây",
    "Đông Nam",
    "Đại An",
  ],
  [
    "2025-08-10",
    "Bình",
    "Mão",
    "Thoa Xuyến Kim",
    "Ất Tỵ,Kỷ Tỵ",
    "Tây Nam",
    "Tây Nam",
    "Đông Bắc",
    "Xích Khẩu",
  ],
  [
    "2024-03-22",
    "Phá",
    "Lâu",
    "Tuyền Trung Thủy",
    "Kỷ Mão,Đinh Mão",
    "Tây Bắc",
    "Đông Nam",
    "Tây Bắc",
    "Lưu Niên",
  ],
  [
    "2023-09-28",
    "Định",
    "Đẩu",
    "Tích Lịch Hỏa",
    "Quý Mùi,Ất Mùi",
    "Đông Bắc",
    "Chính Nam",
    "Chính Bắc",
    "Tốc Hỷ",
  ],
  [
    "2026-01-02",
    "Kiến",
    "Quỷ",
    "Giản Hạ Thủy",
    "Canh Ngọ,Mậu Ngọ",
    "Tây Nam",
    "Chính Đông",
    "Tây Nam",
    "Không Vong",
  ],
  [
    "2026-01-03",
    "Trừ",
    "Liễu",
    "Giản Hạ Thủy",
    "Tân Mùi,Kỷ Mùi",
    "Chính Nam",
    "Chính Đông",
    "Chính Tây",
    "Đại An",
  ],
  [
    "2026-01-04",
    "Mãn",
    "Tinh",
    "Thành Đầu Thổ",
    "Nhâm Thân,Giáp Thân",
    "Đông Nam",
    "Chính Bắc",
    "Chính Tây",
    "Lưu Niên",
  ],
  [
    "2026-01-06",
    "Bình",
    "Dực",
    "Bạch Lạp Kim",
    "Giáp Tuất,Mậu Tuất",
    "Tây Bắc",
    "Tây Nam",
    "Chính Tây",
    "Xích Khẩu",
  ],
  [
    "2026-01-09",
    "Phá",
    "Cang",
    "Dương Liễu Mộc",
    "Đinh Sửu,Tân Sửu",
    "Đông Nam",
    "Tây Bắc",
    "Tây Bắc",
    "Đại An",
  ],
  [
    "2026-01-10",
    "Nguy",
    "Đê",
    "Tuyền Trung Thủy",
    "Mậu Dần,Bính Dần",
    "Đông Bắc",
    "Đông Nam",
    "Tây Bắc",
    "Lưu Niên",
  ],
  [
    "2026-03-02",
    "Thu",
    "Trương",
    "Sơn Đầu Hỏa",
    "Kỷ Tỵ,Tân Tỵ",
    "Tây Bắc",
    "Đông Nam",
    "Tây Nam",
    "Lưu Niên",
  ],
  [
    "2026-09-10",
    "Mãn",
    "Tỉnh",
    "Ốc Thượng Thổ",
    "Tân Tỵ,Quý Tỵ",
    "Chính Nam",
    "Chính Đông",
    "Tây Bắc",
    "Tiểu Cát",
  ],
];

test.each(ALMANAC)(
  "%s matches the printed almanac",
  (day, truc, mansion, nap, ages, hy, tai, hac, ty) => {
    expect(dayOfficer(day).name).toBe(truc);
    expect(dayMansion(day).name).toBe(mansion);
    expect(soundElement(dayCanChi(day)).name).toBe(nap);
    expect(clashingAges(day).map((age) => age.name)).toEqual(ages.split(","));
    expect(travelDirections(day)).toEqual({ joy: hy, wealth: tai, avoid: hac });
    expect(travelHours(day)[0]?.name).toBe(ty);
  },
);

test("tuổi hợp: lục hợp and tam hợp of the day's branch", () => {
  // Bính Dần, Giáp Tý.
  expect(harmoniousAges("2026-12-18")).toEqual({ six: "Hợi", three: ["Ngọ", "Tuất"] });
  expect(harmoniousAges("2026-12-16")).toEqual({ six: "Sửu", three: ["Thìn", "Thân"] });
});

test("taboo days match the printed almanac", () => {
  expect(dayTaboos("2026-01-02")).toEqual(["Nguyệt kỵ"]); // 14/11
  expect(dayTaboos("2026-01-03")).toEqual([]);
  expect(dayTaboos("2026-01-06")).toEqual(["Tam nương"]); // 18/11
  expect(dayTaboos("2026-01-09")).toEqual(["Dương Công kỵ"]); // 21/11
  expect(dayTaboos("2024-03-22")).toEqual(["Tam nương"]); // 13/2
  expect(dayTaboos("2026-09-10")).toEqual(["Dương Công kỵ", "Nguyệt tận"]); // 29/7, a 29-day month
});

test("trực repeats on the day a solar-term month begins", () => {
  // Lập xuân 2026 is Feb 4: the Dần month starts and the trực does not advance.
  expect(dayOfficer("2026-02-04").index).toBe(dayOfficer("2026-02-03").index);
  expect(dayOfficer("2026-02-05").index).toBe((dayOfficer("2026-02-04").index + 1) % 12);
});

test("mansions keep step with the week", () => {
  const sunday = jdFromSolar(2026, 12, 13);
  for (let week = 0; week < 8; week++) {
    expect(["Phòng", "Hư", "Mão", "Tinh"]).toContain(
      dayMansion(solarFromJd(sunday + week * 7)).name,
    );
  }
  expect(dayMansion("2026-12-14")).toEqual({
    index: 4,
    name: "Tâm",
    fullName: "Tâm Nguyệt Hồ",
    lucky: false,
  });
});

test("nạp âm of a birth year and of every sexagenary pair", () => {
  expect(soundElement(yearCanChi(2026))).toEqual({
    index: 21,
    name: "Thiên Hà Thủy",
    element: "Thủy",
  });
  expect(soundElement(yearCanChi(1984)).name).toBe("Hải Trung Kim");
  expect(soundElement(yearCanChi(2043)).name).toBe("Đại Hải Thủy");
  expect(() => soundElement({ can: 0, chi: 1, name: "Giáp Sửu" })).toThrow(RangeError);
});

test("Hạc thần spends 16 days in heaven, from Quý Tỵ to Mậu Thân", () => {
  const start = jdFromSolar(2026, 12, 14); // Nhâm Tuất
  const heaven = Array.from({ length: 60 }, (_, i) => solarFromJd(start + i)).filter(
    (day) => travelDirections(day).avoid === null,
  );
  expect(heaven.map((day) => dayCanChi(day).name)).toHaveLength(16);
  expect(dayCanChi(heaven[0] ?? "").name).toBe("Quý Tỵ");
  expect(dayCanChi(heaven[15] ?? "").name).toBe("Mậu Thân");
});

test("travel hours pair Tý with Ngọ and count a leap month as its regular month", () => {
  const hours = travelHours("2025-08-10"); // 17/6 nhuận
  expect(hours.map((slot) => slot.name)).toEqual([
    ...["Xích Khẩu", "Tiểu Cát", "Không Vong", "Đại An", "Lưu Niên", "Tốc Hỷ"],
    ...["Xích Khẩu", "Tiểu Cát", "Không Vong", "Đại An", "Lưu Niên", "Tốc Hỷ"],
  ]);
  expect(hours[0]).toMatchObject({ chi: 0, start: 23, end: 1, lucky: false });
  expect(hours.filter((slot) => slot.lucky).map((slot) => slot.index % 2)).toEqual([
    0, 0, 0, 0, 0, 0,
  ]);
});

test("Bành Tổ bách kỵ by the day's stem and branch", () => {
  // 23/12/2026 is Tân Mùi (amlichchuan.com prints "Không nên làm tương").
  const { stem, branch } = dayBanhTo("2026-12-23");
  expect([stem.name, stem.han, branch.name, branch.han]).toEqual([
    "Tân",
    "辛不合醬主人不嘗",
    "Mùi",
    "未不服藥毒氣入腸",
  ]);
});
