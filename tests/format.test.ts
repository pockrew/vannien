import { expect, test } from "bun:test";

import { format } from "#src/format.ts";

test("formats tokens, month names and escaped text", () => {
  const leap = { year: 2023, month: 2, day: 5, leap: true };
  expect(format(leap)).toBe("05/02/2023");
  expect(format(leap, "D/M L [năm] CY Z")).toBe("5/2 nhuận năm Quý Mão Mèo");
  expect(format({ ...leap, leap: false }, "D/M L/YYYY")).toBe("5/2/2023");
  expect(format({ year: 2026, month: 11, day: 1, leap: false }, "[tháng] MMMM")).toBe("tháng Một");
  expect(format({ year: 2026, month: 12, day: 1, leap: false }, "[tháng] MMMM")).toBe("tháng Chạp");
});
