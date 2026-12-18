"use client";

import { AVAILABILITY_LABEL, LEVEL_LABEL, SPORT_META } from "@/data/catalog";
import { Chip } from "@/components/ui/Chip";
import { inputClass, Select } from "@/components/ui/Field";
import { PlayerCard } from "@/components/players/PlayerCard";
import { usePersistentState } from "@/hooks/usePersistentState";
import { cn } from "@/lib/cn";
import { computePlayerFit, DEFAULT_PLAYER_FILTERS, filterPlayers } from "@/lib/matching";
import { AVAILABILITY_SLOTS, SKILL_LEVELS, SPORTS, type PartnerRequest, type Player, type PlayerFilters } from "@/types";

export function PlayerDirectory({
  me,
  players,
  partnerRequests,
  onToggleRequest,
}: {
  me: Player;
  players: Player[];
  partnerRequests: PartnerRequest[];
  onToggleRequest: (player: Player) => void;
}) {
  const [filters, setFilters] = usePersistentState<PlayerFilters>("playly:player-filters", DEFAULT_PLAYER_FILTERS);
  const set = <K extends keyof PlayerFilters>(k: K, v: PlayerFilters[K]) => setFilters({ ...filters, [k]: v });
  const results = filterPlayers(players, filters);
  const requested = new Set(partnerRequests.map((r) => r.playerId));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent-text">Partner directory</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Nearby players</h1>
        <p className="mt-2 text-muted">
          People around you who are up for a game. Sorted by distance
          {requested.size > 0 && (
            <>
              {" "}· <span className="font-semibold text-fg">{requested.size}</span> request{requested.size === 1 ? "" : "s"} sent
            </>
          )}
          .
        </p>
      </div>

      <section aria-label="Player filters" className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set("query", e.target.value)}
            placeholder="Search name, area or bio"
            aria-label="Search players"
            className={cn(inputClass, "sm:flex-1")}
          />
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <Select aria-label="Level" value={filters.level} onChange={(e) => set("level", e.target.value as PlayerFilters["level"])} className="sm:w-40">
              <option value="all">Any level</option>
              {SKILL_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {LEVEL_LABEL[l]}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Availability"
              value={filters.availability}
              onChange={(e) => set("availability", e.target.value as PlayerFilters["availability"])}
              className="sm:w-40"
            >
              <option value="all">Any time</option>
              {AVAILABILITY_SLOTS.map((a) => (
                <option key={a} value={a}>
                  {AVAILABILITY_LABEL[a]}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div role="group" aria-label="Sport" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip size="sm" active={filters.sport === "all"} onClick={() => set("sport", "all")}>
            All sports
          </Chip>
          {SPORTS.map((s) => (
            <Chip key={s} size="sm" active={filters.sport === s} onClick={() => set("sport", s)}>
              <span aria-hidden>{SPORT_META[s].emoji}</span>
              {SPORT_META[s].label}
            </Chip>
          ))}
        </div>
      </section>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line px-6 py-12 text-center">
          <p className="font-bold">No players match those filters.</p>
          <button type="button" onClick={() => setFilters(DEFAULT_PLAYER_FILTERS)} className="mt-2 text-sm font-semibold text-accent-text hover:underline">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <PlayerCard
              key={p.id}
              player={p}
              fit={computePlayerFit(me, p)}
              requested={requested.has(p.id)}
              onRequest={() => onToggleRequest(p)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
