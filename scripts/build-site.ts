// Builds the static docs + playground into _site/ (GitHub Pages), one page per language.
// Run: bun run docs
import { examples } from "../site/examples.ts";
import { LANG_PATH, LANGS, type Lang } from "../site/i18n.ts";
import { PACKAGE, runCode } from "../site/run.ts";
import { API_EXAMPLES } from "./site/api-examples.ts";
import { issuePattern } from "./site/render.ts";
import { snippet } from "./site/snippet.ts";
import { ISSUES } from "./site/troubleshoot.ts";
import { PARAMS, SUMMARY, THROWS } from "./site/api-vi.ts";
import { type ApiItem, parseDeclarations, reExports } from "./site/extract-api.ts";
import { renderPage } from "./site/render.ts";

const root = new URL("../", import.meta.url);
const path = (relative: string): string => new URL(relative, root).pathname;
const read = (relative: string): Promise<string> => Bun.file(path(relative)).text();

// Module order and titles; `entry` modules publish every export, `lead` names come first.
const SECTIONS: {
  module: string;
  title: Record<Lang, string>;
  entry?: string;
  lead?: string[];
}[] = [
  {
    module: "convert",
    title: { en: "Convert", vi: "Chuyển đổi" },
    lead: ["toLunar", "toSolar", "today"],
  },
  { module: "calc", title: { en: "Arithmetic & comparison", vi: "Tính toán & so sánh" } },
  { module: "canchi", title: { en: "Stems and branches", vi: "Can chi" } },
  { module: "solar-term", title: { en: "Solar terms", vi: "Tiết khí" } },
  { module: "stars", title: { en: "Auspicious days & hours", vi: "Ngày giờ hoàng đạo" } },
  { module: "anniversary", title: { en: "Anniversaries", vi: "Ngày giỗ, sinh nhật âm" } },
  { module: "format", title: { en: "Format", vi: "Định dạng" } },
  { module: "parse", title: { en: "Parse", vi: "Đọc chuỗi ngày" } },
  { module: "types", title: { en: "Types", vi: "Kiểu dữ liệu" } },
  { module: "chain", title: { en: "Chain", vi: "Gọi nối chuỗi" }, entry: `${PACKAGE}/chain` },
  {
    module: "almanac",
    title: { en: "Almanac (lịch vạn niên)", vi: "Lịch vạn niên: trực, tú, sao tốt xấu" },
    entry: `${PACKAGE}/almanac`,
  },
  {
    module: "astro",
    title: { en: "Years outside 1800–2199", vi: "Năm ngoài 1800–2199" },
    entry: `${PACKAGE}/astro`,
  },
];

// Vietnamese docs: every English text needs a translation, and every translation a use.
const missing: string[] = [];
const used = new Set<string>();
const translate = (table: Record<string, string>, key: string, english: string): string => {
  if (!english) return "";
  used.add(key);
  const text = table[key];
  if (text === undefined) missing.push(key);
  return text ?? english;
};
const toVietnamese = (item: ApiItem, owner = ""): ApiItem => {
  const key = owner ? `${owner}.${item.name}` : item.name;
  const { doc } = item;
  return {
    ...item,
    doc: {
      summary: translate(SUMMARY, key, doc.summary),
      params: doc.params.map((p) => ({
        ...p,
        text: translate(PARAMS, `${key}.${p.name}`, p.text),
      })),
      returns: doc.returns,
      throws: translate(THROWS, doc.throws, doc.throws),
    },
    members: item.members.map((member) => toVietnamese(member, item.name)),
  };
};

const publicNames = reExports(await read("dist/index.d.ts"));
const modules = await Promise.all(
  SECTIONS.map(async ({ module, title, entry, lead = [] }) => {
    const source = await read(`dist/${module}.d.ts`);
    // An entry also publishes the types it re-exports (`Sky`, `LunarYear` from astro).
    const reexported = entry
      ? await Promise.all(
          [...reExports(source)].map(async ([from, names]) =>
            parseDeclarations(await read(`dist/${from}.d.ts`)).filter((i) => names.has(i.name)),
          ),
        )
      : [];
    const declared = [...parseDeclarations(source), ...reexported.flat()];
    const isLead = (item: ApiItem): boolean => lead.includes(item.name);
    const items = [...declared.filter(isLead), ...declared.filter((item) => !isLead(item))];
    const names = publicNames.get(module);
    return {
      module,
      title,
      entry: entry ?? PACKAGE,
      items: entry ? items : items.filter((item) => names?.has(item.name)),
    };
  }),
);
const viModules = modules.map((m) => ({ ...m, items: m.items.map((item) => toVietnamese(item)) }));
const unused = [SUMMARY, PARAMS, THROWS].flatMap((table) =>
  Object.keys(table).filter((key) => !used.has(key)),
);
if (missing.length || unused.length || modules.some((m) => m.items.some((i) => i.doc.returns)))
  throw new Error(
    `scripts/site/api-vi.ts is out of date. Missing: ${missing.join(", ") || "none"}. Unused: ${unused.join(", ") || "none"}. (@returns is not translated yet.)`,
  );

// Every function and class has an example, every example an export, and the playground's all run.
const callable = modules.flatMap((m) =>
  m.items.filter((i) => i.kind === "function" || i.kind === "class").map((i) => i.name),
);
const gaps = callable.filter((name) => !API_EXAMPLES[name]);
const strays = Object.keys(API_EXAMPLES).filter((name) => !callable.includes(name));
if (gaps.length || strays.length)
  throw new Error(
    `scripts/site/api-examples.ts is out of date. Missing: ${gaps.join(", ") || "none"}. Unused: ${strays.join(", ") || "none"}.`,
  );
// Each error entry's code must throw the message it is filed under.
for (const issue of ISSUES) {
  if (issue.group !== "runtime" || typeof issue.title !== "string") continue;
  const last = snippet(issue.fails ?? []).rows.at(-1);
  const matches =
    issue.shown ?? new RegExp(issue.pattern ?? issuePattern(issue.title)).test(last?.result ?? "");
  if (!last?.error || !matches)
    throw new Error(`Troubleshooting "${issue.id}" got: ${last?.result ?? "no code"}`);
}
for (const { title, code } of LANGS.flatMap(examples)) {
  const { error } = await runCode(code);
  if (error) throw new Error(`Playground example "${title}" failed: ${error}`);
}

const { version, repository } = JSON.parse(await read("package.json")) as {
  version: string;
  repository?: { url: string };
};
await Bun.$`rm -rf ${path("_site")} && mkdir -p ${path("_site")}`;
for (const lang of LANGS) {
  const localized = (lang === "vi" ? viModules : modules).map((m) => ({
    ...m,
    title: m.title[lang],
  }));
  await Bun.write(
    path(`_site/${LANG_PATH[lang]}index.html`),
    renderPage({
      lang,
      version,
      repository: repository?.url.replace(/^git\+|\.git$/g, ""),
      modules: localized,
    }),
  );
}
await Bun.$`${path("node_modules/.bin/tailwindcss")} -i ${path("site/style.css")} -o ${path("_site/style.css")} --minify`.quiet();
await Bun.write(path("_site/.nojekyll"), "");
const app = await Bun.build({
  entrypoints: [path("site/app.ts"), path("site/runner.ts")],
  outdir: path("_site"),
  // Keep names: the playground prints class names.
  minify: { whitespace: true, syntax: true, identifiers: false },
  target: "browser",
});
if (!app.success) throw new AggregateError(app.logs, "The browser code failed to build");
const count = modules.reduce((sum, m) => sum + m.items.length, 0);
console.log(`_site/: ${count} API entries in ${modules.length} sections, ${LANGS.join(" + ")}`);
