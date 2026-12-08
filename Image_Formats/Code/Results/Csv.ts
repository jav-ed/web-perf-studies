import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

export type Cell = string | number | boolean | null | undefined;
export type Row = Record<string, Cell>;
export const Study_Dir = fileURLToPath(new URL("../../", import.meta.url));

export function show_Path(path: string) {
  return path.startsWith(Study_Dir) ? relative(Study_Dir, path) : path;
}

export function show_Command(command: string[]) {
  return JSON.stringify(command.map(show_Path));
}

function encode_Row(cells: Cell[]) {
  return cells.map((cell) => {
    const text = String(cell ?? "");
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  }).join(",") + "\n";
}

export class Csv_Log {
  private readonly path: string;
  private columns: string[] | undefined;

  constructor(path: string, columns?: string[]) {
    this.path = path;
    this.columns = columns;
  }

  add(row: Row) {
    const columns = Object.keys(row);
    if (!this.columns) {
      this.columns = columns;
      writeFileSync(this.path, encode_Row(columns));
    }
    if (columns.join(",") !== this.columns.join(",")) {
      throw new Error(`CSV columns changed mid-run in ${this.path}. Check the row and its column order.`);
    }
    appendFileSync(this.path, encode_Row(columns.map((key) => row[key])));
  }
}

export function write_Csv(path: string, rows: Row[]) {
  if (!rows.length) throw new Error(`No rows to write to ${path}.`);
  const file = new Csv_Log(path);
  for (const row of rows) file.add(row);
}

export function read_Csv(path: string) {
  const [header, ...lines] = readFileSync(path, "utf8").trimEnd().split("\n");
  if (!header || !lines.length) throw new Error(`Missing data rows in ${path}. Run the source step first.`);
  const columns = header.split(",");
  return lines.map((line, index) => {
    const fields = [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)]
      .map((match) => match[1]?.replaceAll('""', '"') ?? match[2]);
    if (columns.length !== fields.length) throw new Error(`Invalid CSV field count in ${path} line ${index + 2}.`);
    return Object.fromEntries(columns.map((column, i) => [column, fields[i]]));
  });
}
