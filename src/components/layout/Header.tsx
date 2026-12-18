"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import type { Theme } from "@/hooks/useTheme";
import type { Player } from "@/types";

export type Tab = "discover" | "players";

export const TABS: { id: Tab; label: string }[] = [
  { id: "discover", label: "Discover" },
  { id: "players", label: "Nearby players" },
];

export function Header({
  tab,
  onTab,
  me,
  theme,
  onToggleTheme,
  onHost,
  onProfile,
}: {
  tab: Tab;
  onTab: (t: Tab) => void;
  me: Player;
  theme: Theme;
  onToggleTheme: () => void;
  onHost: () => void;
  onProfile: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Playly home" className="rounded-lg focus-visible:outline-2 focus-visible:outline-accent">
          <Logo />
        </Link>

        <nav aria-label="Main" className="ml-4 hidden gap-1 md:flex">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                tab === t.id ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-full p-2 text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path strokeLinecap="round" d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path strokeLinejoin="round" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={onProfile}
            aria-label="Edit your player profile"
            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Avatar player={me} size="sm" />
          </button>
          <Button onClick={onHost} className="hidden sm:inline-flex">
            <span aria-hidden className="text-lg leading-none">+</span> Host a match
          </Button>
        </div>
      </div>
    </header>
  );
}

/** Mobile bottom navigation with a central Host button. */
export function BottomNav({ tab, onTab, onHost }: { tab: Tab; onTab: (t: Tab) => void; onHost: () => void }) {
  const item = (id: Tab, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => onTab(id)}
      aria-current={tab === id ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold",
        tab === id ? "text-fg" : "text-muted",
      )}
    >
      {icon}
      {label}
    </button>
  );
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex items-center border-t border-line bg-bg/95 px-4 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      {item(
        "discover",
        "Discover",
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path strokeLinejoin="round" d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
        </svg>,
      )}
      <button
        type="button"
        onClick={onHost}
        aria-label="Host a match"
        className="-mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-ink shadow-lg shadow-accent/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path strokeLinecap="round" d="M12 5v14M5 12h14" />
        </svg>
      </button>
      {item(
        "players",
        "Players",
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="9" cy="8" r="3.5" />
          <path strokeLinecap="round" d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
        </svg>,
      )}
    </nav>
  );
}
