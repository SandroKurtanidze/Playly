"use client";

import { useCallback, useMemo, useState } from "react";
import { AppSkeleton } from "@/components/AppSkeleton";
import { FilterBar } from "@/components/discover/FilterBar";
import { Hero } from "@/components/discover/Hero";
import { MatchCard } from "@/components/discover/MatchCard";
import { BottomNav, Header, type Tab } from "@/components/layout/Header";
import { HostMatchDrawer } from "@/components/match/HostMatchDrawer";
import { MatchDetailDrawer } from "@/components/match/MatchDetailDrawer";
import { PlayerDirectory } from "@/components/players/PlayerDirectory";
import { ProfileDrawer } from "@/components/profile/ProfileDrawer";
import { PlaylyProvider, usePlayly } from "@/components/providers/PlaylyProvider";
import { Button } from "@/components/ui/Button";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useTheme } from "@/hooks/useTheme";
import {
  DEFAULT_MATCH_FILTERS,
  filterMatches,
  hasEnded,
  isFull,
  isParticipant,
  sortMatches,
} from "@/lib/matching";
import type { Match, MatchFilters, NewMatchInput, Player } from "@/types";

export default function PlaylyApp() {
  return (
    <ToastProvider>
      <PlaylyProvider>
        <AppInner />
      </PlaylyProvider>
    </ToastProvider>
  );
}

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong.";
}

function AppInner() {
  const playly = usePlayly();
  const toast = useToast();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = usePersistentState<Tab>("playly:tab", "discover");
  const [filters, setFilters] = usePersistentState<MatchFilters>("playly:filters", DEFAULT_MATCH_FILTERS);
  const [hostOpen, setHostOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  // Invite links look like /?match=<id> and open that match directly.
  const [openMatchId, setOpenMatchId] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get("match"),
  );

  const { ready, loadError, me, players, matches, comments, partnerRequests, now, playerById } = playly;

  const visible = useMemo(
    () => (ready ? sortMatches(filterMatches(matches, filters, now), filters, me) : []),
    [ready, matches, filters, now, me],
  );

  const commentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of comments) counts.set(c.matchId, (counts.get(c.matchId) ?? 0) + 1);
    return counts;
  }, [comments]);

  const openCount = useMemo(
    () => matches.filter((m) => !hasEnded(m, now) && !isFull(m)).length,
    [matches, now],
  );

  const closeMatch = useCallback(() => {
    setOpenMatchId(null);
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);
  const closeHost = useCallback(() => setHostOpen(false), []);
  const closeProfile = useCallback(() => setProfileOpen(false), []);

  if (loadError) {
    return <p className="p-8 text-danger">Couldn&apos;t load Playly: {loadError}</p>;
  }
  if (!ready) return <AppSkeleton />;

  const toggleJoin = async (match: Match) => {
    const joined = isParticipant(match, me.id);
    setPendingId(match.id);
    try {
      await playly.setJoined(match.id, !joined);
      toast(joined ? "You left the match" : "You're in! Spot locked.", joined ? "info" : "success");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setPendingId(null);
    }
  };

  const host = async (input: NewMatchInput) => {
    try {
      const match = await playly.hostMatch(input);
      setHostOpen(false);
      setTab("discover");
      // Make sure the new match is visible in the feed.
      if (filterMatches([match], filters, new Date()).length === 0) {
        setFilters({ ...DEFAULT_MATCH_FILTERS, sort: filters.sort });
        toast("Match posted. Filters cleared so you can see it.");
      } else {
        toast("Match posted. Share the invite to fill spots.");
      }
      window.setTimeout(() => {
        document.getElementById(`match-${match.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const toggleRequest = async (player: Player) => {
    try {
      const sent = await playly.togglePartnerRequest(player.id);
      toast(sent ? `Partner request sent to ${player.name.split(" ")[0]}` : "Request withdrawn", sent ? "success" : "info");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const selected = openMatchId ? matches.find((m) => m.id === openMatchId) : undefined;

  return (
    <div className="pb-24 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">
        Skip to content
      </a>
      <Header
        tab={tab}
        onTab={setTab}
        me={me}
        theme={theme}
        onToggleTheme={toggleTheme}
        onHost={() => setHostOpen(true)}
        onProfile={() => setProfileOpen(true)}
      />

      <main id="main" className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        {tab === "discover" ? (
          <>
            <Hero
              activeSport={filters.sport}
              onSport={(sport) => setFilters({ ...filters, sport })}
              onHost={() => setHostOpen(true)}
              openMatches={openCount}
              nearbyPlayers={players.length}
            />
            <FilterBar filters={filters} onChange={setFilters} resultCount={visible.length} />

            {visible.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
                <p className="text-lg font-bold">No games match those filters.</p>
                <p className="mt-1 text-muted">Widen your search, or start one yourself.</p>
                <div className="mt-5 flex justify-center gap-3">
                  <Button variant="outline" onClick={() => setFilters({ ...DEFAULT_MATCH_FILTERS, sort: filters.sort })}>
                    Clear filters
                  </Button>
                  <Button onClick={() => setHostOpen(true)}>Host a match</Button>
                </div>
              </div>
            ) : (
              <section aria-label="Matches" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((m) => (
                  <div key={m.id} id={`match-${m.id}`} className="scroll-mt-24">
                    <MatchCard
                      match={m}
                      me={me}
                      now={now}
                      host={playerById(m.hostId)}
                      participants={m.participantIds.map(playerById).filter((p): p is Player => !!p)}
                      commentCount={commentCounts.get(m.id) ?? 0}
                      pending={pendingId === m.id}
                      onOpen={() => setOpenMatchId(m.id)}
                      onToggleJoin={() => toggleJoin(m)}
                    />
                  </div>
                ))}
              </section>
            )}
          </>
        ) : (
          <PlayerDirectory me={me} players={players} partnerRequests={partnerRequests} onToggleRequest={toggleRequest} />
        )}

        <footer className="mt-6 flex flex-col items-center gap-1 border-t border-line pt-6 text-center text-xs text-muted">
          <p>
            <span className="font-bold text-fg">Playly</span> · Find your crew. Play anything.
          </p>
          <p>Demo MVP: data is saved in this browser only.</p>
        </footer>
      </main>

      <BottomNav tab={tab} onTab={setTab} onHost={() => setHostOpen(true)} />

      {hostOpen && <HostMatchDrawer me={me} onClose={closeHost} onSubmit={host} />}

      {selected && (
        <MatchDetailDrawer
          match={selected}
          me={me}
          now={now}
          comments={comments.filter((c) => c.matchId === selected.id)}
          playerById={playerById}
          onClose={closeMatch}
          onToggleJoin={() => toggleJoin(selected)}
          onDelete={async () => {
            await playly.deleteMatch(selected.id);
            closeMatch();
            toast("Match cancelled", "info");
          }}
          onComment={async (body) => {
            try {
              await playly.addComment(selected.id, body);
            } catch (e) {
              toast(errorMessage(e), "error");
            }
          }}
        />
      )}

      {profileOpen && (
        <ProfileDrawer
          me={me}
          onClose={closeProfile}
          onSave={async (p) => {
            await playly.updateProfile(p);
            setProfileOpen(false);
            toast("Profile saved. Skill match scores updated.");
          }}
          onReset={async () => {
            await playly.resetDemo();
            setFilters(DEFAULT_MATCH_FILTERS);
            setProfileOpen(false);
            toast("Demo data restored", "info");
          }}
        />
      )}
    </div>
  );
}
