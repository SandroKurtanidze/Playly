"use client";

import dynamic from "next/dynamic";
import { AppSkeleton } from "@/components/AppSkeleton";

// Playly's state lives in localStorage, so the app renders client-side only.
// This avoids server/client mismatches for time-relative and persisted data.
const PlaylyApp = dynamic(() => import("@/components/PlaylyApp"), {
  ssr: false,
  loading: () => <AppSkeleton />,
});

export default function ClientApp() {
  return <PlaylyApp />;
}
