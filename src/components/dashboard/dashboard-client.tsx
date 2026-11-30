"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { EventCard } from "@/components/dashboard/event-card";
import {
  FiltersBar,
  defaultDateFrom,
  type FiltersState,
} from "@/components/dashboard/filters-bar";
import { StatsRow } from "@/components/dashboard/stats-row";
import { filterEvents, getDashboardStats } from "@/lib/events";
import {
  loadInterest,
  setInterestStatus,
  type InterestMap,
} from "@/lib/interest";
import type { InterestStatus, NcrEvent } from "@/lib/types";

interface ApiPayload {
  events: NcrEvent[];
}

function createDefaultFilters(): FiltersState {
  return {
    query: "",
    category: "all",
    city: "all",
    dateFrom: defaultDateFrom(),
    dateTo: undefined,
    interest: "all",
    darveoFitOnly: false,
  };
}

export function DashboardClient() {
  const [filters, setFilters] = useState<FiltersState>(createDefaultFilters);
  const [interest, setInterest] = useState<InterestMap>({});
  const [events, setEvents] = useState<NcrEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInterest(loadInterest());
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/events");
        if (!res.ok) throw new Error("Could not load events");
        const data = (await res.json()) as ApiPayload;
        if (cancelled) return;
        setEvents(data.events);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(
    () => filterEvents(events, filters, interest),
    [events, filters, interest]
  );

  const stats = useMemo(() => getDashboardStats(events), [events]);

  const onInterestChange = (eventId: string, status: InterestStatus) => {
    setInterest((prev) => setInterestStatus(prev, eventId, status));
  };

  return (
    <div className="space-y-6">
      <StatsRow {...stats} />

      <FiltersBar value={filters} onChange={setFilters} />

      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading events…
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <p className="font-display text-2xl text-ink">No events match</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try clearing filters, widen the date range on the calendar, or open Data
            sources to wire more feeds.
          </p>
          <button
            type="button"
            className="mt-4 text-sm font-medium text-teal underline-offset-4 hover:underline"
            onClick={() => setFilters(createDefaultFilters())}
          >
            Reset filters
          </button>
        </div>
      )}

      <div className="grid gap-4">
        {visible.map((event, i) => (
          <div
            key={event.id}
            className="animate-rise"
            style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}
          >
            <EventCard
              event={event}
              interest={interest[event.id] ?? "none"}
              onInterestChange={(status) => onInterestChange(event.id, status)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
