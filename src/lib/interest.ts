"use client";

import type { InterestStatus } from "@/lib/types";

const STORAGE_KEY = "ncr-radar-interest-v1";

export type InterestMap = Record<string, InterestStatus>;

export function loadInterest(): InterestMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as InterestMap;
  } catch {
    return {};
  }
}

export function saveInterest(map: InterestMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function setInterestStatus(
  map: InterestMap,
  eventId: string,
  status: InterestStatus
): InterestMap {
  const next = { ...map };
  if (status === "none") {
    delete next[eventId];
  } else {
    next[eventId] = status;
  }
  saveInterest(next);
  return next;
}
