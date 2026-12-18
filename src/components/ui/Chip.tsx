import { cn } from "@/lib/cn";

export function Chip({
  active,
  onClick,
  children,
  className,
  size = "md",
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        size === "md" ? "px-3.5 py-2 text-sm" : "px-3 py-1.5 text-xs",
        active
          ? "border-accent bg-accent text-accent-ink"
          : "border-line bg-surface text-fg hover:border-muted/50",
        className,
      )}
    >
      {children}
    </button>
  );
}
