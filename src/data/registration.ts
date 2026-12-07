import type { NcrEvent, RegistrationInfo } from "@/lib/types";
import checks from "./registration.json";

/**
 * Registration status + price per event id.
 *
 * Written by `npm run check:registration` (keyword check of each event page)
 * and hand-edited for anything the script can't read. Entries with
 * method "manual" are never overwritten by the script.
 */
export const REGISTRATION = checks as Record<string, RegistrationInfo>;

export function withRegistration(events: NcrEvent[]): NcrEvent[] {
  return events.map((e) => {
    const info = REGISTRATION[e.id];
    return info ? { ...e, registration: info } : e;
  });
}

/** Closed if the page said so, or if a stated deadline has passed. */
export function registrationClosed(event: NcrEvent, today = new Date()): boolean {
  const r = event.registration;
  if (!r) return false;
  if (r.status === "closed") return true;
  if (r.deadline) {
    const iso = today.toISOString().slice(0, 10);
    return r.deadline < iso;
  }
  return false;
}
