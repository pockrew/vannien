/** Remainder that is never negative, for cyclic indexes. */
export const mod = (value: number, size: number): number => ((value % size) + size) % size;

/**
 * Reads an item whose index the caller already keeps in range.
 * @throws RangeError when the index is outside the list
 */
export const at = <T>(list: readonly T[], index: number): T => {
  const item = list[index];
  if (item === undefined) throw new RangeError(`Index ${index} is out of range`);
  return item;
};

/** A bad input as error text: strings and plain objects as JSON, anything else as `String`. */
export const show = (value: unknown): string =>
  typeof value === "string" ||
  (typeof value === "object" && value !== null && !(value instanceof Date))
    ? JSON.stringify(value)
    : String(value);

/**
 * Checks a whole-number argument; fractions, `NaN`, `Infinity` and non-numbers would give wrong days.
 * @throws RangeError naming the argument when `value` is not a safe integer
 */
export const integer = (value: number, name: string): number => {
  if (Number.isSafeInteger(value)) return value;
  throw new RangeError(`Invalid ${name}: ${show(value)}`);
};
