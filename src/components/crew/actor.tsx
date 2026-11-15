import type { CSSProperties } from "react"

import { FigureSvg, type FigureProps } from "./stick-figure"

/**
 * A figure placed inside a scene SVG, positioned by where its feet touch the
 * ground (figure point 50, 133). `s` scales it; `flip` makes it face left.
 */
export function Actor({
  x,
  y,
  s,
  flip = false,
  style,
  ...figure
}: FigureProps & {
  x: number
  y: number
  s: number
  flip?: boolean
  style?: CSSProperties
}) {
  const tx = flip ? x + 50 * s : x - 50 * s
  const ty = y - 133 * s
  return (
    <g transform={`translate(${tx} ${ty}) scale(${flip ? -s : s} ${s})`}>
      <FigureSvg width={100} height={133} style={style} {...figure} />
    </g>
  )
}
