// UI strings of the docs site, shared by the build-time renderer and the browser app.
// Library output (can chi names, month names, format results) is data and stays Vietnamese.

export type Lang = "en" | "vi";

export const LANGS: readonly Lang[] = ["en", "vi"];

/** Page path of each language, relative to the site root. */
export const LANG_PATH: Record<Lang, string> = { en: "", vi: "vi/" };

const en = {
  locale: "en-US",
  langName: "English",
  title: "vannien · Vietnamese lunar calendar for JavaScript",
  description:
    "Lightweight Vietnamese lunar calendar date library: conversion, lunar arithmetic, stems and branches, solar terms, auspicious days. API docs and playground.",
  heading: "The Vietnamese lunar calendar for JavaScript",
  tagline:
    "A tiny, tree-shakable date library for the Vietnamese lunar calendar: conversion, lunar date arithmetic, stems and branches, solar terms, auspicious days and hours, anniversaries, format and parse, plus lịch vạn niên facts of a day and a search for good days.",
  facts: ["Zero dependencies", "≈ 4 KB gzip core", "Precise 1800–2199", "TypeScript", "ESM"],
  language: "Language",
  copy: "Copy",
  copied: "Copied",
  toDark: "Switch to dark mode",
  toLight: "Switch to light mode",
  contents: "Contents",
  start: "Getting started",
  guide: "Guide",
  api: "API reference",
  apiIntro:
    "Every export, by topic. Examples show real results; press Try to edit one in the playground.",
  tryIt: "Try",
  returns: "Returns",
  throws: "Throws",

  packageManager: "Package manager",
  requirements:
    'ESM only. Runs on Node.js 18+, Bun, Deno and modern browsers. With TypeScript, set <code>moduleResolution</code> to <code>bundler</code>, <code>node16</code> or <code>nodenext</code>. Install or import errors: see <a href="#troubleshooting">Troubleshooting</a>.',
  noBundler: "Without a bundler",
  noBundlerText: "In a plain HTML page, import it from a CDN:",
  troubleshooting: "Troubleshooting",
  troubleIntro:
    "Find the message you got. Every entry gives the cause and a fix; the example messages are real output.",
  issueGroups: {
    setup: "Installing and importing",
    runtime: "Error messages",
    wrong: "No error, but the result looks wrong",
  },
  cause: "Cause",
  fix: "Fix",
  howToFix: "How to fix this",
  quickStart: "Quick start",
  quickText: "Plain functions on plain objects; your bundler keeps only what you import.",
  chainText:
    "Prefer method chaining? The same functions come as an immutable wrapper in a separate entry.",

  playground: "Playground",
  playgroundIntro:
    "Pick a day to see everything the library knows about it, or switch to code and edit an example.",
  tabDay: "Pick a day",
  tabCode: "Write code",
  solar: "Solar",
  lunar: "Lunar",
  day: "Day",
  month: "Month",
  year: "Year",
  today: "Today",
  nextTet: "Next Tết",
  nextMidAutumn: "Next Mid-Autumn",
  prevMonth: "Previous month",
  nextMonth: "Next month",
  legendLucky: "Auspicious day",
  legendTerm: "Solar term starts",
  leapMark: "L",
  cellLabel: (iso: string, lunar: string): string => `${iso}, lunar ${lunar}`,
  monthOption: (month: number, leap: boolean): string => `${month}${leap ? " (leap)" : ""}`,
  lunarText: (day: number, month: number, year: number, leap: boolean): string =>
    `${day}/${month}/${year}${leap ? " (leap month)" : ""}`,
  lunarTitle: (day: number, month: number, leap: boolean): string =>
    `Day ${day}, lunar month ${month}${leap ? " (leap)" : ""}`,
  lunarMonth: (month: number, leap: boolean): string =>
    `Lunar month ${month}${leap ? " (leap)" : ""}`,
  inYear: (canChi: string): string => `, ${canChi}`,
  canChiDay: "Day can chi",
  canChiMonth: "Month can chi",
  canChiYear: "Year can chi",
  monthSize: "Month length",
  days: (count: number): string => `${count} days`,
  solarTerm: "Solar term",
  dayStar: "Day star",
  lucky: (lucky: boolean): string => (lucky ? "auspicious" : "inauspicious"),
  luckyHours: "Lucky hours",
  nextAnniversary: "Next anniversary",
  asCode: "Open this day as code",

  example: "Examples",
  code: "Code",
  result: "Result",
  autoRun: "Runs as you type.",
  reset: "Reset",
  noOutput: "Nothing logged yet. Use console.log(…) to see a value.",
  timedOut: "Stopped: the code ran for more than 2 seconds.",

  dates: "Dates in and out",
  datesText:
    "A lunar date is a plain object: <code>{ year, month, day, leap }</code>. Conversion, stem-branch, solar term and star functions take any day: a lunar date, a <code>Date</code>, <code>{ year, month, day }</code> or a string (ISO, or any layout with <code>{ format: 'DD/MM/YYYY' }</code>). Arithmetic and <code>format</code> take lunar dates only, so call <code>toLunar</code> first.",
  errorsText:
    "Dates that do not exist (<code>2026-02-30</code>, day 30 of a 29-day month) throw <code>RangeError</code>; check a lunar date first with <code>isValid</code>. Every message and its fix: <a href='#troubleshooting'>Troubleshooting</a>.",
  rules: "Calendar rules",
  formatTokens: "Format tokens",
  formatText:
    "For <code>format</code> and <code>parse</code>. The default template is <code>DD/MM/YYYY</code>, which does not show leap months; add <code>L</code> when they matter.",
  token: "Token",
  meaning: "Meaning",
  sample: (date: string): string => `For ${date}`,
  rangeTitle: "Range and accuracy",
  rangeText:
    "Lunar years 1800–2199 come from a built-in table. Other years throw <code>RangeError</code> unless you opt in to a slower approximate calculation, which covers years 1–9999:",
  rangeNote:
    "From 1968 the table follows the rules of Vietnam's official calendar (UTC+7), computed with a precise ephemeris. Earlier years follow the calendar in use then: the Chinese calendar as printed (1813–1967) and the Vạn Toàn calendar (1802–1812), reconstructed with its own method. The calendar made in Huế before 1945 differed in a few months that no source found so far names.",

  timeZones: "Time zones",
  zonesIntro:
    "The calendar is Vietnam's on every machine. What depends on the zone is which day an instant is.",
  zoneRows: [
    [
      "<code>Date</code>, ISO string with offset (<code>2026-02-16T20:00:00Z</code>)",
      "the instant's day in <code>timeZone</code>, else the local zone",
    ],
    ["<code>YYYY-MM-DD</code>, offset-less date-time", "that calendar day, in every zone"],
    ["<code>SolarDate</code>, <code>LunarDate</code>", "that day"],
  ],
  zonesOutro:
    'Servers answering for Vietnam should pass <code>{ timeZone: "Asia/Ho_Chi_Minh" }</code> or call <code>today("Asia/Ho_Chi_Minh")</code>.',
  footer:
    "MIT licensed · Lunar years 1800–2199 are built in; other years via <code>@pockrew/vannien/astro</code>.",
};

export type Strings = typeof en;

// Only Giêng and Chạp: the traditional name of month 11, "Một", reads as month 1.
const viMonth = (month: number): string => ({ 1: "Giêng", 12: "Chạp" })[month] ?? String(month);

const vi: Strings = {
  locale: "vi-VN",
  langName: "Tiếng Việt",
  title: "vannien · Âm lịch Việt Nam cho JavaScript",
  description:
    "Thư viện âm lịch Việt Nam gọn nhẹ: chuyển đổi, tính ngày âm, can chi, tiết khí, ngày giờ hoàng đạo. Tài liệu API và trang chạy thử.",
  heading: "Âm lịch Việt Nam cho JavaScript",
  tagline:
    "Thư viện ngày tháng âm lịch nhỏ gọn, tree-shakable: chuyển đổi, cộng trừ ngày âm, can chi, tiết khí, ngày giờ hoàng đạo, ngày giỗ, định dạng và đọc chuỗi ngày, cùng thông tin lịch vạn niên của ngày và tìm ngày tốt theo việc.",
  facts: ["Không phụ thuộc", "Lõi ≈ 4 KB gzip", "Chính xác 1800–2199", "TypeScript", "ESM"],
  language: "Ngôn ngữ",
  copy: "Sao chép",
  copied: "Đã chép",
  toDark: "Chuyển sang giao diện tối",
  toLight: "Chuyển sang giao diện sáng",
  contents: "Mục lục",
  start: "Bắt đầu",
  guide: "Hướng dẫn",
  api: "API",
  apiIntro:
    "Toàn bộ export, xếp theo chủ đề. Kết quả trong ví dụ là kết quả thật; bấm Chạy thử để sửa ví dụ trong playground.",
  tryIt: "Chạy thử",
  returns: "Trả về",
  throws: "Lỗi",

  packageManager: "Trình quản lý package",
  requirements:
    'Chỉ có ESM. Chạy trên Node.js 18+, Bun, Deno và trình duyệt hiện đại. Với TypeScript, đặt <code>moduleResolution</code> là <code>bundler</code>, <code>node16</code> hoặc <code>nodenext</code>. Lỗi khi cài hoặc import: xem <a href="#troubleshooting">Xử lý lỗi</a>.',
  noBundler: "Không dùng bundler",
  noBundlerText: "Trong trang HTML thuần, import từ CDN:",
  troubleshooting: "Xử lý lỗi",
  troubleIntro:
    "Tìm đúng thông báo bạn gặp. Mỗi mục có nguyên nhân và cách sửa; thông báo trong ví dụ là kết quả thật.",
  issueGroups: {
    setup: "Cài đặt và import",
    runtime: "Thông báo lỗi",
    wrong: "Không báo lỗi nhưng kết quả có vẻ sai",
  },
  cause: "Nguyên nhân",
  fix: "Cách sửa",
  howToFix: "Cách sửa lỗi này",
  quickStart: "Dùng nhanh",
  quickText: "Hàm thuần trên object thường; bundler chỉ giữ lại những gì bạn import.",
  chainText:
    "Thích gọi nối chuỗi? Cùng các hàm đó có sẵn dưới dạng lớp bọc bất biến, ở một entry riêng.",

  playground: "Playground",
  playgroundIntro:
    "Chọn một ngày để xem mọi thông tin thư viện tính được, hoặc chuyển sang viết code và sửa ví dụ có sẵn.",
  tabDay: "Chọn ngày",
  tabCode: "Viết code",
  solar: "Dương lịch",
  lunar: "Âm lịch",
  day: "Ngày",
  month: "Tháng",
  year: "Năm",
  today: "Hôm nay",
  nextTet: "Tết sắp tới",
  nextMidAutumn: "Trung thu sắp tới",
  prevMonth: "Tháng trước",
  nextMonth: "Tháng sau",
  legendLucky: "Ngày hoàng đạo",
  legendTerm: "Bắt đầu tiết khí",
  leapMark: "n",
  cellLabel: (iso, lunar) => `${iso}, âm lịch ${lunar}`,
  monthOption: (month, leap) => `${month}${leap ? " nhuận" : ""}`,
  lunarText: (day, month, year, leap) => `${day}/${month}${leap ? " nhuận" : ""}/${year}`,
  lunarTitle: (day, month, leap) =>
    `${day <= 10 ? "Mùng" : "Ngày"} ${day} tháng ${viMonth(month)}${leap ? " nhuận" : ""}`,
  lunarMonth: (month, leap) => `Tháng ${viMonth(month)}${leap ? " nhuận" : ""}`,
  inYear: (canChi) => ` năm ${canChi}`,
  canChiDay: "Can chi ngày",
  canChiMonth: "Can chi tháng",
  canChiYear: "Can chi năm",
  monthSize: "Độ dài tháng",
  days: (count) => `${count} ngày (tháng ${count === 30 ? "đủ" : "thiếu"})`,
  solarTerm: "Tiết khí",
  dayStar: "Sao của ngày",
  lucky: (lucky) => (lucky ? "hoàng đạo" : "hắc đạo"),
  luckyHours: "Giờ hoàng đạo",
  nextAnniversary: "Giỗ, sinh nhật tới",
  asCode: "Xem code cho ngày này",

  example: "Ví dụ",
  code: "Code",
  result: "Kết quả",
  autoRun: "Tự chạy khi bạn gõ.",
  reset: "Đặt lại",
  noOutput: "Chưa in gì. Dùng console.log(…) để xem giá trị.",
  timedOut: "Đã dừng: code chạy quá 2 giây.",

  dates: "Kiểu ngày vào và ra",
  datesText:
    "Ngày âm là object thường: <code>{ year, month, day, leap }</code>. Các hàm chuyển đổi, can chi, tiết khí và sao nhận ngày bất kỳ: ngày âm, <code>Date</code>, <code>{ year, month, day }</code> hoặc chuỗi (ISO, hay bố cục bất kỳ với <code>{ format: 'DD/MM/YYYY' }</code>). Các hàm tính toán và <code>format</code> chỉ nhận ngày âm, nên hãy gọi <code>toLunar</code> trước.",
  errorsText:
    "Ngày không tồn tại (<code>2026-02-30</code>, ngày 30 của tháng thiếu) sẽ ném <code>RangeError</code>; dùng <code>isValid</code> để kiểm tra trước một ngày âm. Mọi thông báo lỗi và cách sửa: <a href='#troubleshooting'>Xử lý lỗi</a>.",
  rules: "Quy tắc lịch",
  formatTokens: "Token định dạng",
  formatText:
    "Dùng cho <code>format</code> và <code>parse</code>. Mẫu mặc định là <code>DD/MM/YYYY</code>, không cho biết tháng nhuận; thêm <code>L</code> khi cần phân biệt.",
  token: "Token",
  meaning: "Ý nghĩa",
  sample: (date) => `Với ${date}`,
  rangeTitle: "Phạm vi và độ chính xác",
  rangeText:
    "Năm âm 1800–2199 lấy từ bảng có sẵn. Năm khác ném <code>RangeError</code>, trừ khi bạn bật cách tính gần đúng (chậm hơn, cho năm 1–9999):",
  rangeNote:
    "Từ 1968, bảng theo quy tắc lịch chính thức của Việt Nam (UTC+7), tính bằng lịch thiên văn chính xác. Các năm trước đó theo lịch đang dùng thời ấy: lịch Trung Quốc đã in (1813–1967) và lịch Vạn Toàn (1802–1812), dựng lại theo đúng phép tính của lịch này. Lịch do Huế soạn trước 1945 lệch vài tháng mà chưa có tài liệu nào nêu rõ là tháng nào.",

  timeZones: "Múi giờ",
  zonesIntro:
    "Lịch luôn là lịch Việt Nam trên mọi máy. Múi giờ chỉ quyết định một thời điểm rơi vào ngày nào.",
  zoneRows: [
    [
      "<code>Date</code>, chuỗi ISO có offset (<code>2026-02-16T20:00:00Z</code>)",
      "ngày của thời điểm đó theo <code>timeZone</code>, nếu không có thì theo múi giờ máy",
    ],
    ["<code>YYYY-MM-DD</code>, ngày giờ không có offset", "đúng ngày đó, ở mọi múi giờ"],
    ["<code>SolarDate</code>, <code>LunarDate</code>", "đúng ngày đó"],
  ],
  zonesOutro:
    'Server phục vụ người dùng Việt Nam nên truyền <code>{ timeZone: "Asia/Ho_Chi_Minh" }</code> hoặc gọi <code>today("Asia/Ho_Chi_Minh")</code>.',
  footer:
    "Giấy phép MIT · Có sẵn năm âm lịch 1800–2199; các năm khác dùng <code>@pockrew/vannien/astro</code>.",
};

export const STRINGS: Record<Lang, Strings> = { en, vi };
