import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import { ArrowDown, Pause, Play, RotateCcw } from "lucide-react"

import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import type { Move } from "@/components/crew/types"
import { Button } from "@/components/ui/button"

/*
 * Speedy Run, an endless runner.
 *
 * Everything is measured in world units. The stage scales the world to fit
 * its height, so a jump is the same jump on every screen and only the view
 * ahead gets wider. The loop writes transforms straight to the DOM; React
 * only re-renders when the game status or the runner's pose changes.
 */

const WORLD_H = 260
/** Height of the ground strip at the bottom of the world. */
const GROUND = 46
const PLAYER_X = 64
const FIG_W = 54
/** The runner's centre line. */
const BODY_X = PLAYER_X + FIG_W / 2

const GRAVITY = 2900
/** Holding duck in mid-air pulls you down faster. */
const FAST_FALL = 2.4
const JUMP_V = 1000
/** Let go of jump early and the climb is capped at this speed. */
const CUT_V = 430
const MIN_HOLD_MS = 70
/** A jump pressed this soon before landing still counts. */
const BUFFER_MS = 130

const ACCEL = 7
const STAND_H = 62
const DUCK_H = 36

const POOL = 8
const SPIKE_W = 24
/** Spikes only hurt below this height. The tips are thin, so it forgives. */
const SPIKE_HIT = 24
const SUN_BOX = 60

const BEST_KEY = "stickcrew:speedy-run:best"

type Status = "ready" | "playing" | "paused" | "over"
type Pose = "ready" | "run" | "air" | "duck" | "crash"

const POSE_MOVE: Record<Pose, Move> = {
  ready: "wave",
  run: "run",
  air: "leap",
  duck: "crouch",
  crash: "explode",
}

type Obstacle = {
  slot: number
  kind: "spikes" | "sun"
  /** Left edge. */
  x: number
  w: number
  /** Spikes in the cluster. */
  n: number
  /** Sun centre, above the ground. */
  cy: number
  /** Sun hit radius. */
  r: number
  phase: number
}

type Cloud = { x: number; y: number; s: number }

type Controls = {
  start: () => void
  pause: () => void
  jump: (held: boolean) => void
  duck: (held: boolean) => void
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

function writeBest(score: number) {
  try {
    localStorage.setItem(BEST_KEY, String(score))
  } catch {
    // Private windows and blocked storage just don't remember.
  }
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v))

const pad = (n: number) => String(n).padStart(5, "0")

function SpikesArt() {
  return (
    <svg viewBox="0 0 72 34" className="sr-spikes" overflow="visible">
      <path className="sp1" d="M1 34 L12 3 L23 34 Z" />
      <path className="sp2" d="M25 34 L36 3 L47 34 Z" />
      <path className="sp3" d="M49 34 L60 3 L71 34 Z" />
    </svg>
  )
}

function SunArt() {
  return (
    <svg viewBox="-30 -30 60 60" className="sr-sun" overflow="visible">
      <g className="sr-sun-rays">
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d="M-4 -21 L0 -29 L4 -21 Z"
            transform={`rotate(${i * 36})`}
          />
        ))}
      </g>
      <circle className="sr-sun-disc" r="18" />
      {/* A sun with plans. */}
      <path className="sr-sun-line" d="M-10 -8 L-3 -5 M10 -8 L3 -5" />
      <circle className="sr-sun-ink" cx="-6" cy="-1.5" r="2" />
      <circle className="sr-sun-ink" cx="6" cy="-1.5" r="2" />
      <path className="sr-sun-ink" d="M-8 5 Q0 13 8 5 Z" />
    </svg>
  )
}

function CloudArt() {
  return (
    <svg viewBox="0 0 80 34" className="sr-cloud-art">
      <path d="M12 30 Q2 30 4 21 Q6 13 16 15 Q19 4 32 6 Q42 -1 52 8 Q64 5 66 16 Q77 17 75 26 Q74 31 66 30 Z" />
    </svg>
  )
}

export function SpeedyRun() {
  const dash = crewMember("dash")

  const stageRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLSpanElement>(null)
  const groundRef = useRef<HTMLDivElement>(null)
  const scoreRef = useRef<HTMLSpanElement>(null)
  const slotRefs = useRef<(HTMLDivElement | null)[]>([])
  const cloudRefs = useRef<(HTMLDivElement | null)[]>([])
  const primaryRef = useRef<HTMLButtonElement>(null)
  const controls = useRef<Controls | null>(null)

  const [status, setStatus] = useState<Status>("ready")
  const [pose, setPose] = useState<Pose>("ready")
  const [best, setBest] = useState(readBest)
  const [result, setResult] = useState({ score: 0, isBest: false })

  useEffect(() => {
    const stage = stageRef.current
    const world = worldRef.current
    const player = playerRef.current
    const shadow = shadowRef.current
    const ground = groundRef.current
    const scoreEl = scoreRef.current
    if (!stage || !world || !player || !shadow || !ground || !scoreEl) {
      return
    }

    let status: Status = "ready"
    let pose: Pose = "ready"
    let raf = 0
    let last = 0
    let overAt = 0
    let focusTimer = 0
    let shownScore = -1

    const e = {
      scale: 1,
      worldW: 800,
      startSpeed: 330,
      maxSpeed: 640,
      speed: 330,
      time: 0,
      dist: 0,
      y: 0,
      vy: 0,
      grounded: true,
      jumpHeld: false,
      jumpQueuedAt: -Infinity,
      jumpStartedAt: 0,
      ducking: false,
      obstacles: [] as Obstacle[],
      free: [] as number[],
      untilSpawn: 0,
      spawned: 0,
      clouds: [
        { x: 120, y: 190, s: 1 },
        { x: 470, y: 214, s: 0.7 },
        { x: 760, y: 176, s: 0.85 },
      ] as Cloud[],
    }

    const toStatus = (next: Status) => {
      status = next
      setStatus(next)
    }
    const toPose = (next: Pose) => {
      if (next !== pose) {
        pose = next
        setPose(next)
      }
    }
    const focusPrimarySoon = () => {
      window.clearTimeout(focusTimer)
      focusTimer = window.setTimeout(
        () => primaryRef.current?.focus({ preventScroll: true }),
        650
      )
    }

    const slotEl = (i: number) => slotRefs.current[i]
    const bobOf = (ob: Obstacle) => Math.sin(e.time * 3 + ob.phase) * 4

    const render = () => {
      player.style.transform = `translate3d(${PLAYER_X}px, ${-e.y}px, 0)`
      const lift = clamp(1 - e.y / 220, 0.35, 1)
      shadow.style.transform = `translateX(${BODY_X}px) scale(${lift})`
      shadow.style.opacity = String(0.16 * lift)
      ground.style.transform = `translate3d(${-(e.dist % 48)}px, 0, 0)`
      for (const ob of e.obstacles) {
        const el = slotEl(ob.slot)
        if (!el) {
          continue
        }
        const up = ob.kind === "sun" ? ob.cy + bobOf(ob) - SUN_BOX / 2 : 0
        el.style.transform = `translate3d(${ob.x}px, ${-up}px, 0)`
      }
      e.clouds.forEach((c, i) => {
        const el = cloudRefs.current[i]
        if (el) {
          el.style.transform = `translate3d(${c.x}px, ${WORLD_H - c.y}px, 0) scale(${c.s})`
        }
      })
      const score = Math.floor(e.dist / 12)
      if (score !== shownScore) {
        shownScore = score
        scoreEl.textContent = pad(score)
      }
    }

    const layout = () => {
      const h = stage.clientHeight
      const w = stage.clientWidth
      if (!h || !w) {
        return
      }
      e.scale = h / WORLD_H
      e.worldW = w / e.scale
      world.style.width = `${e.worldW}px`
      world.style.transform = `scale(${e.scale})`
      // Narrow screens see less of what's coming, so they top out slower.
      e.maxSpeed = clamp(e.worldW * 0.75, 460, 640)
      e.startSpeed = clamp(e.worldW * 0.4, 300, 340)
      render()
    }

    const hide = (slot: number) => {
      const el = slotEl(slot)
      if (el) {
        el.hidden = true
      }
    }

    const reset = () => {
      e.obstacles.forEach((ob) => hide(ob.slot))
      e.obstacles = []
      e.free = Array.from({ length: POOL }, (_, i) => i)
      e.time = 0
      e.dist = 0
      e.y = 0
      e.vy = 0
      e.grounded = true
      e.spawned = 0
      e.speed = e.startSpeed
      // The first spikes show up almost straight away.
      e.untilSpawn = 150
    }

    const spawn = () => {
      const slot = e.free.pop()
      if (slot === undefined) {
        e.untilSpawn = 60
        return
      }
      const x = e.worldW + 20
      let ob: Obstacle
      if (e.spawned >= 4 && Math.random() < 0.32) {
        // Low suns are for ducking under (or a well timed jump). High
        // suns float overhead: stay on the ground and they miss.
        const low = Math.random() < 0.55
        ob = {
          slot,
          kind: "sun",
          x,
          w: SUN_BOX,
          n: 0,
          cy: low ? 68 : 134,
          r: low ? 15 : 17,
          phase: Math.random() * Math.PI * 2,
        }
      } else {
        const most = e.spawned < 3 ? 1 : e.speed > 450 ? 3 : 2
        const n = 1 + Math.floor(Math.random() * most)
        ob = {
          slot,
          kind: "spikes",
          x,
          w: n * SPIKE_W,
          n,
          cy: 0,
          r: 0,
          phase: 0,
        }
      }
      e.obstacles.push(ob)
      e.spawned += 1

      // Gaps are measured in time, and they tighten over the first minute.
      const t = Math.min(1, e.time / 60)
      const minGap = 0.95 - 0.2 * t
      const maxGap = 1.9 - 0.5 * t
      e.untilSpawn =
        ob.w + e.speed * (minGap + Math.random() * (maxGap - minGap))
      if (ob.kind === "sun") {
        e.untilSpawn += e.speed * 0.15
      }

      const el = slotEl(slot)
      if (el) {
        el.dataset.kind = ob.kind
        el.dataset.n = String(ob.n)
        el.style.width = `${ob.w}px`
        el.hidden = false
      }
    }

    const hits = (ob: Obstacle) => {
      const ducked = e.ducking && e.grounded
      const left = BODY_X - 8
      const right = BODY_X + (ducked ? 22 : 12)
      const bottom = e.y
      const top = e.y + (ducked ? DUCK_H : STAND_H)
      if (ob.kind === "spikes") {
        return right > ob.x + 5 && left < ob.x + ob.w - 5 && bottom < SPIKE_HIT
      }
      const cx = ob.x + SUN_BOX / 2
      const cy = ob.cy + bobOf(ob)
      const nx = clamp(cx, left, right)
      const ny = clamp(cy, bottom, top)
      return (cx - nx) ** 2 + (cy - ny) ** 2 < ob.r ** 2
    }

    const crash = () => {
      cancelAnimationFrame(raf)
      raf = 0
      overAt = performance.now()
      toPose("crash")
      const score = Math.floor(e.dist / 12)
      const before = readBest()
      const isBest = score > before
      if (isBest) {
        writeBest(score)
      }
      setBest(Math.max(score, before))
      setResult({ score, isBest })
      toStatus("over")
      focusPrimarySoon()
    }

    const step = (now: number) => {
      raf = requestAnimationFrame(step)
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
      last = now
      e.time += dt
      e.speed = Math.min(e.maxSpeed, e.startSpeed + ACCEL * e.time)
      const dx = e.speed * dt
      e.dist += dx

      if (e.grounded && now - e.jumpQueuedAt <= BUFFER_MS) {
        e.grounded = false
        e.vy = JUMP_V
        e.jumpStartedAt = now
        e.jumpQueuedAt = -Infinity
      }
      if (!e.grounded) {
        if (
          !e.jumpHeld &&
          e.vy > CUT_V &&
          now - e.jumpStartedAt > MIN_HOLD_MS
        ) {
          e.vy = CUT_V
        }
        e.vy -= GRAVITY * (e.ducking ? FAST_FALL : 1) * dt
        e.y += e.vy * dt
        if (e.y <= 0) {
          e.y = 0
          e.vy = 0
          e.grounded = true
        }
      }

      for (let i = e.obstacles.length - 1; i >= 0; i--) {
        const ob = e.obstacles[i]
        ob.x -= dx
        if (ob.x + ob.w < -30) {
          hide(ob.slot)
          e.free.push(ob.slot)
          e.obstacles.splice(i, 1)
        }
      }
      e.untilSpawn -= dx
      if (e.untilSpawn <= 0) {
        spawn()
      }

      for (const c of e.clouds) {
        c.x -= dx * 0.12 * c.s
        if (c.x < -100) {
          c.x = e.worldW + 40 + Math.random() * 160
          c.y = 170 + Math.random() * 50
        }
      }

      toPose(!e.grounded ? "air" : e.ducking ? "duck" : "run")
      render()
      if (e.obstacles.some(hits)) {
        crash()
      }
    }

    const start = () => {
      if (status === "playing") {
        return
      }
      // Don't let the key that was held at the crash restart straight away.
      if (status === "over" && performance.now() - overAt < 650) {
        return
      }
      if (status !== "paused") {
        reset()
      }
      e.jumpHeld = false
      e.ducking = false
      e.jumpQueuedAt = -Infinity
      last = 0
      window.clearTimeout(focusTimer)
      toStatus("playing")
      toPose(e.grounded ? "run" : "air")
      stage.focus({ preventScroll: true })
      raf = requestAnimationFrame(step)
    }

    const pause = () => {
      if (status !== "playing") {
        return
      }
      cancelAnimationFrame(raf)
      raf = 0
      e.jumpHeld = false
      e.ducking = false
      toStatus("paused")
      focusPrimarySoon()
    }

    controls.current = {
      start,
      pause,
      jump: (held) => {
        if (held) {
          if (status !== "playing") {
            start()
            return
          }
          e.jumpHeld = true
          e.jumpQueuedAt = performance.now()
        } else {
          e.jumpHeld = false
        }
      },
      duck: (held) => {
        e.ducking = held && status === "playing"
      },
    }

    const isJumpKey = (code: string) =>
      code === "Space" || code === "ArrowUp" || code === "KeyW"
    const isDuckKey = (code: string) => code === "ArrowDown" || code === "KeyS"

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) {
        return
      }
      if (status === "playing") {
        if (isJumpKey(ev.code)) {
          ev.preventDefault()
          if (!ev.repeat) {
            e.jumpHeld = true
            e.jumpQueuedAt = performance.now()
          }
        } else if (isDuckKey(ev.code)) {
          ev.preventDefault()
          e.ducking = true
        } else if (ev.code === "KeyP" || ev.code === "Escape") {
          pause()
        }
        return
      }
      // Not running: only start from the keyboard while the stage itself
      // has focus, so Space still scrolls the page everywhere else.
      if (
        document.activeElement === stage &&
        (isJumpKey(ev.code) || ev.code === "Enter")
      ) {
        ev.preventDefault()
        if (!ev.repeat) {
          start()
        }
      }
    }
    const onKeyUp = (ev: KeyboardEvent) => {
      if (isJumpKey(ev.code)) {
        e.jumpHeld = false
      } else if (isDuckKey(ev.code)) {
        e.ducking = false
      }
    }
    const onHidden = () => {
      if (document.hidden) {
        pause()
      }
    }

    const ro = new ResizeObserver(layout)
    ro.observe(stage)
    // Scroll the game away and it waits for you. Only on the way out, so a
    // game still scrolling into view keeps running.
    let shown = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) {
          return
        }
        if (entry.intersectionRatio < 0.35 && entry.intersectionRatio < shown) {
          pause()
        }
        shown = entry.intersectionRatio
      },
      { threshold: [0, 0.35] }
    )
    io.observe(stage)
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    window.addEventListener("blur", pause)
    document.addEventListener("visibilitychange", onHidden)
    reset()
    layout()

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(focusTimer)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", pause)
      document.removeEventListener("visibilitychange", onHidden)
      controls.current = null
    }
  }, [])

  const onStageDown = (ev: PointerEvent<HTMLDivElement>) => {
    if ((ev.target as Element).closest("button, a")) {
      return
    }
    if (ev.pointerType === "mouse" && ev.button !== 0) {
      return
    }
    ev.preventDefault()
    ev.currentTarget.setPointerCapture?.(ev.pointerId)
    ev.currentTarget.focus({ preventScroll: true })
    controls.current?.jump(true)
  }
  const onStageUp = () => controls.current?.jump(false)

  const duckOn = (ev: PointerEvent<HTMLButtonElement>) => {
    ev.preventDefault()
    ev.currentTarget.setPointerCapture?.(ev.pointerId)
    controls.current?.duck(true)
  }
  const duckOff = () => controls.current?.duck(false)

  const profile = pose !== "ready"

  return (
    <div className="sr">
      <div
        ref={stageRef}
        className="sr-stage"
        data-status={status}
        tabIndex={0}
        aria-label="Speedy Run. Press Space or the up arrow to jump, hold the down arrow to duck."
        aria-describedby="sr-help"
        onPointerDown={onStageDown}
        onPointerUp={onStageUp}
        onPointerCancel={onStageUp}
        onContextMenu={(ev) => ev.preventDefault()}
      >
        <div
          ref={worldRef}
          className="sr-world"
          style={{ "--ground": `${GROUND}px` } as CSSProperties}
          aria-hidden="true"
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              ref={(el) => {
                cloudRefs.current[i] = el
              }}
              className="sr-cloud"
            >
              <CloudArt />
            </div>
          ))}

          <div className="sr-ground">
            <div ref={groundRef} className="sr-ground-texture" />
          </div>

          {Array.from({ length: POOL }, (_, i) => (
            <div
              key={i}
              ref={(el) => {
                slotRefs.current[i] = el
              }}
              className="sr-obstacle"
              hidden
            >
              <SpikesArt />
              <SunArt />
            </div>
          ))}

          <span ref={shadowRef} className="sr-shadow" />
          <div ref={playerRef} className="sr-player" style={{ width: FIG_W }}>
            <StickFigure
              {...lookOf(dash)}
              move={POSE_MOVE[pose]}
              profile={profile}
              shadow={false}
              seed={3}
            />
          </div>
        </div>

        <div className="sr-hud">
          <p className="sr-score">
            <span className="sr-score-label">Score</span>
            <span ref={scoreRef}>00000</span>
            <span className="sr-score-label sr-score-best">Best</span>
            <span>{pad(best)}</span>
          </p>
          {status === "playing" && (
            <Button
              variant="outline"
              size="icon-sm"
              className="sr-hud-button"
              aria-label="Pause"
              title="Pause (P)"
              onClick={() => controls.current?.pause()}
            >
              <Pause />
            </Button>
          )}
        </div>

        {status === "playing" && (
          <button
            type="button"
            className="sr-duck"
            aria-label="Duck"
            onPointerDown={duckOn}
            onPointerUp={duckOff}
            onPointerCancel={duckOff}
            onLostPointerCapture={duckOff}
          >
            <ArrowDown aria-hidden="true" />
            Duck
          </button>
        )}

        {status !== "playing" && (
          <div className="sr-overlay" data-status={status}>
            {status === "ready" && (
              <>
                <p className="sr-overlay-title">Speedy Run</p>
                <p className="sr-overlay-text">
                  Help Dash outrun the spikes. Watch out for the sun.
                </p>
              </>
            )}
            {status === "paused" && <p className="sr-overlay-title">Paused</p>}
            {status === "over" && (
              <>
                <p className="sr-overlay-title">Ouch!</p>
                <p className="sr-overlay-text" aria-live="polite">
                  {result.isBest ? "New best! " : ""}You scored {result.score}.
                </p>
              </>
            )}
            <Button
              ref={primaryRef}
              size="lg"
              className="mt-4 h-11 px-5 text-base"
              onClick={() => controls.current?.start()}
            >
              {status === "over" ? <RotateCcw /> : <Play />}
              {status === "ready"
                ? "Start running"
                : status === "paused"
                  ? "Keep running"
                  : "Run again"}
            </Button>
          </div>
        )}
      </div>

      <p id="sr-help" className="sr-help">
        <span className="hint-hover">
          <kbd>Space</kbd> or <kbd>↑</kbd> to jump (hold it to jump higher),{" "}
          <kbd>↓</kbd> to duck, <kbd>P</kbd> to pause.
        </span>
        <span className="hint-touch">
          Tap the game to jump (hold to jump higher). Hold Duck to duck.
        </span>
      </p>
    </div>
  )
}
