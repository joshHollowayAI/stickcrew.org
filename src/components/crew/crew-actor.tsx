import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import type { CrewMember } from "./crew"
import { useSpecial } from "./hooks"
import { StickFigure } from "./stick-figure"
import type { Move, Special } from "./types"

/** The parts of a crew member that describe how they look. */
export function lookOf(member: CrewMember) {
  return {
    color: member.color,
    face: member.face,
    accessories: member.accessories,
    holding: member.holding,
  }
}

const PROFILE_MOVES = new Set<Move>(["run", "zoom", "walk", "sleepwalk"])

/** A crew member doing their idle loop who plays their special when clicked. */
export function CrewActor({
  member,
  idle,
  seed,
  className,
  figureClassName,
  children,
}: {
  member: CrewMember
  idle?: Move
  seed?: number
  className?: string
  figureClassName?: string
  /** Extras drawn around the figure, told whether the special is playing. */
  children?: (active: Special | null) => ReactNode
}) {
  const [active, play] = useSpecial()
  const move = active ?? idle ?? member.idle

  return (
    <div className={cn("relative", className)}>
      <StickFigure
        {...lookOf(member)}
        move={move}
        profile={member.profile && PROFILE_MOVES.has(move)}
        seed={seed}
        label={`${member.name}, ${member.role}`}
        className={cn("w-full cursor-pointer", figureClassName)}
        onClick={() => play(member.special)}
      />
      {children?.(active)}
    </div>
  )
}
