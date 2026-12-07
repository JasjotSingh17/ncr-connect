import type { EventCategory, EventCity } from "@/lib/types";
import { toIsoDate, startOfToday } from "@/lib/events";

const TARGET_CITY_ALIASES: Array<{ city: EventCity; patterns: RegExp[] }> = [
  { city: "Greater Noida", patterns: [/greater\s*noida/i] },
  { city: "New Delhi", patterns: [/new\s*delhi/i] },
  { city: "Gurugram", patterns: [/gurugram|gurgaon/i] },
  { city: "Noida", patterns: [/\bnoida\b/i] },
  { city: "Mumbai", patterns: [/mumbai|bombay/i] },
  { city: "Pune", patterns: [/\bpune\b/i] },
  { city: "Bengaluru", patterns: [/bengaluru|bangalore/i] },
  { city: "Kolkata", patterns: [/kolkata|calcutta/i] },
  { city: "Delhi NCR", patterns: [/\bdelhi\b|faridabad|ghaziabad|dwarka|yashobhoomi|pragati\s*maidan/i] },
];

const NOISE_RE =
  /\b(pool party|belly dance|fan party|comic\s*con|bridal|concert|comedy|music festival|live in concert|dj night|nightlife|party tickets)\b/i;

/**
 * Stand-up, theatre and other performances. Feeds rarely say "comedy" —
 * listings read like "X presents a live show at Kamani Auditorium" — so match
 * how shows are described, not just the genre.
 */
const PERFORMANCE_RE =
  /\b(stand-?up|comedians?|comedy|live shows?|presents a (?:live )?show|shows? (?:is|are) scheduled|is staged|performing arts|musical|theatre|theater|open mic|improv|play (?:at|by)|indoor stadium)\b/i;

const B2B_SIGNAL_RE =
  /\b(expo|exhibition|fair|trade|b2b|conference|summit|conclave|networking|warehous|logistic|packag|textile|apparel|agri|commodity|aftermarket|procurement|cxo|startup|retail|d2c|brand|industrial|machine tool|automation|food\s*pex|fmcg|distributor)\b/i;

export function dateWindow(daysAhead = 180): { from: string; to: string } {
  const from = startOfToday();
  const to = new Date(from);
  to.setDate(to.getDate() + daysAhead);
  return { from: toIsoDate(from), to: toIsoDate(to) };
}

export function parseIsoDateOnly(value: string | null | undefined): string | null {
  if (!value) return null;
  const m = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 2020 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

export function resolveCity(...texts: Array<string | null | undefined>): EventCity | null {
  const hay = texts.filter(Boolean).join(" · ");
  if (!hay) return null;
  for (const entry of TARGET_CITY_ALIASES) {
    if (entry.patterns.some((re) => re.test(hay))) return entry.city;
  }
  return null;
}

export function looksLikeNoise(...texts: Array<string | null | undefined>): boolean {
  const hay = texts.filter(Boolean).join(" ");
  return NOISE_RE.test(hay) || PERFORMANCE_RE.test(hay);
}

export function hasB2bSignal(...texts: Array<string | null | undefined>): boolean {
  return B2B_SIGNAL_RE.test(texts.filter(Boolean).join(" "));
}

export function inferCategory(...texts: Array<string | null | undefined>): EventCategory {
  const hay = texts.filter(Boolean).join(" ").toLowerCase();
  if (/logistic|warehous|supply.?chain|material handling/.test(hay)) return "logistics";
  if (
    /pet fed|pet (expo|fair|festival|show|carnival)|\bpets\b|pet parents|pet care|lifestyle (expo|exhibition|fair)|consumer (expo|fair|show)/.test(
      hay
    )
  ) {
    return "consumer-expo";
  }
  if (
    /customer experience|\bcx\b|contact cent(er|re)|customer (success|service|support)|call cent(er|re)/.test(
      hay
    )
  ) {
    return "cx-support";
  }
  if (
    /hospital|healthcare|health ?tech|medical|diagnostic|clinic|pharma|medtech|\bhealth (summit|expo|conclave)/.test(
      hay
    )
  ) {
    return "healthcare";
  }
  if (/real estate|realty|property (expo|show|fair)|proptech|credai|naredco|housing expo/.test(hay)) {
    return "real-estate";
  }
  if (/hospitality|hotelier|restaurant|\bhotel (expo|summit|show)|\bhoreca\b|cloud kitchen/.test(hay)) {
    return "hospitality";
  }
  if (/food|fmcg|beverage|culinary|annapoorna|aahhar|distributor/.test(hay)) {
    return "food-distribution";
  }
  if (/agri|commodity|farm|grain/.test(hay)) return "agri-supply-chain";
  if (/auto|aftermarket|spare|machine tool|automotive/.test(hay)) return "auto-aftermarket";
  if (/textile|apparel|garment|fashion|gartex/.test(hay)) return "textile-apparel";
  if (/packag|print|label|convert/.test(hay)) return "packaging-print";
  if (/\bd2c\b|brand commerce|retail summit|genz|storyboard/.test(hay)) return "d2c-brand";
  if (/furniture|interior|design|acetech|foaid/.test(hay)) return "design-furniture";
  if (/\bai\b|artificial intelligence|saas|tech summit|developer/.test(hay)) return "ai-tech";
  if (/startup|founder|tie |incubator|pitch/.test(hay)) return "startup";
  if (/cxo|cpo|cmo|ceo|leadership|procurement/.test(hay)) return "cxo-networking";
  return "trade-expo";
}

export function normalizeUrl(url: string | null | undefined, fallback: string): string {
  const raw = (url || fallback).trim();
  if (!raw) return fallback;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw.replace(/^\/+/, "")}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export { mergeUnique, normalizeTitle, normalizeUrlKey, isDuplicateEvent } from "@/lib/dedupe";

export function ensureHttpsFetchInit(): RequestInit {
  return {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  };
}
