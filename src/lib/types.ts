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

export type RegistrationStatus =
  | "open"
  | "closed"
  | "invite-only"
  | "unknown";

/** Result of checking an event page for registration status and price. */
export interface RegistrationInfo {
  status: RegistrationStatus;
  /** Ticket / pass price as shown on the page, e.g. "Free", "₹1,500 – ₹25,000". */
  price?: string;
  /** Last date to register, ISO YYYY-MM-DD, when the page states one. */
  deadline?: string;
  /** Where to register, when it differs from the event link. */
  registerUrl?: string;
  /** ISO date the page was checked. */
  checkedAt: string;
  /** "auto" = keyword check by scripts/check-registration.mjs; "manual" = a person confirmed it. */
  method: "auto" | "manual";
  /** Short quote from the page backing the status, or a note. */
  evidence?: string;
}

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
  registration?: RegistrationInfo;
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
