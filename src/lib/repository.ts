// The data-access boundary. UI code only talks to `PlaylyRepository`.
// To move to Firebase or Supabase, implement this interface against the
// backend and swap the export in `getRepository()`; components stay as-is.

import type {
  Match,
  MatchComment,
  NewMatchInput,
  PartnerRequest,
  Player,
  PlaylySnapshot,
} from "@/types";

export interface PlaylyRepository {
  /** Load everything the app needs for the current user. */
  load(): Promise<PlaylySnapshot>;
  createMatch(input: NewMatchInput, hostId: string): Promise<Match>;
  deleteMatch(matchId: string): Promise<void>;
  /** Join (true) or leave (false). Returns the updated match. */
  setParticipation(matchId: string, playerId: string, joined: boolean): Promise<Match>;
  addComment(matchId: string, authorId: string, body: string): Promise<MatchComment>;
  setPartnerRequest(playerId: string, requested: boolean): Promise<PartnerRequest[]>;
  updateProfile(profile: Player): Promise<Player>;
  /** Restore demo data. */
  reset(): Promise<PlaylySnapshot>;
}

export class RepositoryError extends Error {}
