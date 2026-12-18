"use client";

import { useState } from "react";
import { FORMAT_LABEL, SPORT_META } from "@/data/catalog";
import { Avatar } from "@/components/ui/Avatar";
import { LiveBadge, SkillTag, SportBadge, Tag } from "@/components/ui/Badges";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { SpotMeter } from "@/components/discover/MatchCard";
import { MatchChat } from "@/components/match/MatchChat";
import { useToast } from "@/components/ui/Toast";
import { formatDuration, formatWhen } from "@/lib/format";
import { computeMatchScore, hasEnded, isFull, isLive, isParticipant, openSpots, SCORE_WEIGHTS } from "@/lib/matching";
import type { Match, MatchComment, Player } from "@/types";

function inviteText(match: Match, now: Date, url: string): string {
  const open = openSpots(match);
  return [
    `${SPORT_META[match.sport].emoji} ${match.title}`,
    `${formatWhen(match.startsAt, now)} (${formatDuration(match.durationMin)})`,
    `📍 ${match.venue}, ${match.area}`,
    `${FORMAT_LABEL[match.format]} · ${open > 0 ? `${open}/${match.totalSpots} spots open` : "Full"}`,
    `Join on Playly: ${url}`,
  ].join("\n");
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers that block the async clipboard API.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function MatchDetailDrawer({
  match,
  me,
  now,
  comments,
  playerById,
  onClose,
  onToggleJoin,
  onDelete,
  onComment,
}: {
  match: Match;
  me: Player;
  now: Date;
  comments: MatchComment[];
  playerById: (id: string) => Player | undefined;
  onClose: () => void;
  onToggleJoin: () => Promise<void>;
  onDelete: () => Promise<void>;
  onComment: (body: string) => Promise<void>;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const score = computeMatchScore(me, match);
  const joined = isParticipant(match, me.id);
  const hosting = match.hostId === me.id;
  const full = isFull(match);
  const ended = hasEnded(match, now);
  const open = openSpots(match);
  const participants = match.participantIds.map(playerById).filter((p): p is Player => !!p);
  const url = `${window.location.origin}/?match=${encodeURIComponent(match.id)}`;
  const summary = inviteText(match, now, url);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const copy = async (text: string, what: string) => {
    toast((await copyToClipboard(text)) ? `${what} copied` : "Couldn't copy. Select and copy manually.", "info");
  };

  const breakdown: [string, number, number][] = [
    ["Sport", score.breakdown.sport, SCORE_WEIGHTS.sport],
    ["Skill", score.breakdown.skill, SCORE_WEIGHTS.skill],
    ["Time", score.breakdown.time, SCORE_WEIGHTS.time],
    ["Format", score.breakdown.format, SCORE_WEIGHTS.format],
  ];

  return (
    <Drawer
      wide
      title={match.title}
      eyebrow={
        <div className="flex flex-wrap items-center gap-2">
          <SportBadge sport={match.sport} />
          <SkillTag skill={match.skill} />
          <Tag>{FORMAT_LABEL[match.format]}</Tag>
          {isLive(match, now) && <LiveBadge />}
        </div>
      }
      onClose={onClose}
      footer={
        ended ? (
          <p className="text-center text-sm text-muted">This match has finished.</p>
        ) : hosting ? (
          confirmDelete ? (
            <div className="flex items-center gap-3">
              <p className="flex-1 text-sm">Cancel this match for everyone?</p>
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                Keep it
              </Button>
              <Button variant="danger" disabled={busy} onClick={() => run(onDelete)}>
                Cancel match
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setConfirmDelete(true)}>
                Cancel match
              </Button>
              <Button className="flex-1" onClick={() => copy(summary, "Invite")}>
                Share invite
              </Button>
            </div>
          )
        ) : joined ? (
          <Button variant="outline" className="w-full" disabled={busy} onClick={() => run(onToggleJoin)}>
            Leave match
          </Button>
        ) : (
          <Button size="lg" className="w-full" disabled={busy || full} onClick={() => run(onToggleJoin)}>
            {full ? "Match is full" : `Join match · ${open} ${open === 1 ? "spot" : "spots"} left`}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        <section className="grid gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
          <Row label="When">
            {formatWhen(match.startsAt, now)} · {formatDuration(match.durationMin)}
            {match.flexible && <span className="text-cyan-text"> · flexible timing</span>}
          </Row>
          <Row label="Where">
            {match.venue}
            <span className="text-muted"> · {match.area}</span>
          </Row>
          {match.notes && <Row label="Notes">{match.notes}</Row>}
        </section>

        <section aria-labelledby="spots-h">
          <div className="mb-3 flex items-end justify-between">
            <h3 id="spots-h" className="text-sm font-bold uppercase tracking-wide text-muted">
              Players
            </h3>
            <p className="text-sm">
              <span className="text-2xl font-extrabold tabular-nums">{match.participantIds.length}</span>
              <span className="text-muted">/{match.totalSpots}</span>
              <span className={full ? "ml-2 font-semibold text-muted" : "ml-2 font-semibold text-accent-text"}>
                {full ? "Full" : `${open} open`}
              </span>
            </p>
          </div>
          <SpotMeter match={match} className="mb-4" />
          <ul className="grid gap-2 sm:grid-cols-2">
            {participants.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2">
                <Avatar player={p} size="sm" />
                <div className="min-w-0 text-sm">
                  <p className="truncate font-semibold">{p.id === me.id ? "You" : p.name}</p>
                  <p className="text-xs capitalize text-muted">{p.id === match.hostId ? "Host" : p.level}</p>
                </div>
              </li>
            ))}
            {Array.from({ length: open }, (_, i) => (
              <li key={`open-${i}`} className="flex items-center gap-3 rounded-xl border border-dashed border-accent/50 px-3 py-2 text-sm font-semibold text-accent-text">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-accent/60" aria-hidden>
                  +
                </span>
                Open spot
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="score-h" className="rounded-2xl border border-line bg-surface p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 id="score-h" className="text-sm font-bold uppercase tracking-wide text-muted">
              Skill match for you
            </h3>
            <p>
              <span className="text-xl font-extrabold tabular-nums">{score.score}%</span>{" "}
              <span className="text-sm text-muted">{score.label}</span>
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {breakdown.map(([label, got, max]) => (
              <div key={label}>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-cyan" style={{ width: `${(got / max) * 100}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {label} <span className="font-semibold text-fg tabular-nums">{got}/{max}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="invite-h">
          <h3 id="invite-h" className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
            Invite
          </h3>
          <pre className="whitespace-pre-wrap break-words rounded-xl bg-surface-2 p-3 font-sans text-sm">{summary}</pre>
          <div className="mt-2 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => copy(url, "Link")}>
              Copy link
            </Button>
            <Button variant="outline" size="sm" onClick={() => copy(summary, "Invite")}>
              Copy summary
            </Button>
          </div>
        </section>

        <section aria-labelledby="chat-h">
          <h3 id="chat-h" className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
            Match chat
          </h3>
          <MatchChat comments={comments} me={me} now={now} playerById={playerById} onSend={onComment} />
        </section>
      </div>
    </Drawer>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[64px_1fr] gap-3">
      <span className="text-xs font-bold uppercase tracking-wide text-muted">{label}</span>
      <span>{children}</span>
    </div>
  );
}
