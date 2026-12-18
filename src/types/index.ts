// Core domain types for Playly. These are backend-agnostic: a Firebase or
// Supabase adapter only needs to return objects of these shapes.

export const SPORTS = [
  "tennis",
  "padel",
  "football",
  "basketball",
  "running",
  "gym",
  "cycling",
] as const;
export type Sport = (typeof SPORTS)[number];

export const SKILL_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

/** What a match asks for: a specific level, or open to anyone. */
export type SkillRequirement = SkillLevel | "any";

export const MATCH_FORMATS = ["1v1", "2v2", "squad", "solo"] as const;
export type MatchFormat = (typeof MATCH_FORMATS)[number];

/** Feed filter buckets for when a match happens. */
export const TIME_WINDOWS = ["today", "weekend", "flexible"] as const;
export type TimeWindow = (typeof TIME_WINDOWS)[number];

/** When a player usually likes to play. */
export const AVAILABILITY_SLOTS = ["mornings", "daytime", "evenings", "weekends"] as const;
export type AvailabilitySlot = (typeof AVAILABILITY_SLOTS)[number];

export interface Player {
  id: string;
  name: string;
  area: string;
  /** Rough distance from the current user, in km. */
  distanceKm: number;
  sports: Sport[];
  level: SkillLevel;
  availability: AvailabilitySlot[];
  formats: MatchFormat[];
  bio: string;
  /** Tailwind-independent hex used for the avatar disc. */
  avatarColor: string;
}

export interface Match {
  id: string;
  sport: Sport;
  title: string;
  format: MatchFormat;
  skill: SkillRequirement;
  /** ISO 8601 start time. */
  startsAt: string;
  durationMin: number;
  /** Host is open to moving the time. */
  flexible: boolean;
  venue: string;
  area: string;
  /** Total players including the host. */
  totalSpots: number;
  hostId: string;
  /** Player ids in the match, host included. */
  participantIds: string[];
  notes?: string;
  createdAt: string;
}

export interface MatchComment {
  id: string;
  matchId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface PartnerRequest {
  playerId: string;
  createdAt: string;
}

/** Everything the UI needs, as returned by a repository. */
export interface PlaylySnapshot {
  me: Player;
  players: Player[];
  matches: Match[];
  comments: MatchComment[];
  partnerRequests: PartnerRequest[];
}

/** Form payload for hosting a match. */
export interface NewMatchInput {
  sport: Sport;
  title: string;
  format: MatchFormat;
  skill: SkillRequirement;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
  durationMin: number;
  flexible: boolean;
  venue: string;
  area: string;
  totalSpots: number;
  notes?: string;
}

export type SortKey = "best" | "soonest" | "spots";

export interface MatchFilters {
  sport: Sport | "all";
  skill: SkillRequirement;
  format: MatchFormat | "all";
  time: TimeWindow | "all";
  query: string;
  sort: SortKey;
  onlyOpen: boolean;
}

export interface PlayerFilters {
  sport: Sport | "all";
  level: SkillLevel | "all";
  availability: AvailabilitySlot | "all";
  query: string;
}

export interface MatchScore {
  /** 0–100 */
  score: number;
  label: "Great match" | "Good fit" | "Worth a look" | "Stretch";
  breakdown: {
    sport: number;
    skill: number;
    time: number;
    format: number;
  };
}
