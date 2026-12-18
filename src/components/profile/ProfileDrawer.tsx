"use client";

import { useState } from "react";
import { AVAILABILITY_LABEL, FORMAT_LABEL, LEVEL_LABEL, SPORT_META } from "@/data/catalog";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { Field, inputClass } from "@/components/ui/Field";
import { AVAILABILITY_SLOTS, MATCH_FORMATS, SKILL_LEVELS, SPORTS, type Player } from "@/types";

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function ProfileDrawer({
  me,
  onClose,
  onSave,
  onReset,
}: {
  me: Player;
  onClose: () => void;
  onSave: (p: Player) => Promise<void>;
  onReset: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<Player>(me);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return setError("Add a display name.");
    if (draft.sports.length === 0) return setError("Pick at least one sport.");
    if (draft.availability.length === 0) return setError("Pick at least one time you can play.");
    if (draft.formats.length === 0) return setError("Pick at least one format.");
    await onSave({ ...draft, name: draft.name.trim(), area: draft.area.trim() });
  };

  return (
    <Drawer
      title="Your player profile"
      eyebrow={<span className="text-xs font-bold uppercase tracking-[0.16em] text-accent-text">Powers your skill match</span>}
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-3">
          {error && <p className="text-sm font-medium text-danger">{error}</p>}
          <Button type="submit" form="profile-form" className="w-full">
            Save profile
          </Button>
        </div>
      }
    >
      <form id="profile-form" onSubmit={save} className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Name" htmlFor="pf-name">
            <input id="pf-name" className={inputClass} value={draft.name} maxLength={40} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </Field>
          <Field label="Area" htmlFor="pf-area">
            <input id="pf-area" className={inputClass} value={draft.area} maxLength={40} onChange={(e) => setDraft({ ...draft, area: e.target.value })} />
          </Field>
        </div>

        <Field label="Your level">
          <div role="group" aria-label="Your level" className="flex flex-wrap gap-2">
            {SKILL_LEVELS.map((l) => (
              <Chip key={l} size="sm" active={draft.level === l} onClick={() => setDraft({ ...draft, level: l })}>
                {LEVEL_LABEL[l]}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Sports you play">
          <div role="group" aria-label="Sports you play" className="flex flex-wrap gap-2">
            {SPORTS.map((s) => (
              <Chip key={s} size="sm" active={draft.sports.includes(s)} onClick={() => setDraft({ ...draft, sports: toggle(draft.sports, s) })}>
                <span aria-hidden>{SPORT_META[s].emoji}</span>
                {SPORT_META[s].label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="When you can play">
          <div role="group" aria-label="When you can play" className="flex flex-wrap gap-2">
            {AVAILABILITY_SLOTS.map((a) => (
              <Chip key={a} size="sm" active={draft.availability.includes(a)} onClick={() => setDraft({ ...draft, availability: toggle(draft.availability, a) })}>
                {AVAILABILITY_LABEL[a]}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Formats you like">
          <div role="group" aria-label="Formats you like" className="flex flex-wrap gap-2">
            {MATCH_FORMATS.map((f) => (
              <Chip key={f} size="sm" active={draft.formats.includes(f)} onClick={() => setDraft({ ...draft, formats: toggle(draft.formats, f) })}>
                {FORMAT_LABEL[f]}
              </Chip>
            ))}
          </div>
        </Field>

        <div className="rounded-xl border border-line p-4 text-sm">
          <p className="font-semibold">Demo data</p>
          <p className="mt-1 text-muted">Everything is stored in this browser. Resetting restores the sample matches and players.</p>
          <Button variant="danger" size="sm" className="mt-3" onClick={onReset}>
            Reset demo data
          </Button>
        </div>
      </form>
    </Drawer>
  );
}
