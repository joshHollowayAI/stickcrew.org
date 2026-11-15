import { useCallback, useState, type CSSProperties } from "react"

import { PALETTE } from "./crew"

type Bit = {
  dx: number
  dy: number
  spin: number
  color: string
  shape: number
  delay: number
}

type BurstState = { id: number; bits: Bit[] } | null

function makeBits(count: number): Bit[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5
    const distance = 50 + Math.random() * 70
    return {
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 30,
      spin: (Math.random() - 0.5) * 720,
      color: PALETTE[i % PALETTE.length],
      shape: i % 3,
      delay: Math.random() * 80,
    }
  })
}

/** Confetti. Call fire() from an event handler, render <Burst burst={...} />. */
export function useBurst(count = 16) {
  const [burst, setBurst] = useState<BurstState>(null)
  const fire = useCallback(() => {
    const bits = makeBits(count)
    setBurst((prev) => ({ id: (prev?.id ?? 0) + 1, bits }))
  }, [count])
  return [burst, fire] as const
}

export function Burst({
  burst,
  className,
}: {
  burst: BurstState
  className?: string
}) {
  if (!burst) {
    return null
  }
  return (
    <div key={burst.id} className={className ?? "burst"} aria-hidden="true">
      {burst.bits.map((bit, i) => (
        <span
          key={i}
          className="burst-bit"
          data-shape={bit.shape}
          style={
            {
              "--dx": `${bit.dx}px`,
              "--dy": `${bit.dy}px`,
              "--spin": `${bit.spin}deg`,
              "--bc": bit.color,
              animationDelay: `${bit.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
