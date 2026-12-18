"use client";

import { FORMAT_LABEL, SKILL_LABEL, SPORT_META, TIME_LABEL } from "@/data/catalog";
import { Chip } from "@/components/ui/Chip";
import { inputClass, Select } from "@/components/ui/Field";
import { DEFAULT_MATCH_FILTERS } from "@/lib/matching";
import { cn } from "@/lib/cn";
import {
  MATCH_FORMATS,
  SPORTS,
  TIME_WINDOWS,
  type MatchFilters,
  type SkillRequirement,
  type SortKey,
} from "@/types";

const SKILL_OPTIONS: SkillRequirement[] = ["any", "beginner", "intermediate", "advanced"];

function activeCount(f: MatchFilters): number {
  let n = 0;
  if (f.sport !== "all") n++;
  if (f.skill !== "any") n++;
  if (f.format !== "all") n++;
  if (f.time !== "all") n++;
  if (f.query.trim()) n++;
  if (f.onlyOpen) n++;
  return n;
}

export function FilterBar({
  filters,
  onChange,
  resultCount,
}: {
  filters: MatchFilters;
  onChange: (f: MatchFilters) => void;
  resultCount: number;
}) {
  const set = <K extends keyof MatchFilters>(key: K, value: MatchFilters[K]) =>
    onChange({ ...filters, [key]: value });
  const count = activeCount(filters);

  return (
    <section aria-label="Filters" className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="9" cy="9" r="6" />
            <path strokeLinecap="round" d="m14 14 4 4" />
          </svg>
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set("query", e.target.value)}
            placeholder="Search area or venue"
            aria-label="Search by area or venue"
            className={cn(inputClass, "pl-9")}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Select aria-label="Sport" value={filters.sport} onChange={(e) => set("sport", e.target.value as MatchFilters["sport"])} className="sm:w-40">
            <option value="all">All sports</option>
            {SPORTS.map((s) => (
              <option key={s} value={s}>
                {SPORT_META[s].emoji} {SPORT_META[s].label}
              </option>
            ))}
          </Select>
          <Select aria-label="Sort by" value={filters.sort} onChange={(e) => set("sort", e.target.value as SortKey)} className="sm:w-40">
            <option value="best">Best match</option>
            <option value="soonest">Starting soonest</option>
            <option value="spots">Most open spots</option>
          </Select>
        </div>
      </div>

      <FilterRow label="Skill">
        {SKILL_OPTIONS.map((s) => (
          <Chip key={s} size="sm" active={filters.skill === s} onClick={() => set("skill", s)}>
            {s === "any" ? "Any" : SKILL_LABEL[s]}
          </Chip>
        ))}
      </FilterRow>

      <FilterRow label="Format">
        <Chip size="sm" active={filters.format === "all"} onClick={() => set("format", "all")}>
          All
        </Chip>
        {MATCH_FORMATS.map((f) => (
          <Chip key={f} size="sm" active={filters.format === f} onClick={() => set("format", f)}>
            {FORMAT_LABEL[f]}
          </Chip>
        ))}
      </FilterRow>

      <FilterRow label="When">
        <Chip size="sm" active={filters.time === "all"} onClick={() => set("time", "all")}>
          Any time
        </Chip>
        {TIME_WINDOWS.map((t) => (
          <Chip key={t} size="sm" active={filters.time === t} onClick={() => set("time", t)}>
            {TIME_LABEL[t]}
          </Chip>
        ))}
      </FilterRow>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={filters.onlyOpen}
            onChange={(e) => set("onlyOpen", e.target.checked)}
            className="h-4 w-4 accent-[#84CC16]"
          />
          Open spots only
        </label>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted" aria-live="polite">
            <span className="font-bold text-fg tabular-nums">{resultCount}</span> {resultCount === 1 ? "match" : "matches"}
          </span>
          {count > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_MATCH_FILTERS, sort: filters.sort })}
              className="font-semibold text-accent-text underline-offset-4 hover:underline"
            >
              Clear filters ({count})
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-14 shrink-0 text-xs font-bold uppercase tracking-wide text-muted">{label}</span>
      <div role="group" aria-label={label} className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pr-4 sm:mr-0 sm:flex-wrap sm:pr-0">
        {children}
      </div>
    </div>
  );
}
