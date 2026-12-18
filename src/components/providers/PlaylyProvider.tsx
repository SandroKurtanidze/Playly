"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNow } from "@/hooks/useNow";
import { getRepository } from "@/lib/localRepository";
import type { Match, NewMatchInput, Player, PlaylySnapshot } from "@/types";

interface PlaylyContextValue extends PlaylySnapshot {
  ready: boolean;
  loadError: string | null;
  now: Date;
  playerById: (id: string) => Player | undefined;
  hostMatch: (input: NewMatchInput) => Promise<Match>;
  setJoined: (matchId: string, joined: boolean) => Promise<Match>;
  deleteMatch: (matchId: string) => Promise<void>;
  addComment: (matchId: string, body: string) => Promise<void>;
  togglePartnerRequest: (playerId: string) => Promise<boolean>;
  updateProfile: (profile: Player) => Promise<void>;
  resetDemo: () => Promise<void>;
}

const PlaylyContext = createContext<PlaylyContextValue | null>(null);

export function usePlayly(): PlaylyContextValue {
  const ctx = useContext(PlaylyContext);
  if (!ctx) throw new Error("usePlayly must be used inside <PlaylyProvider>");
  return ctx;
}

export function PlaylyProvider({ children }: { children: React.ReactNode }) {
  const repo = getRepository();
  const now = useNow();
  const [snapshot, setSnapshot] = useState<PlaylySnapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    repo
      .load()
      .then((s) => !cancelled && setSnapshot(s))
      .catch((e: unknown) => !cancelled && setLoadError(e instanceof Error ? e.message : "Could not load data."));
    return () => {
      cancelled = true;
    };
  }, [repo]);

  const patch = useCallback((fn: (s: PlaylySnapshot) => PlaylySnapshot) => {
    setSnapshot((s) => (s ? fn(s) : s));
  }, []);

  const replaceMatch = useCallback(
    (match: Match) =>
      patch((s) => ({ ...s, matches: s.matches.map((m) => (m.id === match.id ? match : m)) })),
    [patch],
  );

  const value = useMemo<PlaylyContextValue>(() => {
    const s = snapshot ?? { me: null as unknown as Player, players: [], matches: [], comments: [], partnerRequests: [] };
    const playerIndex = new Map<string, Player>(s.players.map((p) => [p.id, p]));
    if (s.me) playerIndex.set(s.me.id, s.me);

    return {
      ...s,
      ready: snapshot !== null,
      loadError,
      now,
      playerById: (id) => playerIndex.get(id),
      hostMatch: async (input) => {
        const match = await repo.createMatch(input, s.me.id);
        patch((cur) => ({ ...cur, matches: [match, ...cur.matches] }));
        return match;
      },
      setJoined: async (matchId, joined) => {
        const match = await repo.setParticipation(matchId, s.me.id, joined);
        replaceMatch(match);
        return match;
      },
      deleteMatch: async (matchId) => {
        await repo.deleteMatch(matchId);
        patch((cur) => ({
          ...cur,
          matches: cur.matches.filter((m) => m.id !== matchId),
          comments: cur.comments.filter((c) => c.matchId !== matchId),
        }));
      },
      addComment: async (matchId, body) => {
        const comment = await repo.addComment(matchId, s.me.id, body);
        patch((cur) => ({ ...cur, comments: [...cur.comments, comment] }));
      },
      togglePartnerRequest: async (playerId) => {
        const requested = !s.partnerRequests.some((r) => r.playerId === playerId);
        const partnerRequests = await repo.setPartnerRequest(playerId, requested);
        patch((cur) => ({ ...cur, partnerRequests }));
        return requested;
      },
      updateProfile: async (profile) => {
        const me = await repo.updateProfile(profile);
        patch((cur) => ({ ...cur, me }));
      },
      resetDemo: async () => {
        setSnapshot(await repo.reset());
      },
    };
  }, [snapshot, loadError, now, repo, patch, replaceMatch]);

  return <PlaylyContext.Provider value={value}>{children}</PlaylyContext.Provider>;
}
