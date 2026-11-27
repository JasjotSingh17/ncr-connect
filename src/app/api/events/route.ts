import { NextResponse } from "next/server";
import { CURATED_EVENTS } from "@/data/events";
import type { NcrEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Returns curated Delhi NCR events. When DELHI2GO_API_KEY is set,
 * appends a filtered slice of delhi2go business-ish categories.
 * Without the key, the curated feed alone is returned (local/sample mode).
 */
export async function GET() {
  const events: NcrEvent[] = [...CURATED_EVENTS];
  let liveFeed: "off" | "ok" | "error" = "off";
  let liveNote =
    "Showing curated B2B feed. Add DELHI2GO_API_KEY to pull live city listings.";

  const apiKey = process.env.DELHI2GO_API_KEY;
  if (apiKey) {
    try {
      const from = new Date();
      const to = new Date();
      to.setDate(to.getDate() + 45);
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
          const cat = (e.category ?? "").toLowerCase();
          return (
            cat.includes("business") ||
            cat.includes("tech") ||
            cat.includes("startup") ||
            cat.includes("conference") ||
            cat.includes("workshop") ||
            cat.includes("networking")
          );
        })
        .slice(0, 40)
        .map((e): NcrEvent => ({
          id: `delhi2go-${e.slug ?? e.url}`,
          title: e.name,
          description: `${e.category ?? "Event"} listed via delhi2go in ${e.area ?? "Delhi NCR"}.`,
          category: "startup",
          startDate: e.date,
          endDate: e.end_date || e.date,
          startTime: e.time,
          venue: e.venue || "Delhi NCR",
          city: "Delhi NCR",
          area: e.area,
          url: e.url,
          organizer: e.organiser || "delhi2go listing",
          sourceId: "delhi2go",
          tags: [e.category ?? "city-event", "live-feed"],
          whyRelevant:
            "Live city listing — open the page and judge fit for Darveo networking.",
          audience: "Varies by organiser",
        }));
      events.push(...mapped);
      liveFeed = "ok";
      liveNote = `Merged ${mapped.length} filtered delhi2go listings with the curated feed.`;
    } catch {
      liveFeed = "error";
      liveNote =
        "DELHI2GO_API_KEY is set but the live pull failed. Curated feed only.";
    }
  }

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    liveFeed,
    liveNote,
    count: events.length,
    events,
    sampleData: liveFeed !== "ok",
  });
}
