import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import type { Player } from "@/types";

const SIZES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
} as const;

export function Avatar({
  player,
  size = "sm",
  ring,
  className,
}: {
  player: Pick<Player, "name" | "avatarColor">;
  size?: keyof typeof SIZES;
  ring?: boolean;
  className?: string;
}) {
  return (
    <span
      title={player.name}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold text-[#0E141B]",
        SIZES[size],
        ring && "ring-2 ring-surface",
        className,
      )}
      style={{ backgroundColor: player.avatarColor }}
    >
      {initials(player.name)}
    </span>
  );
}

export function AvatarStack({ players, max = 4 }: { players: Player[]; max?: number }) {
  const shown = players.slice(0, max);
  const extra = players.length - shown.length;
  return (
    <span className="flex -space-x-2">
      {shown.map((p) => (
        <Avatar key={p.id} player={p} size="xs" ring />
      ))}
      {extra > 0 && (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-[10px] font-bold text-muted ring-2 ring-surface">
          +{extra}
        </span>
      )}
    </span>
  );
}
