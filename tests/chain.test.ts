import { expect, test } from "bun:test";

import { lunar } from "#src/chain.ts";

test("chains each unit to the matching functional operation", () => {
  const tet = lunar("2026-02-17");
  expect(tet.add(1, "month").toString()).toBe("01/02/2026");
  expect(tet.subtract(1, "day").toString()).toBe("29/12/2025");
  expect(lunar({ year: 2023, month: 2, day: 15, leap: false }).add(1, "month").toString()).toBe(
    "15/02 nhuận/2023",
  );
  expect(tet.add(40, "day").diff(tet, "month")).toBe(1);
  expect(tet.endOf("year").diff(tet, "day")).toBe(353);
  expect(tet.toSolar()).toEqual({ year: 2026, month: 2, day: 17 });
});
