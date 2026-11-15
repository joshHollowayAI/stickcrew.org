import { useCallback, useEffect, useRef, useState } from "react"

import { SPECIAL_MS, type Special } from "./types"

/**
 * Plays a one-shot special for its full duration, then clears itself.
 * Ignores new triggers while one is still playing.
 */
export function useSpecial() {
  const [active, setActive] = useState<Special | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const busy = useRef(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const play = useCallback((special: Special, onDone?: () => void) => {
    if (busy.current) {
      return false
    }
    busy.current = true
    setActive(special)
    timer.current = window.setTimeout(() => {
      busy.current = false
      setActive(null)
      onDone?.()
    }, SPECIAL_MS[special])
    return true
  }, [])

  return [active, play] as const
}

/**
 * Page-wide scroll effects:
 * - pauses every animation inside a [data-region] that is off screen
 * - pops [data-reveal] elements in the first time they scroll into view
 */
export function useScrollEffects() {
  useEffect(() => {
    const regions = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute("data-paused", !entry.isIntersecting)
        }
      },
      { rootMargin: "120px 0px" }
    )
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-shown", "")
            reveals.unobserve(entry.target)
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    )

    document
      .querySelectorAll("[data-region]")
      .forEach((el) => regions.observe(el))
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => reveals.observe(el))

    return () => {
      regions.disconnect()
      reveals.disconnect()
    }
  }, [])
}
