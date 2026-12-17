// Loads the built entries in Node and runs one call each: catches bundler output that type-checks
// but does not run (Bun emitted dangling exports with `"sideEffects": false` and splitting).
import assert from "node:assert/strict";

const main = await import("../dist/index.js");
const { lunar } = await import("../dist/chain.js");
const { useAstronomical } = await import("../dist/astro.js");
const almanac = await import("../dist/almanac.js");

const tet = { year: 2026, month: 1, day: 1, leap: false };
assert.deepEqual(main.toLunar("2026-02-17"), tet);
assert.deepEqual(main.toLunar("17/02/2026", { format: "DD/MM/YYYY" }), tet);
assert.equal(lunar("2026-02-17").add(1, "month").toString(), "01/02/2026");
assert.throws(() => main.toLunar("2300-02-01"), RangeError);
assert.equal(almanac.dayOfficer("2026-12-14").name, "Khai");
assert.equal(almanac.daySpirits("2026-12-14").lucky[0]?.han, "月德");
assert.ok(almanac.dayActivities("2026-12-14").suitable.some((a) => a.han === "開市"));
useAstronomical();
assert.equal(main.toLunar("2300-02-01").year, 2300);
console.log(
  `dist: ${Object.keys(main).length} exports load and run in Node ${process.versions.node}`,
);
