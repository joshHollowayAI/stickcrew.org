import { useState, type CSSProperties, type ReactNode } from "react"

import { PALETTE } from "@/components/crew/crew"
import { cn } from "@/lib/utils"

const SHAPES = {
  star: "M20 3 L24.5 15 L37 15.5 L27 23.5 L30.5 36 L20 28.5 L9.5 36 L13 23.5 L3 15.5 L15.5 15 Z",
  spiral:
    "M20 20 c0 -3 4 -3 4 0 c0 5 -8 5 -8 0 c0 -8 12 -8 12 0 c0 11 -16 11 -16 0 c0 -14 20 -14 20 0",
  bolt: "M23 2 L11 22 L20 22 L15 38 L30 15 L21 15 Z",
  heart:
    "M20 34 C6 24 4 14 11 9 C16 6 20 10 20 13 C20 10 24 6 29 9 C36 14 34 24 20 34 Z",
  squiggle: "M2 20 Q7 10 12 20 T22 20 T32 20 T38 18",
  asterisk: "M20 4 V36 M4 20 H36 M9 9 L31 31 M31 9 L9 31",
  circle: "M20 6 a14 14 0 1 1 -0.1 0",
  arrow: "M4 30 Q18 6 34 12 M28 6 L34 12 L27 17",
}

const DOODLES: {
  shape: keyof typeof SHAPES
  left: string
  top: string
  size: number
  color: string
  dur: number
  mobile?: boolean
}[] = [
  {
    shape: "star",
    left: "3%",
    top: "9%",
    size: 38,
    color: PALETTE[1],
    dur: 7,
    mobile: true,
  },
  {
    shape: "spiral",
    left: "90%",
    top: "6%",
    size: 46,
    color: PALETTE[4],
    dur: 9,
    mobile: true,
  },
  {
    shape: "bolt",
    left: "80%",
    top: "40%",
    size: 38,
    color: PALETTE[0],
    dur: 6,
  },
  {
    shape: "heart",
    left: "8%",
    top: "48%",
    size: 32,
    color: PALETTE[5],
    dur: 8,
  },
  {
    shape: "squiggle",
    left: "55%",
    top: "3%",
    size: 50,
    color: PALETTE[3],
    dur: 10,
  },
  {
    shape: "asterisk",
    left: "93%",
    top: "58%",
    size: 28,
    color: PALETTE[2],
    dur: 7.5,
    mobile: true,
  },
  {
    shape: "circle",
    left: "38%",
    top: "64%",
    size: 24,
    color: PALETTE[6],
    dur: 6.5,
  },
  {
    shape: "arrow",
    left: "68%",
    top: "66%",
    size: 42,
    color: PALETTE[1],
    dur: 8.5,
  },
]

/** Hand-drawn shapes drifting about behind a page title. */
export function Doodles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {DOODLES.map((d, i) => (
        <svg
          key={d.shape}
          viewBox="0 0 40 40"
          className={cn("doodle motion-loop", !d.mobile && "hidden sm:block")}
          style={
            {
              left: d.left,
              top: d.top,
              width: d.size,
              color: d.color,
              "--dur": `${d.dur}s`,
              "--delay": `${-i * 1.3}s`,
              "--dx": `${i % 2 ? 14 : -12}px`,
              "--dy": `${i % 3 ? -18 : 14}px`,
              "--rot": `${i % 2 ? 24 : -30}deg`,
            } as CSSProperties
          }
        >
          <path d={SHAPES[d.shape]} />
        </svg>
      ))}
    </div>
  )
}

/** One title letter: drops in, floats, and wobbles like jelly when touched. */
export function TitleLetter({
  char,
  index,
  children,
}: {
  char: string
  index: number
  children?: ReactNode
}) {
  const [jelly, setJelly] = useState(false)
  return (
    <span
      className="title-letter motion-loop"
      style={
        {
          "--i": index,
          "--lc": PALETTE[index % PALETTE.length],
          "--tilt": `${index % 2 ? 3 : -3}deg`,
        } as CSSProperties
      }
    >
      <span
        className={cn("title-jelly", jelly && "is-jelly")}
        onPointerEnter={() => setJelly(true)}
        onAnimationEnd={() => setJelly(false)}
      >
        {char}
      </span>
      {children}
    </span>
  )
}
