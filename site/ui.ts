// Class recipes and icons shared by the build-time renderer and the browser app (no @apply).
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

/** Joins class names, dropping falsy parts; the only way to build conditional classes. */
export const cn = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter(Boolean).join(" ");

/** Hugeicons icon data: `[tag, attributes]` pairs as exported by `@hugeicons/core-free-icons`. */
export type IconData = readonly (readonly [string, Record<string, string | number>])[];

/** Inline SVG markup for Hugeicons data; decorative, so hidden from assistive tech. */
export const icon = (data: IconData, className = "size-4"): string => {
  const shapes = data
    .map(([tag, attrs]) => {
      const attributes = Object.entries(attrs)
        .filter(([name]) => name !== "key")
        .map(
          ([name, value]) => `${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${value}"`,
        )
        .join(" ");
      return `<${tag} ${attributes}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" class="${className}" aria-hidden="true">${shapes}</svg>`;
};

export const ui = {
  card: "rounded-xl border border-line bg-card",
  h2: "mb-5 text-22 font-semibold tracking-heading",
  button:
    "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-3 text-14 font-medium text-label transition-colors duration-160 hover:border-label2 active:bg-fill",
  iconButton:
    "inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-label2 transition-colors duration-160 hover:bg-fill hover:text-label",
  chip: "inline-flex items-center rounded-md bg-fill px-1.5 py-0.5 text-12 text-label2",
  chipLucky:
    "inline-flex items-center rounded-md bg-lucky-fill px-1.5 py-0.5 text-12 text-lucky-ink",
  navLink:
    "block rounded-md px-2.5 py-2 text-14 text-label2 transition-colors duration-160 hover:text-label current:bg-fill current:text-label",
  navTitle: "mt-6 mb-1 px-2.5 text-12 font-medium text-label2 first:mt-0",
  select:
    "group flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-card px-3 text-left text-14 text-label transition-colors duration-160 hover:border-label2 focus:border-accent focus:outline-none aria-expanded:border-accent",
  listbox:
    "absolute left-0 z-popover max-h-64 w-max min-w-full overflow-y-auto overscroll-contain rounded-lg border border-line bg-card p-1 shadow-lg motion-safe:animate-pop",
  listboxDown: "top-full mt-1",
  listboxUp: "bottom-full mb-1",
  option:
    "group flex h-9 cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 text-14 whitespace-nowrap text-label data-active:bg-fill aria-selected:font-medium",
  tab: "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md px-4 text-14 font-medium text-label2 transition-colors duration-160 hover:text-label aria-selected:bg-card aria-selected:text-label aria-selected:shadow-sm sm:flex-none",
  pill: "inline-flex h-10 items-center rounded-lg border border-line bg-card px-3 text-14 text-label transition-colors duration-160 hover:border-label2 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-on-ink",
  textButton:
    "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-13 font-medium text-label2 transition-colors duration-160 hover:bg-fill hover:text-label",
  subLink:
    "block rounded-md py-1.5 pr-2 pl-5 font-mono text-12 text-label2 transition-colors duration-160 hover:text-label",
  link: "underline decoration-line underline-offset-2 hover:decoration-label2",
  lineTab:
    "-mb-px inline-flex h-10 shrink-0 items-center border-b-2 border-transparent px-3 font-mono text-13 text-label2 transition-colors duration-160 hover:text-label aria-selected:border-accent aria-selected:text-label",
  segment:
    "inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-13 font-medium text-label2 transition-colors duration-160 hover:text-label current:bg-card current:text-label current:shadow-sm",
} as const;

/** A custom select (select-only combobox); site/select.ts fills and drives it. */
export const selectBox = (id: string, label: string, showLabel = true): string => {
  const name = showLabel ? `aria-labelledby="${id}-label"` : `aria-label="${label}"`;
  return `<div class="flex min-w-0 flex-col gap-1.5">
  ${showLabel ? `<span class="text-13 text-label2" id="${id}-label">${label}</span>` : ""}
  <div class="relative">
    <button type="button" class="${ui.select}" id="${id}" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-list" ${name}>
      <span class="truncate" data-value></span>${icon(ArrowDown01Icon, "size-4 shrink-0 text-label2 transition-transform duration-160 group-aria-expanded:rotate-180")}
    </button>
    <ul class="${cn(ui.listbox, ui.listboxDown)}" id="${id}-list" role="listbox" tabindex="-1" ${name} hidden></ul>
  </div>
</div>`;
};
