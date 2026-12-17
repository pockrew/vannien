// Runs playground code: real `import` lines from the package work, so code can be copied as is.
import * as almanac from "#src/almanac.ts";
import * as astro from "#src/astro.ts";
import * as chain from "#src/chain.ts";
import * as vn from "#src/index.ts";

import { name as PACKAGE } from "../package.json";
import { inspect } from "./inspect.ts";

export { PACKAGE };

/** Exports by import path. */
export const MODULES: Record<string, object> = {
  [PACKAGE]: vn,
  [`${PACKAGE}/chain`]: chain,
  [`${PACKAGE}/astro`]: astro,
  [`${PACKAGE}/almanac`]: almanac,
};

export interface RunResult {
  /** One entry per `console.log` call. */
  lines: string[];
  error?: string;
}

const IMPORT = /^[ \t]*import\s+(?:\{([^}]*)\}|\*\s+as\s+(\w+))\s+from\s+["']([^"']+)["'];?/gm;

const AsyncFunction: new (...args: string[]) => (...args: unknown[]) => Promise<unknown> =
  Object.getPrototypeOf(async () => undefined).constructor;

const load = (path: string): object => {
  const module = MODULES[path];
  if (!module)
    throw new Error(`Cannot import "${path}"; available: ${Object.keys(MODULES).join(", ")}`);
  return module;
};

/** `import { a as b, type T } from "x"` → `const { a: b } = load("x");`, keeping line numbers. */
const compileImports = (code: string): string =>
  code.replace(
    IMPORT,
    (_match, names: string | undefined, all: string | undefined, path: string) => {
      const target =
        all ??
        `{${(names ?? "").replace(/\btype\s+\w+\s*,?/g, "").replace(/(\w+)\s+as\s+(\w+)/g, "$1: $2")}}`;
      return `const ${target} = load(${JSON.stringify(path)});`;
    },
  );

const show = (value: unknown): string => (typeof value === "string" ? value : inspect(value));

/** Runs code and collects what it logs; never rejects. */
export const runCode = async (code: string): Promise<RunResult> => {
  const lines: string[] = [];
  const log = (...values: unknown[]): void => {
    lines.push(values.map(show).join(" "));
  };
  try {
    const run = new AsyncFunction("console", "load", compileImports(code));
    const result = await run({ log, info: log, warn: log, error: log }, load);
    if (result !== undefined) log(result);
    return { lines };
  } catch (error) {
    return { lines, error: inspect(error) };
  }
};
