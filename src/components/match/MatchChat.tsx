"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import type { MatchComment, Player } from "@/types";

export function MatchChat({
  comments,
  me,
  now,
  playerById,
  onSend,
}: {
  comments: MatchComment[];
  me: Player;
  now: Date;
  playerById: (id: string) => Player | undefined;
  onSend: (body: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    try {
      await onSend(draft);
      setDraft("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {comments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
          No messages yet. Say hi and sort out the details.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {comments.map((c) => {
            const author = playerById(c.authorId);
            const mine = c.authorId === me.id;
            return (
              <li key={c.id} className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
                {author && <Avatar player={author} size="xs" />}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
                    mine ? "rounded-br-md bg-accent text-accent-ink" : "rounded-bl-md bg-surface-2 text-fg",
                  )}
                >
                  <p className={cn("mb-0.5 text-[11px] font-semibold", mine ? "text-accent-ink/70" : "text-muted")}>
                    {mine ? "You" : author?.name ?? "Player"} · {formatRelative(c.createdAt, now)}
                  </p>
                  <p className="whitespace-pre-wrap break-words">{c.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <form onSubmit={send} className="flex gap-2">
        <input
          className={inputClass}
          value={draft}
          maxLength={500}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message the group…"
          aria-label="Message the group"
        />
        <Button type="submit" disabled={!draft.trim() || sending}>
          Send
        </Button>
      </form>
    </div>
  );
}
