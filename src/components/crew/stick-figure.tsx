import type { CSSProperties, HTMLAttributes, ReactNode, SVGProps } from "react"

import { cn } from "@/lib/utils"
import {
  isSpecial,
  type Accessory,
  type Face,
  type Holding,
  type Move,
  type Pose,
  type Prop,
} from "./types"

/*
 * The rig, in figure units (viewBox 0 0 100 133, feet touch the bottom edge):
 *
 *   head    circle at (50, 22), r 11, pivots at the neck (50, 35)
 *   torso   (50, 35) to the hip (50, 82)
 *   arms    shoulder (50, 42), elbow (50, 62), hand (50, 80)
 *   legs    hip (50, 82), knee (50, 106), foot (50, 130)
 *
 * Every joint reads its angle from a CSS custom property (see figure.css), so
 * a move is nothing more than a keyframe animation over those properties.
 * Each group carries exactly one transform property, which is what lets the
 * build split every move into fast per-joint animations (plugins/stick-rig.ts).
 */

const ANGLE_KEYS = new Set([
  "ls",
  "le",
  "rs",
  "re",
  "lh",
  "lk",
  "rh",
  "rk",
  "tr",
  "hd",
  "br",
])

/** Moves that override the figure's own face. */
const MOVE_FACE: Partial<Record<Move, Face>> = {
  sleep: "sleep",
  sleepwalk: "sleep",
  wakeup: "o",
  teleport: "o",
  superjump: "grin",
  backflip: "grin",
  zoom: "grin",
  jump: "grin",
  stadium: "grin",
  seesaw: "grin",
  noodle: "grin",
  strain: "focus",
  pump: "focus",
  hammer: "focus",
  rumble: "focus",
  beam: "grin",
  leap: "grin",
  crouch: "focus",
}

const SHADES_STAY_ON = new Set<Move>(["sleep", "sleepwalk", "wakeup"])

function resolveFace(move: Move, face: Face): Face {
  if (face === "cool" && !SHADES_STAY_ON.has(move)) {
    return "cool"
  }
  return MOVE_FACE[move] ?? face
}

function poseVars(pose?: Pose) {
  const vars: Record<string, string | number> = {}
  if (!pose) {
    return vars
  }
  for (const [key, value] of Object.entries(pose)) {
    if (value === undefined) {
      continue
    }
    vars[`--${key}`] = ANGLE_KEYS.has(key) ? `${value}deg` : value
  }
  return vars
}

function Eyes({ big = false }: { big?: boolean }) {
  const r = big ? 2.5 : 1.9
  const cy = big ? 20.5 : 21
  return (
    <g className="sf-eyes">
      <circle className="sf-ff" cx="45.5" cy={cy} r={r} />
      <circle className="sf-ff" cx="54.5" cy={cy} r={r} />
    </g>
  )
}

function FaceShape({ face }: { face: Face }) {
  switch (face) {
    case "grin":
      return (
        <>
          <Eyes />
          <path className="sf-ff" d="M44.5 25.3 Q50 33 55.5 25.3 Z" />
        </>
      )
    case "o":
      return (
        <>
          <Eyes big />
          <circle className="sf-fl" cx="50" cy="28" r="2.6" />
        </>
      )
    case "sleep":
      return (
        <>
          <path
            className="sf-fl"
            d="M43.3 21 Q45.5 23.2 47.7 21 M52.3 21 Q54.5 23.2 56.7 21"
          />
          <path className="sf-fl" d="M48.5 27.5 Q50 28.6 51.5 27.5" />
        </>
      )
    case "dizzy":
      return (
        <>
          <path
            className="sf-fl"
            d="M43.8 19 l3.4 3.4 m0 -3.4 l-3.4 3.4 M52.8 19 l3.4 3.4 m0 -3.4 l-3.4 3.4"
          />
          <path
            className="sf-fl"
            d="M45 28 q1.25 -1.6 2.5 0 t2.5 0 t2.5 0 t2.5 0"
          />
        </>
      )
    case "focus":
      return (
        <>
          <Eyes />
          <path
            className="sf-fl"
            d="M43 16.8 L47.6 18.4 M57 16.8 L52.4 18.4 M46 27.2 L54 27.2"
          />
        </>
      )
    case "cool":
      return (
        <>
          <path
            className="sf-ff"
            d="M41.5 18.2 H58.5 V20.5 Q58 24.6 54.6 24.6 Q51.4 24.6 51 21 H49 Q48.6 24.6 45.4 24.6 Q42 24.6 41.5 20.5 Z"
          />
          <path className="sf-fl" d="M46 27 Q50 29.6 54 27" />
        </>
      )
    case "talk":
      return (
        <>
          <Eyes />
          <g className="sf-yap">
            <ellipse className="sf-ff" cx="50" cy="27.4" rx="3" ry="2.4" />
          </g>
        </>
      )
    case "smile":
    default:
      return (
        <>
          <Eyes />
          <path className="sf-fl" d="M45.5 26.5 Q50 30 54.5 26.5" />
        </>
      )
  }
}

function AccessoryShape({ kind }: { kind: Accessory }) {
  switch (kind) {
    case "crown":
      return (
        <path
          className="sf-acc sf-acc-crown"
          d="M40.5 10 L38.5 -1 L45 4.5 L50 -3.5 L55 4.5 L61.5 -1 L59.5 10 Z"
          transform="rotate(-8 50 10)"
        />
      )
    case "headband":
      return (
        <g className="sf-acc-headband">
          <g className="sf-tails">
            <path d="M40.5 15.5 q-7 -4 -14 -1.5" />
            <path d="M40.5 16.5 q-6 3 -12 7" />
          </g>
          <line x1="39.3" y1="16" x2="60.7" y2="16" />
        </g>
      )
    case "propeller":
      return (
        <g className="sf-acc-propeller">
          <path className="sf-acc" d="M38.6 15.5 A12 12 0 0 1 61.4 15.5 Z" />
          <line className="sf-fl" x1="50" y1="9" x2="50" y2="2.5" />
          <ellipse className="sf-propeller" cx="50" cy="2.5" rx="10" ry="2.2" />
        </g>
      )
    case "cap":
      return (
        <g className="sf-acc-cap">
          <path className="sf-ff" d="M38.8 16 A11.6 11.6 0 0 1 61.2 16 Z" />
          <line className="sf-brim" x1="40" y1="15.6" x2="28" y2="18" />
        </g>
      )
    case "spikes":
      return (
        <path
          className="sf-ff sf-acc-spikes"
          d="M39.5 14 L35 5.5 L42.5 8.5 L43.5 -1 L49.5 6.5 L55 -2 L56.8 7.8 L64.5 3.5 L60.5 14 Z"
        />
      )
    case "nightcap":
      return (
        <g className="sf-acc-nightcap">
          <path
            className="sf-acc"
            d="M38.8 15.5 C 40 2, 58 -3, 66 5 Q 71 10 73 19 L 61.2 15.5 Z"
          />
          <circle className="sf-pompom" cx="73.5" cy="21" r="3.6" />
        </g>
      )
    case "antenna":
      return (
        <g className="sf-antenna">
          <path className="sf-fl" d="M50 9 Q46 1 52 -4 Q57 -8 54 -12" />
          <circle className="sf-ff" cx="54" cy="-12.5" r="2.8" />
        </g>
      )
    case "sweatband":
      return (
        <line
          className="sf-acc-sweatband"
          x1="39.6"
          y1="16"
          x2="60.4"
          y2="16"
        />
      )
  }
}

/** Something held in a hand. Drawn in forearm space, so it swings with it. */
function PropShape({ kind }: { kind: Prop }) {
  switch (kind) {
    case "dumbbell":
      return (
        <g className="sf-prop-dumbbell">
          <line x1="42" y1="80.5" x2="58" y2="80.5" />
          <rect x="38.5" y="75" width="5" height="11" rx="1.2" />
          <rect x="56.5" y="75" width="5" height="11" rx="1.2" />
        </g>
      )
    case "hammer":
      return (
        <g className="sf-prop-hammer">
          <line x1="50" y1="76" x2="50" y2="95" />
          <rect x="42" y="93" width="16" height="7" rx="1.5" />
        </g>
      )
    case "roller":
      return (
        <g className="sf-prop-roller">
          <line x1="50" y1="77" x2="50" y2="96" />
          <rect x="40" y="95" width="20" height="7" rx="3" />
        </g>
      )
    case "mic":
      return (
        <g className="sf-prop-mic">
          <line x1="50" y1="78" x2="50" y2="83" />
          <circle cx="50" cy="86.5" r="3.8" />
        </g>
      )
  }
}

export type FigureProps = {
  move?: Move
  /** Stroke colour. Any CSS colour or var(). */
  color?: string
  face?: Face
  accessories?: readonly Accessory[]
  holding?: Holding
  /** Side-on: eyes shift forward and the far limbs fade back. Faces right. */
  profile?: boolean
  /** Balance pole for the tightrope walker. */
  pole?: boolean
  pose?: Pose
  shadow?: boolean
  /** Animation delay in seconds; negative values start mid-move. */
  delay?: number
  /** Any number; used to stagger blinks so the crew doesn't blink in unison. */
  seed?: number
}

/** The bare figure SVG. Nest it inside a scene SVG or use <StickFigure />. */
export function FigureSvg({
  move = "idle",
  color,
  face = "smile",
  accessories = [],
  holding,
  profile = false,
  pole = false,
  pose,
  shadow = true,
  delay,
  seed = 0,
  className,
  style,
  ...rest
}: FigureProps & Omit<SVGProps<SVGSVGElement>, "color">) {
  const shownFace = resolveFace(move, face)
  const special = isSpecial(move)
  const svgStyle = {
    "--c": color,
    "--blink": `${(-((seed * 1.37) % 4.6)).toFixed(2)}s`,
    ...poseVars(pose),
    // The root and every joint animate, and they all need the same delay.
    ...(delay !== undefined
      ? { animationDelay: `${delay}s`, "--sf-delay": `${delay}s` }
      : null),
    ...style,
  } as CSSProperties

  const far = profile ? "sf-far" : undefined
  const forearm = (side: "l" | "r", prop?: Prop): ReactNode => (
    <g className={`sf-fore-${side}`}>
      <line className="sf-line" x1="50" y1="62" x2="50" y2="80" />
      {prop && <PropShape kind={prop} />}
    </g>
  )

  return (
    <svg
      viewBox="0 0 100 133"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      className={cn("sf", className)}
      data-move={move}
      data-loop={special || move === "none" ? undefined : ""}
      style={svgStyle}
      {...rest}
    >
      {shadow && (
        <ellipse className="sf-shadow" cx="50" cy="133" rx="19" ry="3.2" />
      )}
      <g className="sf-squash">
        <g className="sf-squash-y">
          <g className="sf-shift-x">
            <g className="sf-shift-y">
              <g className="sf-body">
                <g className={cn("sf-leg-r", far)}>
                  <line className="sf-line" x1="50" y1="82" x2="50" y2="106" />
                  <g className="sf-shin-r">
                    <line
                      className="sf-line"
                      x1="50"
                      y1="106"
                      x2="50"
                      y2="130"
                    />
                  </g>
                </g>
                <g className="sf-leg-l">
                  <line className="sf-line" x1="50" y1="82" x2="50" y2="106" />
                  <g className="sf-shin-l">
                    <line
                      className="sf-line"
                      x1="50"
                      y1="106"
                      x2="50"
                      y2="130"
                    />
                  </g>
                </g>
                <g className="sf-upper">
                  <g className={cn("sf-arm-r", far)}>
                    <line className="sf-line" x1="50" y1="42" x2="50" y2="62" />
                    {forearm("r", holding?.right)}
                  </g>
                  <line
                    className="sf-line sf-torso"
                    x1="50"
                    y1="35"
                    x2="50"
                    y2="82"
                  />
                  {pole && (
                    <path className="sf-pole" d="M-16 50 Q50 43 116 50" />
                  )}
                  <g className="sf-arm-l">
                    <line className="sf-line" x1="50" y1="42" x2="50" y2="62" />
                    {forearm("l", holding?.left)}
                  </g>
                  <g className="sf-head">
                    <circle
                      className="sf-line sf-skull"
                      cx="50"
                      cy="22"
                      r="11"
                    />
                    <g transform={profile ? "translate(4.5 0)" : undefined}>
                      <g className="sf-face-main">
                        <FaceShape face={shownFace} />
                      </g>
                      {move === "explode" && (
                        <g className="sf-face-dizzy">
                          <FaceShape face="dizzy" />
                        </g>
                      )}
                    </g>
                    {accessories.map((kind) => (
                      <AccessoryShape key={kind} kind={kind} />
                    ))}
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}

/**
 * A figure in normal page flow. The wrapper handles whole-body travel (zooming
 * off stage, super jumps, teleports); the SVG handles the pose.
 */
export function StickFigure({
  className,
  style,
  flip = false,
  label,
  ...figure
}: FigureProps & {
  className?: string
  style?: CSSProperties
  /** Mirror horizontally so a profile figure faces left. */
  flip?: boolean
  label?: string
} & Omit<HTMLAttributes<HTMLDivElement>, "color">) {
  const {
    move,
    color,
    face,
    accessories,
    holding,
    profile,
    pole,
    pose,
    shadow,
    delay,
    seed,
    ...divProps
  } = figure

  return (
    <div
      className={cn("sf-wrap", className)}
      data-move={move ?? "idle"}
      style={style}
      title={label}
      {...divProps}
    >
      <FigureSvg
        className={cn("sf-root", flip && "sf-flip")}
        move={move}
        color={color}
        face={face}
        accessories={accessories}
        holding={holding}
        profile={profile}
        pole={pole}
        pose={pose}
        shadow={shadow}
        delay={delay}
        seed={seed}
      />
    </div>
  )
}
