import Link from "next/link";
import { ExternalLink, Layers3, Plug, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { EVENT_SOURCES } from "@/data/sources";
import { Badge } from "@/components/ui/badge";

const KIND_LABEL: Record<string, string> = {
  curated: "Curated",
  "official-site": "Official site",
  aggregator: "Aggregator",
  api: "API",
  manual: "Manual sweep",
};

export default function SourcesPage() {
  return (
    <div className="min-h-screen font-sans-ui">
      <SiteHeader active="sources" />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="mb-8 max-w-3xl animate-rise">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
            Build plan
          </p>
          <h1 className="font-display mt-2 text-3xl tracking-tight text-ink sm:text-4xl">
            Where India B2B event intel actually comes from
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            There is no single feed for the mix you care about — design festivals, CXO
            summits, logistics expos, food-distribution fairs, and AI/startup rooms across
            major cities. The durable approach is a curated core, official venue calendars,
            plus free live APIs (IndianEvents.org and Tradefest) that auto-merge into the
            dashboard. Meta AI chat can surface leads but cannot feed the app directly.
          </p>
        </section>

        <section className="mb-10 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Layer 1 — Official calendars",
              body: "FOAID, ITPO, AAHAR, LogiMAT, India Warehousing Show, IndusFood, Annapoorna/Anuga, BIEC & NESCO calendars. Highest trust for B2B dates.",
            },
            {
              icon: Layers3,
              title: "Layer 2 — Aggregators",
              body: "AllEvents.in and Meetup catch chapter nights and mixers that never hit expo calendars. Good for mid-week options. AllEvents bulk API is paid — optional.",
            },
            {
              icon: Plug,
              title: "Layer 3 — Live APIs + CSV",
              body: "IndianEvents + Tradefest auto-pull (free). Upload Meta AI CSVs on the dashboard (deduped). Drop shared CSVs in src/data/imports/ for teammate-visible deploys.",
            },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="animate-rise rounded-2xl border border-border/80 bg-card/85 p-5 shadow-sm"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <Icon className="h-5 w-5 text-saffron" />
                <h2 className="font-display mt-3 text-xl text-ink">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            );
          })}
        </section>

        <section className="mb-10 rounded-2xl border border-border/80 bg-card/85 p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-2xl text-ink">Recommended build path</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-foreground/85">
            <li>
              <strong className="text-ink">1. Curated seed (done).</strong> Hand-pick
              high-signal NCR events with a “why Darveo” note — FOAID, ET CPO, TiEcon,
              Acetech, Automation Expo, INDEXPLUS.
            </li>
            <li>
              <strong className="text-ink">2. Weekly venue sweep (done).</strong> The{" "}
              <Link href="/venues" className="text-teal hover:underline">
                Venues
              </Link>{" "}
              page lists the eight NCR venues with their calendars and Instagram / LinkedIn
              searches. Live feeds also keep any listing held at those venues, B2B-looking
              or not.
            </li>
            <li>
              <strong className="text-ink">3. Free live auto-pull (done).</strong>{" "}
              IndianEvents + Tradefest merge into the dashboard with city and B2B filters.
              Optional: add DELHI2GO_API_KEY or a paid AllEvents key later for more volume.
            </li>
            <li>
              <strong className="text-ink">4. Meta AI CSV upload (done).</strong> Ask Meta
              AI for the fixed-column CSV, then use Upload CSV on the dashboard. Duplicates
              of curated/live events are skipped automatically.
            </li>
            <li>
              <strong className="text-ink">5. Alerts.</strong> Email or Slack digest for
              “happening this week” + new Darveo-fit tags once the feed is stable.
            </li>
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            LinkedIn Events and private PDF agendas (like the ET CPO deck you attached)
            will stay partly manual — those rooms rarely publish clean public APIs.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl text-ink">Source directory</h2>
            <Link href="/" className="text-sm font-medium text-teal hover:underline">
              Back to dashboard
            </Link>
          </div>
          <div className="grid gap-3">
            {EVENT_SOURCES.map((source) => (
              <article
                key={source.id}
                className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl text-ink">{source.name}</h3>
                      <Badge variant="secondary">{KIND_LABEL[source.kind]}</Badge>
                      <Badge variant="outline" className="capitalize">
                        {source.reliability} trust
                      </Badge>
                      <Badge variant="outline">{source.free ? "Free" : "Paid / key"}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{source.coverage}</p>
                  </div>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline"
                  >
                    Open
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                  <span className="font-semibold text-ink">How to use: </span>
                  {source.howToUse}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
