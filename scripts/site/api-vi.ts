// Vietnamese text for the API reference; the build fails when an English TSDoc has no entry here.

/** Summaries by `name` or `Type.member`. */
export const SUMMARY: Record<string, string> = {
  toJd: "Số ngày Julius (Julian Day Number) của một ngày bất kỳ.",
  fromJd: "Ngày âm lịch của một số ngày Julius.",
  toLunar:
    "Ngày âm lịch của một ngày. Nếu đầu vào đã là ngày âm, kết quả là bản sao đã kiểm tra hợp lệ.",
  toSolar: "Ngày dương lịch của một ngày âm lịch.",
  toDate: "`Date` lúc 0 giờ (giờ máy) của một ngày âm lịch.",
  isValid: "Ngày âm lịch có tồn tại và năm của nó có được hỗ trợ không.",
  today:
    'Ngày âm lịch hôm nay: ngày hiện tại theo `timeZone`, hoặc theo múi giờ máy nếu bỏ trống. Server phục vụ người dùng Việt Nam nên truyền "Asia/Ho_Chi_Minh".',
  addDays: "Cộng thêm số ngày (số âm để lùi lại).",
  addMonths:
    "Cộng thêm số tháng âm; tháng nhuận tính là một tháng. Ngày được giới hạn theo độ dài tháng đích.",
  addYears:
    "Cộng thêm số năm âm. Tháng nhuận chỉ giữ nhuận nếu năm đích cũng nhuận đúng tháng đó; nếu không, ngày chuyển sang tháng thường. Ngày được giới hạn theo độ dài tháng đích.",
  differenceInDays: "Số ngày từ `right` đến `left` (dương khi `left` muộn hơn).",
  differenceInMonths: "Số tháng âm trọn vẹn từ `right` đến `left`, tính cả tháng nhuận.",
  differenceInYears: "Số năm âm trọn vẹn từ `right` đến `left`.",
  startOfMonth: "Ngày đầu tháng của ngày đã cho.",
  endOfMonth: "Ngày cuối tháng của ngày đã cho.",
  startOfYear: "Tết (1/1) của năm chứa ngày đã cho.",
  endOfYear: "Ngày cuối năm của ngày đã cho (đêm giao thừa trước Tết năm sau).",
  daysInMonth: "Số ngày của tháng chứa ngày đã cho (29 hoặc 30).",
  daysInYear: "Số ngày của một năm âm (353–355, hoặc 383–385 nếu có tháng nhuận).",
  leapMonth: "Tháng nhuận của một năm âm, 0 nếu không nhuận.",
  compare: "-1, 0 hoặc 1 khi `left` trước, cùng ngày hoặc sau `right`; dùng được cho `Array.sort`.",
  isBefore: "`left` có phải ngày sớm hơn `right` không.",
  isAfter: "`left` có phải ngày muộn hơn `right` không.",
  isEqual: "Hai ngày có trùng nhau không.",
  CanChi: "Một cặp can chi: chỉ số trong 10 thiên can và 12 địa chi, kèm tên gọi.",
  "CanChi.can": "Chỉ số thiên can, 0 = Giáp.",
  "CanChi.chi": "Chỉ số địa chi, 0 = Tý.",
  "CanChi.name": 'Tên tiếng Việt, ví dụ "Giáp Tý".',
  yearCanChi: "Can chi của một năm âm, ví dụ 2026 → Bính Ngọ.",
  zodiac: 'Con giáp của một năm âm, ví dụ 2026 → "Ngựa".',
  monthCanChi: "Can chi của tháng âm chứa ngày đã cho. Tháng nhuận lấy can chi của tháng thường.",
  dayCanChi: "Can chi của một ngày.",
  hourCanChi: "Can chi của một giờ đồng hồ (0–23). Từ 23:00 là giờ Tý của ngày hôm sau.",
  SolarTerm: "Một trong 24 tiết khí.",
  "SolarTerm.index": "0 = Xuân phân, sau đó cứ mỗi 15° kinh độ mặt trời là một tiết.",
  "SolarTerm.name": "Tên tiếng Việt.",
  solarTerm: "Tiết khí chứa ngày đã cho.",
  solarTerms: "24 tiết khí bắt đầu trong một năm dương lịch, kèm ngày bắt đầu.",
  Star: "Một trong 12 sao cai quản ngày hoặc giờ.",
  "Star.index": "Vị trí trong chu kỳ, 0 = Thanh Long.",
  "Star.lucky": "`true` nếu là hoàng đạo, `false` nếu là hắc đạo.",
  HourSlot: "Một canh giờ (2 tiếng): can chi, giờ đồng hồ `start`–`end` và sao cai quản.",
  dayStar:
    "Sao của ngày: hoàng đạo hay hắc đạo. Tháng tính theo tiết lệnh (bắt đầu từ Lập xuân) như lịch vạn niên truyền thống, không theo tháng âm.",
  luckyHours: "Giờ hoàng đạo: sáu canh giờ tốt trong ngày.",
  anniversary:
    "Ngày kỷ niệm âm lịch hằng năm (sinh nhật âm, ngày giỗ) của `date` trong năm âm `year`. Luôn rơi vào tháng thường kể cả khi `date` thuộc tháng nhuận; ngày 30 thành 29 nếu tháng chỉ có 29 ngày.",
  nextAnniversary: "Lần kỷ niệm đầu tiên của `date` vào hoặc sau `from` (mặc định: hôm nay).",
  format:
    'Định dạng ngày âm. Token: `YYYY`, `MMMM` (Giêng…Chạp), `MM`, `M`, `DD`, `D`, `CY`/`CM`/`CD` (can chi năm/tháng/ngày), `L` ("nhuận" nếu là tháng nhuận), `Z` (con giáp). Chữ trong `[...]` được giữ nguyên. Dấu cách trước `L` bị bỏ khi tháng không nhuận.',
  parse:
    "Đọc ngày âm viết theo các token của `format`; không phân biệt hoa thường, linh hoạt về khoảng trắng, `L` có thể vắng. Token can chi và con giáp phải là tên thật nhưng không được đối chiếu với ngày. Chuỗi dài quá 200 ký tự bị từ chối.",
  LunarDate: "Một ngày âm lịch Việt Nam. `leap` đánh dấu ngày thuộc tháng nhuận.",
  SolarDate: "Một ngày dương lịch, không có giờ và múi giờ.",
  SolarInput:
    "Một ngày dương. `SolarDate`, `YYYY-MM-DD` và ngày giờ không có offset chỉ đúng ngày đó. `Date` và chuỗi ISO có offset là một thời điểm, được đọc theo múi giờ. Chuỗi theo bố cục khác cần `InputOptions.format`.",
  DateInput: "Một ngày bất kỳ: ngày âm hoặc đầu vào dương lịch.",
  InputOptions: "Cách đọc một đầu vào dương lịch; tùy chọn không áp dụng cho đầu vào sẽ bị bỏ qua.",
  "InputOptions.format":
    'Bố cục của chuỗi ngày dương, ví dụ "DD/MM/YYYY", gồm `YYYY`, `MM`/`M`, `DD`/`D` và `[text]`; khi đó chuỗi chỉ đúng ngày đó. Mặc định: ISO 8601.',
  "InputOptions.timeZone":
    'Múi giờ IANA dùng để xác định ngày của thời điểm, ví dụ "Asia/Ho_Chi_Minh". Mặc định: múi giờ máy.',
  Unit: "Đơn vị cho `add`, `subtract` và `diff`.",
  Period: "Đơn vị cho `startOf` và `endOf`.",
  Lunar: "Ngày âm lịch bất biến, gọi nối chuỗi được, bọc quanh API dạng hàm.",
  "Lunar.add": "Cộng ngày, tháng âm (tính cả tháng nhuận) hoặc năm âm.",
  "Lunar.subtract": "Trừ ngày, tháng âm hoặc năm âm.",
  "Lunar.diff": "Số đơn vị trọn vẹn từ `other` đến ngày này.",
  "Lunar.startOf": "Ngày đầu tháng hoặc đầu năm.",
  "Lunar.endOf": "Ngày cuối tháng hoặc cuối năm.",
  "Lunar.isBefore": "Ngày này có trước `other` không.",
  "Lunar.isAfter": "Ngày này có sau `other` không.",
  "Lunar.isSame": "Ngày này có trùng `other` không.",
  "Lunar.canChi": "Can chi của năm, tháng và ngày.",
  "Lunar.hourCanChi": "Can chi của một giờ trong ngày này.",
  "Lunar.zodiac": "Con giáp của năm.",
  "Lunar.luckyHours": "Giờ hoàng đạo của ngày này.",
  "Lunar.dayStar": "Sao của ngày: hoàng đạo hay hắc đạo.",
  "Lunar.anniversary": "Ngày kỷ niệm (sinh nhật âm, ngày giỗ) của ngày này trong một năm âm.",
  "Lunar.nextAnniversary":
    "Lần kỷ niệm đầu tiên của ngày này vào hoặc sau `from` (mặc định: hôm nay).",
  "Lunar.solarTerm": "Tiết khí chứa ngày này.",
  "Lunar.format": "Định dạng bằng các token của `format`.",
  "Lunar.toSolar": "Ngày dương lịch.",
  "Lunar.toDate": "`Date` lúc 0 giờ (giờ máy).",
  "Lunar.toString": '`DD/MM/YYYY`, thêm " nhuận" sau tháng nếu là tháng nhuận.',
  lunar:
    "Bọc một ngày thành `Lunar` để gọi nối chuỗi; mặc định là lúc này, đọc theo `options.timeZone` hoặc múi giờ máy.",
  computeLunarYear:
    "Tính cấu trúc một năm âm từ vị trí mặt trời và mặt trăng theo quy tắc của Hồ Ngọc Đức (UTC+7). Chỉ nhận năm 1–9999: xa hơn thì lịch thiên văn sai lệch, và các hàm duyệt từng năm (`addMonths`, `differenceInMonths`) phải có giới hạn với dữ liệu không tin cậy.",
  Sky: "Vị trí trăng mới và mặt trời; cho phép chạy quy tắc lịch trên bất kỳ bộ lịch thiên văn (ephemeris) nào.",
  "Sky.newMoonDay":
    "Số ngày Julius (giờ Việt Nam) của lần trăng mới thứ `k`; 0 là trăng mới ngày 2000-01-06.",
  "Sky.sunSection":
    "Mặt trời nằm ở cung nào trong `parts` cung hoàng đạo bằng nhau (0 tại xuân phân) vào nửa đêm đầu ngày `jdn`.",
  LunarYear: "Bố cục tháng của một năm âm.",
  "LunarYear.start": "Số ngày Julius của Tết, ngày 1 tháng 1.",
  "LunarYear.leap": "Tháng nhuận, 0 nếu năm không nhuận.",
  "LunarYear.lengths":
    "Số ngày của từng tháng theo thứ tự trong năm, kể cả tháng nhuận (12 hoặc 13 phần tử).",
  useAstronomical:
    "Cho mọi hàm xử lý được các năm âm 1–9999 ngoài 1800–2199 bằng cách tính khi cần với lịch thiên văn Meeus (kém chính xác hơn bảng có sẵn, càng xa hiện tại càng lệch).",
};

/** Parameter text by `name.param`. */
export const PARAMS: Record<string, string> = {
  "computeLunarYear.sky":
    "lịch thiên văn dùng để tính; bảng có sẵn được sinh bằng một lịch chính xác",
};

/** `@throws` text by its English original. */
export const THROWS: Record<string, string> = {
  "RangeError when the day does not exist, is out of range, or the time zone is unknown":
    "RangeError khi ngày không tồn tại, ngoài phạm vi, hoặc múi giờ không hợp lệ",
  "RangeError when the day is out of range or `jd` is not an integer":
    "RangeError khi ngày ngoài phạm vi hoặc `jd` không phải số nguyên",
  "RangeError when the date does not exist, the result is out of range, or `amount` is not an integer":
    "RangeError khi ngày không tồn tại, kết quả ngoài phạm vi, hoặc `amount` không phải số nguyên",
  "RangeError when the year is not an integer": "RangeError khi năm không phải số nguyên",
  "RangeError when the year is not an integer or is outside 1-9999":
    "RangeError khi năm không phải số nguyên hoặc nằm ngoài 1–9999",
  "RangeError when the date does not exist or is out of range":
    "RangeError khi ngày không tồn tại hoặc ngoài phạm vi",
  "RangeError when the time zone is unknown": "RangeError khi múi giờ không hợp lệ",
  "RangeError when a date does not exist or is out of range":
    "RangeError khi một ngày không tồn tại hoặc ngoài phạm vi",
  "RangeError when the year is out of range": "RangeError khi năm ngoài phạm vi",
  "RangeError when the day does not exist or is out of range":
    "RangeError khi ngày không tồn tại hoặc ngoài phạm vi",
  "RangeError when the hour or day is invalid": "RangeError khi giờ hoặc ngày không hợp lệ",
  "RangeError when the date does not exist or a year is out of range":
    "RangeError khi ngày không tồn tại hoặc năm ngoài phạm vi",
  "RangeError when a date does not exist or a year is out of range":
    "RangeError khi một ngày không tồn tại hoặc năm ngoài phạm vi",
  "RangeError when the text does not match the template or the date does not exist":
    "RangeError khi chuỗi không khớp mẫu hoặc ngày không tồn tại",
};
