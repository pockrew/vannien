// Prints minified + gzipped size of what a consumer bundles from dist, per import scenario.
// Run: bun run size (builds first).
const SCENARIOS: Record<string, string> = {
  "toLunar only": `import { toLunar } from "../dist/index.js"; console.log(toLunar);`,
  "convert + calc": `import { toLunar, toSolar, addMonths, differenceInMonths } from "../dist/index.js"; console.log(toLunar, toSolar, addMonths, differenceInMonths);`,
  "can chi": `import { toLunar, yearCanChi, monthCanChi, dayCanChi, hourCanChi } from "../dist/index.js"; console.log(toLunar, yearCanChi, monthCanChi, dayCanChi, hourCanChi);`,
  "parse + anniversary": `import { parse, nextAnniversary } from "../dist/index.js"; console.log(parse, nextAnniversary);`,
  "day star + lucky hours": `import { dayStar, luckyHours } from "../dist/index.js"; console.log(dayStar, luckyHours);`,
  almanac: `import { dayOfficer, dayMansion, soundElement, clashingAges, harmoniousAges, travelDirections, travelHours, dayTaboos, dayBanhTo, ageOmens } from "../dist/almanac.js"; console.log(dayOfficer, dayMansion, soundElement, clashingAges, harmoniousAges, travelDirections, travelHours, dayTaboos, dayBanhTo, ageOmens);`,
  "day spirits": `import { daySpirits } from "../dist/almanac.js"; console.log(daySpirits);`,
  "day activities": `import { dayActivities } from "../dist/almanac.js"; console.log(dayActivities);`,
  "good day search": `import { nextGoodDay } from "../dist/almanac.js"; console.log(nextGoodDay);`,
  "solar terms": `import { solarTerm } from "../dist/index.js"; console.log(solarTerm);`,
  "everything (index)": `import * as all from "../dist/index.js"; console.log(all);`,
  chain: `import { lunar } from "../dist/chain.js"; console.log(lunar);`,
  "astro fallback": `import { useAstronomical } from "../dist/astro.js"; console.log(useAstronomical);`,
};

const dir = `${import.meta.dir}/../.size`;
for (const [name, code] of Object.entries(SCENARIOS)) {
  const entry = `${dir}/${name.replace(/\W+/g, "-")}.ts`;
  await Bun.write(entry, code);
  const result = await Bun.build({ entrypoints: [entry], minify: true, target: "browser" });
  const output = result.outputs[0];
  if (!output) throw new Error(`No output for ${name}`);
  const bytes = new Uint8Array(await output.arrayBuffer());
  const kb = (n: number): string => `${(n / 1024).toFixed(2)} KB`;
  console.log(
    `${name.padEnd(20)} ${kb(bytes.length).padStart(9)} min ${kb(Bun.gzipSync(bytes).length).padStart(9)} gzip`,
  );
}
await Bun.$`rm -rf ${dir}`;
