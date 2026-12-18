"use client";

import { useEffect } from "react";
import { usePersistentState } from "./usePersistentState";

export type Theme = "dark" | "light";

export function useTheme() {
  const [theme, setTheme] = usePersistentState<Theme>("playly:theme", "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}
