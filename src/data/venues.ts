import { NCR_CITIES } from "@/lib/events";
import type { EventCity, NcrEvent, NcrVenue, VenueLink } from "@/lib/types";

/**
 * Places in Delhi NCR where exhibitions, summits and meetups keep happening.
 *
 * Two jobs:
 * 1. Sweep checklist — the /venues page lists each venue's calendars and
 *    social lookups so someone can check them weekly and add what they find.
 * 2. Venue-aware feeds — live feeds keep any listing held at one of these
 *    venues even when it doesn't look "B2B" (e.g. Pet Fed at NSIC), because
 *    a big brand-heavy show at a known expo ground is worth a look.
 */

const google = (q: string, recentOnly = false) =>
  `https://www.google.com/search?q=${encodeURIComponent(q)}${recentOnly ? "&tbs=qdr:m" : ""}`;

/**
 * Instagram / LinkedIn don't offer a usable public API, so these are search
 * shortcuts: Google restricted to each site (recent month for posts), plus
 * YouTube's own search. Fast to scan by hand, no scraping, no account risk.
 */
function socialLinks(query: string): VenueLink[] {
  return [
    {
      label: "Instagram posts (last month)",
      url: google(`site:instagram.com "${query}"`, true),
      kind: "social",
    },
    {
      label: "LinkedIn events",
      url: google(`site:linkedin.com/events "${query}"`),
      kind: "social",
    },
    {
      label: "LinkedIn posts (last month)",
      url: google(`site:linkedin.com/posts "${query}"`, true),
      kind: "social",
    },
    {
      label: "YouTube",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      kind: "social",
    },
  ];
}

type VenueSeed = Omit<NcrVenue, "links"> & { links: VenueLink[] };

const SEEDS: VenueSeed[] = [
  {
    id: "bharat-mandapam",
    name: "Bharat Mandapam (Pragati Maidan)",
    area: "Pragati Maidan",
    city: "New Delhi",
    kind: "exhibition-centre",
    hosts:
      "Flagship ITPO trade fairs — AAHAR, Bharat Mobility, Convergence India, textile fairs, IITF — plus government summits.",
    sweep: "weekly",
    matchers: [/bharat\s*mandapam|pragati\s*maidan|\bbmcc\b/i],
    socialQuery: "Bharat Mandapam",
    links: [
      { label: "ITPO event calendar", url: "https://www.itpo.gov.in/itpo-event", kind: "official" },
      {
        label: "TradeIndia venue page",
        url: "https://www.tradeindia.com/tradeshows/venue/pragati-maidan/6426/",
        kind: "aggregator",
      },
      {
        label: "TradeFairDates venue page",
        url: "https://www.tradefairdates.com/Exhibition-and-Trade-Center-Bharat-Mandapam-Convention-Centre-BMCC-New-Delhi-ZS11234.html",
        kind: "aggregator",
      },
    ],
  },
  {
    id: "yashobhoomi",
    name: "Yashobhoomi (IICC), Dwarka",
    area: "Dwarka Sector 25",
    city: "New Delhi",
    kind: "exhibition-centre",
    hosts:
      "Large B2B expos and conventions — Indusfood, SATTE, LED Expo, ISEE, Agritech Bharat, INDEXPLUS.",
    sweep: "weekly",
    matchers: [/yashobhoomi|\biicc\b|india international convention/i],
    socialQuery: "Yashobhoomi",
    links: [
      {
        label: "IICC event list",
        url: "https://www.iiccnewdelhi.com/public/event-list",
        kind: "official",
      },
      {
        label: "Globy venue calendar",
        url: "https://globy.com/events-calendar/listing/venue/yashobhoomi",
        kind: "aggregator",
      },
      {
        label: "TradeIndia venue page",
        url: "https://www.tradeindia.com/tradeshows/venue/yashobhoomi-iicc-dwarka/8410/",
        kind: "aggregator",
      },
    ],
  },
  {
    id: "ieml",
    name: "India Expo Centre & Mart (IEML)",
    area: "Knowledge Park II",
    city: "Greater Noida",
    kind: "exhibition-centre",
    hosts:
      "Heavy industry and sourcing fairs — India ITME, IHGF Delhi Fair, PrintPack, Auto components, electronics.",
    sweep: "weekly",
    matchers: [/india\s*expo\s*(centre|center|mart)|\bieml\b|knowledge\s*park/i],
    socialQuery: "India Expo Mart Greater Noida",
    links: [
      {
        label: "Globy venue calendar",
        url: "https://globy.com/events-calendar/listing/venue/india-expo-centre-mart",
        kind: "aggregator",
      },
      {
        label: "TradeIndia venue page",
        url: "https://www.tradeindia.com/tradeshows/venue/india-expo-centre-mart/1316/",
        kind: "aggregator",
      },
      {
        label: "TradeFairDates venue page",
        url: "https://www.tradefairdates.com/India+Expo+Centre+%26+Mart-ZS8866.html",
        kind: "aggregator",
      },
    ],
  },
  {
    id: "nsic-okhla",
    name: "NSIC Exhibition Ground, Okhla",
    area: "Okhla",
    city: "New Delhi",
    kind: "exhibition-centre",
    hosts:
      "Consumer and lifestyle festivals with big brand floors — Pet Fed, FOAID, India Art Fair, Comic Con — plus iDAC and MSME expos.",
    sweep: "weekly",
    matchers: [/\bnsic\b|okhla/i],
    socialQuery: "NSIC Okhla",
    links: [
      {
        label: "NSIC booked-events list (PDF)",
        url: "https://www.nsic.co.in/documents/pdfs/emc/List_Events_Booked_EMC_14052026_FY_2025-26.pdf",
        kind: "official",
      },
      {
        label: "delhi2go venue page",
        url: "https://delhi2go.in/venue/nsic-grounds-okhla-new-delhi",
        kind: "aggregator",
      },
      {
        label: "10times venue page",
        url: "https://10times.com/venues/nsic-exhibition-ground-218285",
        kind: "aggregator",
      },
    ],
  },
  {
    id: "india-habitat-centre",
    name: "India Habitat Centre",
    area: "Lodhi Road",
    city: "New Delhi",
    kind: "convention-centre",
    hosts: "Founder conferences, policy and CXO roundtables — TiEcon Delhi, think-tank launches.",
    sweep: "monthly",
    matchers: [/india\s*habitat|\bihc\b/i],
    socialQuery: "India Habitat Centre",
    links: [
      { label: "IHC website", url: "https://www.indiahabitat.org/", kind: "official" },
      {
        label: "Google: conferences at IHC",
        url: google('"India Habitat Centre" conference OR summit 2027'),
        kind: "aggregator",
      },
    ],
  },
  {
    id: "aerocity",
    name: "Aerocity hotel cluster",
    area: "Aerocity",
    city: "New Delhi",
    kind: "hotel-cluster",
    hosts:
      "CXO summits, award nights and brand conclaves at JW Marriott, Andaz, Pullman, Roseate and the Aerocity convention halls.",
    sweep: "monthly",
    matchers: [/aerocity|aero\s*city/i],
    socialQuery: "Aerocity summit",
    links: [
      { label: "AllEvents Delhi", url: "https://allevents.in/delhi", kind: "aggregator" },
      {
        label: "Google: Aerocity summits",
        url: google("Aerocity New Delhi summit OR conclave 2027"),
        kind: "aggregator",
      },
    ],
  },
  {
    id: "central-delhi-hotels",
    name: "Central Delhi summit hotels",
    area: "Chanakyapuri / Connaught Place",
    city: "New Delhi",
    kind: "hotel-cluster",
    hosts:
      "ET, CII, FICCI and media-house CXO summits at Hyatt Regency, Taj Palace, Le Méridien, Shangri-La, ITC Maurya, The Lalit, The Leela.",
    sweep: "monthly",
    matchers: [
      /hyatt\s*regency|taj\s*palace|le\s*m[eé]ridien|shangri-?la|itc\s*maurya|the\s*lalit|leela\s*palace|the\s*oberoi/i,
    ],
    socialQuery: "New Delhi CXO summit",
    links: [
      {
        label: "Google: Delhi CXO summits",
        url: google("New Delhi CXO summit OR conclave 2027 Taj OR Hyatt OR Shangri-La"),
        kind: "aggregator",
      },
    ],
  },
  {
    id: "gurugram-business-district",
    name: "Gurugram business district",
    area: "Cyber Hub / Udyog Vihar / Golf Course Road",
    city: "Gurugram",
    kind: "business-district",
    hosts:
      "Startup and AI meetups, founder mixers, dev events — Masters Union, Cyber Hub venues, Crowne Plaza, Leela Ambience.",
    sweep: "weekly",
    matchers: [
      /cyber\s*(hub|city)|udyog\s*vihar|golf\s*course\s*road|masters\s*union|leela\s*ambience|crowne\s*plaza\s*gurgaon/i,
    ],
    socialQuery: "Gurugram startup meetup",
    links: [
      {
        label: "Google: Gurugram AI meetups",
        url: google("Gurugram AI OR startup meetup OR mixer", true),
        kind: "aggregator",
      },
    ],
  },
];

export const NCR_VENUES: NcrVenue[] = SEEDS.map((v) => ({
  ...v,
  links: [...v.links, ...socialLinks(v.socialQuery)],
}));

/**
 * Find the registry venue a listing is held at. Pass the event's city when
 * known: hotel names like "Hyatt Regency" exist outside NCR too.
 */
export function matchVenue(
  texts: Array<string | null | undefined>,
  city?: EventCity | null
): NcrVenue | null {
  if (city && !NCR_CITIES.has(city)) return null;
  const hay = texts.filter(Boolean).join(" · ");
  if (!hay) return null;
  return NCR_VENUES.find((v) => v.matchers.some((re) => re.test(hay))) ?? null;
}

export function venueForEvent(event: NcrEvent): NcrVenue | null {
  return matchVenue([event.venue, event.area], event.city);
}
