import { Logo } from "@/components/ui/Logo";

/** Shown while the client app and local data load. */
export function AppSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading Playly">
      <div className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </div>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="h-64 animate-pulse rounded-3xl bg-surface" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-60 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      </main>
    </div>
  );
}
