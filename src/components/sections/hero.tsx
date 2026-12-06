import { useEffect, useRef, useState } from "react"

import { SealLogo } from "@/components/brand/seal-logo"
import { YouTubeSticker } from "@/components/brand/youtube"
import { CrewActor, lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import { Doodles, TitleLetter } from "@/components/doodle-title"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const TITLE = "STICK CREW"

const SPEED = 0.42 // px per ms

/** Dash sprints along the ground toward wherever the pointer is. */
function CursorChaser() {
  const dash = crewMember("dash")
  const laneRef = useRef<HTMLDivElement>(null)
  const runnerRef = useRef<HTMLDivElement>(null)
  const [running, setRunning] = useState(false)
  const [facingLeft, setFacingLeft] = useState(false)
  const [waving, setWaving] = useState(false)

  useEffect(() => {
    const lane = laneRef.current
    const runner = runnerRef.current
    const section = lane?.closest("section")
    if (!lane || !runner || !section) {
      return
    }

    let x = (lane.clientWidth - runner.offsetWidth) / 2
    let target = x
    let raf = 0
    let last = 0
    let isRunning = false
    let isLeft = false
    let waveTimer = 0

    const place = () => {
      runner.style.transform = `translateX(${x}px)`
    }
    const setRun = (next: boolean) => {
      if (next === isRunning) {
        return
      }
      isRunning = next
      setRunning(next)
      window.clearTimeout(waveTimer)
      setWaving(!next)
      if (!next) {
        waveTimer = window.setTimeout(() => setWaving(false), 1600)
      }
    }
    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 48) : 16
      last = now
      const dx = target - x
      const step = SPEED * dt
      if (Math.abs(dx) <= step) {
        x = target
        raf = 0
        last = 0
        place()
        setRun(false)
        return
      }
      x += Math.sign(dx) * step
      const left = dx < 0
      if (left !== isLeft) {
        isLeft = left
        setFacingLeft(left)
      }
      place()
      setRun(true)
      raf = requestAnimationFrame(tick)
    }
    const aim = (event: PointerEvent) => {
      const rect = lane.getBoundingClientRect()
      const w = runner.offsetWidth
      target = Math.max(
        0,
        Math.min(rect.width - w, event.clientX - rect.left - w / 2)
      )
      if (!raf && Math.abs(target - x) > 12) {
        raf = requestAnimationFrame(tick)
      }
    }
    const onResize = () => {
      const max = lane.clientWidth - runner.offsetWidth
      x = Math.min(x, max)
      target = Math.min(target, max)
      place()
    }

    place()
    section.addEventListener("pointermove", aim)
    section.addEventListener("pointerdown", aim)
    window.addEventListener("resize", onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(waveTimer)
      section.removeEventListener("pointermove", aim)
      section.removeEventListener("pointerdown", aim)
      window.removeEventListener("resize", onResize)
    }
  }, [])

  return (
    <div ref={laneRef} className="pointer-events-none absolute inset-0">
      <div
        ref={runnerRef}
        className="absolute bottom-0 left-0 w-16 will-change-transform sm:w-20"
      >
        <StickFigure
          {...lookOf(dash)}
          move={running ? "run" : waving ? "wave" : "idle"}
          profile={running}
          flip={running && facingLeft}
          seed={3}
        />
        {running && (
          <span
            aria-hidden="true"
            className={cn("chaser-dust", facingLeft && "is-left")}
          />
        )}
      </div>
    </div>
  )
}

function Zzz() {
  return (
    <span aria-hidden="true" className="zzz">
      <span>z</span>
      <span>z</span>
      <span>Z</span>
    </span>
  )
}

export function Hero() {
  const twirl = crewMember("twirl")
  const noodle = crewMember("noodle")
  const boing = crewMember("boing")
  const snooze = crewMember("snooze")

  return (
    <section
      id="top"
      data-region
      className="hero relative scroll-mt-20 overflow-x-clip"
    >
      <Doodles />

      <div className="relative mx-auto w-full max-w-6xl px-4 pt-16 sm:pt-24">
        <p className="hero-kicker">An entertainment company</p>

        <h1 className="hero-title">
          <span className="sr-only">Stick Crew</span>
          <span aria-hidden="true" className="hero-title-row">
            {[...TITLE].map((char, i) =>
              char === " " ? (
                <span key={i} className="title-space" />
              ) : (
                <TitleLetter key={i} char={char} index={i}>
                  {i === 1 && (
                    <span className="title-sitter">
                      <StickFigure
                        {...lookOf(twirl)}
                        move="sit"
                        profile
                        shadow={false}
                        seed={1}
                      />
                    </span>
                  )}
                  {i === TITLE.length - 1 && (
                    <span className="title-hanger motion-loop">
                      <StickFigure
                        {...lookOf(noodle)}
                        move="hang"
                        shadow={false}
                        seed={6}
                      />
                    </span>
                  )}
                </TitleLetter>
              )
            )}
          </span>
        </h1>

        <svg
          aria-hidden="true"
          className="hero-squiggle"
          viewBox="0 0 600 24"
          preserveAspectRatio="none"
        >
          <path
            pathLength={1}
            d="M4 14 Q40 2 80 12 T160 12 T240 12 T320 12 T400 12 T480 12 T560 12 T596 10"
          />
        </svg>

        <div className="mt-8 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-12">
          <div>
            <p className="max-w-xl text-xl font-semibold text-pretty sm:text-2xl">
              {siteConfig.mission}
            </p>
            <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
              Meet nine doodles who climbed out of the margins and refused to go
              back. They dance, they flip, they fall apart. Mostly they fall
              apart.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="h-11 px-5 text-base" asChild>
                <a href="#crew">Meet the crew</a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 px-5 text-base"
                asChild
              >
                <a href="#play">Play Speedy Run</a>
              </Button>
            </div>
          </div>

          {/* The logo area: the seal, plus a separate link to the channel. */}
          <div className="flex flex-col items-center gap-5">
            <SealLogo className="w-56 sm:w-64" />
            <YouTubeSticker />
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-10 h-52 w-full max-w-6xl px-4 sm:h-64">
        <div className="absolute inset-x-4 top-0 bottom-9">
          <CrewActor
            member={boing}
            seed={2}
            className="absolute bottom-0 left-[2%] w-16 sm:w-20"
          />
          <CrewActor
            member={snooze}
            seed={5}
            className="absolute right-[2%] bottom-0 w-16 sm:w-20"
          >
            {(active) => !active && <Zzz />}
          </CrewActor>
          <CursorChaser />
        </div>
        <div className="absolute inset-x-4 bottom-9 border-t-[3px] border-foreground" />
        <p className="absolute inset-x-4 bottom-1 text-center text-xs text-muted-foreground sm:text-sm">
          <span className="hint-hover">
            Move your cursor around. Dash will chase it. Click anyone for a
            surprise.
          </span>
          <span className="hint-touch">
            Tap anywhere up here and Dash will chase it. Tap anyone for a
            surprise.
          </span>
        </p>
      </div>
    </section>
  )
}
