/** Every animation a figure can perform. Each maps to a keyframe set in figure.css. */
export type Move =
  // ambient loops
  | "none"
  | "idle"
  | "wave"
  | "run"
  | "walk"
  | "sleepwalk"
  | "bounce"
  | "groove"
  | "glitch"
  | "sleep"
  | "noodle"
  | "curl"
  // dance floor loops
  | "disco"
  | "robot"
  | "floss"
  | "jump"
  | "stadium"
  // scene loops
  | "sit"
  | "hang"
  | "strain"
  | "turn"
  | "jumprope"
  | "seesaw"
  | "hammer"
  | "paint"
  | "tightrope"
  // one-shot specials
  | "backflip"
  | "zoom"
  | "superjump"
  | "headspin"
  | "teleport"
  | "wakeup"
  | "explode"
  | "pump"

export type Face = "smile" | "grin" | "o" | "sleep" | "dizzy" | "focus" | "cool"

export type Accessory =
  | "crown"
  | "headband"
  | "propeller"
  | "cap"
  | "spikes"
  | "nightcap"
  | "antenna"
  | "sweatband"

export type Prop = "dumbbell" | "hammer" | "roller"

export type Holding = { left?: Prop; right?: Prop }

/**
 * Static joint overrides. Angles are in degrees, 0 means the limb hangs
 * straight down and positive rotates clockwise. bx/by are offsets in figure
 * units (the figure is 100 x 133), sx/sy are squash and stretch.
 */
export type Pose = Partial<
  Record<
    | "ls"
    | "le"
    | "rs"
    | "re"
    | "lh"
    | "lk"
    | "rh"
    | "rk"
    | "tr"
    | "hd"
    | "br"
    | "bx"
    | "by"
    | "sx"
    | "sy",
    number
  >
>

export type Special =
  | "backflip"
  | "zoom"
  | "superjump"
  | "headspin"
  | "teleport"
  | "wakeup"
  | "explode"
  | "pump"

/** How long each one-shot special runs, in ms. Must match figure.css. */
export const SPECIAL_MS: Record<Special, number> = {
  backflip: 1200,
  zoom: 1600,
  superjump: 1800,
  headspin: 2000,
  teleport: 1500,
  wakeup: 1600,
  explode: 1900,
  pump: 1800,
}

export function isSpecial(move: Move): move is Special {
  return move in SPECIAL_MS
}
