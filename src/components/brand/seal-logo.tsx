import { useEffect, useId, useRef, useState } from "react"

import { Actor } from "@/components/crew/actor"
import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const GRIN_MS = 2600
const GLANCE_MS = 3400

/** A little crown, centred on (0, 0). Used as the seal's separators. */
const CROWN = "M-8 5 L-9.5 -5 L-4 -1 L0 -7.5 L4 -1 L9.5 -5 L8 5 Z"

/** Sunburst stripes behind Sticky. */
const RAYS = Array.from({ length: 16 }, (_, i) => (i * 360) / 16)

/**
 * The Stick Crew Entertainment seal: the name around the rim, a ribbon with
 * the year, and Sticky in the middle wearing an oversized crown. Sticky
 * glances from side to side until someone clicks, then turns to look right
 * at them and grins.
 */
export function SealLogo({ className }: { className?: string }) {
  const sticky = crewMember("sticky")
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [grinning, setGrinning] = useState(false)
  const [lookLeft, setLookLeft] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (grinning) {
      return
    }
    const id = window.setInterval(() => setLookLeft((v) => !v), GLANCE_MS)
    return () => window.clearInterval(id)
  }, [grinning])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const greet = () => {
    setGrinning(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setGrinning(false), GRIN_MS)
  }

  const ids = {
    top: `${uid}-top`,
    bottom: `${uid}-bottom`,
    ribbon: `${uid}-ribbon`,
    clip: `${uid}-clip`,
  }

  return (
    <button
      type="button"
      className={cn("seal", className)}
      data-grin={grinning || undefined}
      onClick={greet}
      aria-label={`${siteConfig.company} logo, established ${siteConfig.established}. Click to say hi to Sticky.`}
    >
      <svg viewBox="0 0 240 240" className="seal-svg" aria-hidden="true">
        <defs>
          <path id={ids.top} d="M30 120 A90 90 0 0 1 210 120" />
          <path id={ids.bottom} d="M19 120 A101 101 0 0 0 221 120" />
          <path id={ids.ribbon} d="M48 171 Q120 161 192 171" />
          <clipPath id={ids.clip}>
            <circle cx="120" cy="120" r="74.5" />
          </clipPath>
        </defs>

        <circle className="seal-shadow" cx="126" cy="126" r="114" />
        <circle className="seal-rim" cx="120" cy="120" r="114" />
        <circle className="seal-line" cx="120" cy="120" r="107.5" />
        <circle className="seal-dots" cx="120" cy="120" r="81.5" />

        <text className="seal-text seal-text-top">
          <textPath href={`#${ids.top}`} startOffset="50%">
            STICK CREW
          </textPath>
        </text>
        <text className="seal-text seal-text-bottom">
          <textPath href={`#${ids.bottom}`} startOffset="50%">
            ENTERTAINMENT
          </textPath>
        </text>
        <path className="seal-crown" d={CROWN} transform="translate(25 121)" />
        <path className="seal-crown" d={CROWN} transform="translate(215 121)" />

        <circle className="seal-disc" cx="120" cy="120" r="76" />
        <g clipPath={`url(#${ids.clip})`}>
          <g className="seal-rays">
            {RAYS.map((deg) => (
              <path
                key={deg}
                d="M120 120 L114 30 L126 30 Z"
                transform={`rotate(${deg} 120 120)`}
              />
            ))}
          </g>
          <g className="seal-sticky">
            <Actor
              x={120}
              y={230}
              s={1.25}
              {...lookOf(sticky)}
              move={grinning ? "beam" : "idle"}
              profile={!grinning}
              flip={!grinning && lookLeft}
              shadow={false}
              seed={4}
            />
          </g>
        </g>
        <circle className="seal-disc-edge" cx="120" cy="120" r="76" />

        {/* A glint off that grin. */}
        <path
          className="seal-glint"
          d="M143 92 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z"
        />

        <g className="seal-ribbon">
          <path
            className="seal-ribbon-tail"
            d="M52 163 L34 166 L40 175 L36 184 L56 182 Z"
          />
          <path
            className="seal-ribbon-tail"
            d="M188 163 L206 166 L200 175 L204 184 L184 182 Z"
          />
          <path
            className="seal-ribbon-band"
            d="M46 158 Q120 147 194 158 L194 183 Q120 172 46 183 Z"
          />
          <text className="seal-ribbon-text">
            <textPath href={`#${ids.ribbon}`} startOffset="50%">
              ESTABLISHED {siteConfig.established}
            </textPath>
          </text>
        </g>
      </svg>
    </button>
  )
}
