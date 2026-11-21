import type { CSSProperties } from "react"
import { Lock } from "lucide-react"

import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import { SpeedyRun } from "@/components/game/speedy-run"

/*
 * Who you can run as. Only Dash for now. Ideas for the others so far: Boing
 * gets a jump boost, and the new talker brings their own trait. Flip `ready`
 * once a runner is playable.
 */
const RUNNERS = [
  { id: "dash", ready: true },
  { id: "boing", ready: false },
  { id: "talker", ready: false },
]

function RunnerLineup() {
  return (
    <div className="mt-8">
      <h3 className="text-sm font-extrabold tracking-[0.14em] uppercase">
        Runners
      </h3>
      <ul className="mt-3 flex flex-wrap gap-3">
        {RUNNERS.map(({ id, ready }) => {
          const member = crewMember(id)
          return (
            <li
              key={id}
              className="runner-chip"
              data-locked={!ready || undefined}
              style={{ "--c": member.color } as CSSProperties}
            >
              <StickFigure
                {...lookOf(member)}
                move="none"
                shadow={false}
                className="w-7"
              />
              <span className="flex flex-col leading-tight">
                <span className="font-black">{member.name}</span>
                <span className="text-xs text-muted-foreground">
                  {ready ? "Playing now" : "Coming soon"}
                </span>
              </span>
              {!ready && (
                <Lock aria-hidden="true" className="size-3.5 opacity-60" />
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Play() {
  return (
    <section
      id="play"
      data-region
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-24"
    >
      <h2 className="section-title">
        Speedy <mark>Run</mark>
      </h2>
      <p className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">
        Our first game. Run as Dash, the speediest doodle in the crew, and see
        how far you get before the spikes or the sun get you.
      </p>
      <div className="mt-10">
        <SpeedyRun />
      </div>
      <RunnerLineup />
    </section>
  )
}
