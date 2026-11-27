import type { EventSource } from "@/lib/types";

export const EVENT_SOURCES: EventSource[] = [
  {
    id: "foaid",
    name: "FOAID India",
    kind: "official-site",
    url: "https://www.foaidindia.in/",
    coverage:
      "Architecture, interior design, furniture & lighting festivals in Delhi and Mumbai.",
    howToUse:
      "Watch the official site and partner emails. Dates and venues are published seasonally (Delhi edition at NSIC Okhla).",
    reliability: "high",
    free: true,
    categories: ["design-furniture"],
  },
  {
    id: "et-b2b",
    name: "Economic Times B2B / ET Supply Chain",
    kind: "official-site",
    url: "https://b2b.economictimes.indiatimes.com/cpo-conclave",
    coverage:
      "CXO summits such as ET CPO, procurement, supply-chain and enterprise leadership conclaves.",
    howToUse:
      "Follow ET B2B event pages and LinkedIn (ETSupplyChain). Agendas are often PDF-only until registration opens.",
    reliability: "high",
    free: true,
    categories: ["cxo-networking", "ai-tech"],
  },
  {
    id: "itpo",
    name: "ITPO / Bharat Mandapam calendar",
    kind: "official-site",
    url: "https://www.itpo.gov.in/itpo-event",
    coverage:
      "Official trade-fair calendar at Pragati Maidan / Bharat Mandapam — Acetech, Automation Expo, Convergence India, and dozens more.",
    howToUse:
      "Scrape or manually sync the public calendar weekly. Best source for large B2B expos in Delhi.",
    reliability: "high",
    free: true,
    categories: ["trade-expo", "design-furniture", "ai-tech"],
  },
  {
    id: "iicc",
    name: "IICC Yashobhoomi event list",
    kind: "official-site",
    url: "https://www.iiccnewdelhi.com/public/event-list",
    coverage:
      "Exhibitions at India International Convention & Expo Centre, Dwarka (INDEXPLUS and other large shows).",
    howToUse:
      "Check the public event list for Dwarka-side expos that never appear on ITPO.",
    reliability: "high",
    free: true,
    categories: ["trade-expo", "design-furniture"],
  },
  {
    id: "indexplus",
    name: "INDEXPLUS Delhi",
    kind: "official-site",
    url: "https://www.indexplus.in/delhi-show-preview",
    coverage: "Furniture & interiors trade fair with design talks and hosted buyers.",
    howToUse: "Subscribe on the show site; typically August at Yashobhoomi.",
    reliability: "high",
    free: true,
    categories: ["design-furniture", "trade-expo"],
  },
  {
    id: "tiecon",
    name: "TiEcon Delhi-NCR",
    kind: "official-site",
    url: "https://www.tiecon-delhi.in/",
    coverage:
      "Founders, investors, corporates and policymakers — high-signal startup networking.",
    howToUse:
      "Register early; also watch TiE Delhi-NCR chapter meetups year-round.",
    reliability: "high",
    free: true,
    categories: ["startup", "ai-tech", "cxo-networking"],
  },
  {
    id: "allevents",
    name: "AllEvents.in (Delhi)",
    kind: "aggregator",
    url: "https://allevents.in/delhi",
    coverage:
      "Broad city listings with schema.org Event markup — meetups, workshops, community nights.",
    howToUse:
      "Use city + category pages for discovery. For bulk/API access contact support@allevents.in. Cite AllEvents when surfacing listings.",
    reliability: "medium",
    free: true,
    categories: ["startup", "ai-tech", "cxo-networking"],
  },
  {
    id: "delhi2go",
    name: "delhi2go Events API",
    kind: "api",
    url: "https://delhi2go.in/developers",
    coverage:
      "JSON API for Delhi NCR events (name, date, venue, category, tickets). Consumer + nightlife heavy; filter for business categories.",
    howToUse:
      "Request an API key, set DELHI2GO_API_KEY, and pull a rolling 30–60 day window. Keep the curated B2B feed as the primary signal.",
    reliability: "medium",
    free: false,
    categories: ["startup", "ai-tech"],
  },
  {
    id: "ihgf",
    name: "IHGF Delhi Fair (EPCH)",
    kind: "official-site",
    url: "https://www.ihgfdelhifair.in/",
    coverage:
      "Home, lifestyle, furnishings and furniture sourcing fair at India Expo Centre, Greater Noida.",
    howToUse: "Spring and autumn editions; useful for interiors supply-chain contacts.",
    reliability: "high",
    free: true,
    categories: ["design-furniture", "trade-expo"],
  },
  {
    id: "linkedin-events",
    name: "LinkedIn Events + company pages",
    kind: "manual",
    url: "https://www.linkedin.com/events/",
    coverage:
      "Invite-only CXO summits, chapter mixers, and sponsor announcements that never hit public calendars.",
    howToUse:
      "Follow organisers (ET Supply Chain, Nasscom, TiE, IAMAI, CII, FICCI). No reliable public API — treat as a weekly manual sweep.",
    reliability: "medium",
    free: true,
    categories: ["cxo-networking", "ai-tech", "startup"],
  },
  {
    id: "nasscom",
    name: "Nasscom / IAMAI / CII Delhi chapters",
    kind: "official-site",
    url: "https://nasscom.in/events",
    coverage:
      "Tech policy, AI, SaaS and enterprise digital forums across NCR.",
    howToUse:
      "Subscribe to chapter newsletters; high relevance for Darveo-style AI agentic BD.",
    reliability: "high",
    free: true,
    categories: ["ai-tech", "cxo-networking", "startup"],
  },
  {
    id: "meetup",
    name: "Meetup / community calendars",
    kind: "aggregator",
    url: "https://www.meetup.com/find/?location=in--new-delhi&source=EVENTS",
    coverage: "AI/ML, founder, product and developer meetups in Delhi-Gurugram-Noida.",
    howToUse:
      "Filter by AI, startups, founders. Good for mid-week low-commitment networking.",
    reliability: "medium",
    free: true,
    categories: ["ai-tech", "startup"],
  },
];

export function getSourceById(id: string) {
  return EVENT_SOURCES.find((s) => s.id === id);
}
