"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { AddEventSheet } from "@/components/dashboard/add-event-sheet";
import { EventCard } from "@/components/dashboard/event-card";
import {
  FiltersBar,
  defaultDateFrom,
  type CsvImportStatus,
  type FiltersState,
} from "@/components/dashboard/filters-bar";
import { StatsRow } from "@/components/dashboard/stats-row";
import { eventsToCsv, parseEventsCsv } from "@/lib/csv-import";
import {
  clearLocalCsvImports,
  loadLocalCsvImports,
  saveLocalCsvImports,
} from "@/lib/csv-imports-local";
import { partitionNewEvents, mergeUnique } from "@/lib/dedupe";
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
    hideRegistrationClosed: true,
  };
}

export function DashboardClient() {
  const [filters, setFilters] = useState<FiltersState>(createDefaultFilters);
  const [interest, setInterest] = useState<InterestMap>({});
  const [apiEvents, setApiEvents] = useState<NcrEvent[]>([]);
  const [localImports, setLocalImports] = useState<NcrEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [csvBusy, setCsvBusy] = useState(false);
  const [csvStatus, setCsvStatus] = useState<CsvImportStatus | null>(null);

  useEffect(() => {
    setInterest(loadInterest());
    const local = loadLocalCsvImports();
    setLocalImports(local);
    if (local.length > 0) {
      setCsvStatus({
        message: `${local.length} event(s) loaded from browser CSV imports`,
        localCount: local.length,
      });
    }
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
        setApiEvents(data.events);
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

  const events = useMemo(
    () => mergeUnique(apiEvents, localImports),
    [apiEvents, localImports]
  );

  const visible = useMemo(
    () => filterEvents(events, filters, interest),
    [events, filters, interest]
  );

  const stats = useMemo(() => getDashboardStats(events), [events]);

  const onInterestChange = (eventId: string, status: InterestStatus) => {
    setInterest((prev) => setInterestStatus(prev, eventId, status));
  };

  const onCsvFile = async (file: File) => {
    setCsvBusy(true);
    try {
      const text = await file.text();
      const parsed = parseEventsCsv(text);
      const { added, skippedDuplicates } = partitionNewEvents(events, parsed.events);
      const nextLocal = mergeUnique(localImports, added);
      setLocalImports(nextLocal);
      saveLocalCsvImports(nextLocal);

      const parts = [
        `Imported ${added.length}`,
        `Skipped ${skippedDuplicates.length} duplicate(s)`,
      ];
      if (parsed.skippedInvalid.length > 0) {
        parts.push(`${parsed.skippedInvalid.length} invalid row(s)`);
      }
      setCsvStatus({
        message: parts.join(" · "),
        localCount: nextLocal.length,
      });
    } catch (e) {
      setCsvStatus({
        message: e instanceof Error ? e.message : "Could not read CSV",
        localCount: localImports.length,
      });
    } finally {
      setCsvBusy(false);
    }
  };

  const onManualAdd = (event: NcrEvent): string | null => {
    const { added, skippedDuplicates } = partitionNewEvents(events, [event]);
    if (added.length === 0) {
      const existing = skippedDuplicates[0];
      return `Looks like this is already on the radar${existing ? ` ("${existing.title}")` : ""}.`;
    }
    const nextLocal = mergeUnique(localImports, added);
    setLocalImports(nextLocal);
    saveLocalCsvImports(nextLocal);
    setCsvStatus({
      message: `Added "${event.title}" (saved in this browser — Download CSV to share)`,
      localCount: nextLocal.length,
    });
    return null;
  };

  const onDownloadLocalImports = () => {
    const blob = new Blob([eventsToCsv(localImports)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ncr-radar-added-events-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onClearLocalImports = () => {
    clearLocalCsvImports();
    setLocalImports([]);
    setCsvStatus({
      message: "Cleared browser CSV imports",
      localCount: 0,
    });
  };

  return (
    <div className="space-y-6">
      <StatsRow {...stats} />

      <FiltersBar
        value={filters}
        onChange={setFilters}
        events={events}
        interest={interest}
        onCsvFile={onCsvFile}
        csvStatus={csvStatus}
        onClearLocalImports={onClearLocalImports}
        onDownloadLocalImports={onDownloadLocalImports}
        csvBusy={csvBusy}
        actions={<AddEventSheet onAdd={onManualAdd} />}
      />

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
            Try clearing filters, widen the date range on the calendar, upload a Meta AI
            CSV, or open Data sources to wire more feeds.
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
