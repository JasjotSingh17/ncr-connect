import { NextResponse } from "next/server";
import { CURATED_EVENTS } from "@/data/events";
import { loadCsvImportEvents } from "@/lib/csv-imports-server";
import { fetchIndianEventsLive } from "@/lib/live-feeds/indianevents";
import { fetchTradefestLive } from "@/lib/live-feeds/tradefest";
import {
  inferCategory,
  looksLikeNoise,
  mergeUnique,
  resolveCity,
} from "@/lib/live-feeds/shared";
import { matchVenue } from "@/data/venues";
import { withRegistration } from "@/data/registration";
import type { NcrEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Curated B2B events plus CSV imports, free live pulls (IndianEvents, Tradefest),
 * and optional DELHI2GO_API_KEY feed.
 */
export async function GET() {
  let events: NcrEvent[] = [...CURATED_EVENTS];
  const notes: string[] = ["Curated B2B seed"];
  let anyLiveOk = false;
  let anyLiveError = false;

  const csvImports = loadCsvImportEvents();
  if (csvImports.events.length > 0) {
    const before = events.length;
    events = mergeUnique(events, csvImports.events);
    notes.push(
      `CSV imports +${events.length - before} from ${csvImports.files} file(s)`
    );
  }

  const [indian, tradefest] = await Promise.all([
    fetchIndianEventsLive(),
    fetchTradefestLive(),
  ]);

  if (indian.ok) {
    events = mergeUnique(events, indian.events);
    notes.push(`IndianEvents +${indian.events.length}`);
    anyLiveOk = true;
  } else {
    anyLiveError = true;
    notes.push(`IndianEvents unavailable${indian.error ? `: ${indian.error}` : ""}`);
  }

  if (tradefest.ok) {
    events = mergeUnique(events, tradefest.events);
    notes.push(`Tradefest +${tradefest.events.length}`);
    anyLiveOk = true;
  } else {
    anyLiveError = true;
    notes.push(`Tradefest unavailable${tradefest.error ? `: ${tradefest.error}` : ""}`);
  }

  const apiKey = process.env.DELHI2GO_API_KEY;
  if (apiKey) {
    try {
      const from = new Date();
      const to = new Date();
      to.setDate(to.getDate() + 90);
      const fromStr = from.toISOString().slice(0, 10);
      const toStr = to.toISOString().slice(0, 10);
      const url = `https://delhi2go.in/api/v1/events?city=delhi&from=${fromStr}&to=${toStr}`;
      const res = await fetch(url, {
        headers: { "X-Api-Key": apiKey },
        next: { revalidate: 3600 },
      });
      if (!res.ok) throw new Error(`delhi2go ${res.status}`);
      const data = (await res.json()) as {
        events?: Array<{
          name: string;
          url: string;
          date: string;
          end_date?: string | null;
          time?: string;
          venue?: string;
          area?: string;
          category?: string;
          organiser?: string | null;
          slug?: string;
        }>;
      };
      const mapped = (data.events ?? [])
        .filter((e) => {
          if (looksLikeNoise(e.name, e.category)) return false;
          const cat = (e.category ?? "").toLowerCase();
          const businessy =
            cat.includes("business") ||
            cat.includes("tech") ||
            cat.includes("startup") ||
            cat.includes("conference") ||
            cat.includes("workshop") ||
            cat.includes("networking") ||
            cat.includes("exhibition") ||
            cat.includes("expo");
          // Venue sweep: keep anything at a known NCR expo / summit venue
          // (Pet Fed at NSIC, lifestyle fairs at Bharat Mandapam, ...).
          return businessy || matchVenue([e.venue, e.area, e.name]) !== null;
        })
        .slice(0, 80)
        .map((e): NcrEvent => {
          const venue = matchVenue([e.venue, e.area, e.name]);
          const city = venue?.city ?? resolveCity(e.venue, e.area) ?? "Delhi NCR";
          return {
            id: `delhi2go-${e.slug ?? e.url}`,
            title: e.name,
            description: `${e.category ?? "Event"} listed via delhi2go in ${e.area ?? "Delhi NCR"}.`,
            category: inferCategory(e.name, e.category),
            startDate: e.date,
            endDate: e.end_date || e.date,
            startTime: e.time,
            venue: e.venue || venue?.name || "Delhi NCR",
            city,
            area: e.area,
            url: e.url,
            organizer: e.organiser || "delhi2go listing",
            sourceId: "delhi2go",
            tags: [e.category ?? "city-event", "live-feed"],
            whyRelevant: venue
              ? `Picked up by the ${venue.name} venue sweep — check the exhibitor list for brands Darveo could sell to.`
              : "Live city listing — open the page and judge fit for Darveo networking.",
            audience: "Varies by organiser",
          };
        });
      events = mergeUnique(events, mapped);
      notes.push(`delhi2go +${mapped.length}`);
      anyLiveOk = true;
    } catch {
      anyLiveError = true;
      notes.push("delhi2go failed");
    }
  }

  const liveFeed: "off" | "ok" | "error" | "partial" = anyLiveOk
    ? anyLiveError
      ? "partial"
      : "ok"
    : anyLiveError
      ? "error"
      : "off";

  events = withRegistration(events);

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    liveFeed,
    liveNote: notes.join(" · "),
    count: events.length,
    events,
    sampleData: liveFeed !== "ok" && liveFeed !== "partial",
  });
}
