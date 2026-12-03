export type EventCategory =
  | "design-furniture"
  | "ai-tech"
  | "cxo-networking"
  | "trade-expo"
  | "startup"
  | "logistics"
  | "food-distribution"
  | "agri-supply-chain"
  | "auto-aftermarket"
  | "textile-apparel"
  | "packaging-print"
  | "d2c-brand"
  | "consumer-expo"
  | "real-estate"
  | "healthcare"
  | "cx-support"
  | "hospitality";

export type EventCity =
  | "New Delhi"
  | "Gurugram"
  | "Noida"
  | "Greater Noida"
  | "Delhi NCR"
  | "Mumbai"
  | "Pune"
  | "Bengaluru"
  | "Kolkata";

export type InterestStatus = "none" | "interested" | "going" | "skipped";

export type DataSourceKind =
  | "curated"
  | "official-site"
  | "aggregator"
  | "api"
  | "manual";

export interface NcrEvent {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: EventCategory;
  startDate: string; // ISO date YYYY-MM-DD
  endDate: string;
  startTime?: string;
  venue: string;
  city: EventCity;
  area?: string;
  url: string;
  organizer: string;
  sourceId: string;
  tags: string[];
  whyRelevant: string;
  audience: string;
  cost?: string;
  isPast?: boolean;
}

export type VenueKind =
  | "exhibition-centre"
  | "convention-centre"
  | "hotel-cluster"
  | "business-district";

export interface VenueLink {
  label: string;
  url: string;
  kind: "official" | "aggregator" | "social";
}

/** A place in Delhi NCR where expos / summits / meetups keep happening. */
export interface NcrVenue {
  id: string;
  name: string;
  area: string;
  city: EventCity;
  kind: VenueKind;
  /** What usually runs here — helps decide how often to sweep it. */
  hosts: string;
  sweep: "weekly" | "monthly";
  /** Patterns matched against an event's venue / area / title to tag it to this venue. */
  matchers: RegExp[];
  /** Short search phrase used to build Instagram / LinkedIn / YouTube lookups. */
  socialQuery: string;
  links: VenueLink[];
}

export interface EventSource {
  id: string;
  name: string;
  kind: DataSourceKind;
  url: string;
  coverage: string;
  howToUse: string;
  reliability: "high" | "medium" | "low";
  free: boolean;
  categories: EventCategory[];
}
