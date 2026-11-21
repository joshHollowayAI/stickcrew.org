import type { Accessory, Face, Holding, Move, Special } from "./types"

export type CrewMember = {
  id: string
  name: string
  role: string
  bio: string
  color: string
  face: Face
  accessories: Accessory[]
  holding?: Holding
  profile?: boolean
  idle: Move
  special: Special
  specialLabel: string
  /** Just joined: gets a "New!" sticker on their card. */
  isNew?: boolean
}

export const CREW: CrewMember[] = [
  {
    id: "sticky",
    name: "Sticky",
    role: "The Boss",
    bio: "Drew the very first line. Wears a crown made of one zigzag and does a backflip whenever anyone says hello.",
    color: "var(--ink)",
    face: "smile",
    accessories: ["crown"],
    idle: "wave",
    special: "backflip",
    specialLabel: "Backflip",
  },
  {
    id: "dash",
    name: "Dash",
    role: "The Speedster",
    bio: "Has never walked anywhere. Not once. Runs to the fridge, runs to bed, runs in dreams.",
    color: "oklch(0.62 0.18 245)",
    face: "focus",
    accessories: ["headband"],
    profile: true,
    idle: "run",
    special: "zoom",
    specialLabel: "Zoom",
  },
  {
    id: "boing",
    name: "Boing",
    role: "The Bouncer",
    bio: "Wears a propeller hat for aerodynamics. Bounces about 40,000 times a day and has never once been tired.",
    color: "oklch(0.66 0.19 145)",
    face: "grin",
    accessories: ["propeller"],
    idle: "bounce",
    special: "superjump",
    specialLabel: "Super jump",
  },
  {
    id: "twirl",
    name: "Twirl",
    role: "The Breaker",
    bio: "Spins on a head that is literally just a circle. Either very easy or very hard. Twirl says easy.",
    color: "oklch(0.58 0.24 300)",
    face: "cool",
    accessories: ["cap"],
    idle: "groove",
    special: "headspin",
    specialLabel: "Headspin",
  },
  {
    id: "zap",
    name: "Zap",
    role: "The Glitch",
    bio: "Got sketched during a power surge. Now flickers, jitters and sometimes ends up three feet to the left.",
    color: "oklch(0.74 0.17 70)",
    face: "o",
    accessories: ["spikes"],
    idle: "glitch",
    special: "teleport",
    specialLabel: "Teleport",
  },
  {
    id: "snooze",
    name: "Snooze",
    role: "The Sleeper",
    bio: "Professional napper. Can fall asleep standing up, mid-sentence or mid dance battle. Do not wake.",
    color: "oklch(0.6 0.09 215)",
    face: "sleep",
    accessories: ["nightcap"],
    idle: "sleep",
    special: "wakeup",
    specialLabel: "Wake up",
  },
  {
    id: "noodle",
    name: "Noodle",
    role: "The Wobbler",
    bio: "No bones. Possibly no plan. Dances exactly like the inflatable tube guy outside a car wash.",
    color: "oklch(0.65 0.24 350)",
    face: "grin",
    accessories: ["antenna"],
    idle: "noodle",
    special: "explode",
    specialLabel: "Fall apart",
  },
  {
    id: "flex",
    name: "Flex",
    role: "The Muscle",
    bio: "Curls two pound dumbbells with total commitment. Every single rep is a personal best.",
    color: "oklch(0.64 0.2 35)",
    face: "focus",
    accessories: ["sweatband"],
    holding: { left: "dumbbell", right: "dumbbell" },
    idle: "curl",
    special: "pump",
    specialLabel: "Pump up",
  },
  {
    // The name has not been picked yet. Swap it in here when it has.
    id: "talker",
    name: "???",
    role: "The Talker",
    bio: "The newest member of the crew. Still has no name, mostly because nobody else can get a word in. Can rumble the ground and break just about anything.",
    color: "oklch(0.62 0.13 190)",
    face: "talk",
    accessories: [],
    holding: { left: "mic" },
    idle: "talk",
    special: "rumble",
    specialLabel: "Rumble",
    isNew: true,
  },
]

export function crewMember(id: string): CrewMember {
  const member = CREW.find((m) => m.id === id)
  if (!member) {
    throw new Error(`Unknown crew member: ${id}`)
  }
  return member
}

/** Colours for confetti, floor tiles and random new dancers. */
export const PALETTE = [
  "oklch(0.63 0.23 25)",
  "oklch(0.74 0.17 70)",
  "oklch(0.66 0.19 145)",
  "oklch(0.62 0.18 245)",
  "oklch(0.58 0.24 300)",
  "oklch(0.65 0.24 350)",
  "oklch(0.7 0.14 190)",
]
