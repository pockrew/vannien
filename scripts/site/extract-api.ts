// Reads the public API (names, signatures, TSDoc) from the .d.ts files tsc emits into dist/.

export interface Doc {
  summary: string;
  params: { name: string; text: string }[];
  returns: string;
  throws: string;
}

export interface ApiItem {
  name: string;
  kind: "function" | "const" | "type" | "interface" | "class" | "member";
  /** Declaration text, as readable TypeScript. */
  signature: string;
  doc: Doc;
  members: ApiItem[];
}

export interface ApiModule {
  module: string;
  entry: string;
  items: ApiItem[];
}

// One TSDoc block (no "*/" inside) directly followed by the declaration.
const DOC = String.raw`(\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*)?`;
const DOC_OR_DECL = new RegExp(
  `${DOC}export (?:declare )?(const|class|interface|type) (\\w+)`,
  "g",
);
const MEMBER = new RegExp(`${DOC}(?:readonly )?(constructor|\\w+)(\\??)[(:<]`, "g");

/** Parses a TSDoc block into summary and tags. */
const parseDoc = (block = ""): Doc => {
  const lines = block
    .replace(/^\s*\/\*\*|\*\/\s*$/g, "")
    .split("\n")
    .map((line) => line.replace(/^\s*\* ?/, "").trim());
  const doc: Doc = { summary: "", params: [], returns: "", throws: "" };
  let target: (text: string) => void = (text) => (doc.summary += ` ${text}`);
  for (const line of lines) {
    const tag = /^@(\w+)\s*(.*)$/.exec(line);
    if (!tag) {
      target(line);
      continue;
    }
    const [, name = "", rest = ""] = tag;
    if (name === "param") {
      const [, param = "", text = ""] = /^(\w+)\s*-?\s*(.*)$/.exec(rest) ?? [];
      const entry = { name: param, text };
      doc.params.push(entry);
      target = (more) => (entry.text += ` ${more}`);
    } else if (name === "returns" || name === "throws") {
      doc[name] = rest;
      target = (more) => (doc[name] += ` ${more}`);
    }
  }
  const tidy = (text: string): string =>
    text
      .replace(/\{@link (\w+)\}/g, "`$1`")
      .replace(/\s+/g, " ")
      .trim();
  return {
    summary: tidy(doc.summary),
    params: doc.params.map((param) => ({ ...param, text: tidy(param.text) })),
    returns: tidy(doc.returns),
    throws: tidy(doc.throws),
  };
};

/** End index of a declaration starting at `from`: its `;` or closing `}` at depth 0. */
const declarationEnd = (text: string, from: number, block: boolean): number => {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    const char = text[i];
    if (char === "(" || char === "{" || char === "[") depth++;
    if (char === ")" || char === "}" || char === "]") {
      depth--;
      if (block && depth === 0 && char === "}") return i + 1;
    }
    if (!block && depth === 0 && char === ";") return i;
  }
  return text.length;
};

/** `name: (a: A) => R` becomes `name(a: A): R`; other types give undefined. */
const asFunction = (name: string, type: string): string | undefined => {
  const open = type.indexOf("(");
  if (open < 0 || !/^(<[^>]*>)?\($/.test(type.slice(0, open + 1))) return undefined;
  let depth = 0;
  for (let i = open; i < type.length; i++) {
    if (type[i] === "(") depth++;
    if (type[i] === ")" && --depth === 0) {
      const rest = type.slice(i + 1);
      return rest.startsWith(" => ")
        ? `${name}${type.slice(0, i + 1)}: ${rest.slice(4)}`
        : undefined;
    }
  }
  return undefined;
};

const clean = (text: string): string =>
  text
    .replace(/\s+/g, " ")
    .replace(/^export (declare )?/, "")
    .trim();

const parseMembers = (body: string): ApiItem[] => {
  const items: ApiItem[] = [];
  let lastEnd = 0;
  for (const match of body.matchAll(MEMBER)) {
    const start = match.index + (match[1]?.length ?? 0);
    if (start < lastEnd) continue; // inside the previous member's type, e.g. its parameters
    lastEnd = declarationEnd(body, start, false);
    items.push({
      name: match[2] ?? "",
      kind: "member",
      signature: clean(body.slice(start, lastEnd)),
      doc: parseDoc(match[1]),
      members: [],
    });
  }
  return items;
};

/** Every documented export of one .d.ts file. */
export const parseDeclarations = (text: string): ApiItem[] =>
  [...text.matchAll(DOC_OR_DECL)].map((match) => {
    const [, block, keyword = "", name = ""] = match;
    const start = match.index + (block?.length ?? 0);
    const isBlock = keyword === "class" || keyword === "interface";
    const end = declarationEnd(text, start, isBlock);
    const source = text.slice(start, end);
    const doc = parseDoc(block);
    if (isBlock) {
      const body = source.slice(source.indexOf("{") + 1, source.lastIndexOf("}"));
      const head = clean(source.slice(0, source.indexOf("{")));
      return {
        name,
        kind: keyword as "class" | "interface",
        signature: head,
        doc,
        members: parseMembers(body),
      };
    }
    if (keyword === "const") {
      const type = clean(source).replace(new RegExp(`^const ${name}: `), "");
      const fn = asFunction(name, type);
      return {
        name,
        kind: fn ? "function" : "const",
        signature: fn ?? `const ${name}: ${type}`,
        doc,
        members: [],
      };
    }
    return { name, kind: "type", signature: clean(source), doc, members: [] };
  });

/** Public names per source module, from an entry's `export { … } from "./module.ts"` lines. */
export const reExports = (entry: string): Map<string, Set<string>> => {
  const out = new Map<string, Set<string>>();
  for (const [, names = "", module = ""] of entry.matchAll(
    /export (?:type )?\{([^}]*)\} from "\.\/([\w-]+)\.[jt]s"/g,
  )) {
    const list = names
      .split(",")
      .map((name) => name.replace(/^\s*type\s+/, "").trim())
      .filter(Boolean);
    out.set(module, new Set([...(out.get(module) ?? []), ...list]));
  }
  return out;
};
