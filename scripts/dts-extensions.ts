// Rewrites relative `.ts` specifiers in dist/*.d.ts to `.js`: TypeScript before 5.0 rejects
// `.ts` in import paths (TS2691), and tsc keeps them in declarations.
import { Glob } from "bun";

const dist = new URL("../dist/", import.meta.url).pathname;
let files = 0;
for await (const name of new Glob("*.d.ts").scan(dist)) {
  const file = Bun.file(dist + name);
  const text = await file.text();
  const fixed = text.replace(/(from\s+["']\.{1,2}\/[^"']+)\.ts(["'])/g, "$1.js$2");
  if (fixed !== text) {
    await Bun.write(file, fixed);
    files++;
  }
}
console.log(`dist: .ts → .js specifiers in ${files} declaration files`);
