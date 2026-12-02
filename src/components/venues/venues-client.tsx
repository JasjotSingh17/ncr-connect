"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABELS } from "@/data/events";
import { NCR_VENUES, venueForEvent } from "@/data/venues";
import { loadLocalCsvImports } from "@/lib/csv-imports-local";
import { mergeUnique } from "@/lib/dedupe";
import { formatDateRange, isUpcoming } from "@/lib/events";
import type { NcrEvent, VenueLink } from "@/lib/types";

const KIND_LABEL = {
  "exhibition-centre": "Exhibition centre",
  "convention-centre": "Convention centre",
  "hotel-cluster": "Hotel cluster",
  "business-district": "Business district",
} as const;

const LINK_GROUPS: Array<{ kind: VenueLink["kind"]; label: string }> = [
  { kind: "official", label: "Official" },
  { kind: "aggregator", label: "Listings" },
  { kind: "social", label: "Socials" },
];

export function VenuesClient() {
  const [events, setEvents] = useState<NcrEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/events")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load events");
        return res.json() as Promise<{ events: NcrEvent[] }>;
      })
      .then((data) => {
        if (!cancelled) setEvents(mergeUnique(data.events, loadLocalCsvImports()));
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const byVenue = useMemo(() => {
    const map = new Map<string, NcrEvent[]>();
    for (const event of events) {
      if (!isUpcoming(event)) continue;
      const venue = venueForEvent(event);
      if (!venue) continue;
      const list = map.get(venue.id) ?? [];
      list.push(event);
      map.set(venue.id, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.startDate.localeCompare(b.startDate));
    }
    return map;
  }, [events]);

  return (
    <div className="grid gap-4">
      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error} — venue links still work below.
        </p>
      )}
      {NCR_VENUES.map((venue, i) => {
        const upcoming = byVenue.get(venue.id) ?? [];
        return (
          <article
            key={venue.id}
            className="animate-rise rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm"
            style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl text-ink sm:text-2xl">{venue.name}</h2>
                  <Badge variant="secondary">{KIND_LABEL[venue.kind]}</Badge>
                  <Badge variant="outline" className="capitalize">
                    Sweep {venue.sweep}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {venue.area} · {venue.city}
                </p>
              </div>
              <div className="rounded-xl bg-muted/70 px-3 py-2 text-right">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <p className="font-display text-2xl tabular-nums text-ink">
                      {upcoming.length}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      on radar
                    </p>
                  </>
                )}
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-foreground/80">{venue.hosts}</p>

            {upcoming.length > 0 && (
              <ul className="mt-4 divide-y divide-border/70 rounded-xl border border-border/70">
                {upcoming.slice(0, 6).map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <a
                      href={event.url}
                      target="_blank"
                      rel="noreferrer"
                      className="min-w-0 font-medium text-ink hover:underline"
                    >
                      {event.title}
                    </a>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="rounded-md bg-muted px-2 py-0.5">
                        {CATEGORY_LABELS[event.category]}
                      </span>
                      {formatDateRange(event)}
                    </span>
                  </li>
                ))}
                {upcoming.length > 6 && (
                  <li className="px-3 py-2 text-xs text-muted-foreground">
                    +{upcoming.length - 6} more on the dashboard
                  </li>
                )}
              </ul>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {LINK_GROUPS.map((group) => {
                const links = venue.links.filter((l) => l.kind === group.kind);
                if (links.length === 0) return null;
                return (
                  <div key={group.kind}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">
                      {group.label}
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {links.map((link) => (
                        <li key={link.url}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-ink hover:underline"
                          >
                            {link.label}
                            <ExternalLink className="h-3 w-3 text-muted-foreground" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </article>
        );
      })}
    </div>
  );
}
