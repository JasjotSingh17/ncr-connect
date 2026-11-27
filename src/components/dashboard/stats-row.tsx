import { CalendarDays, Crosshair, Radio, Sparkles } from "lucide-react";

interface StatsRowProps {
  happening: number;
  upcoming: number;
  thisMonth: number;
  darveoFit: number;
}

const items = [
  {
    key: "happening",
    label: "Happening now",
    icon: Radio,
    accent: "text-saffron",
  },
  {
    key: "upcoming",
    label: "Upcoming",
    icon: CalendarDays,
    accent: "text-teal",
  },
  {
    key: "thisMonth",
    label: "This month",
    icon: Sparkles,
    accent: "text-ink",
  },
  {
    key: "darveoFit",
    label: "Darveo fit",
    icon: Crosshair,
    accent: "text-teal",
  },
] as const;

export function StatsRow(props: StatsRowProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item, i) => {
        const Icon = item.icon;
        const value = props[item.key];
        return (
          <div
            key={item.key}
            className={`animate-rise rounded-2xl border border-border/80 bg-card/80 p-4 shadow-sm backdrop-blur-sm`}
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {item.label}
              </p>
              <Icon className={`h-4 w-4 ${item.accent}`} />
            </div>
            <p className="font-display mt-2 text-3xl tabular-nums text-ink">{value}</p>
          </div>
        );
      })}
    </div>
  );
}
