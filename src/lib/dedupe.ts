import type { NcrEvent } from "@/lib/types";

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\b(19|20)\d{2}\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeUrlKey(url: string): string {
  try {
    const withProto = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const u = new URL(withProto);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    const path = u.pathname.replace(/\/+$/, "").toLowerCase();
    return `${host}${path}`;
  } catch {
    return url
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/\/+$/, "")
      .toLowerCase()
      .split("?")[0];
  }
}

function datesOverlap(
  a: Pick<NcrEvent, "startDate" | "endDate">,
  b: Pick<NcrEvent, "startDate" | "endDate">
): boolean {
  const aStart = a.startDate;
  const aEnd = a.endDate || a.startDate;
  const bStart = b.startDate;
  const bEnd = b.endDate || b.startDate;
  return aStart <= bEnd && bStart <= aEnd;
}

function titlesMatch(a: string, b: string): boolean {
  const na = normalizeTitle(a);
  const nb = normalizeTitle(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;

  const ta = new Set(na.split(" ").filter((t) => t.length > 2));
  const tb = new Set(nb.split(" ").filter((t) => t.length > 2));
  if (ta.size === 0 || tb.size === 0) return false;
  let overlap = 0;
  for (const t of ta) if (tb.has(t)) overlap += 1;
  const minSize = Math.min(ta.size, tb.size);
  return overlap >= Math.max(2, Math.ceil(minSize * 0.7));
}

export function isDuplicateEvent(
  a: Pick<NcrEvent, "title" | "url" | "startDate" | "endDate">,
  b: Pick<NcrEvent, "title" | "url" | "startDate" | "endDate">
): boolean {
  const sameOrOverlap =
    a.startDate === b.startDate || datesOverlap(a, b);
  if (!sameOrOverlap) return false;

  if (normalizeUrlKey(a.url) && normalizeUrlKey(a.url) === normalizeUrlKey(b.url)) {
    return true;
  }
  return titlesMatch(a.title, b.title);
}

export function findDuplicate(
  event: Pick<NcrEvent, "title" | "url" | "startDate" | "endDate">,
  existing: Array<Pick<NcrEvent, "title" | "url" | "startDate" | "endDate">>
): number {
  return existing.findIndex((e) => isDuplicateEvent(event, e));
}

/** Merge incoming into base, skipping fuzzy duplicates. */
export function mergeUnique(base: NcrEvent[], incoming: NcrEvent[]): NcrEvent[] {
  const out = [...base];
  for (const event of incoming) {
    if (findDuplicate(event, out) >= 0) continue;
    out.push(event);
  }
  return out;
}

export function partitionNewEvents(
  existing: NcrEvent[],
  candidates: NcrEvent[]
): { added: NcrEvent[]; skippedDuplicates: NcrEvent[] } {
  const added: NcrEvent[] = [];
  const skippedDuplicates: NcrEvent[] = [];
  const pool = [...existing];

  for (const event of candidates) {
    if (findDuplicate(event, pool) >= 0) {
      skippedDuplicates.push(event);
      continue;
    }
    added.push(event);
    pool.push(event);
  }

  return { added, skippedDuplicates };
}
