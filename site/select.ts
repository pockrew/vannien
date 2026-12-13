// Custom select: a select-only combobox (WAI-ARIA APG) over the markup of `selectBox` in ui.ts.
// Focus stays on the button; arrows, Page/Home/End, Enter/Space, Escape and type-ahead work.
import { Tick02Icon } from "@hugeicons/core-free-icons";

import { cn, icon, ui } from "./ui.ts";

export interface Option {
  value: string;
  label: string;
}

export interface Select {
  readonly value: string;
  /** Replaces the options (rebuilt only when they differ) and the selected value. */
  set: (options: readonly Option[], value: string) => void;
}

const TYPE_AHEAD_MS = 700;
const PAGE = 10;
const TICK = icon(
  Tick02Icon,
  "size-4 shrink-0 text-accent-ink invisible group-aria-selected:visible",
);

const find = <T extends HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
};

/** Wires the select rendered with `id`; `onChange` runs when the user picks another value. */
export const createSelect = (id: string, onChange: (value: string) => void): Select => {
  const button = find<HTMLButtonElement>(`#${id}`);
  const list = find<HTMLUListElement>(`#${id}-list`);
  const shown = find<HTMLElement>(`#${id} [data-value]`);
  const root = list.parentElement ?? list;
  let options: readonly Option[] = [];
  let rows: HTMLElement[] = [];
  let signature = "";
  let value = "";
  let active = -1;
  let typed = "";
  let typedAt = 0;

  const paint = (): void => {
    shown.textContent = options.find((option) => option.value === value)?.label ?? "";
    rows.forEach((row, i) =>
      row.setAttribute("aria-selected", String(options[i]?.value === value)),
    );
  };

  const reveal = (row: HTMLElement, center: boolean): void => {
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (center) list.scrollTop = top - (list.clientHeight - row.offsetHeight) / 2;
    else if (top < list.scrollTop) list.scrollTop = top - 4;
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight + 4;
  };

  const activate = (index: number, scroll = true): void => {
    rows[active]?.removeAttribute("data-active");
    active = Math.min(Math.max(index, 0), rows.length - 1);
    const row = rows[active];
    if (!row) return;
    row.setAttribute("data-active", "");
    button.setAttribute("aria-activedescendant", row.id);
    if (scroll) reveal(row, false);
  };

  const isOpen = (): boolean => !list.hidden;

  const close = (): void => {
    if (!isOpen()) return;
    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-activedescendant");
    document.removeEventListener("pointerdown", closeOutside, true);
  };

  const closeOutside = (event: PointerEvent): void => {
    if (!(event.target instanceof Node) || !root.contains(event.target)) close();
  };

  const open = (): void => {
    if (isOpen()) return;
    list.hidden = false;
    const rect = button.getBoundingClientRect();
    const below = innerHeight - rect.bottom;
    const up = below < list.offsetHeight + 8 && rect.top > below;
    list.className = cn(ui.listbox, up ? ui.listboxUp : ui.listboxDown);
    button.setAttribute("aria-expanded", "true");
    activate(
      options.findIndex((option) => option.value === value),
      false,
    );
    const row = rows[active];
    if (row) reveal(row, true);
    document.addEventListener("pointerdown", closeOutside, true);
  };

  const choose = (index: number): void => {
    const option = options[index];
    close();
    if (!option || option.value === value) return;
    value = option.value;
    paint();
    onChange(value);
  };

  /** Jumps to the first option starting with the typed text; picks it directly when closed. */
  const typeAhead = (key: string): void => {
    const now = performance.now();
    typed = now - typedAt > TYPE_AHEAD_MS ? key : typed + key;
    typedAt = now;
    const query = typed.toLocaleLowerCase();
    const index = options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(query));
    if (index < 0) return;
    if (isOpen()) activate(index);
    else choose(index);
  };

  const OPEN_KEYS: Record<string, () => void> = {
    ArrowDown: () => activate(active + 1),
    ArrowUp: () => activate(active - 1),
    PageDown: () => activate(active + PAGE),
    PageUp: () => activate(active - PAGE),
    Home: () => activate(0),
    End: () => activate(rows.length - 1),
    Enter: () => choose(active),
    " ": () => choose(active),
    Escape: close,
  };
  const CLOSED_KEYS = new Set(["ArrowDown", "ArrowUp", "Enter", " "]);

  const handleKey = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.key === "Tab") return close();
    const action = isOpen() ? OPEN_KEYS[event.key] : CLOSED_KEYS.has(event.key) ? open : undefined;
    if (action) {
      event.preventDefault();
      action();
    } else if (event.key.length === 1) {
      event.preventDefault();
      typeAhead(event.key);
    }
  };

  const rowIndex = (event: Event): number => {
    const target = event.target;
    return target instanceof Node ? rows.findIndex((row) => row.contains(target)) : -1;
  };

  button.addEventListener("click", () => {
    // Safari does not focus buttons on click; the keyboard needs it.
    button.focus({ preventScroll: true });
    if (isOpen()) close();
    else open();
  });
  button.addEventListener("keydown", handleKey);
  // Space activates buttons on keyup; the keydown handler already acted on it.
  button.addEventListener("keyup", (event) => event.key === " " && event.preventDefault());
  // Keep focus on the button while clicking or scrolling the list.
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("pointermove", (event) => {
    const index = rowIndex(event);
    if (index >= 0 && index !== active) activate(index, false);
  });
  list.addEventListener("click", (event) => {
    const index = rowIndex(event);
    if (index >= 0) choose(index);
  });

  const build = (): void => {
    rows = options.map((option, i) => {
      const row = document.createElement("li");
      row.id = `${id}-${i}`;
      row.className = ui.option;
      row.setAttribute("role", "option");
      const text = document.createElement("span");
      text.textContent = option.label;
      row.append(text);
      row.insertAdjacentHTML("beforeend", TICK);
      return row;
    });
    list.replaceChildren(...rows);
    active = -1;
  };

  return {
    get value() {
      return value;
    },
    set: (next, selected) => {
      const key = next.map((option) => `${option.value}\u0001${option.label}`).join("\u0002");
      if (key !== signature) {
        close();
        options = next;
        signature = key;
        build();
      }
      value = selected;
      paint();
    },
  };
};
