#!/usr/bin/env node
/**
 * Checks each upcoming event's page for registration status and ticket price,
 * and writes the results to src/data/registration.json.
 *
 *   npm run check:registration                # local dev server, next 180 days
 *   npm run check:registration -- --base https://ncr-connect-lemon.vercel.app
 *   npm run check:registration -- --all      # re-check everything, not just stale entries
 *   npm run check:registration -- --only medical-fair-india-2027
 *   npm run check:registration -- --days 60
 *
 * It is a keyword check, not a browser: pages built in JavaScript, or behind
 * Instagram / LinkedIn / Facebook logins, come back "unknown". Fix those by
 * hand in registration.json with "method": "manual" — the script never
 * overwrites manual entries.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/data/registration.json");

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const BASE = opt("base", "http://127.0.0.1:3456").replace(/\/$/, "");
const DAYS = Number(opt("days", "180"));
const ONLY = opt("only", null);
const RECHECK_ALL = flag("all");
const STALE_AFTER_DAYS = 5;
const CONCURRENCY = 6;
const TIMEOUT_MS = 15000;

const todayIso = new Date().toISOString().slice(0, 10);
const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// ---------- page text ----------

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8377;|&#x20b9;/gi, "₹")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function snippet(text, index, length) {
  const start = Math.max(0, index - 50);
  const end = Math.min(text.length, index + length + 70);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

// ---------- status ----------

// Clear statements that registration is shut.
const CLOSED = [
  /registrations?\s+(?:are\s+|is\s+|has\s+been\s+|have\s+been\s+)?(?:now\s+)?closed/i,
  /no longer accepting (?:registrations|entries|bookings)/i,
  /registrations?\s+(?:has\s+|have\s+)?ended/i,
  /bookings?\s+(?:are\s+|is\s+)?closed/i,
];
// Often about one ticket tier or last year's edition — only counts when
// nothing on the page says registration is open.
const WEAK_CLOSED = [
  /\bsold\s*out\b/i,
  /tickets?\s+(?:are\s+)?(?:no longer|not)\s+available/i,
  /(?:this\s+)?event\s+(?:has\s+)?(?:ended|concluded|is over)/i,
];
const INVITE = [
  /invite[-\s]only/i,
  /by invitation only/i,
  /request (?:an\s+)?invite/i,
  /apply to attend/i,
];
const OPEN = [
  /register now/i,
  /register here/i,
  /registrations?\s+(?:are\s+|is\s+)?(?:now\s+)?open/i,
  /visitor registration/i,
  /delegate registration/i,
  /pre-?regist(?:er|ration)/i,
  /book (?:your\s+)?(?:tickets?|passes?|seats?|stall|now)/i,
  /buy (?:your\s+)?(?:tickets?|passes?)/i,
  /get (?:your\s+)?(?:tickets?|passes?)/i,
  /reserve your (?:spot|seat)/i,
  /grab your (?:pass|ticket|spot)/i,
];

function firstMatch(text, patterns) {
  for (const re of patterns) {
    const m = re.exec(text);
    if (m) return { index: m.index, length: m[0].length };
  }
  return null;
}

// ---------- deadline ----------

const MONTHS = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function findDeadline(text, eventStart) {
  const re =
    /(?:last date(?: to register| of registration| for registration)?|registration(?:s)? (?:closes?|deadline|ends?)(?: on)?|register (?:by|before))[^.]{0,30}?(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s*(\d{4})?/i;
  const m = re.exec(text);
  if (!m) return null;
  const day = Number(m[1]);
  const month = MONTHS[m[2].toLowerCase()];
  let year = m[3] ? Number(m[3]) : Number(eventStart.slice(0, 4));
  let iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  // A deadline can't be after the event; if no year was given, assume the year before.
  if (!m[3] && iso > eventStart) {
    year -= 1;
    iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  return iso;
}

// ---------- price ----------

const PRICE_CONTEXT =
  /ticket|pass|delegate|registration|register|fee|entry|price|early\s*bird|visitor|book|admission|conference|per person|\+\s*gst/i;
const FREE =
  /free (?:entry|registration|admission|for (?:trade )?visitors)|entry (?:is\s+)?free|registration (?:is\s+)?free|free of (?:cost|charge)|no (?:entry|registration) fee/i;

function formatInr(n) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function findPrice(text) {
  const amounts = [];
  const re = /(?:₹|\brs\.?|\binr)\s?(\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d{1,2})?(?:\s*\/-)?/gi;
  let m;
  while ((m = re.exec(text))) {
    const value = Number(m[1].replace(/,/g, ""));
    if (value < 50 || value > 500000) continue;
    const around = text.slice(Math.max(0, m.index - 80), m.index + 80);
    if (!PRICE_CONTEXT.test(around)) continue;
    // Skip prize money, stall rates, crores / lakhs talk.
    if (/prize|award|sq\.?\s*m|per sqm|stall|booth|crore|lakh|turnover|revenue|funding/i.test(around)) continue;
    amounts.push(value);
  }
  const free = FREE.exec(text);
  if (amounts.length === 0) return free ? "Free" : null;
  const lo = Math.min(...amounts);
  const hi = Math.max(...amounts);
  const range = lo === hi ? formatInr(lo) : `${formatInr(lo)} – ${formatInr(hi)}`;
  return free ? `Free visitor entry; paid passes ${range}` : range;
}

// ---------- one event ----------

const BLOCKED_HOSTS = /(^|\.)(instagram|facebook|linkedin|x|twitter)\.com$/i;

async function check(event) {
  const result = { status: "unknown", checkedAt: todayIso, method: "auto" };
  let host = "";
  try {
    host = new URL(event.url).hostname;
  } catch {
    return { ...result, evidence: "No usable event link." };
  }
  if (BLOCKED_HOSTS.test(host)) {
    return { ...result, evidence: `${host} needs a login — check by hand.` };
  }

  let html;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const res = await fetch(event.url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; NCR-Radar registration checker)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return { ...result, evidence: `Page returned HTTP ${res.status}.` };
    html = await res.text();
  } catch (e) {
    return { ...result, evidence: `Page could not be loaded (${e.name === "AbortError" ? "timeout" : e.message}).` };
  }

  const text = htmlToText(html);
  if (text.length < 200) {
    return { ...result, evidence: "Page is built in JavaScript — check by hand." };
  }

  const closed = firstMatch(text, CLOSED);
  const weakClosed = firstMatch(text, WEAK_CLOSED);
  const invite = firstMatch(text, INVITE);
  const open = firstMatch(text, OPEN);
  let hit = null;
  if (closed) {
    result.status = "closed";
    hit = closed;
  } else if (open) {
    result.status = "open";
    hit = open;
  } else if (invite) {
    result.status = "invite-only";
    hit = invite;
  } else if (weakClosed) {
    result.status = "closed";
    hit = weakClosed;
  }
  if (hit) {
    result.evidence = snippet(text, hit.index, hit.length);
    if (result.status === "open" && weakClosed) result.evidence += " (some passes show sold out)";
  } else {
    result.evidence = "No registration wording found on the page.";
  }

  const deadline = findDeadline(text, event.startDate);
  if (deadline) result.deadline = deadline;
  const price = findPrice(text);
  if (price) result.price = price;
  return result;
}

// ---------- main ----------

async function main() {
  const existing = JSON.parse(await readFile(OUT, "utf8").catch(() => "{}"));

  let data;
  try {
    const res = await fetch(`${BASE}/api/events`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (e) {
    console.error(`Could not load ${BASE}/api/events (${e.message}). Start the dev server with "npm run dev", or pass --base.`);
    process.exit(1);
  }

  const horizon = addDays(todayIso, DAYS);
  const staleBefore = addDays(todayIso, -STALE_AFTER_DAYS);
  const todo = data.events.filter((e) => {
    if (ONLY) return e.id === ONLY;
    if (e.endDate < todayIso || e.startDate > horizon) return false;
    const prev = existing[e.id];
    if (prev?.method === "manual") return false;
    if (!RECHECK_ALL && prev && prev.checkedAt >= staleBefore) return false;
    return true;
  });

  console.log(`Checking ${todo.length} event page(s)…`);
  const results = {};
  let next = 0;
  async function worker() {
    while (next < todo.length) {
      const event = todo[next++];
      results[event.id] = await check(event);
      const r = results[event.id];
      console.log(
        `${r.status.padEnd(11)} ${(r.price ?? "").padEnd(28).slice(0, 28)} ${event.startDate}  ${event.title.slice(0, 60)}`
      );
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const merged = { ...existing, ...results };
  // Drop entries for events that ended more than 30 days ago.
  const cutoff = addDays(todayIso, -30);
  const known = new Map(data.events.map((e) => [e.id, e]));
  for (const id of Object.keys(merged)) {
    const e = known.get(id);
    if (e && e.endDate < cutoff && merged[id].method !== "manual") delete merged[id];
  }
  const sorted = Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(OUT, `${JSON.stringify(sorted, null, 2)}\n`);

  const counts = Object.values(results).reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {});
  console.log(`\nWrote ${path.relative(ROOT, OUT)} —`, counts);
}

main();
