// Browser code for the docs page: the playground (day picker and code), theme, menu and navigation.
import { Copy01Icon, Moon02Icon, Sun03Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import * as vn from "#src/index.ts";
import type { LunarDate, SolarDate } from "#src/index.ts";

import { examples } from "./examples.ts";
import { STRINGS } from "./i18n.ts";
import { PACKAGE, type RunResult } from "./run.ts";
import { createSelect, type Option } from "./select.ts";
import { cn, icon, ui } from "./ui.ts";

const THEME_KEY = "vannien:theme:v1";
const LANG_KEY = "vannien:lang:v1";
const PM_KEY = "vannien:pm:v1";
const FIRST_YEAR = 1800;
const LAST_YEAR = 2199;
const RUN_DELAY_MS = 300;
const RUN_LIMIT_MS = 2000;
const lang = document.documentElement.lang === "vi" ? "vi" : "en";
const t = STRINGS[lang];
const EXAMPLES = examples(lang);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
};

const el = (tag: string, className: string, text = ""): HTMLElement => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
};

/** Runs a DOM update inside a view transition when supported and motion is allowed. */
const transition = (update: () => void): void => {
  if (reducedMotion.matches || !document.startViewTransition) update();
  else document.startViewTransition(update);
};

const pad = (value: number): string => String(value).padStart(2, "0");
const iso = (day: SolarDate): string => `${day.year}-${pad(day.month)}-${pad(day.day)}`;
const lunarText = (date: LunarDate): string =>
  t.lunarText(date.day, date.month, date.year, date.leap);
const capitalize = (text: string): string =>
  text.charAt(0).toLocaleUpperCase(t.locale) + text.slice(1);
const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);
const numbers = (from: number, to: number): Option[] =>
  range(from, to).map((n) => ({ value: String(n), label: String(n) }));
const solarMonthLength = (year: number, month: number): number =>
  new Date(year, month, 0).getDate();

// 1. Day picker: one selected day; the selects, the calendar and the facts all show it.
const FIRST_DAY = vn.toJd({ year: FIRST_YEAR, month: 1, day: 1, leap: false });
const LAST_DAY = vn.toJd({ year: LAST_YEAR, month: 12, day: 31 });
const YEARS = numbers(FIRST_YEAR, LAST_YEAR);
const MONTHS = numbers(1, 12);
const WEEKDAYS = range(1, 7).map((day) =>
  new Date(2024, 0, day).toLocaleDateString(t.locale, {
    weekday: lang === "vi" ? "narrow" : "short",
  }),
);

let selected = vn.today();
const view = { year: 0, month: 0 };

const solarSelects = {
  day: createSelect("solar-day", () => pickSolar()),
  month: createSelect("solar-month", () => pickSolar()),
  year: createSelect("solar-year", () => pickSolar()),
};
const lunarSelects = {
  day: createSelect("lunar-day", () => pickLunar()),
  month: createSelect("lunar-month", () => pickLunar()),
  year: createSelect("lunar-year", () => pickLunar()),
};

/** Reads the solar selects, clamping the day to the month. */
const pickSolar = (): void => {
  const year = Number(solarSelects.year.value);
  const month = Number(solarSelects.month.value);
  const day = Math.min(Number(solarSelects.day.value), solarMonthLength(year, month));
  selectDay(vn.toJd({ year, month, day }));
};

/** Reads the lunar selects, fixing a leap month the year lacks and clamping the day. */
const pickLunar = (): void => {
  const year = Number(lunarSelects.year.value);
  const month = parseInt(lunarSelects.month.value);
  const leap = lunarSelects.month.value.endsWith("L") && vn.leapMonth(year) === month;
  const length = vn.daysInMonth({ year, month, day: 1, leap });
  selectDay(vn.toJd({ year, month, day: Math.min(Number(lunarSelects.day.value), length), leap }));
};

/** Months of a lunar year in order, the leap month ("2L") right after its regular month. */
const lunarMonths = (year: number): Option[] => {
  const leap = vn.leapMonth(year);
  return range(1, 12).flatMap((month) => {
    const regular = { value: String(month), label: t.monthOption(month, false) };
    return month === leap
      ? [regular, { value: `${month}L`, label: t.monthOption(month, true) }]
      : [regular];
  });
};

const fillSelects = (lunar: LunarDate, solar: SolarDate): void => {
  solarSelects.year.set(YEARS, String(solar.year));
  solarSelects.month.set(MONTHS, String(solar.month));
  solarSelects.day.set(numbers(1, solarMonthLength(solar.year, solar.month)), String(solar.day));
  lunarSelects.year.set(YEARS, String(lunar.year));
  lunarSelects.month.set(lunarMonths(lunar.year), `${lunar.month}${lunar.leap ? "L" : ""}`);
  lunarSelects.day.set(numbers(1, vn.daysInMonth(lunar)), String(lunar.day));
};

/** A fact about the day, with the function that computes it linked to its docs. */
const factRow = (label: string, fn: string, value: string | Node): HTMLElement => {
  const row = el("div", "flex items-baseline gap-3 border-t border-line py-2");
  const name = el("dt", "w-32 shrink-0", label);
  const detail = el("dd", "min-w-0 flex-1 font-medium");
  const link = el("a", "block font-mono text-12 text-label2 hover:underline", `${fn}()`);
  link.setAttribute("href", `#api-${fn}`);
  name.append(link);
  detail.append(value);
  row.append(name, detail);
  return row;
};

const renderFacts = (lunar: LunarDate): void => {
  const star = vn.dayStar(lunar);
  const next = vn.nextAnniversary(lunar, vn.today());
  const anniversary = el("span", "", `${lunarText(next)} = `);
  anniversary.append(el("span", "whitespace-nowrap", iso(vn.toSolar(next))));
  const hours = el("span", "flex flex-wrap gap-1");
  hours.append(
    ...vn
      .luckyHours(lunar)
      .map((slot) => el("span", ui.chip, `${slot.name.split(" ")[1]} ${slot.start}–${slot.end}h`)),
  );
  $("#day-title").textContent = t.lunarTitle(lunar.day, lunar.month, lunar.leap);
  $("#day-solar").textContent = capitalize(
    vn.toDate(lunar).toLocaleDateString(t.locale, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  );
  $("#day-facts").replaceChildren(
    factRow(t.canChiDay, "dayCanChi", vn.dayCanChi(lunar).name),
    factRow(t.canChiMonth, "monthCanChi", vn.monthCanChi(lunar).name),
    factRow(
      t.canChiYear,
      "yearCanChi",
      `${vn.yearCanChi(lunar.year).name} (${vn.zodiac(lunar.year)})`,
    ),
    factRow(t.monthSize, "daysInMonth", t.days(vn.daysInMonth(lunar))),
    factRow(t.solarTerm, "solarTerm", vn.solarTerm(lunar).name),
    factRow(
      t.dayStar,
      "dayStar",
      el("span", star.lucky ? ui.chipLucky : ui.chip, `${star.name} · ${t.lucky(star.lucky)}`),
    ),
    factRow(t.luckyHours, "luckyHours", hours),
    factRow(t.nextAnniversary, "nextAnniversary", anniversary),
  );
};

/** Makes a day (Julian Day Number, clamped to the supported range) the selected one. */
const selectDay = (jd: number): void => {
  selected = vn.fromJd(Math.min(Math.max(jd, FIRST_DAY), LAST_DAY));
  const solar = vn.toSolar(selected);
  fillSelects(selected, solar);
  renderFacts(selected);
  showMonth(solar.year, solar.month);
};

const dayCell = (solar: SolarDate, terms: Map<string, string>, firstCell: boolean): HTMLElement => {
  const jd = vn.toJd(solar);
  const cell = el(
    "button",
    "flex min-h-14 min-w-0 flex-col items-center gap-0.5 rounded-lg py-1.5 transition-colors duration-160",
  );
  cell.setAttribute("type", "button");
  if (jd < FIRST_DAY || jd > LAST_DAY) {
    cell.setAttribute("disabled", "");
    cell.classList.add("text-label2");
    cell.textContent = String(solar.day);
    return cell;
  }
  const lunar = vn.fromJd(jd);
  const tet = lunar.month === 1 && lunar.day === 1;
  const isSelected = vn.isEqual(lunar, selected);
  const term = terms.get(iso(solar));
  cell.className = cn(
    cell.className,
    isSelected ? "bg-ink text-on-ink" : "hover:bg-fill",
    tet && !isSelected && "bg-accent-fill",
  );
  cell.dataset["jd"] = String(jd);
  cell.setAttribute("aria-label", t.cellLabel(iso(solar), lunarText(lunar)));
  cell.setAttribute("aria-pressed", String(isSelected));
  if (term) cell.title = term;

  // 1. Solar day, then lunar day: "1/M" on the first of a month and in the grid's first cell.
  let lunarTone = "text-label2";
  if (lunar.day === 1) lunarTone = "font-semibold text-accent-ink";
  if (isSelected) lunarTone = "text-on-ink";
  const withMonth = `${lunar.day}/${lunar.month}${lunar.leap ? t.leapMark : ""}`;
  let label = lunar.day === 1 || firstCell ? withMonth : String(lunar.day);
  if (tet) label = "Tết";
  cell.append(
    el(
      "span",
      cn(
        "text-14 tabular-nums",
        vn.isEqual(lunar, vn.today()) &&
          "font-semibold underline decoration-accent decoration-2 underline-offset-4",
      ),
      String(solar.day),
    ),
    el("span", cn("text-12 tracking-tight tabular-nums", lunarTone), label),
  );

  // 2. Dots: auspicious day, solar term.
  const marks = el("span", "flex h-1.5 items-center gap-1");
  if (vn.dayStar(lunar).lucky) marks.append(el("span", "size-1.5 rounded-full bg-lucky"));
  if (term) marks.append(el("span", "size-1.5 rounded-full bg-info"));
  cell.append(marks);
  return cell;
};

/** Lunar months a solar month spans, e.g. "Tháng 10 – Tháng 11 năm Bính Ngọ". */
const lunarSpan = (from: number, to: number): string => {
  const [first, last] = [from, to].map((jd) => {
    const date = vn.fromJd(Math.min(Math.max(jd, FIRST_DAY), LAST_DAY));
    const month = t.lunarMonth(date.month, date.leap);
    return { month, full: month + t.inYear(vn.yearCanChi(date.year).name), year: date.year };
  });
  if (!first || !last || first.full === last.full) return last?.full ?? "";
  return `${first.year === last.year ? first.month : first.full} – ${last.full}`;
};

/** Shows a solar month in the calendar; the selected day stays. */
const showMonth = (year: number, month: number): void => {
  const date = new Date(year, month - 1, 1);
  if (date.getFullYear() < FIRST_YEAR || date.getFullYear() > LAST_YEAR) return;
  view.year = date.getFullYear();
  view.month = date.getMonth() + 1;
  const days = solarMonthLength(view.year, view.month);
  const offset = (date.getDay() + 6) % 7;
  const terms = new Map(vn.solarTerms(view.year).map((term) => [iso(term.date), term.name]));

  $("#calendar-title").textContent = capitalize(
    date.toLocaleDateString(t.locale, { month: "long", year: "numeric" }),
  );
  $("#calendar-lunar").textContent = lunarSpan(
    vn.toJd({ ...view, day: 1 }),
    vn.toJd({ ...view, day: days }),
  );
  $("#calendar-grid").replaceChildren(
    ...WEEKDAYS.map((name) => el("div", "pb-1 text-center text-12 text-label2", name)),
    ...Array.from({ length: offset }, () => el("div", "")),
    ...range(1, days).map((day) => dayCell({ ...view, day }, terms, day === 1)),
  );
};

const stepMonth = (by: number): void => transition(() => showMonth(view.year, view.month + by));

/** Selects the next yearly occurrence of a lunar day, today included. */
const pickFestival = (month: number, day: number): void => {
  const { year } = vn.today();
  selectDay(vn.toJd(vn.nextAnniversary({ year, month, day, leap: false }, vn.today())));
};

/** Code that computes what the day panel shows. */
const dayCode = (): string => `import {
  dayCanChi,
  dayStar,
  luckyHours,
  monthCanChi,
  nextAnniversary,
  solarTerm,
  toLunar,
  toSolar,
  yearCanChi,
} from "${PACKAGE}";

const date = toLunar("${iso(vn.toSolar(selected))}");
console.log(date);
console.log(toSolar(date));
console.log(dayCanChi(date).name, "/", monthCanChi(date).name, "/", yearCanChi(date.year).name);
console.log(solarTerm(date).name);
console.log(dayStar(date));
console.log(luckyHours(date).map((slot) => \`\${slot.start}–\${slot.end}h\`).join(", "));
console.log(nextAnniversary(date));`;

// 2. Code: runs in a worker as you type; a new run replaces the one before it.
const editor = $<HTMLTextAreaElement>("#code");
const output = $("#output");
const exampleButtons = [...document.querySelectorAll<HTMLElement>("[data-example]")];
let original = "";
let worker: Worker | undefined;
let typing = 0;
let limit = 0;

/** The troubleshooting entry whose message matches an error, if any. */
const issueFor = (error: string): HTMLElement | undefined =>
  [...document.querySelectorAll<HTMLElement>("[data-issue]")].find((issue) =>
    new RegExp(issue.dataset["issue"] ?? "$^").test(error),
  );

const showResult = ({ lines, error }: RunResult): void => {
  output.replaceChildren();
  if (lines.length) output.append(lines.join("\n"));
  if (error) {
    output.append(el("span", "block text-danger", error));
    const issue = issueFor(error);
    if (issue) {
      const link = el(
        "a",
        "mt-1 inline-block font-sans text-14 underline underline-offset-2",
        `${t.howToFix} →`,
      );
      link.setAttribute("href", `#${issue.id}`);
      output.append(link);
    }
  }
  if (!output.childNodes.length) output.append(el("span", "text-label2", t.noOutput));
};

const run = (): void => {
  clearTimeout(typing);
  clearTimeout(limit);
  worker?.terminate();
  const current = new Worker(new URL("./runner.js", import.meta.url), { type: "module" });
  worker = current;
  current.addEventListener("message", (event: MessageEvent<RunResult | "ready">) => {
    if (event.data === "ready") {
      current.postMessage(editor.value);
      limit = window.setTimeout(() => {
        current.terminate();
        showResult({ lines: [], error: t.timedOut });
      }, RUN_LIMIT_MS);
      return;
    }
    clearTimeout(limit);
    current.terminate();
    showResult(event.data);
  });
};

const fitEditor = (): void => {
  editor.rows = Math.max(editor.value.split("\n").length, 6);
};

const handleInput = (): void => {
  fitEditor();
  clearTimeout(typing);
  typing = window.setTimeout(run, RUN_DELAY_MS);
};

/** Puts code in the editor and runs it; `example` is its position in the menu, if any. */
const loadCode = (code: string, example = -1): void => {
  original = code;
  editor.value = code;
  editor.scrollLeft = 0;
  exampleButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === example)));
  fitEditor();
  run();
};

const handleEditorKey = (event: KeyboardEvent): void => {
  if (event.isComposing) return;
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    run();
  }
};

// 3. Tabs: click or arrow keys pick a tab; only the picked one is in the tab order.
const createTabs = (
  list: HTMLElement,
  onPick: (tab: HTMLElement) => void,
): ((tab: HTMLElement) => void) => {
  const tabs = [...list.querySelectorAll<HTMLElement>("[role=tab]")];
  const pick = (tab: HTMLElement): void => {
    for (const item of tabs) {
      item.setAttribute("aria-selected", String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    }
    onPick(tab);
  };
  for (const tab of tabs) tab.addEventListener("click", () => pick(tab));
  list.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const current = tabs.findIndex((tab) => tab.tabIndex === 0);
    const next = step && tabs[(current + step + tabs.length) % tabs.length];
    if (!next) return;
    event.preventDefault();
    pick(next);
    next.focus();
  });
  return pick;
};

const pickPlaygroundTab = createTabs($("#playground [role=tablist]"), (tab) => {
  const code = tab.id === "tab-code";
  $("#panel-code").hidden = !code;
  $("#panel-day").hidden = code;
  if (code && !editor.value) loadCode(EXAMPLES[0]?.code ?? "", 0);
});
const showTab = (name: "day" | "code"): void => pickPlaygroundTab($(`#tab-${name}`));

/** Install command of the chosen package manager, remembered for next time. */
const pickInstall = createTabs($("#pm-tabs"), (tab) => {
  const command = tab.dataset["install"] ?? "";
  $("#install-command").textContent = command;
  $("#install-copy").dataset["copy"] = command;
  $("#install").setAttribute("aria-labelledby", tab.id);
  try {
    localStorage.setItem(PM_KEY, tab.id);
  } catch {
    // Storage can be blocked; the choice holds for this visit.
  }
});

/** Opens code in the playground and brings it into view. */
const openCode = (code: string): void => {
  loadCode(code);
  showTab("code");
  $("#playground").scrollIntoView();
};

// 4. Chrome: theme, copy, menu, current section.
const themeButton = $<HTMLButtonElement>("#theme");
const paintThemeIcon = (): void => {
  const dark = document.documentElement.classList.contains("dark");
  themeButton.innerHTML = icon(dark ? Sun03Icon : Moon02Icon, "size-5");
  themeButton.setAttribute("aria-label", dark ? t.toLight : t.toDark);
};
const toggleTheme = (): void => {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // Storage can be blocked; the toggle still works for this visit.
  }
  paintThemeIcon();
};

/** Copies text and confirms it on the button for a moment. */
const copy = async (button: HTMLElement, text: string): Promise<void> => {
  const label = (data: typeof Copy01Icon, name: string): void => {
    button.innerHTML = `${icon(data)}<span>${name}</span>`;
  };
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return; // Clipboard access can be denied; the text stays selectable.
  }
  label(Tick02Icon, t.copied);
  setTimeout(() => label(Copy01Icon, t.copy), 1500);
};

/** Remembers the chosen language and keeps the reader's place on the other page. */
const switchLang = (link: HTMLAnchorElement): void => {
  try {
    localStorage.setItem(LANG_KEY, link.dataset["lang"] ?? "en");
  } catch {
    // Storage can be blocked; the link still works.
  }
  link.hash = location.hash;
};

/** Marks the section in view in the navs; the sidebar also lists its exports and follows along. */
const trackSections = (): void => {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-nav]")];
  const sidebar = $("#sidebar");
  const mark = (id: string): void => {
    for (const link of links) {
      const current = link.hash === `#${id}`;
      link.setAttribute("aria-current", String(current));
      if (!sidebar.contains(link)) continue;
      const list = link.nextElementSibling;
      if (list instanceof HTMLDivElement) list.hidden = !current;
    }
    const link = links.find((item) => sidebar.contains(item) && item.hash === `#${id}`);
    if (!link) return;
    const top = link.offsetTop - sidebar.scrollTop;
    if (top < 0 || top > sidebar.clientHeight * 0.7)
      sidebar.scrollTop = link.offsetTop - sidebar.clientHeight / 3;
  };
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) mark(visible.target.id);
    },
    { rootMargin: "-20% 0px -70% 0px" },
  );
  for (const section of document.querySelectorAll("[data-section]")) observer.observe(section);
};

/** Opens the troubleshooting entry named by the URL hash. */
const openIssue = (): void => {
  const target = location.hash.startsWith("#fix-")
    ? document.getElementById(location.hash.slice(1))
    : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
};

/** Links to the entry already in the hash do not fire hashchange; open it anyway. */
const handleIssueLink = (event: Event): void => {
  const link = event.target instanceof Element ? event.target.closest("a[href^='#fix-']") : null;
  if (link instanceof HTMLAnchorElement && link.hash === location.hash) openIssue();
};

const menu = $<HTMLDetailsElement>("#menu");
const closeMenu = (event: Event): void => {
  const { target } = event;
  const inside = target instanceof Node && menu.contains(target);
  if (!inside || (target instanceof Element && target.closest("a"))) menu.open = false;
};

// 5. Wiring.
const handleCalendarClick = (event: Event): void => {
  const target =
    event.target instanceof Element ? event.target.closest<HTMLElement>("[data-jd]") : null;
  if (!target) return;
  const jd = target.dataset["jd"];
  selectDay(Number(jd));
  // The grid was rebuilt; keep keyboard focus on the same day.
  $(`[data-jd="${jd}"]`).focus({ preventScroll: true });
};

$("#pick-today").addEventListener("click", () => selectDay(vn.toJd(vn.today())));
$("#pick-tet").addEventListener("click", () => pickFestival(1, 1));
$("#pick-autumn").addEventListener("click", () => pickFestival(8, 15));
$("#prev-month").addEventListener("click", () => stepMonth(-1));
$("#next-month").addEventListener("click", () => stepMonth(1));
$("#calendar-grid").addEventListener("click", handleCalendarClick);
$("#day-code").addEventListener("click", () => openCode(dayCode()));

editor.addEventListener("input", handleInput);
editor.addEventListener("keydown", handleEditorKey);
$("#reset").addEventListener("click", () => {
  editor.value = original;
  fitEditor();
  run();
});
$("#copy-code").addEventListener("click", () => void copy($("#copy-code"), editor.value));
exampleButtons.forEach((button, i) =>
  button.addEventListener("click", () => loadCode(EXAMPLES[i]?.code ?? "", i)),
);
for (const button of document.querySelectorAll<HTMLElement>("[data-run]"))
  button.addEventListener("click", () => openCode(button.dataset["run"] ?? ""));

document.addEventListener("click", handleIssueLink);
addEventListener("hashchange", openIssue);

themeButton.addEventListener("click", toggleTheme);
for (const button of document.querySelectorAll<HTMLElement>("[data-copy]"))
  button.addEventListener("click", () => void copy(button, button.dataset["copy"] ?? ""));
for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-lang]"))
  link.addEventListener("click", () => switchLang(link));
document.addEventListener("click", closeMenu);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") menu.open = false;
});

paintThemeIcon();
try {
  const saved = localStorage.getItem(PM_KEY);
  const tab = saved ? document.getElementById(saved) : null;
  if (tab?.dataset["install"]) pickInstall(tab);
} catch {
  // Storage can be blocked; npm stays selected.
}
openIssue();
selectDay(vn.toJd(vn.today()));
trackSections();
