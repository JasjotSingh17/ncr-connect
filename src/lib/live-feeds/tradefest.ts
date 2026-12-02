import { matchVenue } from "@/data/venues";
import type { NcrEvent } from "@/lib/types";
import {
  dateWindow,
  ensureHttpsFetchInit,
  hasB2bSignal,
  inferCategory,
  looksLikeNoise,
  normalizeUrl,
  parseIsoDateOnly,
  resolveCity,
  slugify,
} from "@/lib/live-feeds/shared";

const BASE = "https://api.tradefest.io/v1/events";

const CITY_QUERIES = [
  "Delhi",
  "Mumbai",
  "Pune",
  "Bangalore",
  "Bengaluru",
  "Kolkata",
  "Noida",
  "Gurugram",
] as const;

interface TradefestItem {
  id: string;
  slug?: string | null;
  name: string;
  description?: string | null;
  main_description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  kind?: string | null;
  is_b2b?: boolean | null;
  is_b2c?: boolean | null;
  url?: string | null;
  email?: string | null;
}

interface TradefestResponse {
  data?: TradefestItem[];
}

function shouldKeep(item: TradefestItem, queryCity: string): boolean {
  const texts = [item.name, item.description, item.main_description, queryCity];
  if (looksLikeNoise(...texts)) return false;

  const start = parseIsoDateOnly(item.start_date);
  if (!start) return false;
  const { from } = dateWindow(0);
  if (start < from) return false;

  const city = resolveCity(item.name, item.description, item.main_description, queryCity);
  if (!city) return false;

  if (item.is_b2b === true) return true;
  if (matchVenue([item.name, item.description, item.main_description], city)) return true;
  if ((item.kind ?? "").toUpperCase().includes("TRADE")) {
    return hasB2bSignal(...texts) || item.is_b2c !== true;
  }
  return hasB2bSignal(...texts);
}

function mapItem(item: TradefestItem, queryCity: string): NcrEvent | null {
  if (!shouldKeep(item, queryCity)) return null;

  const startDate = parseIsoDateOnly(item.start_date);
  if (!startDate) return null;
  const endDate = parseIsoDateOnly(item.end_date) || startDate;

  const city = resolveCity(item.name, item.description, item.main_description, queryCity);
  if (!city) return null;

  const url = normalizeUrl(
    item.url,
    `https://api.tradefest.io/v1/events/${item.slug ?? item.id}`
  );

  const texts = [item.name, item.description, item.main_description];
  const description =
    (item.main_description || item.description || "").trim() ||
    `Trade listing via Tradefest for ${city}.`;

  return {
    id: `tradefest-${item.slug || slugify(item.name)}`,
    title: item.name.trim(),
    description: description.slice(0, 600),
    category: inferCategory(...texts),
    startDate,
    endDate,
    venue:
      matchVenue([item.name, item.description, item.main_description], city)?.name ?? city,
    city,
    url,
    organizer: "Tradefest listing",
    sourceId: "tradefest",
    tags: [item.kind ?? "trade-show", "live-feed", "tradefest"],
    whyRelevant:
      "Live free trade-show feed — verify dates on the organiser site before booking travel.",
    audience: item.is_b2b ? "B2B trade visitors" : "Varies by organiser",
  };
}

async function fetchCity(query: string): Promise<TradefestItem[]> {
  const params = new URLSearchParams({
    q: query,
    limit: "20",
  });
  const res = await fetch(`${BASE}?${params}`, ensureHttpsFetchInit());
  if (!res.ok) throw new Error(`tradefest ${query} ${res.status}`);
  const data = (await res.json()) as TradefestResponse;
  return data.data ?? [];
}

export async function fetchTradefestLive(): Promise<{
  events: NcrEvent[];
  ok: boolean;
  error?: string;
}> {
  try {
    const batches = await Promise.all(CITY_QUERIES.map((city) => fetchCity(city)));
    const mapped: NcrEvent[] = [];
    const seen = new Set<string>();

    CITY_QUERIES.forEach((city, i) => {
      for (const item of batches[i] ?? []) {
        const event = mapItem(item, city);
        if (!event) continue;
        if (seen.has(event.id)) continue;
        seen.add(event.id);
        mapped.push(event);
      }
    });

    return { events: mapped, ok: true };
  } catch (e) {
    const message =
      e instanceof Error
        ? e.message + (e.cause instanceof Error ? ` (${e.cause.message})` : "")
        : "tradefest failed";
    return { events: [], ok: false, error: message };
  }
}
