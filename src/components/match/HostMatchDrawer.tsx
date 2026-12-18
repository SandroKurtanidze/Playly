"use client";

import { useState } from "react";
import { FORMAT_LABEL, FORMAT_SPOTS, SKILL_LABEL, SPORT_META } from "@/data/catalog";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { Field, inputClass, Select } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { formatDuration, toDateInput, toTimeInput } from "@/lib/format";
import { validateNewMatch, type FieldErrors } from "@/lib/validation";
import { MATCH_FORMATS, SPORTS, type MatchFormat, type NewMatchInput, type Player, type SkillRequirement } from "@/types";

const SKILLS: SkillRequirement[] = ["any", "beginner", "intermediate", "advanced"];
const DURATIONS = [30, 45, 60, 90, 120, 150, 180];

function initialForm(me: Player): NewMatchInput {
  // Default: next full hour, at least 1h from now.
  const start = new Date(Date.now() + 60 * 60_000);
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const sport = me.sports[0] ?? "tennis";
  const format: MatchFormat = "1v1";
  return {
    sport,
    title: "",
    format,
    skill: me.level,
    date: toDateInput(start),
    time: toTimeInput(start),
    durationMin: 60,
    flexible: false,
    venue: "",
    area: me.area,
    totalSpots: FORMAT_SPOTS[format].default,
    notes: "",
  };
}

export function HostMatchDrawer({
  me,
  onClose,
  onSubmit,
}: {
  me: Player;
  onClose: () => void;
  onSubmit: (input: NewMatchInput) => Promise<void>;
}) {
  const [form, setForm] = useState<NewMatchInput>(() => initialForm(me));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = <K extends keyof NewMatchInput>(key: K, value: NewMatchInput[K]) => {
    const next = { ...form, [key]: value };
    // Keep spots valid for the chosen format.
    if (key === "format") next.totalSpots = FORMAT_SPOTS[value as MatchFormat].default;
    setForm(next);
    if (touched) setErrors(validateNewMatch(next, new Date()));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const found = validateNewMatch(form, new Date());
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      document.getElementById(`host-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setSubmitting(false);
    }
  };

  const spotRule = FORMAT_SPOTS[form.format];
  const fixedSpots = spotRule.min === spotRule.max;
  const err = (k: keyof NewMatchInput) =>
    errors[k] ? { "aria-invalid": true, "aria-describedby": `host-${k}-error` } : {};

  return (
    <Drawer
      title="Host a match"
      eyebrow={<span className="text-xs font-bold uppercase tracking-[0.16em] text-accent-text">New game</span>}
      onClose={onClose}
      footer={
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button type="submit" form="host-form" disabled={submitting} className="flex-1">
            {submitting ? "Posting…" : "Post match"}
          </Button>
        </div>
      }
    >
      <form id="host-form" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Field label="Sport">
          <div role="group" aria-label="Sport" className="flex flex-wrap gap-2">
            {SPORTS.map((s) => (
              <Chip key={s} size="sm" active={form.sport === s} onClick={() => update("sport", s)}>
                <span aria-hidden>{SPORT_META[s].emoji}</span>
                {SPORT_META[s].label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Title" htmlFor="host-title" error={errors.title}>
          <input
            id="host-title"
            className={inputClass}
            value={form.title}
            maxLength={60}
            placeholder={`e.g. ${SPORT_META[form.sport].label} after work, friendly`}
            onChange={(e) => update("title", e.target.value)}
            {...err("title")}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Format" htmlFor="host-format">
            <Select id="host-format" value={form.format} onChange={(e) => update("format", e.target.value as MatchFormat)}>
              {MATCH_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {FORMAT_LABEL[f]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Skill level" htmlFor="host-skill">
            <Select id="host-skill" value={form.skill} onChange={(e) => update("skill", e.target.value as SkillRequirement)}>
              {SKILLS.map((s) => (
                <option key={s} value={s}>
                  {SKILL_LABEL[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" htmlFor="host-date" error={errors.date}>
            <input id="host-date" type="date" className={inputClass} value={form.date} onChange={(e) => update("date", e.target.value)} {...err("date")} />
          </Field>
          <Field label="Start time" htmlFor="host-time" error={errors.time}>
            <input id="host-time" type="time" step={900} className={inputClass} value={form.time} onChange={(e) => update("time", e.target.value)} {...err("time")} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Duration" htmlFor="host-durationMin" error={errors.durationMin}>
            <Select id="host-durationMin" value={form.durationMin} onChange={(e) => update("durationMin", Number(e.target.value))}>
              {DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {formatDuration(d)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Total spots"
            htmlFor="host-totalSpots"
            error={errors.totalSpots}
            hint={fixedSpots ? `Fixed for ${FORMAT_LABEL[form.format]}` : `Including you · ${spotRule.min}–${spotRule.max}`}
          >
            <input
              id="host-totalSpots"
              type="number"
              inputMode="numeric"
              min={spotRule.min}
              max={spotRule.max}
              disabled={fixedSpots}
              className={cn(inputClass, fixedSpots && "opacity-60")}
              value={Number.isNaN(form.totalSpots) ? "" : form.totalSpots}
              onChange={(e) => update("totalSpots", e.target.value === "" ? NaN : Number(e.target.value))}
              {...err("totalSpots")}
            />
          </Field>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-3">
          <input
            type="checkbox"
            checked={form.flexible}
            onChange={(e) => update("flexible", e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#84CC16]"
          />
          <span className="text-sm">
            <span className="font-semibold">Flexible timing</span>
            <span className="block text-muted">Shows up under &ldquo;Flexible&rdquo;; players can suggest another time.</span>
          </span>
        </label>

        <Field label="Court / venue" htmlFor="host-venue" error={errors.venue}>
          <input id="host-venue" className={inputClass} value={form.venue} placeholder="e.g. Riverside Tennis Club, Court 2" onChange={(e) => update("venue", e.target.value)} {...err("venue")} />
        </Field>
        <Field label="Area" htmlFor="host-area" error={errors.area}>
          <input id="host-area" className={inputClass} value={form.area} placeholder="Neighbourhood" onChange={(e) => update("area", e.target.value)} {...err("area")} />
        </Field>

        <Field label="Notes (optional)" htmlFor="host-notes" error={errors.notes} hint={`${(form.notes ?? "").length}/280`}>
          <textarea
            id="host-notes"
            rows={3}
            className={cn(inputClass, "resize-none")}
            value={form.notes}
            placeholder="Court booked? Bring anything? Pace?"
            onChange={(e) => update("notes", e.target.value)}
            {...err("notes")}
          />
        </Field>
      </form>
    </Drawer>
  );
}
