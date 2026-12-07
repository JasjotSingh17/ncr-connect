"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CATEGORY_LABELS, CITY_OPTIONS } from "@/data/events";
import { NCR_VENUES } from "@/data/venues";
import { normalizeUrl, slugify } from "@/lib/live-feeds/shared";
import type { EventCategory, EventCity, NcrEvent, RegistrationStatus } from "@/lib/types";

const OTHER_VENUE = "__other";

interface Draft {
  title: string;
  category: EventCategory;
  startDate: string;
  endDate: string;
  startTime: string;
  venueId: string;
  venue: string;
  area: string;
  city: EventCity;
  url: string;
  organizer: string;
  description: string;
  whyRelevant: string;
  registration: RegistrationStatus;
  price: string;
}

const EMPTY: Draft = {
  title: "",
  category: "trade-expo",
  startDate: "",
  endDate: "",
  startTime: "",
  venueId: OTHER_VENUE,
  venue: "",
  area: "",
  city: "New Delhi",
  url: "",
  organizer: "",
  description: "",
  whyRelevant: "",
  registration: "unknown",
  price: "",
};

interface AddEventSheetProps {
  /** Returns an error message (e.g. duplicate) or null when the event was added. */
  onAdd: (event: NcrEvent) => string | null;
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-foreground/85">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
    </label>
  );
}

const textareaClass =
  "flex min-h-[72px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export function AddEventSheet({ onAdd }: AddEventSheetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const pickVenue = (venueId: string) => {
    const venue = NCR_VENUES.find((v) => v.id === venueId);
    setDraft((d) =>
      venue
        ? { ...d, venueId, venue: venue.name, area: venue.area, city: venue.city }
        : { ...d, venueId, venue: "", area: "" }
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const endDate = draft.endDate || draft.startDate;
    if (endDate < draft.startDate) {
      setError("End date is before start date.");
      return;
    }
    const event: NcrEvent = {
      id: `manual-${slugify(`${draft.title}-${draft.startDate}`)}`,
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      startDate: draft.startDate,
      endDate,
      startTime: draft.startTime.trim() || undefined,
      venue: draft.venue.trim(),
      city: draft.city,
      area: draft.area.trim() || undefined,
      url: normalizeUrl(draft.url, draft.url),
      organizer: draft.organizer.trim(),
      sourceId: "manual",
      tags: ["manual"],
      whyRelevant:
        draft.whyRelevant.trim() || "Added by hand — note why Darveo should be in this room.",
      audience: "Varies by organiser",
      cost: draft.price.trim() || undefined,
      registration:
        draft.registration !== "unknown" || draft.price.trim()
          ? {
              status: draft.registration,
              price: draft.price.trim() || undefined,
              checkedAt: new Date().toISOString().slice(0, 10),
              method: "manual",
            }
          : undefined,
    };
    const problem = onAdd(event);
    if (problem) {
      setError(problem);
      return;
    }
    setDraft(EMPTY);
    setError(null);
    setOpen(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <SheetTrigger asChild>
        <Button type="button" size="sm" className="h-8 gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          Add event
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl text-ink">Add an event</SheetTitle>
          <SheetDescription>
            Found something on a venue calendar, Instagram or LinkedIn? Add it here. It is
            saved in this browser — use Download CSV to share it with the team.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Title">
            <Input
              required
              value={draft.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Pet Fed Delhi 2026"
            />
          </Field>

          <Field label="Category">
            <Select
              value={draft.category}
              onValueChange={(v) => set("category", v as EventCategory)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date">
              <Input
                required
                type="date"
                value={draft.startDate}
                onChange={(e) => set("startDate", e.target.value)}
              />
            </Field>
            <Field label="End date" hint="Blank = one-day event">
              <Input
                type="date"
                value={draft.endDate}
                min={draft.startDate || undefined}
                onChange={(e) => set("endDate", e.target.value)}
              />
            </Field>
          </div>

          <Field label="Time (optional)">
            <Input
              value={draft.startTime}
              onChange={(e) => set("startTime", e.target.value)}
              placeholder="11:00 AM – 9:00 PM"
            />
          </Field>

          <Field label="Venue">
            <Select value={draft.venueId} onValueChange={pickVenue}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NCR_VENUES.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name}
                  </SelectItem>
                ))}
                <SelectItem value={OTHER_VENUE}>Other venue…</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          {draft.venueId === OTHER_VENUE && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Venue name">
                <Input
                  required
                  value={draft.venue}
                  onChange={(e) => set("venue", e.target.value)}
                  placeholder="JW Marriott Aerocity"
                />
              </Field>
              <Field label="City">
                <Select value={draft.city} onValueChange={(v) => set("city", v as EventCity)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CITY_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          )}

          <Field label="Event link">
            <Input
              required
              value={draft.url}
              onChange={(e) => set("url", e.target.value)}
              placeholder="https://… (organiser page, Instagram or LinkedIn post)"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Registration">
              <Select
                value={draft.registration}
                onValueChange={(v) => set("registration", v as RegistrationStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unknown">Not checked</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="invite-only">Invite-only</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Price (optional)">
              <Input
                value={draft.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="Free / ₹1,500 delegate"
              />
            </Field>
          </div>

          <Field label="Organiser">
            <Input
              required
              value={draft.organizer}
              onChange={(e) => set("organizer", e.target.value)}
            />
          </Field>

          <Field label="What is it?">
            <textarea
              required
              className={textareaClass}
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Who exhibits, roughly how many brands, who attends"
            />
          </Field>

          <Field label="Why Darveo should go (optional)">
            <textarea
              className={textareaClass}
              value={draft.whyRelevant}
              onChange={(e) => set("whyRelevant", e.target.value)}
              placeholder="e.g. 100+ D2C pet brands staffing their own booths"
            />
          </Field>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full">
            Add to radar
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
