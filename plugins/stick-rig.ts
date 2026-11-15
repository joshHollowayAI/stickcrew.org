import postcss, { type AtRule, type Declaration, type Rule } from "postcss"
import type { Plugin } from "vite"

/*
 * Compiles the stick figure rig in src/styles/figure.css so it runs fast.
 *
 * figure.css is written as poses: a move's keyframes set joint angles (--ls,
 * --lk, ...) on the figure's <svg>, and each joint group reads its angle with
 * `transform: rotate(var(--ls))`. That is pleasant to write, but animating
 * inherited custom properties makes the browser restyle every part of every
 * figure on every frame. With dozens of figures on the page, Chrome made
 * garbage faster than it could collect it and the tab ran out of memory
 * while scrolling.
 *
 * This rewrites each of those keyframes into one animation per joint on that
 * joint's own transform, so a frame only restyles the joints that move. The
 * source CSS still works without this plugin, only slower, so the two always
 * agree. Joints stay on `transform` (not rotate / translate / scale) because
 * the explode special uses those to fling parts about, and the minifier
 * mangles blocks that mix the two.
 */

type Target = {
  /** Class of the SVG group that carries the joint. */
  part: string
  /** The group's transform for one keyframe value. */
  value: (v: string) => string
  /** The group's transform at rest, exactly as figure.css writes it. */
  rest: string
}

function num(v: string) {
  const n = Number(v)
  if (!Number.isFinite(n)) {
    throw new Error(`stick-rig: expected a plain number, got "${v}"`)
  }
  return n
}

const angle = (part: string, prop: string): Target => ({
  part,
  value: (v) => `rotate(${v})`,
  rest: `rotate(var(${prop}))`,
})

/** Rig variable -> the group(s) it drives. Keep in sync with figure.css. */
const JOINTS: Record<string, Target[]> = {
  "--ls": [angle("sf-arm-l", "--ls")],
  "--le": [angle("sf-fore-l", "--le")],
  "--rs": [angle("sf-arm-r", "--rs")],
  "--re": [angle("sf-fore-r", "--re")],
  "--lh": [angle("sf-leg-l", "--lh")],
  "--lk": [angle("sf-shin-l", "--lk")],
  "--rh": [angle("sf-leg-r", "--rh")],
  "--rk": [angle("sf-shin-r", "--rk")],
  "--tr": [angle("sf-upper", "--tr")],
  "--hd": [angle("sf-head", "--hd")],
  "--br": [angle("sf-body", "--br")],
  "--bx": [
    {
      part: "sf-shift-x",
      value: (v) => `translate(${num(v)}px, 0)`,
      rest: "translate(calc(var(--bx) * 1px), 0)",
    },
  ],
  "--by": [
    {
      part: "sf-shift-y",
      value: (v) => `translate(0, ${num(v)}px)`,
      rest: "translate(0, calc(var(--by) * 1px))",
    },
    {
      part: "sf-shadow",
      value: (v) => `scale(${+Math.max(0.2, 1 + num(v) / 80).toFixed(4)})`,
      rest: "scale(max(0.2, calc(1 + var(--by) / 80)))",
    },
  ],
  "--sx": [
    {
      part: "sf-squash",
      value: (v) => `scale(${num(v)}, 1)`,
      rest: "scale(var(--sx), 1)",
    },
  ],
  "--sy": [
    {
      part: "sf-squash-y",
      value: (v) => `scale(1, ${num(v)})`,
      rest: "scale(1, var(--sy))",
    },
  ],
}

const isTime = (token: string) => /^[-+]?(\d*\.)?\d+m?s$/i.test(token)
const isKeyframes = (node: AtRule) => node.name === "keyframes"
const isStart = (frame: Rule) =>
  frame.selectors.some((s) => s.trim() === "0%" || s.trim() === "from")
const easingOf = (frame: Rule) =>
  frame.nodes.find(
    (n): n is Declaration =>
      n.type === "decl" && n.prop === "animation-timing-function"
  )
const partName = (keyframes: string, part: string) =>
  `${keyframes}--${part.replace(/^sf-/, "")}`

export function compileRig(css: string): string {
  const root = postcss.parse(css)

  /** Keyframes name -> the parts it now animates, and if any of it is left. */
  const split = new Map<string, { parts: string[]; keepRoot: boolean }>()

  // 1. Split every keyframes block that sets rig variables.
  root.walkAtRules("keyframes", (keyframes) => {
    const perPart = new Map<string, { out: AtRule; target: Target }>()
    let startEasing: Declaration | undefined
    keyframes.each((frame) => {
      if (frame.type !== "rule") {
        return
      }
      const easing = easingOf(frame)
      if (isStart(frame) && easing) {
        startEasing = easing
      }
      frame.each((node) => {
        if (node.type !== "decl" || !(node.prop in JOINTS)) {
          return
        }
        for (const target of JOINTS[node.prop]) {
          let entry = perPart.get(target.part)
          if (!entry) {
            entry = {
              out: postcss.atRule({
                name: "keyframes",
                params: partName(keyframes.params, target.part),
              }),
              target,
            }
            perPart.set(target.part, entry)
          }
          let step = entry.out.nodes?.find(
            (n): n is Rule => n.type === "rule" && n.selector === frame.selector
          )
          if (!step) {
            step = postcss.rule({ selector: frame.selector })
            if (easing) {
              step.append(easing.clone())
            }
            entry.out.append(step)
          }
          step.append({ prop: "transform", value: target.value(node.value) })
        }
        node.remove()
      })
    })
    if (!perPart.size) {
      return
    }

    // A joint missing from the 0% frame still starts from rest, and the
    // browser eases it out with that frame's easing. Spell that out, or the
    // split animation would quietly fall back to the default easing.
    if (startEasing) {
      for (const { out, target } of perPart.values()) {
        const hasStart = (out.nodes ?? []).some(
          (n) => n.type === "rule" && isStart(n)
        )
        if (!hasStart) {
          out.prepend(
            postcss.rule({ selector: "0%" }).append(startEasing.clone(), {
              prop: "transform",
              value: target.rest,
            })
          )
        }
      }
    }

    // Frames left holding nothing but an easing have no work to do.
    keyframes.each((frame) => {
      if (
        frame.type === "rule" &&
        frame.nodes.every(
          (n) =>
            n.type === "comment" ||
            (n.type === "decl" && n.prop === "animation-timing-function")
        )
      ) {
        frame.remove()
      }
    })
    const keepRoot = (keyframes.nodes ?? []).some((n) => n.type === "rule")
    split.set(keyframes.params, { parts: [...perPart.keys()], keepRoot })
    keyframes.after([...perPart.values()].map((e) => e.out))
    if (!keepRoot) {
      keyframes.remove()
    }
  })

  // 2. Hand each move's animation to the joints it moves.
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && isKeyframes(rule.parent as AtRule)) {
      return
    }
    rule.each((node) => {
      if (node.type !== "decl" || !node.prop.startsWith("animation")) {
        return
      }
      const items = postcss.list.comma(node.value)
      const uses = items.some((item) =>
        postcss.list.space(item).some((t) => split.has(t))
      )
      if (!uses) {
        return
      }
      if (node.prop !== "animation") {
        throw new Error(
          `stick-rig: "${rule.selector}" uses ${node.prop}; set rig moves with the animation shorthand`
        )
      }
      for (const selector of rule.selectors) {
        if (!/\.sf(?![\w-])[^\s>+~]*$/.test(selector)) {
          throw new Error(
            `stick-rig: rig moves must be set on the .sf element, not "${selector}"`
          )
        }
      }

      const keep: string[] = []
      const perPart = new Map<string, string[]>()
      for (const item of items) {
        const tokens = postcss.list.space(item)
        const name = tokens.find((t) => split.has(t))
        const info = name ? split.get(name) : undefined
        if (!name || !info) {
          keep.push(item)
          continue
        }
        if (tokens.filter(isTime).length > 1) {
          throw new Error(
            `stick-rig: "${rule.selector}" puts a delay in the shorthand; use the figure's delay prop`
          )
        }
        if (info.keepRoot) {
          keep.push(item)
        }
        for (const part of info.parts) {
          const renamed = tokens.map((t) =>
            t === name ? partName(name, part) : t
          )
          perPart.set(part, [...(perPart.get(part) ?? []), renamed.join(" ")])
        }
      }

      if (keep.length) {
        node.value = keep.join(", ")
      } else {
        node.remove()
      }
      rule.after(
        [...perPart].map(([part, list]) =>
          postcss
            .rule({
              selector: rule.selectors.map((s) => `${s} .${part}`).join(",\n"),
            })
            .append(
              { prop: "animation", value: list.join(", ") },
              // Set by FigureSvg so dancers and riders can start mid-move.
              { prop: "animation-delay", value: "var(--sf-delay, 0s)" }
            )
        )
      )
    })
  })

  return root.toString()
}

/** Vite plugin that runs compileRig on src/styles/figure.css. */
export function stickRig(): Plugin {
  return {
    name: "stick-rig",
    enforce: "pre",
    transform(code, id) {
      if (!/[\\/]src[\\/]styles[\\/]figure\.css(\?|$)/.test(id)) {
        return null
      }
      return { code: compileRig(code), map: null }
    },
  }
}
