// Documentation snippets whose results come from running the library at build time.
import { inspect } from "../../site/inspect.ts";
import { MODULES } from "../../site/run.ts";

export interface Snippet {
  /** Code lines, with each result (or thrown error) as a trailing comment. */
  rows: { code: string; result: string; error?: boolean }[];
  /** The same code for the playground: imports, and every expression logged. */
  runnable: string;
}

const SHORT = 84;
const exportsOf = Object.entries(MODULES).map(([path, module]) => ({ path, module }));
const scope: Record<string, unknown> = Object.assign({}, ...exportsOf.map((e) => e.module));

/** Import lines for the library functions a piece of code calls. */
export const importsFor = (code: string): string =>
  exportsOf
    .map(({ path, module }) => {
      const names = Object.keys(module)
        .filter((name) => new RegExp(`(?<![.\\w])${name}\\(`).test(code))
        .sort();
      return names.length ? `import { ${names.join(", ")} } from "${path}";` : "";
    })
    .filter(Boolean)
    .join("\n");

// `useAstronomical()` in one snippet stays on for the rest of the build, so each snippet is evaluated
// once (both languages reuse it) and the build evaluates the error examples before anything else.
const evaluated = new Map<string, Snippet>();

/** Evaluates each line in turn; `const …` lines stay in scope for the ones after them. */
export const snippet = (lines: readonly string[]): Snippet => {
  const key = lines.join("\n");
  const cached = evaluated.get(key);
  if (cached) return cached;
  const result = evaluate(lines);
  evaluated.set(key, result);
  return result;
};

const evaluate = (lines: readonly string[]): Snippet => {
  const names = Object.keys(scope);
  const values = Object.values(scope);
  const setup: string[] = [];
  const runnable: string[] = [];
  const rows = lines.map((line) => {
    if (line.startsWith("const ")) {
      setup.push(line);
      runnable.push(line);
      return { code: line, result: "" };
    }
    let value: unknown;
    try {
      value = new Function(...names, `${setup.join("\n")}\nreturn (${line});`)(...values);
    } catch (error) {
      runnable.push(`console.log(${line});`);
      return { code: `${line};`, result: inspect(error), error: true };
    }
    runnable.push(value === undefined ? `${line};` : `console.log(${line});`);
    // Today's date would go stale in a static page.
    const live = /\btoday\(|new Date\(\)/.test(line);
    return { code: `${line};`, result: value === undefined || live ? "" : inspect(value) };
  });
  return { rows, runnable: `${importsFor(lines.join("\n"))}\n\n${runnable.join("\n")}` };
};

/** Plain text of a row: the result goes beside short code, below long code. */
export const rowText = ({ code, result }: Snippet["rows"][number]): [string, string] => {
  if (!result) return [code, ""];
  const beside = !result.includes("\n") && code.length + result.length + 4 <= SHORT;
  return [code, `${beside ? " " : "\n"}${result.replace(/^/gm, "// ")}`];
};
