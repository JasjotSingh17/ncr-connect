import { readdirSync, readFileSync } from "fs";
import path from "path";
import { parseEventsCsv } from "@/lib/csv-import";
import type { NcrEvent } from "@/lib/types";

export function loadCsvImportEvents(): {
  events: NcrEvent[];
  files: number;
  invalidRows: number;
} {
  const dir = path.join(process.cwd(), "src/data/imports");
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".csv"));
  } catch {
    return { events: [], files: 0, invalidRows: 0 };
  }

  const events: NcrEvent[] = [];
  let invalidRows = 0;
  const seen = new Set<string>();

  for (const file of files) {
    const text = readFileSync(path.join(dir, file), "utf8");
    const parsed = parseEventsCsv(text);
    invalidRows += parsed.skippedInvalid.length;
    for (const event of parsed.events) {
      if (seen.has(event.id)) continue;
      seen.add(event.id);
      events.push(event);
    }
  }

  return { events, files: files.length, invalidRows };
}
