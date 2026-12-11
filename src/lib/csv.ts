const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^[+-]?[0-9 -]+$/; // phone numbers and such: digits only, can't be a formula

export function csvCell(value: unknown): string {
  let s = value == null ? "" : Array.isArray(value) ? value.join("; ") : String(value);
  if (FORMULA_START.test(s) && !PLAIN_NUMBER.test(s)) s = `'${s}`; // neutralise =HYPERLINK(...) style payloads
  return `"${s.replace(/"/g, '""')}"`;
}

/** BOM first so Excel reads UTF-8 correctly (names with accents, Hindi, etc.). */
export const toCsv = (rows: unknown[][]) =>
  "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";