import type {
  AvailabilitySlot,
  MatchFormat,
  SkillLevel,
  SkillRequirement,
  Sport,
  TimeWindow,
} from "@/types";

export const SPORT_META: Record<Sport, { label: string; emoji: string }> = {
  tennis: { label: "Tennis", emoji: "🎾" },
  padel: { label: "Padel", emoji: "🏓" },
  football: { label: "Football", emoji: "⚽" },
  basketball: { label: "Basketball", emoji: "🏀" },
  running: { label: "Running", emoji: "🏃" },
  gym: { label: "Gym", emoji: "🏋️" },
  cycling: { label: "Cycling", emoji: "🚴" },
};

/** Sports shown as quick chips in the hero. */
export const QUICK_SPORTS: Sport[] = [
  "tennis",
  "padel",
  "football",
  "basketball",
  "running",
  "gym",
];

export const SKILL_LABEL: Record<SkillRequirement, string> = {
  any: "Any level",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const LEVEL_LABEL: Record<SkillLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const FORMAT_LABEL: Record<MatchFormat, string> = {
  "1v1": "1v1",
  "2v2": "2v2",
  squad: "Squad",
  solo: "Solo session",
};

export const TIME_LABEL: Record<TimeWindow, string> = {
  today: "Today",
  weekend: "This weekend",
  flexible: "Flexible",
};

export const AVAILABILITY_LABEL: Record<AvailabilitySlot, string> = {
  mornings: "Mornings",
  daytime: "Daytime",
  evenings: "Evenings",
  weekends: "Weekends",
};

/** Default and allowed spot counts per format. */
export const FORMAT_SPOTS: Record<MatchFormat, { default: number; min: number; max: number }> = {
  "1v1": { default: 2, min: 2, max: 2 },
  "2v2": { default: 4, min: 4, max: 4 },
  squad: { default: 10, min: 6, max: 30 },
  solo: { default: 6, min: 2, max: 30 },
};
