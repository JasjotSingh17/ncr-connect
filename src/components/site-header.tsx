import Link from "next/link";
import { Radar } from "lucide-react";

export function SiteHeader({ active }: { active: "dashboard" | "venues" | "sources" }) {
  return (
    <header className="border-b border-border/70 bg-card/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-ink text-paper shadow-sm">
            <span className="radar-sweep absolute inset-0 opacity-80" aria-hidden />
            <Radar className="relative h-5 w-5" strokeWidth={2.25} />
          </span>
          <span>
            <span className="font-display block text-xl leading-none tracking-tight text-ink sm:text-2xl">
              NCR Radar
            </span>
            <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              India B2B events for Darveo
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link
            href="/"
            className={`rounded-lg px-3 py-2 transition-colors ${
              active === "dashboard"
                ? "bg-ink text-paper"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/venues"
            className={`rounded-lg px-3 py-2 transition-colors ${
              active === "venues"
                ? "bg-ink text-paper"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Venues
          </Link>
          <Link
            href="/sources"
            className={`rounded-lg px-3 py-2 transition-colors ${
              active === "sources"
                ? "bg-ink text-paper"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Data sources
          </Link>
        </nav>
      </div>
    </header>
  );
}
