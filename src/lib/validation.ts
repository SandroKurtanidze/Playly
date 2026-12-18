import { FORMAT_SPOTS } from "@/data/catalog";
import type { NewMatchInput } from "@/types";

export type FieldErrors = Partial<Record<keyof NewMatchInput, string>>;

/** Combine yyyy-mm-dd + HH:mm into a local Date (or null if malformed). */
export function toLocalDate(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const result = new Date(y, mo - 1, d, h, mi, 0, 0);
  return Number.isNaN(result.getTime()) ? null : result;
}

export function validateNewMatch(input: NewMatchInput, now: Date): FieldErrors {
  const errors: FieldErrors = {};
  const title = input.title.trim();
  if (title.length < 4) errors.title = "Give it a short title (4+ characters).";
  else if (title.length > 60) errors.title = "Keep the title under 60 characters.";

  const venue = input.venue.trim();
  if (venue.length < 3) errors.venue = "Add the court, pitch or meeting point.";
  if (input.area.trim().length < 2) errors.area = "Add the neighbourhood or area.";

  const start = toLocalDate(input.date, input.time);
  if (!input.date) errors.date = "Pick a date.";
  if (!input.time) errors.time = "Pick a start time.";
  if (input.date && input.time) {
    if (!start) errors.date = "That date doesn't look right.";
    else if (start.getTime() < now.getTime() - 5 * 60_000)
      errors.time = "Start time is in the past.";
    else if (start.getTime() > now.getTime() + 90 * 24 * 3_600_000)
      errors.date = "Matches can be hosted up to 90 days ahead.";
  }

  if (!Number.isFinite(input.durationMin) || input.durationMin < 15 || input.durationMin > 480)
    errors.durationMin = "Duration should be between 15 minutes and 8 hours.";

  const rule = FORMAT_SPOTS[input.format];
  if (!Number.isInteger(input.totalSpots))
    errors.totalSpots = "Spots must be a whole number.";
  else if (input.totalSpots < rule.min || input.totalSpots > rule.max)
    errors.totalSpots =
      rule.min === rule.max
        ? `${input.format} needs exactly ${rule.min} players.`
        : `Pick between ${rule.min} and ${rule.max} players.`;

  if ((input.notes ?? "").length > 280) errors.notes = "Notes are capped at 280 characters.";
  return errors;
}
