"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORY_LABELS, CITY_OPTIONS } from "@/data/events";
import type { EventCategory, EventCity, InterestStatus } from "@/lib/types";

export interface FiltersState {
  query: string;
  category: EventCategory | "all";
  city: EventCity | "all";
  timeframe: "upcoming" | "past" | "all";
  interest: InterestStatus | "all";
  darveoFitOnly: boolean;
}

interface FiltersBarProps {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
}

export function FiltersBar({ value, onChange }: FiltersBarProps) {
  const set = <K extends keyof FiltersState>(key: K, v: FiltersState[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="rounded-2xl border border-border/80 bg-card/85 p-4 shadow-sm backdrop-blur-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <div className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={value.query}
            onChange={(e) => set("query", e.target.value)}
            placeholder="Search title, venue, tags…"
            className="pl-9"
            aria-label="Search events"
          />
        </div>

        <Select
          value={value.category}
          onValueChange={(v) => set("category", v as FiltersState["category"])}
        >
          <SelectTrigger aria-label="Category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
              <SelectItem key={id} value={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={value.city}
          onValueChange={(v) => set("city", v as FiltersState["city"])}
        >
          <SelectTrigger aria-label="City">
            <SelectValue placeholder="City" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All NCR cities</SelectItem>
            {CITY_OPTIONS.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={value.timeframe}
          onValueChange={(v) => set("timeframe", v as FiltersState["timeframe"])}
        >
          <SelectTrigger aria-label="Timeframe">
            <SelectValue placeholder="When" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="past">Past / missed</SelectItem>
            <SelectItem value="all">All dates</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={value.interest}
          onValueChange={(v) => set("interest", v as FiltersState["interest"])}
        >
          <SelectTrigger aria-label="My interest">
            <SelectValue placeholder="Interest" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any interest</SelectItem>
            <SelectItem value="interested">Interested</SelectItem>
            <SelectItem value="going">Going</SelectItem>
            <SelectItem value="skipped">Skipped</SelectItem>
            <SelectItem value="none">Not marked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-foreground/85">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-border accent-[hsl(var(--teal))]"
          checked={value.darveoFitOnly}
          onChange={(e) => set("darveoFitOnly", e.target.checked)}
        />
        Show only events tagged as a strong Darveo / AI-agentic networking fit
      </label>
    </div>
  );
}
