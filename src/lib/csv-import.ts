import { normalizeUrl, slugify } from "@/lib/live-feeds/shared";
import type { EventCategory, EventCity, NcrEvent, RegistrationStatus } from "@/lib/types";

const REGISTRATION_STATUSES = new Set<RegistrationStatus>(["open", "closed", "invite-only"]);

const CATEGORIES = new Set<EventCategory>([
  "design-furniture",
  "ai-tech",
  "cxo-networking",
  "trade-expo",
  "startup",
  "logistics",
  "food-distribution",
  "agri-supply-chain",
  "auto-aftermarket",
  "textile-apparel",
  "packaging-print",
  "d2c-brand",
  "consumer-expo",
  "real-estate",
  "healthcare",
  "cx-support",
  "hospitality",
]);

const CITIES = new Set<EventCity>([
  "New Delhi",
  "Gurugram",
  "Noida",
  "Greater Noida",
  "Delhi NCR",
  "Mumbai",
  "Pune",
  "Bengaluru",
  "Kolkata",
]);

export interface CsvImportResult {
  events: NcrEvent[];
  skippedInvalid: Array<{ row: number; reason: string; title?: string }>;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      continue;
    }
    if (ch === ",") {
      cells.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

function splitCsvRows(text: string): string[] {
  const rows: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
      continue;
    }
    if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      if (cur.trim()) rows.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) rows.push(cur);
  return rows;
}

function headerIndex(headers: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  headers.forEach((h, i) => {
    map[h.trim().toLowerCase()] = i;
  });
  return map;
}

function cell(row: string[], idx: Record<string, number>, key: string): string {
  const i = idx[key];
  if (i === undefined) return "";
  return (row[i] ?? "").trim();
}

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function mapRow(
  row: string[],
  idx: Record<string, number>,
  rowNumber: number
): { event?: NcrEvent; reason?: string; title?: string } {
  const title = cell(row, idx, "title");
  const startDate = cell(row, idx, "start_date");
  const endDate = cell(row, idx, "end_date") || startDate;
  const cityRaw = cell(row, idx, "city");
  const venue = cell(row, idx, "venue");
  const urlRaw = cell(row, idx, "url");
  const categoryRaw = cell(row, idx, "category") as EventCategory;
  const organizer = cell(row, idx, "organizer");
  const description = cell(row, idx, "description");

  if (!title) return { reason: "missing title" };
  if (!isIsoDate(startDate)) return { reason: "invalid start_date", title };
  if (!isIsoDate(endDate)) return { reason: "invalid end_date", title };
  if (!CITIES.has(cityRaw as EventCity)) {
    return { reason: `invalid city "${cityRaw}"`, title };
  }
  if (!CATEGORIES.has(categoryRaw)) {
    return { reason: `invalid category "${categoryRaw}"`, title };
  }
  if (!urlRaw) return { reason: "missing url", title };
  if (!venue) return { reason: "missing venue", title };
  if (!organizer) return { reason: "missing organizer", title };
  if (!description) return { reason: "missing description", title };

  const tagsRaw = cell(row, idx, "tags");
  const tags = tagsRaw
    ? tagsRaw
        .split(/[;|]/)
        .map((t) => t.trim())
        .filter(Boolean)
    : ["meta-ai-csv"];

  const url = normalizeUrl(urlRaw, urlRaw);
  const id = `meta-ai-csv-${slugify(`${title}-${startDate}`)}`;

  const event: NcrEvent = {
    id,
    title,
    subtitle: cell(row, idx, "subtitle") || undefined,
    description,
    category: categoryRaw,
    startDate,
    endDate,
    startTime: cell(row, idx, "start_time") || undefined,
    venue,
    city: cityRaw as EventCity,
    area: cell(row, idx, "area") || undefined,
    url,
    organizer,
    sourceId: "meta-ai-csv",
    tags: [...tags, "meta-ai-csv"],
    whyRelevant:
      cell(row, idx, "why_relevant") ||
      "Imported from Meta AI CSV — verify dates and venue before travel.",
    audience: cell(row, idx, "audience") || "Varies by organiser",
    cost: cell(row, idx, "cost") || undefined,
  };

  const registration = cell(row, idx, "registration").toLowerCase();
  if (REGISTRATION_STATUSES.has(registration as RegistrationStatus)) {
    event.registration = {
      status: registration as RegistrationStatus,
      price: event.cost,
      checkedAt: new Date().toISOString().slice(0, 10),
      method: "manual",
    };
  }

  void rowNumber;
  return { event };
}

/** Parse Meta AI / import CSV text into NcrEvent rows. */
export function parseEventsCsv(text: string): CsvImportResult {
  const rows = splitCsvRows(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) {
    return {
      events: [],
      skippedInvalid: [{ row: 0, reason: "CSV has no data rows" }],
    };
  }

  const headers = parseCsvLine(rows[0]).map((h) => h.toLowerCase());
  const idx = headerIndex(headers);
  const required = [
    "title",
    "start_date",
    "end_date",
    "city",
    "venue",
    "url",
    "category",
    "organizer",
    "description",
  ];
  for (const key of required) {
    if (idx[key] === undefined) {
      return {
        events: [],
        skippedInvalid: [{ row: 1, reason: `missing column "${key}"` }],
      };
    }
  }

  const events: NcrEvent[] = [];
  const skippedInvalid: CsvImportResult["skippedInvalid"] = [];
  const seenIds = new Set<string>();

  for (let r = 1; r < rows.length; r++) {
    const cells = parseCsvLine(rows[r]);
    if (cells.every((c) => !c.trim())) continue;
    const mapped = mapRow(cells, idx, r + 1);
    if (!mapped.event) {
      skippedInvalid.push({
        row: r + 1,
        reason: mapped.reason ?? "invalid row",
        title: mapped.reason?.includes("title") ? undefined : cell(cells, idx, "title") || undefined,
      });
      continue;
    }
    if (seenIds.has(mapped.event.id)) {
      skippedInvalid.push({
        row: r + 1,
        reason: "duplicate row inside CSV",
        title: mapped.event.title,
      });
      continue;
    }
    seenIds.add(mapped.event.id);
    events.push(mapped.event);
  }

  return { events, skippedInvalid };
}

export const CSV_COLUMNS = [
  "title",
  "subtitle",
  "description",
  "category",
  "start_date",
  "end_date",
  "start_time",
  "venue",
  "city",
  "area",
  "url",
  "organizer",
  "tags",
  "why_relevant",
  "audience",
  "cost",
  "registration",
] as const;

function csvCell(value: string | undefined): string {
  const v = value ?? "";
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** Serialize events into the same CSV shape parseEventsCsv() reads. */
export function eventsToCsv(events: NcrEvent[]): string {
  const rows = events.map((e) =>
    [
      e.title,
      e.subtitle,
      e.description,
      e.category,
      e.startDate,
      e.endDate,
      e.startTime,
      e.venue,
      e.city,
      e.area,
      e.url,
      e.organizer,
      e.tags.filter((t) => t !== "meta-ai-csv").join(";"),
      e.whyRelevant,
      e.audience,
      e.registration?.price ?? e.cost,
      e.registration?.status === "unknown" ? "" : e.registration?.status,
    ]
      .map(csvCell)
      .join(",")
  );
  return [CSV_COLUMNS.join(","), ...rows].join("\n") + "\n";
}
