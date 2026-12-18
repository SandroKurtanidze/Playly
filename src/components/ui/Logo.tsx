import { cn } from "@/lib/cn";

/** Rounded "P" whose counter is a play triangle. Reads cleanly at 16px. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("h-8 w-8 shrink-0", className)}>
      <rect width="32" height="32" rx="8" fill="#A3E635" />
      <path
        fill="#0E141B"
        fillRule="evenodd"
        d="M11.25 7H17a6 6 0 0 1 0 12h-3.5v3.75a2.25 2.25 0 0 1-4.5 0V9.25A2.25 2.25 0 0 1 11.25 7Zm3.95 3v6l5-3Z"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">Playly</span>
    </span>
  );
}
