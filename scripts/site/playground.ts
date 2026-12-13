// Markup of the playground: one card, two tabs (pick a day / write code). site/app.ts drives it.
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Copy01Icon,
  UndoIcon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";

import { examples } from "../../site/examples.ts";
import type { Lang, Strings } from "../../site/i18n.ts";
import { cn, icon, selectBox, ui } from "../../site/ui.ts";

const dateSelects = (prefix: string, title: string, t: Strings): string => `
<div class="min-w-0" role="group" aria-label="${title}">
  <p class="mb-2 text-14 font-medium">${title}</p>
  <div class="grid grid-cols-3 gap-2">
    ${selectBox(`${prefix}-day`, t.day)}${selectBox(`${prefix}-month`, t.month)}${selectBox(`${prefix}-year`, t.year)}
  </div>
</div>`;

const legend = (dot: string, text: string): string =>
  `<span class="inline-flex items-center gap-1.5"><span class="${cn("size-1.5 rounded-full", dot)}"></span>${text}</span>`;

const renderDayPanel = (t: Strings): string => `
<div id="panel-day" role="tabpanel" aria-labelledby="tab-day">
  <div class="border-b border-line p-4 sm:p-5">
    <div class="grid gap-4 md:grid-cols-2 md:gap-6">
      ${dateSelects("solar", t.solar, t)}
      ${dateSelects("lunar", t.lunar, t)}
    </div>
    <div class="mt-4 flex flex-wrap gap-2">
      <button type="button" class="${ui.pill}" id="pick-today">${t.today}</button>
      <button type="button" class="${ui.pill}" id="pick-tet">${t.nextTet}</button>
      <button type="button" class="${ui.pill}" id="pick-autumn">${t.nextMidAutumn}</button>
    </div>
  </div>
  <div class="grid md:grid-cols-day">
    <div class="min-w-0 border-b border-line p-3 sm:p-5 md:border-r md:border-b-0">
      <div class="mb-3 flex items-center gap-1">
        <div class="min-w-0 flex-1">
          <h3 class="text-15 font-medium" id="calendar-title" aria-live="polite"></h3>
          <p class="text-13 text-label2" id="calendar-lunar"></p>
        </div>
        <button type="button" class="${ui.iconButton}" id="prev-month" aria-label="${t.prevMonth}">${icon(ArrowLeft01Icon, "size-5")}</button>
        <button type="button" class="${ui.iconButton}" id="next-month" aria-label="${t.nextMonth}">${icon(ArrowRight01Icon, "size-5")}</button>
      </div>
      <div class="grid grid-cols-7 gap-0.5" id="calendar-grid"></div>
      <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-12 text-label2">
        ${legend("bg-lucky", t.legendLucky)}${legend("bg-info", t.legendTerm)}
      </p>
    </div>
    <div class="flex min-w-0 flex-col p-4 sm:p-5">
      <div aria-live="polite">
        <p class="text-22 font-semibold tracking-heading" id="day-title"></p>
        <p class="mt-1 text-14 text-label2" id="day-solar"></p>
      </div>
      <dl class="mt-4 text-14" id="day-facts"></dl>
      <button type="button" class="${cn(ui.button, "mt-4 self-start")}" id="day-code">${icon(SourceCodeIcon)}${t.asCode}</button>
    </div>
  </div>
</div>`;

const renderCodePanel = (lang: Lang, t: Strings): string => `
<div id="panel-code" role="tabpanel" aria-labelledby="tab-code" hidden>
  <div class="flex flex-wrap gap-2 border-b border-line p-4" role="group" aria-label="${t.example}">
    ${examples(lang)
      .map(
        ({ title }, i) =>
          `<button type="button" class="${ui.pill}" data-example="${i}" aria-pressed="false">${title.replace(/&/g, "&amp;")}</button>`,
      )
      .join("")}
  </div>
  <div class="flex items-center gap-1 py-1 pr-2 pl-4">
    <p class="mr-auto text-13 text-label2"><span class="font-medium text-label">${t.code}</span><span class="hidden sm:inline"> · ${t.autoRun}</span></p>
    <button type="button" class="${ui.textButton}" id="reset">${icon(UndoIcon)}${t.reset}</button>
    <button type="button" class="${ui.textButton}" id="copy-code">${icon(Copy01Icon)}<span>${t.copy}</span></button>
  </div>
  <textarea class="block w-full resize-none overflow-x-auto bg-card px-4 pt-1 pb-4 font-mono text-13 leading-relaxed text-label outline-none" id="code" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${t.code}"></textarea>
  <div class="rounded-b-xl border-t border-line bg-fill p-4">
    <p class="mb-2 text-13 font-medium">${t.result}</p>
    <pre class="min-h-16 overflow-x-auto font-mono text-13 leading-relaxed whitespace-pre-wrap" id="output" aria-live="polite"></pre>
  </div>
</div>`;

/** The playground card. */
export const renderPlayground = (lang: Lang, t: Strings): string => `
<p class="mb-5 max-w-2xl leading-relaxed text-label2">${t.playgroundIntro}</p>
<div class="mb-3 flex rounded-lg bg-fill p-1 sm:inline-flex" role="tablist" aria-label="${t.playground}">
  <button type="button" class="${ui.tab}" role="tab" id="tab-day" aria-controls="panel-day" aria-selected="true">${icon(Calendar03Icon)}${t.tabDay}</button>
  <button type="button" class="${ui.tab}" role="tab" id="tab-code" aria-controls="panel-code" aria-selected="false" tabindex="-1">${icon(SourceCodeIcon)}${t.tabCode}</button>
</div>
<div class="${ui.card}">
  ${renderDayPanel(t)}
  ${renderCodePanel(lang, t)}
</div>`;
