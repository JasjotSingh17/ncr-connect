import { matchVenue } from "@/data/venues";
import type { EventCategory, NcrEvent } from "@/lib/types";
import {
  dateWindow,
  ensureHttpsFetchInit,
  hasB2bSignal,
  inferCategory,
  looksLikeNoise,
  normalizeUrl,
  resolveCity,
  slugify,
} from "@/lib/live-feeds/shared";

const BASE = "https://indianevents.org/api/public/v1/events";
const REF = "ncr-connect";

const TOPICS = [
  "business-networking",
  "food-culinary",
  "arts-exhibition",
  "education-seminars",
] as const;

interface IndianEventsItem {
  title: string;
  description?: string | null;
  date: string;
  time?: string | null;
  city?: string | null;
  topic?: string | null;
  place?: string | null;
  event_link?: string | null;
  page?: string | null;
}

interface IndianEventsResponse {
  events?: IndianEventsItem[];
}

function topicToCategory(topic: string | null | undefined, texts: string[]): EventCategory {
  const t = (topic ?? "").toLowerCase();
  if (t.includes("food")) return "food-distribution";
  if (t.includes("business") || t.includes("networking")) {
    return inferCategory(...texts);
  }
  if (t.includes("education")) return "startup";
  return inferCategory(...texts);
}

function shouldKeep(item: IndianEventsItem): boolean {
  const texts = [item.title, item.description, item.topic, item.city, item.place];
  if (looksLikeNoise(...texts)) return false;

  const city = resolveCity(item.city, item.place, item.description, item.title);
  if (!city) return false;

  const topic = (item.topic ?? "").toLowerCase();
  if (topic.includes("business") || topic.includes("food")) return true;

  // Anything at a known NCR expo / summit venue is worth a look, B2B or not.
  if (matchVenue([item.place, item.title, item.description], city)) return true;

  // Arts / education feeds are noisy — require a B2B signal in the listing
  // itself. Leave the topic out: "Arts & Exhibition" would always match "exhibition".
  return hasB2bSignal(item.title, item.description, item.place);
}

function mapItem(item: IndianEventsItem): NcrEvent | null {
  if (!shouldKeep(item)) return null;
  const city = resolveCity(item.city, item.place, item.description, item.title);
  if (!city) return null;

  const startDate = item.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return null;

  const url = normalizeUrl(item.event_link || item.page, item.page || "");
  if (!url) return null;

  const texts = [item.title, item.description, item.topic];
  const venue = matchVenue([item.place, item.title, item.description], city);
  const category = topicToCategory(item.topic, texts.filter(Boolean) as string[]);

  return {
    id: `indianevents-${slugify(`${item.title}-${startDate}`)}`,
    title: item.title.trim(),
    description:
      (item.description || "").trim() ||
      `${item.topic ?? "Event"} listed via IndianEvents.org in ${item.city ?? city}.`,
    category,
    startDate,
    endDate: startDate,
    startTime: item.time || undefined,
    venue: venue?.name ?? item.place ?? item.city ?? city,
    city,
    url,
    organizer: "IndianEvents.org listing",
    sourceId: "indianevents",
    tags: [item.topic ?? "live-feed", "live-feed", "indianevents"],
    whyRelevant:
      "Live free feed — open the listing and judge Darveo / AI-agentic networking fit.",
    audience: "Varies by organiser",
  };
}

async function fetchTopic(
  topic: (typeof TOPICS)[number],
  from: string,
  to: string
): Promise<IndianEventsItem[]> {
  const params = new URLSearchParams({
    place: "in",
    topic,
    from,
    to,
    limit: "100",
    ref: REF,
  });
  const res = await fetch(`${BASE}?${params}`, ensureHttpsFetchInit());
  if (!res.ok) throw new Error(`indianevents ${topic} ${res.status}`);
  const data = (await res.json()) as IndianEventsResponse;
  return data.events ?? [];
}

export async function fetchIndianEventsLive(): Promise<{
  events: NcrEvent[];
  ok: boolean;
  error?: string;
}> {
  const { from, to } = dateWindow(180);
  try {
    const batches = await Promise.all(TOPICS.map((topic) => fetchTopic(topic, from, to)));
    const mapped: NcrEvent[] = [];
    const seen = new Set<string>();
    for (const item of batches.flat()) {
      const event = mapItem(item);
      if (!event) continue;
      if (seen.has(event.id)) continue;
      seen.add(event.id);
      mapped.push(event);
    }
    return { events: mapped, ok: true };
  } catch (e) {
    const message =
      e instanceof Error
        ? e.message + (e.cause instanceof Error ? ` (${e.cause.message})` : "")
        : "indianevents failed";
    return { events: [], ok: false, error: message };
  }
}
