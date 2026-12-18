// Pure matching / filtering logic. No React, no storage: safe to reuse on a
// server or inside a Supabase edge function later.

import type {
  AvailabilitySlot,
  Match,
  MatchFilters,
  MatchScore,
  Player,
  PlayerFilters,
  SkillLevel,
  SkillRequirement,
  TimeWindow,
} from "@/types";

const LEVEL_INDEX: Record<SkillLevel, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

/** Relative weights; they sum to 100 so the score reads as a percentage. */
export const SCORE_WEIGHTS = { sport: 40, skill: 25, time: 20, format: 15 } as const;

// ---------------------------------------------------------------------------
// Time helpers
// ---------------------------------------------------------------------------

export function matchStart(match: Match): Date {
  return new Date(match.startsAt);
}

export function matchEnd(match: Match): Date {
  return new Date(matchStart(match).getTime() + match.durationMin * 60_000);
}

export function isLive(match: Match, now: Date): boolean {
  return matchStart(match) <= now && now < matchEnd(match);
}

export function hasEnded(match: Match, now: Date): boolean {
  return matchEnd(match) <= now;
}

function sameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** [start, end) of the current or upcoming weekend, in local time. */
export function weekendRange(now: Date): [Date, Date] {
  const day = now.getDay(); // 0 Sun … 6 Sat
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (day === 0) start.setDate(start.getDate() - 1); // Sunday: weekend began yesterday
  else start.setDate(start.getDate() + (6 - day)); // otherwise: next Saturday (or today)
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return [start, end];
}

/** Which feed time windows a match falls into. */
export function matchTimeWindows(match: Match, now: Date): TimeWindow[] {
  const start = matchStart(match);
  const windows: TimeWindow[] = [];
  if (sameLocalDay(start, now)) windows.push("today");
  const [wkStart, wkEnd] = weekendRange(now);
  if (start >= wkStart && start < wkEnd) windows.push("weekend");
  if (match.flexible) windows.push("flexible");
  return windows;
}

/** Which availability slots a match's start time occupies. */
export function matchSlots(match: Match): AvailabilitySlot[] {
  const start = matchStart(match);
  const hour = start.getHours();
  const slots: AvailabilitySlot[] = [
    hour < 12 ? "mornings" : hour < 17 ? "daytime" : "evenings",
  ];
  const day = start.getDay();
  if (day === 0 || day === 6) slots.push("weekends");
  return slots;
}

// ---------------------------------------------------------------------------
// Spots & membership
// ---------------------------------------------------------------------------

export function openSpots(match: Match): number {
  return Math.max(0, match.totalSpots - match.participantIds.length);
}

export function isFull(match: Match): boolean {
  return openSpots(match) === 0;
}

export function isParticipant(match: Match, playerId: string): boolean {
  return match.participantIds.includes(playerId);
}

export function canJoin(match: Match, playerId: string, now: Date): boolean {
  return !isParticipant(match, playerId) && !isFull(match) && !hasEnded(match, now);
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

function skillFit(level: SkillLevel, wanted: SkillRequirement): number {
  if (wanted === "any") return 1;
  const gap = Math.abs(LEVEL_INDEX[level] - LEVEL_INDEX[wanted]);
  return gap === 0 ? 1 : gap === 1 ? 0.5 : 0;
}

function timeFit(player: Player, match: Match): number {
  const slots = matchSlots(match);
  const overlap = slots.some((s) => player.availability.includes(s));
  if (overlap) return 1;
  if (match.flexible) return 0.7;
  return 0.2;
}

function formatFit(player: Player, match: Match): number {
  return player.formats.includes(match.format) ? 1 : 0.4;
}

function scoreLabel(score: number): MatchScore["label"] {
  if (score >= 80) return "Great match";
  if (score >= 60) return "Good fit";
  if (score >= 40) return "Worth a look";
  return "Stretch";
}

/**
 * Deterministic 0–100 fit between a player and a match.
 * Same inputs always produce the same output (no clock, no randomness).
 *
 * - sport (40): does the player list this sport?
 * - skill (25): 1 step away = half credit, 2 steps = none, "any" = full
 * - time  (20): match start slot overlaps the player's availability;
 *               a flexible host earns partial credit
 * - format(15): preferred format = full, otherwise partial
 */
export function computeMatchScore(player: Player, match: Match): MatchScore {
  const parts = {
    sport: player.sports.includes(match.sport) ? 1 : 0,
    skill: skillFit(player.level, match.skill),
    time: timeFit(player, match),
    format: formatFit(player, match),
  };
  const breakdown = {
    sport: Math.round(parts.sport * SCORE_WEIGHTS.sport),
    skill: Math.round(parts.skill * SCORE_WEIGHTS.skill),
    time: Math.round(parts.time * SCORE_WEIGHTS.time),
    format: Math.round(parts.format * SCORE_WEIGHTS.format),
  };
  const score = breakdown.sport + breakdown.skill + breakdown.time + breakdown.format;
  return { score, label: scoreLabel(score), breakdown };
}

/** How well two players line up as partners (0–100). */
export function computePlayerFit(me: Player, other: Player): number {
  const shared = other.sports.filter((s) => me.sports.includes(s)).length;
  const sport = shared === 0 ? 0 : Math.min(1, shared / 2);
  const gap = Math.abs(LEVEL_INDEX[me.level] - LEVEL_INDEX[other.level]);
  const skill = gap === 0 ? 1 : gap === 1 ? 0.5 : 0;
  const time = other.availability.some((a) => me.availability.includes(a)) ? 1 : 0;
  const format = other.formats.some((f) => me.formats.includes(f)) ? 1 : 0.4;
  return Math.round(sport * 45 + skill * 25 + time * 20 + format * 10);
}

// ---------------------------------------------------------------------------
// Filtering & sorting
// ---------------------------------------------------------------------------

export const DEFAULT_MATCH_FILTERS: MatchFilters = {
  sport: "all",
  skill: "any",
  format: "all",
  time: "all",
  query: "",
  sort: "best",
  onlyOpen: false,
};

export const DEFAULT_PLAYER_FILTERS: PlayerFilters = {
  sport: "all",
  level: "all",
  availability: "all",
  query: "",
};

function matchesQuery(haystack: string[], query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return haystack.some((h) => h.toLowerCase().includes(q));
}

export function filterMatches(
  matches: Match[],
  filters: MatchFilters,
  now: Date,
): Match[] {
  return matches.filter((m) => {
    if (hasEnded(m, now)) return false;
    if (filters.sport !== "all" && m.sport !== filters.sport) return false;
    // "Any" shows everything; a specific level shows matches for that level
    // plus matches open to any level.
    if (filters.skill !== "any" && m.skill !== filters.skill && m.skill !== "any") return false;
    if (filters.format !== "all" && m.format !== filters.format) return false;
    if (filters.time !== "all" && !matchTimeWindows(m, now).includes(filters.time)) return false;
    if (filters.onlyOpen && isFull(m)) return false;
    return matchesQuery([m.venue, m.area, m.title], filters.query);
  });
}

export function sortMatches(
  matches: Match[],
  filters: Pick<MatchFilters, "sort">,
  player: Player,
): Match[] {
  const byStart = (a: Match, b: Match) =>
    matchStart(a).getTime() - matchStart(b).getTime();
  const copy = [...matches];
  switch (filters.sort) {
    case "soonest":
      return copy.sort(byStart);
    case "spots":
      return copy.sort((a, b) => openSpots(b) - openSpots(a) || byStart(a, b));
    case "best":
    default:
      return copy.sort(
        (a, b) =>
          computeMatchScore(player, b).score - computeMatchScore(player, a).score ||
          byStart(a, b),
      );
  }
}

export function filterPlayers(
  players: Player[],
  filters: PlayerFilters,
): Player[] {
  return players
    .filter((p) => {
      if (filters.sport !== "all" && !p.sports.includes(filters.sport)) return false;
      if (filters.level !== "all" && p.level !== filters.level) return false;
      if (filters.availability !== "all" && !p.availability.includes(filters.availability))
        return false;
      return matchesQuery([p.name, p.area, p.bio], filters.query);
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
