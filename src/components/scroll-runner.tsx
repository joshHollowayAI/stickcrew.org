import { useEffect, useRef, useState } from "react"

import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"

/**
 * A scroll progress bar under the header with Dash running upside down along
 * the underside of it. Dash only runs while you scroll, and cheers at the end.
 */
export function ScrollRunner() {
  const dash = crewMember("dash")
  const barRef = useRef<HTMLDivElement>(null)
  const runnerRef = useRef<HTMLDivElement>(null)
  const [running, setRunning] = useState(false)
  const [backwards, setBackwards] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const bar = barRef.current
    const runner = runnerRef.current
    if (!bar || !runner) {
      return
    }

    let raf = 0
    let stopTimer = 0
    let lastY = window.scrollY
    let isRunning = false
    let isBack = false
    let isDone = false

    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      bar.style.transform = `scaleX(${p})`
      runner.style.left = `calc(${p} * (100% - 22px))`
      const finished = p > 0.995
      if (finished !== isDone) {
        isDone = finished
        setDone(finished)
      }
    }
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(update)
      }
      const y = window.scrollY
      const back = y < lastY
      lastY = y
      if (back !== isBack) {
        isBack = back
        setBackwards(back)
      }
      if (!isRunning) {
        isRunning = true
        setRunning(true)
      }
      window.clearTimeout(stopTimer)
      stopTimer = window.setTimeout(() => {
        isRunning = false
        setRunning(false)
      }, 160)
    }

    raf = requestAnimationFrame(update)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(stopTimer)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-full"
    >
      <div ref={barRef} className="scroll-bar" />
      <div ref={runnerRef} className="scroll-runner">
        <div className="-scale-y-100">
          <StickFigure
            {...lookOf(dash)}
            move={running ? "run" : done ? "wave" : "idle"}
            profile={running}
            flip={running && backwards}
            shadow={false}
            seed={9}
          />
        </div>
      </div>
    </div>
  )
}
