import { CURATED_EVENTS } from "@/data/events";
import type { EventCategory, EventCity, InterestStatus, NcrEvent } from "@/lib/types";

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isUpcoming(event: NcrEvent, today = startOfToday()): boolean {
  if (event.isPast) return false;
  return parseLocalDate(event.endDate) >= today;
}

export function isHappeningNow(event: NcrEvent, today = startOfToday()): boolean {
  const start = parseLocalDate(event.startDate);
  const end = parseLocalDate(event.endDate);
  return start <= today && end >= today;
}

export function daysUntil(event: NcrEvent, today = startOfToday()): number {
  const start = parseLocalDate(event.startDate);
  const ms = start.getTime() - today.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function formatDateRange(event: NcrEvent): string {
  const start = parseLocalDate(event.startDate);
  const end = parseLocalDate(event.endDate);
  const opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  if (event.startDate === event.endDate) {
    return start.toLocaleDateString("en-IN", opts);
  }
  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.getDate()}–${end.toLocaleDateString("en-IN", opts)}`;
  }
  return `${start.toLocaleDateString("en-IN", opts)} – ${end.toLocaleDateString("en-IN", opts)}`;
}

export interface EventFilters {
  query?: string;
  category?: EventCategory | "all";
  city?: EventCity | "all";
  timeframe?: "upcoming" | "past" | "all";
  interest?: InterestStatus | "all";
  darveoFitOnly?: boolean;
}

const DARVEO_TAGS = new Set([
  "AI",
  "agents",
  "CPO",
  "procurement",
  "founders",
  "investors",
  "enterprise",
  "SaaS",
  "automation",
  "CXO",
  "ICT",
  "digital",
]);

export function scoresDarveoFit(event: NcrEvent): boolean {
  if (event.category === "ai-tech" || event.category === "cxo-networking") return true;
  if (event.category === "startup") return true;
  if (event.category === "logistics" || event.category === "food-distribution") return true;
  if (
    event.category === "agri-supply-chain" ||
    event.category === "auto-aftermarket" ||
    event.category === "textile-apparel" ||
    event.category === "packaging-print" ||
    event.category === "d2c-brand"
  ) {
    return true;
  }
  return event.tags.some((t) => DARVEO_TAGS.has(t));
}

export function filterEvents(
  events: NcrEvent[],
  filters: EventFilters,
  interestMap: Record<string, InterestStatus> = {}
): NcrEvent[] {
  const q = filters.query?.trim().toLowerCase();
  const timeframe = filters.timeframe ?? "upcoming";

  return events
    .filter((event) => {
      const upcoming = isUpcoming(event);
      if (timeframe === "upcoming" && !upcoming) return false;
      if (timeframe === "past" && upcoming) return false;

      if (filters.category && filters.category !== "all" && event.category !== filters.category) {
        return false;
      }
      if (filters.city && filters.city !== "all" && event.city !== filters.city) {
        return false;
      }
      if (filters.darveoFitOnly && !scoresDarveoFit(event)) return false;

      const status = interestMap[event.id] ?? "none";
      if (filters.interest && filters.interest !== "all" && status !== filters.interest) {
        return false;
      }

      if (q) {
        const hay = [
          event.title,
          event.subtitle,
          event.description,
          event.venue,
          event.organizer,
          event.tags.join(" "),
          event.whyRelevant,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    })
    .sort((a, b) => {
      const aNow = isHappeningNow(a) ? 0 : 1;
      const bNow = isHappeningNow(b) ? 0 : 1;
      if (aNow !== bNow) return aNow - bNow;
      return a.startDate.localeCompare(b.startDate);
    });
}

export function getDashboardStats(events: NcrEvent[]) {
  const upcoming = events.filter((e) => isUpcoming(e));
  const happening = upcoming.filter((e) => isHappeningNow(e));
  const thisMonth = upcoming.filter((e) => {
    const start = parseLocalDate(e.startDate);
    const today = startOfToday();
    return (
      start.getMonth() === today.getMonth() && start.getFullYear() === today.getFullYear()
    );
  });
  const darveoFit = upcoming.filter(scoresDarveoFit);

  return {
    upcoming: upcoming.length,
    happening: happening.length,
    thisMonth: thisMonth.length,
    darveoFit: darveoFit.length,
  };
}

export function getAllEvents(): NcrEvent[] {
  return CURATED_EVENTS;
}
