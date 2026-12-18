"use client";

import { useEffect, useState } from "react";

/**
 * useState that survives reloads via localStorage. Used for UI preferences
 * (filters, active tab, theme), not domain data, which goes through the
 * repository. Only call from client-only components.
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return initial;
      const parsed = JSON.parse(raw) as T;
      // Merge objects so newly added fields get their defaults.
      if (initial && typeof initial === "object" && !Array.isArray(initial) && parsed && typeof parsed === "object") {
        return { ...initial, ...parsed };
      }
      return parsed;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / privacy-mode errors.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
