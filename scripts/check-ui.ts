// Fails on arbitrary Tailwind values/variants and raw colours in the docs site's class strings.
// A missing value becomes a token in site/style.css (the only place raw colours live).
import { Glob } from "bun";

const ARBITRARY = /[\w:@!/&>*-]*-\[[^\]\s]+\]|(?<![\w\]-])\[[a-z-]+:[^\]\s]+\]/g;
const RAW_COLOUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;
const CLASS_STRING = /class(?:Name)?="([^"]*)"|cn\(([^)]*)\)|:\s*"([^"]*)"/g;

const line = (src: string, at: number): number => src.slice(0, at).split("\n").length;
const problems: string[] = [];

for (const pattern of ["site/**/*.ts", "scripts/site/**/*.ts"]) {
  for await (const file of new Glob(pattern).scan(".")) {
    const src = await Bun.file(file).text();
    for (const match of src.matchAll(ARBITRARY)) {
      // Regex sources and TS index types are not classes.
      if (/^\[(?:\^|\\)/.test(match[0]) || match[0].includes("\\")) continue;
      problems.push(`${file}:${line(src, match.index)} arbitrary value ${match[0]}`);
    }
    for (const match of src.matchAll(CLASS_STRING)) {
      const hit = (match[1] ?? match[2] ?? match[3] ?? "").match(RAW_COLOUR);
      if (hit) problems.push(`${file}:${line(src, match.index)} raw colour ${hit[0]}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("check:ui ok");
