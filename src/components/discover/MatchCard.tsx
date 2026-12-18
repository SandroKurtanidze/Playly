"use client";

import { FORMAT_LABEL } from "@/data/catalog";
import { AvatarStack, Avatar } from "@/components/ui/Avatar";
import { LiveBadge, ScorePill, SkillTag, SportBadge } from "@/components/ui/Badges";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { formatDuration, formatWhen } from "@/lib/format";
import { computeMatchScore, isFull, isLive, isParticipant, openSpots } from "@/lib/matching";
import type { Match, Player } from "@/types";

export function SpotMeter({ match, className }: { match: Match; className?: string }) {
  const filled = match.participantIds.length;
  // Dots for small games, a bar for big squads.
  if (match.totalSpots <= 8) {
    return (
      <span className={cn("flex gap-1", className)} aria-hidden>
        {Array.from({ length: match.totalSpots }, (_, i) => (
          <span key={i} className={cn("h-2 w-4 rounded-full", i < filled ? "bg-muted/40" : "bg-accent")} />
        ))}
      </span>
    );
  }
  return (
    <span className={cn("block h-2 w-24 overflow-hidden rounded-full bg-accent", className)} aria-hidden>
      <span className="block h-full bg-muted/40" style={{ width: `${(filled / match.totalSpots) * 100}%` }} />
    </span>
  );
}

export function MatchCard({
  match,
  me,
  now,
  host,
  participants,
  commentCount,
  onOpen,
  onToggleJoin,
  pending,
}: {
  match: Match;
  me: Player;
  now: Date;
  host?: Player;
  participants: Player[];
  commentCount: number;
  onOpen: () => void;
  onToggleJoin: () => void;
  pending?: boolean;
}) {
  const score = computeMatchScore(me, match);
  const joined = isParticipant(match, me.id);
  const hosting = match.hostId === me.id;
  const full = isFull(match);
  const open = openSpots(match);
  const live = isLive(match, now);

  return (
    <article className="group relative flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-muted/40 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <SportBadge sport={match.sport} />
        <SkillTag skill={match.skill} />
        {live && <LiveBadge />}
        {joined && !hosting && (
          <span className="rounded-full border border-accent/60 px-2.5 py-1 text-xs font-bold text-accent-text">You&apos;re in</span>
        )}
        {hosting && (
          <span className="rounded-full border border-accent/60 px-2.5 py-1 text-xs font-bold text-accent-text">Hosting</span>
        )}
        <span className="ml-auto text-xs font-semibold text-muted">{FORMAT_LABEL[match.format]}</span>
      </div>

      <div>
        <h3 className="text-lg font-bold leading-snug tracking-tight">
          {/* Stretched button: the whole card opens the detail view. */}
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {match.title}
          </button>
        </h3>
        <dl className="mt-2 grid grid-cols-1 gap-1 text-sm text-muted">
          <div className="flex items-center gap-2">
            <dt className="sr-only">When</dt>
            <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <circle cx="10" cy="10" r="7.5" />
              <path strokeLinecap="round" d="M10 6v4l2.5 1.5" />
            </svg>
            <dd className="min-w-0 font-medium text-fg">
              {formatWhen(match.startsAt, now)}
              <span className="font-normal text-muted"> · {formatDuration(match.durationMin)}</span>
              {match.flexible && <span className="font-normal text-cyan-text"> · flexible</span>}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Where</dt>
            <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M10 18s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
              <circle cx="10" cy="8" r="2" />
            </svg>
            <dd className="min-w-0 truncate">
              {match.venue} · {match.area}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className={cn("text-sm font-bold tabular-nums", full ? "text-muted" : "text-accent-text")}>
            {full ? "Full" : `${open}/${match.totalSpots} spots open`}
          </span>
          <SpotMeter match={match} />
        </div>
        <ScorePill score={score} />
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex min-w-0 items-center gap-2">
          {host && <Avatar player={host} size="sm" />}
          <div className="min-w-0 text-xs leading-tight">
            <p className="truncate font-semibold">{hosting ? "Hosted by you" : host ? `Hosted by ${host.name.split(" ")[0]}` : "Host"}</p>
            <div className="mt-1 flex items-center gap-1.5 text-muted">
              <AvatarStack players={participants.filter((p) => p.id !== match.hostId)} max={3} />
              {commentCount > 0 && <span>· {commentCount} msg</span>}
            </div>
          </div>
        </div>
        <div className="relative z-10">
          {hosting ? (
            <Button variant="outline" size="sm" onClick={onOpen}>
              Manage
            </Button>
          ) : joined ? (
            <Button variant="outline" size="sm" onClick={onToggleJoin} disabled={pending}>
              Leave
            </Button>
          ) : (
            <Button size="sm" onClick={onToggleJoin} disabled={full || pending}>
              {full ? "Full" : "Join match"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
