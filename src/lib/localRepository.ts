import { buildSeedSnapshot } from "@/data/seed";
import { canJoin, isParticipant } from "@/lib/matching";
import { RepositoryError, type PlaylyRepository } from "@/lib/repository";
import { toLocalDate } from "@/lib/validation";
import type { Match, MatchComment, PlaylySnapshot } from "@/types";

const STORAGE_KEY = "playly:data:v1";

function uid(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function isSnapshot(value: unknown): value is PlaylySnapshot {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.me === "object" &&
    Array.isArray(v.players) &&
    Array.isArray(v.matches) &&
    Array.isArray(v.comments) &&
    Array.isArray(v.partnerRequests)
  );
}

/** Browser-only repository that persists a single snapshot in localStorage. */
export class LocalStorageRepository implements PlaylyRepository {
  private read(): PlaylySnapshot {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isSnapshot(parsed)) return parsed;
      }
    } catch {
      // Corrupt or unavailable storage: fall through to fresh seed data.
    }
    const seeded = buildSeedSnapshot(new Date());
    this.write(seeded);
    return seeded;
  }

  private write(snapshot: PlaylySnapshot): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Storage full or blocked (private mode). The session still works in memory.
    }
  }

  private update<T>(fn: (s: PlaylySnapshot) => T): T {
    const snapshot = this.read();
    const result = fn(snapshot);
    this.write(snapshot);
    return result;
  }

  async load(): Promise<PlaylySnapshot> {
    return this.read();
  }

  async createMatch(input: Parameters<PlaylyRepository["createMatch"]>[0], hostId: string) {
    const start = toLocalDate(input.date, input.time);
    if (!start) throw new RepositoryError("Invalid date or time.");
    const match: Match = {
      id: uid("m"),
      sport: input.sport,
      title: input.title.trim(),
      format: input.format,
      skill: input.skill,
      startsAt: start.toISOString(),
      durationMin: input.durationMin,
      flexible: input.flexible,
      venue: input.venue.trim(),
      area: input.area.trim(),
      totalSpots: input.totalSpots,
      hostId,
      participantIds: [hostId],
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    return this.update((s) => {
      s.matches.unshift(match);
      return match;
    });
  }

  async deleteMatch(matchId: string): Promise<void> {
    this.update((s) => {
      s.matches = s.matches.filter((m) => m.id !== matchId);
      s.comments = s.comments.filter((c) => c.matchId !== matchId);
    });
  }

  async setParticipation(matchId: string, playerId: string, joined: boolean): Promise<Match> {
    return this.update((s) => {
      const match = s.matches.find((m) => m.id === matchId);
      if (!match) throw new RepositoryError("That match no longer exists.");
      if (joined) {
        if (!canJoin(match, playerId, new Date()))
          throw new RepositoryError("No spots left in this match.");
        match.participantIds.push(playerId);
      } else {
        if (match.hostId === playerId)
          throw new RepositoryError("Hosts can't leave their own match.");
        if (isParticipant(match, playerId))
          match.participantIds = match.participantIds.filter((id) => id !== playerId);
      }
      return { ...match, participantIds: [...match.participantIds] };
    });
  }

  async addComment(matchId: string, authorId: string, body: string): Promise<MatchComment> {
    const text = body.trim();
    if (!text) throw new RepositoryError("Message is empty.");
    const comment: MatchComment = {
      id: uid("c"),
      matchId,
      authorId,
      body: text.slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    return this.update((s) => {
      s.comments.push(comment);
      return comment;
    });
  }

  async setPartnerRequest(playerId: string, requested: boolean) {
    return this.update((s) => {
      s.partnerRequests = s.partnerRequests.filter((r) => r.playerId !== playerId);
      if (requested) s.partnerRequests.push({ playerId, createdAt: new Date().toISOString() });
      return [...s.partnerRequests];
    });
  }

  async updateProfile(profile: PlaylySnapshot["me"]) {
    return this.update((s) => {
      s.me = { ...profile, id: s.me.id };
      return s.me;
    });
  }

  async reset(): Promise<PlaylySnapshot> {
    const seeded = buildSeedSnapshot(new Date());
    this.write(seeded);
    return seeded;
  }
}

let instance: PlaylyRepository | null = null;

/** Single place to swap the backend (e.g. `new SupabaseRepository(client)`). */
export function getRepository(): PlaylyRepository {
  instance ??= new LocalStorageRepository();
  return instance;
}
