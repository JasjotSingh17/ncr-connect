import { SiteHeader } from "@/components/site-header";
import { VenuesClient } from "@/components/venues/venues-client";

export default function VenuesPage() {
  return (
    <div className="min-h-screen font-sans-ui">
      <SiteHeader active="venues" />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="mb-8 max-w-3xl animate-rise">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
            Venue sweep
          </p>
          <h1 className="font-display mt-2 text-3xl tracking-tight text-ink sm:text-4xl">
            Watch the places, not just the feeds
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Most NCR expos, summits and brand festivals happen at a handful of venues. Once a
            week, open each venue&apos;s calendar and social searches below, compare against
            what&apos;s already on the radar, and add anything missing with{" "}
            <strong className="text-ink">Add event</strong> on the dashboard. Consumer shows
            count too — a festival with 100+ D2C brand booths (like Pet Fed) is a sales floor.
          </p>
        </section>
        <VenuesClient />
      </main>
    </div>
  );
}
