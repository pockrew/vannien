// Date templates shared by `format`, `parse` and the `format` option of solar inputs.

/** Matches a `[literal]` (group 1) or a format token; `L` takes one space before it along. */
export const TOKENS = /\[([^\]]*)]|YYYY|MMMM|MM|M|DD|D|CY|CM|CD| ?L|Z/g;

/** A format token. */
export type Token = "YYYY" | "MMMM" | "MM" | "M" | "DD" | "D" | "CY" | "CM" | "CD" | "L" | "Z";

const ALL: readonly string[] = ["YYYY", "MMMM", "MM", "M", "DD", "D", "CY", "CM", "CD", "L", "Z"];

/** Whether a matched string is a format token. */
export const isToken = (text: string): text is Token => ALL.includes(text);

/** Regex source per token; tokens without one are not allowed in the template. */
export type Patterns = Partial<Record<Token, string>>;

/** Longest text read; longer input is rejected before matching. */
const MAX_LENGTH = 200;

/** Regex source for template text: special characters escaped, any whitespace run optional. */
const literal = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");

/** Tokens of a template in order. */
export const tokensOf = (template: string): Token[] =>
  [...template.matchAll(TOKENS)].map(([raw]) => raw.trimStart()).filter(isToken);

/**
 * Reads `text` laid out as `template`: case and spacing are lenient, and the text is NFC-normalized
 * (typed or pasted Vietnamese may be decomposed). Returns each token with the text it matched.
 * Patterns must be exact words or bounded runs: open ones such as `\S+` side by side let a failing
 * match backtrack in polynomial time.
 * @throws RangeError when the text does not match
 */
export const readTemplate = (
  text: string,
  format: string,
  patterns: Patterns,
): [Token, string][] => {
  const input = String(text).normalize("NFC");
  const template = String(format).normalize("NFC");
  const tokens: Token[] = [];
  let source = "";
  let last = 0;
  for (const match of template.matchAll(TOKENS)) {
    const [raw, escaped] = match;
    const token = raw.trimStart();
    // Text before the token, including the space `L` carries (optional, as all spacing).
    source += literal(template.slice(last, match.index + raw.length - token.length));
    last = match.index + raw.length;
    if (escaped !== undefined) source += literal(escaped);
    if (!isToken(token)) continue;
    source += `(${patterns[token] ?? "(?!)"})`;
    tokens.push(token);
  }
  source += literal(template.slice(last));
  const groups = input.length <= MAX_LENGTH && new RegExp(`^\\s*${source}\\s*$`, "iu").exec(input);
  if (!groups) {
    const shown = input.length > 50 ? `${input.slice(0, 50)}…` : input;
    throw new RangeError(`"${shown}" does not match "${template}"`);
  }
  return tokens.map((token, i) => [token, groups[i + 1] ?? ""]);
};
