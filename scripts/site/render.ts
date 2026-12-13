// Renders the static docs page: getting started, playground, guide and the API reference.
import {
  ArrowRight01Icon,
  Copy01Icon,
  GithubIcon,
  Menu01Icon,
  Moon02Icon,
  NpmIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";

import { LANG_PATH, LANGS, STRINGS, type Lang, type Strings } from "../../site/i18n.ts";
import { PACKAGE } from "../../site/run.ts";
import { cn, icon, type IconData, ui } from "../../site/ui.ts";
import { format, type LunarDate } from "../../src/index.ts";
import { API_EXAMPLES } from "./api-examples.ts";
import type { ApiItem, ApiModule, Doc } from "./extract-api.ts";
import {
  CHAIN_START,
  DATES,
  QUICK_START,
  RANGE,
  RULES,
  TOKEN_ROWS,
  TOKEN_SAMPLE,
} from "./guide.ts";
import { renderPlayground } from "./playground.ts";
import { type Issue, type IssueGroup, ISSUES } from "./troubleshoot.ts";
import { importsFor, rowText, snippet } from "./snippet.ts";

export interface Page {
  lang: Lang;
  version: string;
  /** Source repository URL, when package.json has one. */
  repository?: string | undefined;
  modules: (ApiModule & { title: string })[];
}

const escape = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Escaped prose with `code` spans. */
const prose = (text: string): string => escape(text).replace(/`([^`]+)`/g, "<code>$1</code>");

const anchor = (name: string): string => `api-${name}`;
const sectionId = (module: string): string => `mod-${module}`;

/** Escaped signature with links to documented types. */
const linkTypes = (signature: string, types: Set<string>): string => {
  const pattern = new RegExp(`\\b(${[...types].join("|")})\\b`, "g");
  return escape(signature).replace(
    pattern,
    (name) => `<a class="${ui.link}" href="#${anchor(name)}">${name}</a>`,
  );
};

const renderDoc = (doc: Doc, t: Strings): string => {
  const parts = doc.summary ? [`<p class="mt-3 leading-relaxed">${prose(doc.summary)}</p>`] : [];
  for (const param of doc.params) {
    parts.push(
      `<p class="mt-2 text-14"><code>${escape(param.name)}</code> ${prose(param.text)}</p>`,
    );
  }
  if (doc.returns)
    parts.push(
      `<p class="mt-2 text-14"><span class="font-medium">${t.returns}</span> ${prose(doc.returns)}</p>`,
    );
  if (doc.throws) {
    parts.push(
      `<p class="mt-2 text-14 text-label2"><span class="font-medium text-label">${t.throws}</span> ${prose(doc.throws)}</p>`,
    );
  }
  return parts.join("");
};

const renderMembers = (members: ApiItem[], types: Set<string>): string => {
  if (!members.length) return "";
  const rows = members.map(
    (member) => `<li class="border-t border-line py-2.5 first:border-t-0">
      <code class="font-mono text-13 break-words">${linkTypes(member.signature, types)}</code>
      ${member.doc.summary ? `<p class="mt-1 text-14 text-label2">${prose(member.doc.summary)}</p>` : ""}
    </li>`,
  );
  return `<ul class="${cn(ui.card, "mt-4 px-4 py-1.5")}">${rows.join("")}</ul>`;
};

interface SnippetOptions {
  /** Start with the import lines. */
  imports?: boolean;
  /** Comment for a line that throws, instead of the build's own message. */
  shown?: string | undefined;
}

const copyButton = (text: string, t: Strings, className = ""): string =>
  `<button type="button" class="${cn(ui.textButton, className)}" data-copy="${escape(text)}">${icon(Copy01Icon)}<span>${t.copy}</span></button>`;

/** A code block whose results were computed at build time, with a button that opens it in the playground. */
const renderSnippet = (
  lines: readonly string[],
  t: Strings,
  options: SnippetOptions = {},
): string => {
  const { rows, runnable } = snippet(lines);
  const body = rows.map((row) => {
    const [code, result] = rowText(
      row.error && options.shown ? { ...row, result: options.shown } : row,
    );
    const tone = row.error ? "text-danger" : "text-label2";
    return escape(code) + (result && `<span class="${tone}">${escape(result)}</span>`);
  });
  if (options.imports) body.unshift(`${escape(importsFor(lines.join("\n")))}\n`);
  return `<div class="relative mt-3 rounded-lg bg-fill">
  <pre class="overflow-x-auto p-3 font-mono text-13 leading-relaxed sm:pr-28"><code>${body.join("\n")}</code></pre>
  <button type="button" class="${cn(ui.textButton, "mx-0.5 mb-0.5 bg-fill hover:text-accent-ink sm:absolute sm:top-0.5 sm:right-0 sm:mb-0")}" data-run="${escape(runnable)}" aria-label="${t.tryIt}">${icon(PlayIcon)}${t.tryIt}</button>
</div>`;
};

/** Code that does not run here (config, HTML, shell), with comments muted and a copy button. */
const renderBlock = (code: string, t: Strings): string => {
  const body = escape(code).replace(/(^|\s)(\/\/.*)$/gm, '$1<span class="text-label2">$2</span>');
  return `<div class="relative mt-3 rounded-lg bg-fill">
  <pre class="overflow-x-auto p-3 font-mono text-13 leading-relaxed sm:pr-28"><code>${body}</code></pre>
  ${copyButton(code, t, "mx-0.5 mb-0.5 bg-fill sm:absolute sm:top-0.5 sm:right-0 sm:mb-0")}
</div>`;
};

const renderItem = (item: ApiItem, types: Set<string>, t: Strings): string => `
<article class="border-t border-line py-7 first-of-type:border-t-0" id="${anchor(item.name)}">
  <h3 class="flex items-baseline gap-2">
    <a class="font-mono text-15 font-semibold hover:underline" href="#${anchor(item.name)}">${escape(item.name)}</a>
    <span class="text-12 text-label2">${item.kind}</span>
  </h3>
  <p class="mt-2 font-mono text-13 leading-relaxed break-words text-label2">${linkTypes(item.signature, types)}</p>
  ${renderDoc(item.doc, t)}
  ${API_EXAMPLES[item.name] ? renderSnippet(API_EXAMPLES[item.name] ?? [], t) : ""}
  ${renderMembers(item.members, types)}
</article>`;

const section = (id: string, title: string, body: string): string => `
<section class="mt-20" id="${id}" data-section>
  <h2 class="${ui.h2}">${title}</h2>
  ${body}
</section>`;

/** Section links; `detailed` adds the exports of each module, shown for the one in view. */
const renderNavLinks = (page: Page, t: Strings, detailed = false): string => {
  const link = (id: string, title: string): string =>
    `<a class="${ui.navLink}" href="#${id}" data-nav>${title}</a>`;
  const exportsOf = (items: ApiItem[]): string =>
    detailed
      ? `<div hidden>${items.map((i) => `<a class="${ui.subLink}" href="#${anchor(i.name)}">${escape(i.name)}</a>`).join("")}</div>`
      : "";
  return `
  ${link("start", t.start)}
  ${link("playground", t.playground)}
  <p class="${ui.navTitle}">${t.guide}</p>
  ${link("dates", t.dates)}${link("rules", t.rules)}${link("format-tokens", t.formatTokens)}${link("time-zones", t.timeZones)}${link("range", t.rangeTitle)}${link("troubleshooting", t.troubleshooting)}
  <p class="${ui.navTitle}">${t.api}</p>
  ${page.modules.map((m) => link(sectionId(m.module), escape(m.title)) + exportsOf(m.items)).join("")}`;
};

const paragraph = (html: string, className = ""): string =>
  `<p class="${cn("max-w-2xl leading-relaxed text-label2", className)}">${html}</p>`;

// Package managers and their install command, in tab order.
const INSTALL: [string, string][] = [
  ["npm", `npm install ${PACKAGE}`],
  ["pnpm", `pnpm add ${PACKAGE}`],
  ["yarn", `yarn add ${PACKAGE}`],
  ["bun", `bun add ${PACKAGE}`],
  ["deno", `deno add npm:${PACKAGE}`],
];

const renderInstall = (t: Strings): string => {
  const [, first = ""] = INSTALL[0] ?? [];
  return `<div class="rounded-lg bg-fill">
  <div class="flex overflow-x-auto border-b border-line px-1.5" role="tablist" id="pm-tabs" aria-label="${t.packageManager}">
    ${INSTALL.map(([name, command], i) => `<button type="button" class="${ui.lineTab}" role="tab" id="pm-${name}" aria-controls="install" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-install="${escape(command)}">${name}</button>`).join("")}
  </div>
  <div class="flex items-center gap-2 py-1 pr-1 pl-3" id="install" role="tabpanel" aria-labelledby="pm-npm">
    <code class="min-w-0 flex-1 overflow-x-auto font-mono text-14 whitespace-nowrap" id="install-command">${escape(first)}</code>
    ${copyButton(first, t).replace("<button ", '<button id="install-copy" ')}
  </div>
</div>`;
};

const renderStart = (t: Strings, version: string): string =>
  section(
    "start",
    t.start,
    `${renderInstall(t)}
  ${paragraph(t.requirements, "mt-4 text-14")}
  <h3 class="mt-8 text-17 font-medium">${t.quickStart}</h3>
  ${paragraph(t.quickText, "mt-2")}
  ${renderSnippet(QUICK_START, t, { imports: true })}
  ${paragraph(t.chainText, "mt-6")}
  ${renderSnippet(CHAIN_START, t, { imports: true })}
  <h3 class="mt-8 text-17 font-medium">${t.noBundler}</h3>
  ${paragraph(t.noBundlerText, "mt-2")}
  ${renderBlock(
    `<script type="module">
  import { format, today } from "https://esm.sh/${PACKAGE}@${version}";

  document.body.append(format(today(), "D/M/YYYY"));
</script>`,
    t,
  )}`,
  );

/** Regex source matching an issue's message; `…` stands for any text, a trailing "(…)" is a note. */
export const issuePattern = (title: string): string =>
  `^${title
    .replace(/ \([^)]*\)$/, "")
    .split("…")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("[\\s\\S]*")}`;

const renderIssue = (issue: Issue, lang: Lang, t: Strings): string => {
  const message = typeof issue.title === "string";
  const title = message
    ? escape(issue.title as string)
    : prose((issue.title as Record<Lang, string>)[lang]);
  const pattern =
    message && issue.group === "runtime"
      ? ` data-issue="${escape(issue.pattern ?? issuePattern(issue.title as string))}"`
      : "";
  return `<details class="group border-t border-line first:border-t-0" id="fix-${issue.id}"${pattern}>
  <summary class="flex cursor-pointer list-none items-start gap-2 px-3 py-3 transition-colors duration-160 hover:bg-fill sm:px-4">
    ${icon(ArrowRight01Icon, "mt-0.5 size-4 shrink-0 text-label2 transition-transform duration-160 group-open:rotate-90")}
    <span class="${message ? "min-w-0 font-mono text-13 leading-relaxed break-words" : "text-15 font-medium"}">${title}</span>
  </summary>
  <div class="px-3 pb-5 sm:pr-4 sm:pl-10">
    <p class="leading-relaxed"><span class="font-medium">${t.cause}.</span> <span class="text-label2">${prose(issue.cause[lang])}</span></p>
    ${issue.fails ? renderSnippet(issue.fails, t, { shown: issue.shown }) : ""}
    <p class="mt-4 leading-relaxed"><span class="font-medium">${t.fix}.</span> <span class="text-label2">${prose(issue.fix[lang])}</span></p>
    ${issue.fixCode ? renderSnippet(issue.fixCode, t) : ""}
    ${issue.block ? renderBlock(issue.block, t) : ""}
  </div>
</details>`;
};

const renderTroubleshooting = (lang: Lang, t: Strings): string => {
  const groups: IssueGroup[] = ["setup", "runtime", "wrong"];
  return section(
    "troubleshooting",
    t.troubleshooting,
    paragraph(t.troubleIntro) +
      groups
        .map(
          (group) => `<h3 class="mt-8 mb-3 text-17 font-medium">${t.issueGroups[group]}</h3>
  <div class="${cn(ui.card, "overflow-hidden")}">${ISSUES.filter((issue) => issue.group === group)
    .map((issue) => renderIssue(issue, lang, t))
    .join("")}</div>`,
        )
        .join(""),
  );
};

const renderRules = (lang: Lang, t: Strings): string =>
  section(
    "rules",
    t.rules,
    `<ul class="flex flex-col gap-7">
    ${RULES.map((rule) => `<li><p class="leading-relaxed">${rule.text[lang]}</p>${renderSnippet(rule.code, t)}</li>`).join("")}
  </ul>`,
  );

const renderTokens = (lang: Lang, t: Strings): string => {
  const sample: LunarDate = TOKEN_SAMPLE;
  const cell = "border-t border-line py-2.5 pr-4 text-left align-baseline";
  const head = "pb-2 pr-4 text-left text-13 font-medium text-label2";
  return section(
    "format-tokens",
    t.formatTokens,
    `${paragraph(t.formatText, "mb-5")}
  <div class="${cn(ui.card, "overflow-x-auto px-5 pt-3 pb-1")}">
  <table class="w-full text-14">
    <thead><tr><th class="${head}">${t.token}</th><th class="${head}">${t.meaning}</th><th class="${head}">${t.sample(STRINGS[lang].lunarText(sample.day, sample.month, sample.year, sample.leap))}</th></tr></thead>
    <tbody>${TOKEN_ROWS.map(({ token, text }) => `<tr><td class="${cell}"><code>${token}</code></td><td class="${cn(cell, "text-label2")}">${text[lang]}</td><td class="${cell}">${escape(format(sample, token))}</td></tr>`).join("")}</tbody>
  </table>
  </div>`,
  );
};

const renderTimeZones = (t: Strings): string =>
  section(
    "time-zones",
    t.timeZones,
    `${paragraph(t.zonesIntro, "mb-4")}
  <ul class="${cn(ui.card, "px-5 py-1 text-14")}">
    ${t.zoneRows.map(([input, day]) => `<li class="grid gap-1 border-t border-line py-3 first:border-t-0 md:grid-cols-2 md:gap-4"><span>${input}</span><span class="text-label2">${day}</span></li>`).join("")}
  </ul>
  ${paragraph(t.zonesOutro, "mt-4")}`,
  );

const renderApi = (page: Page, t: Strings): string => {
  const types = new Set(
    page.modules.flatMap((m) => m.items.filter((i) => i.kind !== "function").map((i) => i.name)),
  );
  // 1. An index of every export, then one section per module.
  const index = `
<section class="mt-20 border-t border-line pt-14" id="api">
  <h2 class="${ui.h2}">${t.api}</h2>
  ${paragraph(t.apiIntro, "mb-5")}
  <dl class="${cn(ui.card, "px-5 py-1 text-14")}">
    ${page.modules
      .map(
        (
          m,
        ) => `<div class="grid gap-1 border-t border-line py-3 first:border-t-0 md:grid-cols-3 md:gap-4">
      <dt><a class="hover:underline" href="#${sectionId(m.module)}">${escape(m.title)}</a></dt>
      <dd class="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-13 text-label2 md:col-span-2">${m.items.map((i) => `<a class="hover:text-label hover:underline" href="#${anchor(i.name)}">${escape(i.name)}</a>`).join("")}</dd>
    </div>`,
      )
      .join("")}
  </dl>
</section>`;
  return (
    index +
    page.modules
      .map(
        (m) => `
<section class="mt-16" id="${sectionId(m.module)}" data-section>
  <h2 class="${cn(ui.h2, "mb-1 flex flex-wrap items-baseline gap-x-3")}">${escape(m.title)} <code class="text-13 font-normal text-label2">from "${m.entry}"</code></h2>
  ${m.items.map((item) => renderItem(item, types, t)).join("")}
</section>`,
      )
      .join("")
  );
};

/** Path from the page of `from` to the page of `to`. */
const langHref = (from: Lang, to: Lang): string => (from === "en" ? "./" : "../") + LANG_PATH[to];

const renderLangSwitch = (lang: Lang, t: Strings): string => `
<nav class="flex rounded-lg bg-fill p-0.5" aria-label="${t.language}">
  ${LANGS.map((to) => `<a class="${ui.segment}" href="${langHref(lang, to)}" hreflang="${to}" lang="${to}" data-lang="${to}" title="${STRINGS[to].langName}" aria-current="${to === lang ? "page" : "false"}">${to.toUpperCase()}</a>`).join("")}
</nav>`;

const iconLink = (href: string, label: string, data: IconData, extra = ""): string =>
  `<a class="${cn(ui.iconButton, extra)}" href="${escape(href)}" aria-label="${label}">${icon(data, "size-5")}</a>`;

const FAVICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#c8321b"/><path d="M21 22a9 9 0 1 1 0-12 7 7 0 1 0 0 12z" fill="#fff"/></svg>';

// Before first paint: go to the saved language, or Vietnamese for Vietnamese browsers on the
// English page; then apply the saved or preferred theme. Storage may be unavailable.
const boot = (lang: Lang): string =>
  `try{var l=localStorage.getItem("vannien:lang:v1");if(!l&&${lang === "en"}&&/^vi\\b/i.test(navigator.language))l="vi";if(l&&l!=="${lang}"&&(l==="en"||l==="vi"))location.replace((l==="en"?"${langHref(lang, "en")}":"${langHref(lang, "vi")}")+location.hash)}catch(e){}` +
  `try{var t=localStorage.getItem("vannien:theme:v1");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

/** The whole page of one language. */
export const renderPage = (page: Page): string => {
  const { lang } = page;
  const t = STRINGS[lang];
  const base = lang === "en" ? "" : "../";
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.description}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(FAVICON)}">
${LANGS.map((to) => `<link rel="alternate" hreflang="${to}" href="${langHref(lang, to)}">`).join("\n")}
<script>${boot(lang)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap">
<link rel="stylesheet" href="${base}style.css">
<script type="module" src="${base}app.js"></script>
</head>
<body class="min-h-dvh">
<header class="z-header sticky top-0 border-b border-line bg-bg/80 backdrop-blur">
  <div class="mx-auto flex h-14 max-w-6xl items-center gap-2 px-5">
    <details class="relative -ml-2.5 lg:hidden" id="menu">
      <summary class="${cn(ui.iconButton, "cursor-pointer list-none")}" aria-label="${t.contents}">${icon(Menu01Icon, "size-5")}</summary>
      <nav class="absolute top-full left-0 mt-2 max-h-nav w-64 overflow-y-auto overscroll-contain rounded-xl border border-line bg-card p-2 shadow-lg" aria-label="${t.contents}">${renderNavLinks(page, t)}</nav>
    </details>
    <a class="flex items-center gap-2 text-15 font-semibold" href="#">vannien <span class="hidden sm:inline"><span class="${ui.chip}">v${escape(page.version)}</span></span></a>
    <div class="ml-auto flex items-center gap-1">
      ${page.repository ? iconLink(page.repository, "GitHub", GithubIcon) : ""}
      ${iconLink(`https://www.npmjs.com/package/${PACKAGE}`, "npm", NpmIcon, "max-sm:hidden")}
      <button type="button" class="${ui.iconButton}" id="theme" aria-label="${t.toDark}">${icon(Moon02Icon, "size-5")}</button>
      ${renderLangSwitch(lang, t)}
    </div>
  </div>
</header>
<div class="mx-auto flex max-w-6xl gap-12 px-5 pb-24">
<nav class="sticky top-14 hidden max-h-nav w-52 shrink-0 overflow-y-auto overscroll-contain py-10 lg:block" id="sidebar" aria-label="${t.contents}">
  ${renderNavLinks(page, t, true)}
</nav>
<main class="min-w-0 flex-1 pt-12">
  <h1 class="animate-rise text-40 font-semibold tracking-heading">${t.heading}</h1>
  <p class="mt-4 max-w-2xl animate-rise text-17 leading-relaxed text-label2">${t.tagline}</p>
  <ul class="mt-6 flex animate-rise flex-wrap gap-2">${t.facts.map((fact) => `<li class="${ui.chip}">${fact}</li>`).join("")}</ul>
  ${renderStart(t, page.version)}
  ${section("playground", t.playground, renderPlayground(lang, t))}
  ${section("dates", t.dates, paragraph(t.datesText) + renderSnippet(DATES, t) + paragraph(t.errorsText, "mt-4"))}
  ${renderRules(lang, t)}
  ${renderTokens(lang, t)}
  ${renderTimeZones(t)}
  ${section("range", t.rangeTitle, paragraph(t.rangeText) + renderSnippet(RANGE, t, { imports: true }) + paragraph(t.rangeNote, "mt-4"))}
  ${renderTroubleshooting(lang, t)}
  ${renderApi(page, t)}
</main>
</div>
<footer class="border-t border-line px-5 py-8 text-center text-13 text-label2">${t.footer}</footer>
</body>
</html>
`;
};
