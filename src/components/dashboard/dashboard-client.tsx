"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { EventCard } from "@/components/dashboard/event-card";
import { FiltersBar, type FiltersState } from "@/components/dashboard/filters-bar";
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
  liveNote: string;
  sampleData: boolean;
  liveFeed: "off" | "ok" | "error";
}

const DEFAULT_FILTERS: FiltersState = {
  query: "",
  category: "all",
  city: "all",
  timeframe: "upcoming",
  interest: "all",
  darveoFitOnly: false,
};

export function DashboardClient() {
  const [filters, setFilters] = useState<FiltersState>(DEFAULT_FILTERS);
  const [interest, setInterest] = useState<InterestMap>({});
  const [events, setEvents] = useState<NcrEvent[]>([]);
  const [meta, setMeta] = useState<Pick<ApiPayload, "liveNote" | "sampleData" | "liveFeed"> | null>(
    null
  );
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
        setMeta({
          liveNote: data.liveNote,
          sampleData: data.sampleData,
          liveFeed: data.liveFeed,
        });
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

      {meta && (
        <div
          className={`animate-rise-delay-1 rounded-xl border px-4 py-3 text-sm ${
            meta.liveFeed === "ok"
              ? "border-teal/30 bg-teal/10 text-teal"
              : "border-saffron/25 bg-saffron/10 text-ink"
          }`}
        >
          {meta.sampleData ? (
            <>
              <strong className="font-semibold">Sample + curated data.</strong>{" "}
              {meta.liveNote}
            </>
          ) : (
            meta.liveNote
          )}
        </div>
      )}

      <FiltersBar value={filters} onChange={setFilters} />

      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading Delhi NCR events…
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
            Try clearing filters, switch to Past to see the ET CPO summit you missed, or
            open Data sources to wire more feeds.
          </p>
          <button
            type="button"
            className="mt-4 text-sm font-medium text-teal underline-offset-4 hover:underline"
            onClick={() => setFilters(DEFAULT_FILTERS)}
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
