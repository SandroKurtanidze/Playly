import { QUICK_SPORTS, SPORT_META } from "@/data/catalog";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import type { Sport } from "@/types";

export function Hero({
  activeSport,
  onSport,
  onHost,
  openMatches,
  nearbyPlayers,
}: {
  activeSport: Sport | "all";
  onSport: (s: Sport | "all") => void;
  onHost: () => void;
  openMatches: number;
  nearbyPlayers: number;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-surface px-5 py-8 sm:px-10 sm:py-12">
      {/* Court-line backdrop */}
      <svg
        aria-hidden
        viewBox="0 0 400 200"
        className="pointer-events-none absolute -bottom-12 -right-28 hidden h-auto w-[480px] text-accent opacity-[0.09] md:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <rect x="20" y="20" width="360" height="160" rx="4" />
        <path d="M200 20v160M20 60h360M20 140h360M110 60v80M290 60v80" />
        <circle cx="200" cy="100" r="22" />
      </svg>

      <div className="relative max-w-2xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent-text">
          Find your crew. Play anything.
        </p>
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
          Find your sport partner in seconds.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
          Join pickup games near you or host your own. Filter by sport, level and time, then
          lock in a spot with one tap.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={onHost}>
            Host a match
          </Button>
          <p className="text-sm text-muted">
            <span className="font-bold text-fg tabular-nums">{openMatches}</span> games with open spots ·{" "}
            <span className="font-bold text-fg tabular-nums">{nearbyPlayers}</span> nearby players
          </p>
        </div>
      </div>

      <div className="no-scrollbar relative -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Quick sport filter">
        <Chip active={activeSport === "all"} onClick={() => onSport("all")}>
          All
        </Chip>
        {QUICK_SPORTS.map((s) => (
          <Chip key={s} active={activeSport === s} onClick={() => onSport(s)}>
            <span aria-hidden>{SPORT_META[s].emoji}</span>
            {SPORT_META[s].label}
          </Chip>
        ))}
      </div>
    </section>
  );
}
