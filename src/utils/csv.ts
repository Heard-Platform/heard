const BYTE_ORDER_MARK = "\uFEFF";
const FORMULA_START_PATTERN = /^\s*[=+\-@]/;
const FORBIDDEN_FILENAME_CHARACTERS = /[\\/:*?"<>|]/g;

export function csvEscape(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function preventFormula(text: string): string {
  return FORMULA_START_PATTERN.test(text) ? `'${text}` : text;
}

export function buildCsv(rows: (string | number)[][]): string {
  const csvLines = rows.map((cells) =>
    cells.map(csvEscape).join(","),
  );
  return BYTE_ORDER_MARK + csvLines.join("\n");
}

export function buildCsvFilename(name: string): string {
  const safeName = name
    .replace(FORBIDDEN_FILENAME_CHARACTERS, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${safeName}.csv`;
}

export function downloadCsv(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
