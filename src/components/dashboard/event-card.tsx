"use client";

import { ExternalLink, MapPin, Building2, Ticket } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS } from "@/data/events";
import {
  daysUntil,
  formatDateRange,
  isHappeningNow,
  parseLocalDate,
  scoresDarveoFit,
} from "@/lib/events";
import { registrationClosed } from "@/data/registration";
import type { InterestStatus, NcrEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

const shortDate = (iso: string) => format(parseLocalDate(iso), "d MMM");

function RegistrationStrip({ event }: { event: NcrEvent }) {
  const r = event.registration;
  const closed = registrationClosed(event);
  const price = r?.price ?? event.cost;

  let label = "Registration not checked";
  let tone = "border-border bg-muted/50 text-muted-foreground";
  if (r) {
    if (closed) {
      label = r.status === "closed" ? "Registration closed" : "Registration deadline passed";
      tone = "border-destructive/30 bg-destructive/5 text-destructive";
    } else if (r.status === "open") {
      label = r.deadline ? `Registration open · until ${shortDate(r.deadline)}` : "Registration open";
      tone = "border-teal/40 bg-teal/10 text-teal";
    } else if (r.status === "invite-only") {
      label = "Invite-only / apply to attend";
      tone = "border-saffron/40 bg-saffron/10 text-saffron";
    } else {
      label = "Registration status unclear";
    }
  }

  return (
    <div
      className={cn(
        "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3 py-2 text-sm",
        tone
      )}
      title={r?.evidence}
    >
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Ticket className="h-3.5 w-3.5" />
        {label}
      </span>
      {price && <span className="text-foreground/85">{price}</span>}
      {r?.registerUrl && !closed && (
        <a
          href={r.registerUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
        >
          Register
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
      {r && (
        <span className="text-[11px] text-muted-foreground">
          {r.method === "manual" ? "verified" : "auto-checked"} {shortDate(r.checkedAt)}
        </span>
      )}
    </div>
  );
}

interface EventCardProps {
  event: NcrEvent;
  interest: InterestStatus;
  onInterestChange: (status: InterestStatus) => void;
}

export function EventCard({ event, interest, onInterestChange }: EventCardProps) {
  const happening = isHappeningNow(event);
  const until = daysUntil(event);
  const sample = event.sourceId === "sample";
  const fit = scoresDarveoFit(event);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {happening && (
              <span className="live-dot relative inline-flex items-center gap-1.5 rounded-full bg-saffron/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-saffron">
                <span className="relative h-1.5 w-1.5 rounded-full bg-saffron" />
                Live now
              </span>
            )}
            {!happening && until >= 0 && until <= 7 && (
              <Badge variant="secondary" className="text-[11px]">
                In {until === 0 ? "0" : until} day{until === 1 ? "" : "s"}
              </Badge>
            )}
            {until < 0 && (
              <Badge variant="outline" className="text-[11px] text-muted-foreground">
                Past
              </Badge>
            )}
            <Badge className="bg-ink text-paper hover:bg-ink text-[11px]">
              {CATEGORY_LABELS[event.category]}
            </Badge>
            {fit && (
              <Badge
                variant="outline"
                className="border-teal/40 bg-teal/10 text-[11px] text-teal"
              >
                Darveo fit
              </Badge>
            )}
            {sample && (
              <Badge variant="outline" className="text-[11px] text-muted-foreground">
                Sample pattern
              </Badge>
            )}
          </div>
          <h3 className="font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl">
            {event.title}
          </h3>
          {event.subtitle && (
            <p className="text-sm text-muted-foreground">{event.subtitle}</p>
          )}
        </div>
        <div className="rounded-xl bg-muted/70 px-3 py-2 text-right">
          <p className="text-sm font-semibold text-ink">{formatDateRange(event)}</p>
          {event.startTime && (
            <p className="text-xs text-muted-foreground">{event.startTime}</p>
          )}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-foreground/80">{event.description}</p>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {event.venue}
          {event.area ? ` · ${event.area}` : ""} · {event.city}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5" />
          {event.organizer}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-teal/30 bg-teal/[0.06] px-3 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">
          Why it matters
        </p>
        <p className="mt-1 text-sm leading-relaxed text-foreground/85">{event.whyRelevant}</p>
      </div>

      <RegistrationStrip event={event} />

      <div className="mt-3 flex flex-wrap gap-1.5">
        {event.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["interested", "Interested"],
              ["going", "Going"],
              ["skipped", "Skip"],
            ] as const
          ).map(([status, label]) => {
            const active = interest === status;
            return (
              <Button
                key={status}
                size="sm"
                variant={active ? "default" : "outline"}
                className={
                  active
                    ? status === "skipped"
                      ? "bg-muted text-foreground hover:bg-muted"
                      : status === "going"
                        ? "bg-saffron text-accent-foreground hover:bg-saffron/90"
                        : "bg-teal text-paper hover:bg-teal/90"
                    : ""
                }
                onClick={() => onInterestChange(active ? "none" : status)}
              >
                {label}
              </Button>
            );
          })}
        </div>
        <a
          href={event.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Open event
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
