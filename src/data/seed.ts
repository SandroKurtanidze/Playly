import type { Match, MatchComment, Player, PlaylySnapshot } from "@/types";

export const ME_ID = "me";

export const DEFAULT_ME: Player = {
  id: ME_ID,
  name: "You",
  area: "Riverside",
  distanceKm: 0,
  sports: ["tennis", "padel", "running"],
  level: "intermediate",
  availability: ["evenings", "weekends"],
  formats: ["1v1", "2v2", "solo"],
  bio: "Up for a game most evenings.",
  avatarColor: "#A3E635",
};

export const SEED_PLAYERS: Player[] = [
  {
    id: "p-maya",
    name: "Maya Okafor",
    area: "Riverside",
    distanceKm: 0.8,
    sports: ["tennis", "padel"],
    level: "intermediate",
    availability: ["evenings", "weekends"],
    formats: ["1v1", "2v2"],
    bio: "Big forehand, working on my volleys. Happy to rally or play sets.",
    avatarColor: "#38BDF8",
  },
  {
    id: "p-leo",
    name: "Leo Brandt",
    area: "Old Town",
    distanceKm: 1.6,
    sports: ["football", "basketball"],
    level: "advanced",
    availability: ["evenings"],
    formats: ["squad"],
    bio: "Ex-club midfielder. Organises the Thursday 7-a-side.",
    avatarColor: "#F97316",
  },
  {
    id: "p-sana",
    name: "Sana Malik",
    area: "Harbor District",
    distanceKm: 2.3,
    sports: ["running", "cycling"],
    level: "advanced",
    availability: ["mornings", "weekends"],
    formats: ["solo"],
    bio: "Half-marathon training block. Easy pace on Sundays, tempo midweek.",
    avatarColor: "#E879F9",
  },
  {
    id: "p-diego",
    name: "Diego Ruiz",
    area: "Northside",
    distanceKm: 3.1,
    sports: ["padel", "tennis", "gym"],
    level: "intermediate",
    availability: ["daytime", "evenings"],
    formats: ["2v2", "1v1"],
    bio: "Padel addict looking for a regular doubles partner.",
    avatarColor: "#FACC15",
  },
  {
    id: "p-aiko",
    name: "Aiko Tanaka",
    area: "University Quarter",
    distanceKm: 1.2,
    sports: ["gym", "running"],
    level: "beginner",
    availability: ["mornings", "daytime"],
    formats: ["solo", "1v1"],
    bio: "New to lifting. Would love a spotter who's patient.",
    avatarColor: "#34D399",
  },
  {
    id: "p-tom",
    name: "Tom Fischer",
    area: "Eastgate",
    distanceKm: 4.4,
    sports: ["basketball", "football"],
    level: "intermediate",
    availability: ["weekends", "evenings"],
    formats: ["squad", "2v2"],
    bio: "Pickup hoops regular. I bring the ball.",
    avatarColor: "#FB7185",
  },
  {
    id: "p-nora",
    name: "Nora Lindqvist",
    area: "Riverside",
    distanceKm: 0.5,
    sports: ["cycling", "running", "tennis"],
    level: "intermediate",
    availability: ["weekends", "mornings"],
    formats: ["solo", "1v1"],
    bio: "Weekend gravel rides and the odd tennis hit.",
    avatarColor: "#818CF8",
  },
  {
    id: "p-kwame",
    name: "Kwame Asante",
    area: "Old Town",
    distanceKm: 1.9,
    sports: ["football", "running", "gym"],
    level: "beginner",
    availability: ["evenings", "weekends"],
    formats: ["squad", "solo"],
    bio: "Getting back into shape. Keen on friendly games, no pressure.",
    avatarColor: "#2DD4BF",
  },
  {
    id: "p-ines",
    name: "Inês Carvalho",
    area: "Harbor District",
    distanceKm: 2.7,
    sports: ["padel", "gym"],
    level: "advanced",
    availability: ["daytime", "weekends"],
    formats: ["2v2"],
    bio: "Competitive padel, league level. Looking for strong doubles.",
    avatarColor: "#F472B6",
  },
];

const MIN = 60_000;

function roundToHalfHour(d: Date): Date {
  const r = new Date(d);
  r.setSeconds(0, 0);
  const m = r.getMinutes();
  r.setMinutes(m < 30 ? 30 : 60);
  return r;
}

/** Local date `days` from now at hh:mm. */
function dayAt(now: Date, days: number, hh: number, mm = 0): Date {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  d.setHours(hh, mm, 0, 0);
  return d;
}

/** Days until the next given weekday (0 = Sun … 6 = Sat), 0 if today. */
function daysUntil(now: Date, weekday: number): number {
  return (weekday - now.getDay() + 7) % 7;
}

/** A start time later today, clamped so it never rolls into tomorrow. */
function laterToday(now: Date, minutesAhead: number): Date {
  const candidate = roundToHalfHour(new Date(now.getTime() + minutesAhead * MIN));
  const endOfDay = dayAt(now, 0, 23, 45);
  if (candidate.getDate() !== now.getDate() || candidate > endOfDay) {
    return new Date(Math.max(endOfDay.getTime(), now.getTime() + 5 * MIN));
  }
  return candidate;
}

/**
 * Seed matches are built relative to `now` so the demo always has
 * something "today" and "this weekend", whenever it first loads.
 */
export function buildSeedMatches(now: Date): Match[] {
  const sat = daysUntil(now, 6);
  const sun = daysUntil(now, 0);
  const created = new Date(now.getTime() - 3 * 60 * MIN).toISOString();
  const iso = (d: Date) => d.toISOString();

  return [
    {
      id: "m-live-hoops",
      sport: "basketball",
      title: "Half-court 3s, winners stay on",
      format: "squad",
      skill: "intermediate",
      startsAt: iso(new Date(now.getTime() - 20 * MIN)),
      durationMin: 90,
      flexible: false,
      venue: "Eastgate Rec Courts",
      area: "Eastgate",
      totalSpots: 6,
      hostId: "p-tom",
      participantIds: ["p-tom", "p-leo", "p-kwame"],
      notes: "Lights are on until late. Bring a dark and a light shirt.",
      createdAt: created,
    },
    {
      id: "m-tennis-tonight",
      sport: "tennis",
      title: "Singles hit, then a set",
      format: "1v1",
      skill: "intermediate",
      startsAt: iso(laterToday(now, 45)),
      durationMin: 60,
      flexible: false,
      venue: "Riverside Tennis Club, Court 4",
      area: "Riverside",
      totalSpots: 2,
      hostId: "p-maya",
      participantIds: ["p-maya"],
      notes: "I've booked the court. New balls on me.",
      createdAt: created,
    },
    {
      id: "m-padel-doubles",
      sport: "padel",
      title: "Mixed doubles, need two more",
      format: "2v2",
      skill: "intermediate",
      startsAt: iso(dayAt(now, sat, 10, 0)),
      durationMin: 90,
      flexible: false,
      venue: "Northside Padel Hub",
      area: "Northside",
      totalSpots: 4,
      hostId: "p-diego",
      participantIds: ["p-diego", "p-maya"],
      notes: "Court split four ways. Rackets available to rent.",
      createdAt: created,
    },
    {
      id: "m-sunday-long-run",
      sport: "running",
      title: "Sunday long run, 14 km easy",
      format: "solo",
      skill: "any",
      startsAt: iso(dayAt(now, sun, 8, 30)),
      durationMin: 80,
      flexible: false,
      venue: "Harbor Promenade, lighthouse end",
      area: "Harbor District",
      totalSpots: 8,
      hostId: "p-sana",
      participantIds: ["p-sana", "p-nora", "p-kwame"],
      notes: "Conversational pace (~6:00/km). Coffee after.",
      createdAt: created,
    },
    {
      id: "m-7aside",
      sport: "football",
      title: "7-a-side pickup, all welcome",
      format: "squad",
      skill: "any",
      startsAt: iso(dayAt(now, sat, 16, 0)),
      durationMin: 60,
      flexible: false,
      venue: "Old Town Astro Pitch",
      area: "Old Town",
      totalSpots: 14,
      hostId: "p-leo",
      participantIds: ["p-leo", "p-kwame", "p-tom", "p-diego"],
      notes: "Astro boots or trainers. Bibs provided.",
      createdAt: created,
    },
    {
      id: "m-gym-spot",
      sport: "gym",
      title: "Push day, need a spotter",
      format: "1v1",
      skill: "beginner",
      startsAt: iso(dayAt(now, 1, 7, 0)),
      durationMin: 60,
      flexible: true,
      venue: "Uni Sports Centre, weights room",
      area: "University Quarter",
      totalSpots: 2,
      hostId: "p-aiko",
      participantIds: ["p-aiko"],
      notes: "Mornings work best but I can shift by an hour or two.",
      createdAt: created,
    },
    {
      id: "m-gravel-ride",
      sport: "cycling",
      title: "Gravel loop to the reservoir, 45 km",
      format: "solo",
      skill: "intermediate",
      startsAt: iso(dayAt(now, sun, 9, 0)),
      durationMin: 150,
      flexible: false,
      venue: "Riverside Bridge, north side",
      area: "Riverside",
      totalSpots: 6,
      hostId: "p-nora",
      participantIds: ["p-nora"],
      notes: "No-drop ride. 30mm+ tyres recommended.",
      createdAt: created,
    },
    {
      id: "m-padel-league",
      sport: "padel",
      title: "League-level practice match",
      format: "2v2",
      skill: "advanced",
      startsAt: iso(dayAt(now, 2, 19, 0)),
      durationMin: 90,
      flexible: false,
      venue: "Harbor Padel Club, Court 1",
      area: "Harbor District",
      totalSpots: 4,
      hostId: "p-ines",
      participantIds: ["p-ines", "p-diego", "p-maya"],
      notes: "Looking for one strong player to complete the four.",
      createdAt: created,
    },
    {
      id: "m-tempo-run",
      sport: "running",
      title: "Tempo intervals on the track",
      format: "solo",
      skill: "advanced",
      startsAt: iso(dayAt(now, 3, 18, 30)),
      durationMin: 60,
      flexible: true,
      venue: "University Track",
      area: "University Quarter",
      totalSpots: 5,
      hostId: "p-sana",
      participantIds: ["p-sana"],
      notes: "6 × 1 km at threshold. Day is flexible, tell me what works.",
      createdAt: created,
    },
    {
      id: "m-beginner-tennis",
      sport: "tennis",
      title: "Beginner doubles, relaxed rally",
      format: "2v2",
      skill: "beginner",
      startsAt: iso(dayAt(now, 4, 18, 0)),
      durationMin: 60,
      flexible: true,
      venue: "Central Park Courts",
      area: "Old Town",
      totalSpots: 4,
      hostId: "p-kwame",
      participantIds: ["p-kwame", "p-aiko"],
      notes: "Totally new players welcome. Spare racket available.",
      createdAt: created,
    },
    {
      id: "m-hoops-2v2",
      sport: "basketball",
      title: "2v2 to 21, full court",
      format: "2v2",
      skill: "advanced",
      startsAt: iso(dayAt(now, sat, 18, 0)),
      durationMin: 60,
      flexible: false,
      venue: "Harbor Sports Hall",
      area: "Harbor District",
      totalSpots: 4,
      hostId: "p-leo",
      participantIds: ["p-leo", "p-tom", "p-ines", "p-diego"],
      notes: "Full. Join the waitlist in the chat if someone drops.",
      createdAt: created,
    },
  ];
}

export function buildSeedComments(now: Date): MatchComment[] {
  const ago = (mins: number) => new Date(now.getTime() - mins * MIN).toISOString();
  return [
    { id: "c1", matchId: "m-padel-doubles", authorId: "p-diego", body: "Court's booked. Who's bringing balls?", createdAt: ago(140) },
    { id: "c2", matchId: "m-padel-doubles", authorId: "p-maya", body: "I've got a fresh tube 🎾", createdAt: ago(95) },
    { id: "c3", matchId: "m-7aside", authorId: "p-leo", body: "Need at least 10 to make it worth it. Tell your friends!", createdAt: ago(200) },
    { id: "c4", matchId: "m-7aside", authorId: "p-tom", body: "Bringing two more from work.", createdAt: ago(60) },
    { id: "c5", matchId: "m-sunday-long-run", authorId: "p-sana", body: "Route: promenade → old harbour → back. Flat.", createdAt: ago(300) },
    { id: "c6", matchId: "m-live-hoops", authorId: "p-tom", body: "We're on court 2, come through.", createdAt: ago(15) },
  ];
}

export function buildSeedSnapshot(now: Date): PlaylySnapshot {
  return {
    me: DEFAULT_ME,
    players: SEED_PLAYERS,
    matches: buildSeedMatches(now),
    comments: buildSeedComments(now),
    partnerRequests: [],
  };
}
