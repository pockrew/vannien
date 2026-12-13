// Prints values the way a reader would write them: `{ year: 2026, month: 1 }`, not pretty JSON.

const LINE = 76;

const pad = (value: number): string => String(value).padStart(2, "0");

const dateText = (date: Date): string =>
  Number.isNaN(date.getTime())
    ? "Invalid Date"
    : `Date ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** Readable text of any value; short objects and lists stay on one line. */
export const inspect = (value: unknown): string => {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "function") return `[Function ${value.name}]`;
  if (value instanceof Date) return dateText(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value !== "object" || value === null) return String(value);

  // 1. Render the entries.
  const list = Array.isArray(value);
  const entries: string[] = list
    ? value.map(inspect)
    : Object.entries(value).map(([key, item]) => `${key}: ${inspect(item)}`);
  const [open, close] = list ? ["[", "]"] : ["{", "}"];
  const type: unknown = list ? Array : value.constructor;
  const prefix = typeof type === "function" && type !== Object && !list ? `${type.name} ` : "";
  if (!entries.length) return prefix + open + close;

  // 2. One line when it fits, else one entry per line.
  const space = list ? "" : " ";
  const line = prefix + open + space + entries.join(", ") + space + close;
  if (line.length <= LINE && !line.includes("\n")) return line;
  const rows = entries.map((entry) => `  ${entry.replace(/\n/g, "\n  ")},`);
  return `${prefix}${open}\n${rows.join("\n")}\n${close}`;
};
