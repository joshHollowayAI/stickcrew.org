import type { CSSProperties } from "react"

import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import type { Move } from "@/components/crew/types"

type Marcher =
  | { kind: "ball" }
  | { kind: "crew"; id: string; move: Move; profile?: boolean; flip?: boolean }

/** Front to back. Everyone moves at the same speed so the gaps hold. */
const MARCHERS: Marcher[] = [
  { kind: "ball" },
  { kind: "crew", id: "dash", move: "run", profile: true },
  { kind: "crew", id: "boing", move: "bounce" },
  { kind: "crew", id: "noodle", move: "noodle" },
  // Facing backwards while walking forwards: a moonwalk.
  { kind: "crew", id: "twirl", move: "walk", profile: true, flip: true },
  { kind: "crew", id: "zap", move: "glitch" },
  { kind: "crew", id: "snooze", move: "sleepwalk", profile: true },
  { kind: "crew", id: "sticky", move: "walk", profile: true },
  { kind: "crew", id: "flex", move: "walk", profile: true },
  // Talking the whole way, naturally.
  { kind: "crew", id: "talker", move: "talk" },
]

const MARQUEE = "STICK CREW ✶ DOODLES WITH ATTITUDE ✶ NO BONES ABOUT IT ✶ "

export function Parade() {
  return (
    <section
      aria-label="The Stick Crew parade"
      data-region
      className="parade relative overflow-hidden border-y-2 border-foreground bg-foreground text-background"
    >
      <div aria-hidden="true" className="marquee motion-loop">
        <div className="marquee-track">
          <span>{MARQUEE.repeat(3)}</span>
          <span>{MARQUEE.repeat(3)}</span>
        </div>
      </div>

      <div aria-hidden="true" className="parade-lane @container">
        {MARCHERS.map((m, i) => (
          <div
            key={m.kind === "ball" ? "ball" : m.id}
            className="marcher motion-loop"
            style={{ "--i": i, "--n": MARCHERS.length } as CSSProperties}
          >
            {m.kind === "ball" ? (
              <span className="parade-ball" />
            ) : (
              <StickFigure
                {...lookOf(crewMember(m.id))}
                move={m.move}
                profile={m.profile}
                flip={m.flip}
                seed={i}
                className="w-14 sm:w-16"
              />
            )}
          </div>
        ))}
        <div className="parade-ground" />
      </div>
    </section>
  )
}
