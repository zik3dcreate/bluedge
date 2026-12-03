/** CSV export helpers. Pure, so unit-testable. */

type Cell = string | number | boolean | Date | null | undefined;

/**
 * Escapes one cell (RFC 4180 quoting) and neutralises spreadsheet formulas:
 * a value starting with = + - @ or a tab/CR gets a leading apostrophe, so a
 * form submission can't run a formula when the CSV is opened in Excel.
 */
export function csvCell(value: Cell): string {
  if (value === null || value === undefined) return "";
  let s = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Header row + rows, CRLF line endings, with a BOM so Excel reads UTF-8. */
export function toCsv<T extends Record<string, Cell>>(
  columns: { key: keyof T; label: string }[],
  rows: T[],
): string {
  const lines = [
    columns.map((c) => csvCell(c.label)).join(","),
    ...rows.map((r) => columns.map((c) => csvCell(r[c.key])).join(",")),
  ];
  return `﻿${lines.join("\r\n")}\r\n`;
}
