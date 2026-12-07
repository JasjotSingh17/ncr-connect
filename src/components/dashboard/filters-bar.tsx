"use client";

import { useMemo, useRef, useState } from "react";
import { CalendarIcon, Download, Search, Upload, X } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORY_LABELS, CITY_OPTIONS } from "@/data/events";
import {
  filterEvents,
  parseLocalDate,
  startOfToday,
  toIsoDate,
} from "@/lib/events";
import type { InterestMap } from "@/lib/interest";
import type { EventCategory, EventCity, InterestStatus, NcrEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface FiltersState {
  query: string;
  category: EventCategory | "all";
  city: EventCity | "all";
  dateFrom?: string;
  dateTo?: string;
  interest: InterestStatus | "all";
  darveoFitOnly: boolean;
  hideRegistrationClosed: boolean;
}

export function defaultDateFrom(): string {
  return toIsoDate(startOfToday());
}

export interface CsvImportStatus {
  message: string;
  localCount: number;
}

interface FiltersBarProps {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
  events?: NcrEvent[];
  interest?: InterestMap;
  onCsvFile?: (file: File) => void;
  csvStatus?: CsvImportStatus | null;
  onClearLocalImports?: () => void;
  onDownloadLocalImports?: () => void;
  csvBusy?: boolean;
  /** Extra controls rendered at the start of the import row (e.g. Add event). */
  actions?: React.ReactNode;
}

function rangeFromFilters(dateFrom?: string, dateTo?: string): DateRange | undefined {
  if (!dateFrom && !dateTo) return undefined;
  return {
    from: dateFrom ? parseLocalDate(dateFrom) : undefined,
    to: dateTo ? parseLocalDate(dateTo) : undefined,
  };
}

function formatRangeLabel(dateFrom?: string, dateTo?: string): string {
  if (!dateFrom && !dateTo) return "All dates";
  if (dateFrom && !dateTo) {
    const from = parseLocalDate(dateFrom);
    if (dateFrom === toIsoDate(startOfToday())) return "From today";
    return `From ${format(from, "d MMM yyyy")}`;
  }
  if (!dateFrom && dateTo) {
    return `Until ${format(parseLocalDate(dateTo), "d MMM yyyy")}`;
  }
  const from = parseLocalDate(dateFrom!);
  const to = parseLocalDate(dateTo!);
  if (dateFrom === dateTo) return format(from, "d MMM yyyy");
  return `${format(from, "d MMM")} – ${format(to, "d MMM yyyy")}`;
}

export function FiltersBar({
  value,
  onChange,
  events = [],
  interest = {},
  onCsvFile,
  csvStatus,
  onClearLocalImports,
  onDownloadLocalImports,
  csvBusy,
  actions,
}: FiltersBarProps) {
  const set = <K extends keyof FiltersState>(key: K, v: FiltersState[K]) =>
    onChange({ ...value, [key]: v });

  const [open, setOpen] = useState(false);
  const [draftRange, setDraftRange] = useState<DateRange | undefined>(() =>
    rangeFromFilters(value.dateFrom, value.dateTo)
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const draftFrom = draftRange?.from ? toIsoDate(draftRange.from) : undefined;
  const draftTo = draftRange?.to ? toIsoDate(draftRange.to) : undefined;

  const draftEventCount = useMemo(
    () =>
      filterEvents(
        events,
        { ...value, dateFrom: draftFrom, dateTo: draftTo },
        interest
      ).length,
    [events, value, draftFrom, draftTo, interest]
  );

  const isDraftDefault =
    draftFrom === defaultDateFrom() && draftTo === undefined;

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDraftRange(rangeFromFilters(value.dateFrom, value.dateTo));
    }
    setOpen(next);
  };

  const applyDone = () => {
    onChange({
      ...value,
      dateFrom: draftFrom,
      dateTo: draftTo,
    });
    setOpen(false);
  };

  const clearToDefault = () => {
    const from = defaultDateFrom();
    setDraftRange({ from: parseLocalDate(from), to: undefined });
    onChange({
      ...value,
      dateFrom: from,
      dateTo: undefined,
    });
    setOpen(false);
  };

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
            <SelectItem value="all">All cities</SelectItem>
            {CITY_OPTIONS.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-9 w-full justify-start gap-2 px-3 font-normal",
                !value.dateFrom && !value.dateTo && "text-muted-foreground"
              )}
              aria-label="Date range"
            >
              <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate">
                {formatRangeLabel(value.dateFrom, value.dateTo)}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              numberOfMonths={1}
              defaultMonth={draftRange?.from ?? startOfToday()}
              selected={draftRange}
              onSelect={setDraftRange}
            />
            <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Click start, then end date
                </p>
                <p className="text-xs font-medium text-foreground">
                  {draftEventCount} {draftEventCount === 1 ? "event" : "events"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 px-2 text-xs"
                  onClick={clearToDefault}
                  disabled={isDraftDefault}
                >
                  <X className="h-3 w-3" />
                  Reset
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="h-7 px-3 text-xs"
                  onClick={applyDone}
                >
                  Done
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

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

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground/85">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-[hsl(var(--teal))]"
              checked={value.darveoFitOnly}
              onChange={(e) => set("darveoFitOnly", e.target.checked)}
            />
            Show only events tagged as a strong Darveo / AI-agentic networking fit
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground/85">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-[hsl(var(--teal))]"
              checked={value.hideRegistrationClosed}
              onChange={(e) => set("hideRegistrationClosed", e.target.checked)}
            />
            Hide events whose registration is closed
          </label>
        </div>

        {onCsvFile && (
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              aria-label="Upload Meta AI CSV"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onCsvFile(file);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5"
              disabled={csvBusy}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload CSV
            </Button>
            {csvStatus && csvStatus.localCount > 0 && onDownloadLocalImports && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5"
                onClick={onDownloadLocalImports}
                title="Commit this file to src/data/imports/ so the whole team sees these events"
              >
                <Download className="h-3.5 w-3.5" />
                Download CSV ({csvStatus.localCount})
              </Button>
            )}
            {csvStatus && csvStatus.localCount > 0 && onClearLocalImports && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                onClick={onClearLocalImports}
              >
                Clear browser imports
              </Button>
            )}
          </div>
        )}
      </div>

      {csvStatus?.message && (
        <p className="mt-2 text-xs text-muted-foreground">{csvStatus.message}</p>
      )}
    </div>
  );
}
