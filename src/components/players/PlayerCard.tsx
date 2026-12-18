import { AVAILABILITY_LABEL, FORMAT_LABEL, LEVEL_LABEL, SPORT_META } from "@/data/catalog";
import { Avatar } from "@/components/ui/Avatar";
import { Tag } from "@/components/ui/Badges";
import { Button } from "@/components/ui/Button";
import type { Player } from "@/types";

export function PlayerCard({
  player,
  fit,
  requested,
  onRequest,
}: {
  player: Player;
  fit: number;
  requested: boolean;
  onRequest: () => void;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar player={player} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">{player.name}</h3>
          <p className="text-sm text-muted">
            {player.area} · <span className="tabular-nums">{player.distanceKm.toFixed(1)} km</span>
          </p>
        </div>
        <span
          title="How well your sports, level, availability and formats line up"
          className="rounded-lg bg-surface-2 px-2 py-1 text-right text-xs leading-tight text-muted"
        >
          <span className="block text-base font-extrabold text-fg tabular-nums">{fit}%</span>
          fit
        </span>
      </div>

      <p className="text-sm text-muted">{player.bio}</p>

      <div className="flex flex-wrap gap-2">
        <Tag>{LEVEL_LABEL[player.level]}</Tag>
        {player.sports.map((s) => (
          <span key={s} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold">
            <span aria-hidden>{SPORT_META[s].emoji}</span>
            {SPORT_META[s].label}
          </span>
        ))}
      </div>

      <dl className="grid grid-cols-[88px_1fr] gap-y-1 text-xs">
        <dt className="font-bold uppercase tracking-wide text-muted">Available</dt>
        <dd>{player.availability.map((a) => AVAILABILITY_LABEL[a]).join(", ")}</dd>
        <dt className="font-bold uppercase tracking-wide text-muted">Plays</dt>
        <dd>{player.formats.map((f) => FORMAT_LABEL[f]).join(", ")}</dd>
      </dl>

      <Button
        variant={requested ? "outline" : "primary"}
        onClick={onRequest}
        aria-pressed={requested}
        className="mt-auto w-full"
      >
        {requested ? "✓ Request sent · Undo" : "Request partner"}
      </Button>
    </article>
  );
}
