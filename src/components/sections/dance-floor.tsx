import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Music, Pause, Plus, Sparkles } from "lucide-react"

import { Burst, useBurst } from "@/components/crew/burst"
import { CREW, PALETTE } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import {
  SPECIAL_MS,
  type Accessory,
  type Face,
  type Holding,
  type Move,
  type Special,
} from "@/components/crew/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const DANCE_MOVES: { move: Move; label: string }[] = [
  { move: "groove", label: "Groove" },
  { move: "disco", label: "Disco" },
  { move: "robot", label: "Robot" },
  { move: "floss", label: "Floss" },
  { move: "jump", label: "Jump" },
  { move: "noodle", label: "Wacky" },
  { move: "stadium", label: "The wave" },
]

const CHAOS_MOVES: Special[] = [
  "backflip",
  "headspin",
  "explode",
  "pump",
  "superjump",
  "teleport",
  "zoom",
]

const NAMES = [
  "Doodle",
  "Scribble",
  "Squiggle",
  "Smudge",
  "Inky",
  "Sketch",
  "Crayon",
  "Margin",
  "Eraser",
  "Pencil",
  "Blot",
  "Swoosh",
]
const ACCESSORIES: Accessory[][] = [
  ["crown"],
  ["headband"],
  ["propeller"],
  ["cap"],
  ["spikes"],
  ["nightcap"],
  ["antenna"],
  ["sweatband"],
  [],
]
const FACES: Face[] = ["smile", "grin", "o", "cool", "focus"]

const MAX_DANCERS = 12
/** Every dance loop length divides this, so phase offsets stay on the beat. */
const BAR_SECONDS = 2
const TILE_COLS = 8
const TILE_ROWS = 3

type Dancer = {
  key: number
  name: string
  color: string
  face: Face
  accessories: Accessory[]
  holding?: Holding
  /** Negative animation delay that keeps a late arrival on the beat. */
  delay: number
  fresh: boolean
}

const STARTING_LINEUP: Dancer[] = CREW.map((m, i) => ({
  key: i,
  name: m.name,
  color: m.color,
  face: m.face,
  accessories: m.accessories,
  holding: m.holding,
  delay: 0,
  fresh: false,
}))

/** Where a dance that started at `start` is in its bar, as a negative delay. */
function barPhase(start: number) {
  return -(((performance.now() - start) / 1000) % BAR_SECONDS)
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

/** Two staggered rows: even indexes up front, odd ones behind and smaller. */
function slotFor(index: number, total: number) {
  const back = index % 2 === 1
  const inRow = Math.floor(index / 2)
  const rowSize = back ? Math.floor(total / 2) : Math.ceil(total / 2)
  const t = back ? (inRow + 1) / (rowSize + 1) : (inRow + 0.5) / rowSize
  return { left: 6 + t * 88, back }
}

export function DanceFloor() {
  const [party, setParty] = useState(false)
  const [move, setMove] = useState<Move>("groove")
  const [dancers, setDancers] = useState(STARTING_LINEUP)
  const [specials, setSpecials] = useState<Record<number, Special>>({})
  const [burst, fireBurst] = useBurst(28)

  const clock = useRef(0)
  const nextKey = useRef(STARTING_LINEUP.length)
  const busy = useRef(new Set<number>())
  const timers = useRef(new Set<number>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((id) => window.clearTimeout(id))
  }, [])

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  }

  const phase = () => barPhase(clock.current)

  const startDance = (next: Move) => {
    clock.current = performance.now()
    setMove(next)
    setParty(true)
    setDancers((ds) => ds.map((d) => ({ ...d, delay: 0 })))
  }

  const toggleParty = () => {
    if (party) {
      setParty(false)
      return
    }
    startDance(move)
  }

  const playSpecial = (key: number, special: Special) => {
    if (busy.current.has(key)) {
      return
    }
    busy.current.add(key)
    setSpecials((s) => ({ ...s, [key]: special }))
    later(() => {
      busy.current.delete(key)
      setSpecials((s) => {
        const rest = { ...s }
        delete rest[key]
        return rest
      })
      const delay = phase()
      setDancers((ds) => ds.map((d) => (d.key === key ? { ...d, delay } : d)))
    }, SPECIAL_MS[special])
  }

  const full = dancers.length >= MAX_DANCERS

  const addDancer = () => {
    if (full) {
      return
    }
    const taken = new Set(dancers.map((d) => d.name))
    const free = NAMES.filter((n) => !taken.has(n))
    const dancer: Dancer = {
      key: nextKey.current++,
      name: free.length ? pick(free) : "Doodle",
      color: pick(PALETTE),
      face: pick(FACES),
      accessories: pick(ACCESSORIES),
      delay: phase(),
      fresh: true,
    }
    setDancers((ds) => [...ds, dancer])
  }

  const chaos = () => {
    fireBurst()
    dancers.forEach((d, i) => {
      const special = pick(CHAOS_MOVES)
      later(() => playSpecial(d.key, special), i * 90 + Math.random() * 220)
    })
  }

  const groupMove: Move = party ? move : "idle"

  return (
    <section
      id="dance"
      data-region
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-24"
    >
      <h2 className="section-title">
        The dance <mark>floor</mark>
      </h2>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        Drop the beat, pick a move, add more dancers. Click a dancer to make
        them fall apart. Press Chaos if you dare.
      </p>

      <div
        className="dance-stage @container mt-10"
        data-party={party || undefined}
      >
        <div className="dance-glow" />
        <div className="dance-beams" />
        <div className="disco">
          <span className="disco-string" />
          <span className="disco-ball" />
        </div>
        <span className="spot spot-l" />
        <span className="spot spot-r" />
        <div className="speaker speaker-l">
          <span />
          <span />
        </div>
        <div className="speaker speaker-r">
          <span />
          <span />
        </div>

        <div className="dance-floor" aria-hidden="true">
          {Array.from({ length: TILE_COLS * TILE_ROWS }, (_, i) => {
            const row = Math.floor(i / TILE_COLS)
            const col = i % TILE_COLS
            return (
              <span
                key={i}
                data-odd={(row + col) % 2 === 1 || undefined}
                style={
                  {
                    "--tc": PALETTE[(col + row * 3) % PALETTE.length],
                  } as CSSProperties
                }
              />
            )
          })}
        </div>

        {dancers.map((d, i) => {
          const { left, back } = slotFor(i, dancers.length)
          const special = specials[d.key]
          // The wave ripples left to right across the floor.
          const ripple = groupMove === "stadium" ? (left / 100) * 0.9 : 0
          return (
            <div
              key={d.key}
              className="dancer"
              data-back={back || undefined}
              style={{ left: `${left}%` }}
            >
              <div className={cn(d.fresh && "dancer-drop")}>
                <StickFigure
                  move={special ?? groupMove}
                  delay={special ? undefined : d.delay + ripple}
                  color={d.color}
                  face={d.face}
                  accessories={d.accessories}
                  holding={d.holding}
                  seed={d.key}
                  label={d.name}
                  className="cursor-pointer"
                  onClick={() => playSpecial(d.key, "explode")}
                />
              </div>
            </div>
          )
        })}

        <Burst burst={burst} className="burst burst-high" />

        {!party && (
          <p className="dance-hint">The floor is quiet. Drop the beat.</p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            className="h-11 px-5 text-base"
            onClick={toggleParty}
          >
            {party ? <Pause /> : <Music />}
            {party ? "Stop the music" : "Drop the beat"}
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-11 px-5 text-base"
            onClick={addDancer}
            disabled={full}
          >
            <Plus />
            Add a dancer
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-11 px-5 text-base"
            onClick={chaos}
          >
            <Sparkles />
            Chaos
          </Button>
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {dancers.length} on the floor{full ? ". It's packed." : ""}
          </span>
        </div>
        <div
          role="group"
          aria-label="Dance move"
          className="flex flex-wrap gap-2"
        >
          {DANCE_MOVES.map((m) => {
            const on = party && move === m.move
            return (
              <Button
                key={m.move}
                size="sm"
                variant={on ? "default" : "outline"}
                aria-pressed={on}
                onClick={() => startDance(m.move)}
              >
                {m.label}
              </Button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
