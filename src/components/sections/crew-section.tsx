import type { CSSProperties } from "react"

import { Burst, useBurst } from "@/components/crew/burst"
import { lookOf } from "@/components/crew/crew-actor"
import { CREW, type CrewMember } from "@/components/crew/crew"
import { useSpecial } from "@/components/crew/hooks"
import { StickFigure } from "@/components/crew/stick-figure"
import type { Special } from "@/components/crew/types"
import { Button } from "@/components/ui/button"

/** Little flourishes drawn around each character's stage. */
function StageExtras({ id, active }: { id: string; active: Special | null }) {
  if (active) {
    return null
  }
  switch (id) {
    case "dash":
      return (
        <span aria-hidden="true" className="speedlines">
          <span />
          <span />
          <span />
        </span>
      )
    case "snooze":
      return (
        <span aria-hidden="true" className="zzz zzz-card">
          <span>z</span>
          <span>z</span>
          <span>Z</span>
        </span>
      )
    case "zap":
      return (
        <span aria-hidden="true" className="sparks">
          <svg viewBox="0 0 20 30">
            <path d="M12 0 L3 17 H9 L6 30 L17 11 H11 Z" />
          </svg>
          <svg viewBox="0 0 20 30">
            <path d="M12 0 L3 17 H9 L6 30 L17 11 H11 Z" />
          </svg>
        </span>
      )
    case "boing":
      return (
        <span aria-hidden="true" className="puffs">
          <span />
          <span />
        </span>
      )
    case "twirl":
      return (
        <span aria-hidden="true" className="notes">
          <span>{"♪"}</span>
          <span>{"♫"}</span>
          <span>{"♪"}</span>
        </span>
      )
    default:
      return null
  }
}

function CrewCard({ member, index }: { member: CrewMember; index: number }) {
  const [active, play] = useSpecial()
  const [burst, fireBurst] = useBurst()
  const move = active ?? member.idle

  const trigger = () => {
    if (play(member.special)) {
      fireBurst()
    }
  }

  return (
    <article
      data-reveal
      className="crew-card"
      style={{ "--c": member.color, "--i": index } as CSSProperties}
    >
      <div
        className="crew-stage @container"
        data-shake={active === "superjump" || undefined}
        onClick={trigger}
      >
        <div className="crew-ground" />
        <StageExtras id={member.id} active={active} />
        <div className="crew-figure">
          <StickFigure
            {...lookOf(member)}
            move={move}
            profile={member.profile}
            seed={index}
          />
        </div>
        <Burst burst={burst} />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="text-2xl font-black tracking-tight">{member.name}</h3>
          <span className="crew-role">{member.role}</span>
        </div>
        <p className="mt-2 flex-1 text-sm text-pretty text-muted-foreground">
          {member.bio}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="crew-button mt-4 self-start"
          onClick={trigger}
          disabled={active !== null}
        >
          {member.specialLabel}!
        </Button>
      </div>
    </article>
  )
}

export function CrewSection() {
  return (
    <section
      id="crew"
      data-region
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-24"
    >
      <h2 className="section-title">
        Meet the <mark>crew</mark>
      </h2>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        Eight circles on sticks, each with a lot going on. Click a stage to see
        their special move.
      </p>
      <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {CREW.map((member, i) => (
          <CrewCard key={member.id} member={member} index={i} />
        ))}
      </div>
    </section>
  )
}
