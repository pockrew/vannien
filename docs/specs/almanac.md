# Almanac: hợp / kỵ

Requested by the Lịch Nhà app (2026-12-14): every basic fact a Vietnamese lịch vạn niên shows for a day. Source first
planned: **Ngọc Hạp Thông Thư**; replaced by Khâm định Hiệp Kỷ Biện Phương Thư (1739, Wikisource text; owner decision
2026-12-14, see Phase 2), since Ngọc Hạp Thông Thư has no reliable online text. Final rules: `docs/DECISIONS.md`.

## Phase 1: formulas (done 2026-12-14, `src/facts.ts`)

- 12 trực (Kiến, Trừ, Mãn, …) from day branch vs solar-term month branch.
- Nhị thập bát tú (28 mansions) on a 28-day cycle; anchor from a cited date.
- Ngũ hành nạp âm of the day (60-pair table).
- Kỵ tuổi: the clashing branch with the stem the day's stem overcomes, plus the age whose nạp âm the day's overcomes;
  tuổi hợp: lục hợp and tam hợp branches.
- Hướng xuất hành: Hỷ thần, Tài thần by day stem; Hạc thần by day can chi.
- Tam nương (3, 7, 13, 18, 22, 27), Nguyệt kỵ (5, 14, 23), Dương Công kỵ nhật and Nguyệt tận.
- Giờ xuất hành Lý Thuần Phong (Đại An, Lưu Niên, Tốc Hỷ, Xích Khẩu, Tiểu Cát, Không Vong).

## Phase 2: rules from Khâm định Hiệp Kỷ Biện Phương Thư

Owner decision (2026-12-14): rules from the book (Wikisource text), checked against the book's own month tables, then
published almanac pages; Vietnamese-only customs marked as such with their own source.

- Done, released in 0.2.0: day spirits (sao tốt/xấu), `src/spirits.ts`; việc nên/kiêng (37 dân dụng activities, two
  layers), `src/activities.ts`.
- Done for 0.3.0: Bành Tổ bách kỵ (`dayBanhTo`), Kim Lâu, Hoang Ốc and Tam Tai (`ageOmens`, `src/ages.ts`), and the
  search for a day fit for an activity (`nextGoodDay`, `src/good-day.ts`).
- Dropped (owner decision 2026-12-17): huyền/vọng, phục xã, trường/đoản tinh.

## Phase 2 (original note)

- Việc nên làm / kiêng per trực and per mansion; good and bad stars (sao tốt / sao xấu) of the day.

Each item ships with tests: facts against published almanac pages, spirits against the book's month tables, activities
clause by clause (the book's day-by-day tables are not online).
