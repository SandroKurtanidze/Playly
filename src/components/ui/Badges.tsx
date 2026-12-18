import { SKILL_LABEL, SPORT_META } from "@/data/catalog";
import { cn } from "@/lib/cn";
import type { MatchScore, SkillRequirement, Sport } from "@/types";

export function SportBadge({ sport, className }: { sport: Sport; className?: string }) {
  const meta = SPORT_META[sport];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-fg",
        className,
      )}
    >
      <span aria-hidden>{meta.emoji}</span>
      {meta.label}
    </span>
  );
}

/** Cyan tag for skill levels and other status info. */
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-cyan-soft px-2.5 py-1 text-xs font-semibold text-cyan-text",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SkillTag({ skill }: { skill: SkillRequirement }) {
  return <Tag>{SKILL_LABEL[skill]}</Tag>;
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-danger">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" aria-hidden />
      Live
    </span>
  );
}

export function ScorePill({ score, className }: { score: MatchScore; className?: string }) {
  const b = score.breakdown;
  return (
    <span
      title={`Skill match ${score.score}/100: sport ${b.sport}/40 · skill ${b.skill}/25 · time ${b.time}/20 · format ${b.format}/15`}
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-muted", className)}
    >
      <span
        aria-hidden
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          score.score >= 80 ? "bg-accent" : score.score >= 60 ? "bg-cyan" : "bg-muted/60",
        )}
      />
      <span className="font-semibold text-fg tabular-nums">{score.score}%</span>
      {score.label}
    </span>
  );
}
