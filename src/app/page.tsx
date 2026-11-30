import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <div className="min-h-screen font-sans-ui">
      <SiteHeader active="dashboard" />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="relative mb-8 overflow-hidden rounded-3xl border border-border/70 bg-ink text-paper shadow-sm">
          <div className="radar-grid absolute inset-0 opacity-[0.12]" aria-hidden />
          <div className="radar-sweep absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-60" aria-hidden />
          <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div className="animate-rise space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron">
                India · B2B networking radar
              </p>
              <h1 className="font-display text-3xl leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem]">
                Know which rooms to walk into — before the week fills up.
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-paper/75 sm:text-base">
                Track design festivals, CXO summits, logistics & warehousing expos, food
                distributor fairs, and AI-startup rooms across Delhi NCR, Mumbai, Pune,
                Bengaluru and Kolkata — then mark Going / Interested so Darveo BD stays
                ahead.
              </p>
            </div>
            <div className="animate-rise-delay-1 rounded-2xl border border-paper/15 bg-paper/5 p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-saffron">
                How data gets in
              </p>
              <p className="mt-2 text-sm leading-relaxed text-paper/80">
                Today: curated official calendars (ITPO, LogiMAT, AAHAR, IndusFood,
                venue calendars). Full playbook on Data sources.
              </p>
              <Link
                href="/sources"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-saffron hover:underline"
              >
                See where events come from
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <DashboardClient />
      </main>
    </div>
  );
}
