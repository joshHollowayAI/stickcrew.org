import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"

/** Every so often Zap pops up from the bottom of the screen to say hi. */
export function Peeker() {
  const zap = crewMember("zap")
  return (
    <div aria-hidden="true" className="peeker motion-loop">
      <span className="peeker-bubble">psst!</span>
      <StickFigure {...lookOf(zap)} move="wave" shadow={false} seed={11} />
    </div>
  )
}
