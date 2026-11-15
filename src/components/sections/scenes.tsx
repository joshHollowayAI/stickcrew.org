import { useState, type CSSProperties, type ReactNode } from "react"

import { Actor } from "@/components/crew/actor"
import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import type { Pose } from "@/components/crew/types"

/*
 * Hand positions below come from the rig geometry in stick-figure.tsx, so the
 * ropes meet the hands. If a pose changes, recompute the matching hand.
 */

// Leaning back, both arms forward. With by 2 the hand lands at (73, 56.2).
const TUG_POSE: Pose = {
  tr: -20,
  ls: -55,
  le: 0,
  rs: -55,
  re: 0,
  lh: -25,
  lk: 20,
  rh: -5,
  rk: 5,
  by: 2,
}
const TUG_S = 0.75
const TUG_ROPE_Y = 92.4
const TUG_HAND_X = 94.8

function TugOfWar() {
  const flex = crewMember("flex")
  const noodle = crewMember("noodle")
  return (
    <svg viewBox="0 0 320 170" className="scene-svg" aria-hidden="true">
      <ellipse className="scene-mud" cx="160" cy="152" rx="36" ry="5" />
      <line className="scene-ground" x1="0" y1="150" x2="320" y2="150" />
      <line
        className="scene-mark"
        x1="160"
        y1="138"
        x2="160"
        y2="160"
        strokeDasharray="3 4"
      />
      <g className="tug-group">
        <path
          className="scene-rope"
          d={`M14 104 Q48 95 ${TUG_HAND_X} ${TUG_ROPE_Y} L${320 - TUG_HAND_X} ${TUG_ROPE_Y} Q272 95 306 104`}
        />
        <path
          className="scene-ribbon"
          d={`M156 ${TUG_ROPE_Y} h8 v17 l-4 -4 l-4 4 Z`}
        />
        <Actor
          x={77.5}
          y={150}
          s={TUG_S}
          {...lookOf(flex)}
          holding={undefined}
          move="strain"
          pose={TUG_POSE}
          profile
          shadow={false}
          seed={1}
        />
        <Actor
          x={242.5}
          y={150}
          s={TUG_S}
          flip
          {...lookOf(noodle)}
          move="strain"
          pose={TUG_POSE}
          profile
          shadow={false}
          seed={4}
        />
        <path
          className="sweat sweat-l"
          d="M52 60 q-2 3 0 4.5 q2 -1.5 0 -4.5 Z"
        />
        <path
          className="sweat sweat-r"
          d="M268 60 q-2 3 0 4.5 q2 -1.5 0 -4.5 Z"
        />
      </g>
    </svg>
  )
}

function Seesaw() {
  const twirl = crewMember("twirl")
  const dash = crewMember("dash")
  const s = 0.62
  // Riders sit with the hip (figure y 82) on the plank top at y 135.
  const feetY = 135 + 51 * s
  return (
    <svg viewBox="0 0 320 170" className="scene-svg" aria-hidden="true">
      <line className="scene-ground" x1="0" y1="160" x2="320" y2="160" />
      <path className="scene-fulcrum" d="M160 138 L145 160 L175 160 Z" />
      <g className="seesaw-plank">
        <line className="scene-plank" x1="38" y1="138" x2="282" y2="138" />
        <g className="seesaw-rider" style={{ transformOrigin: "62px 135px" }}>
          <Actor
            x={62}
            y={feetY}
            s={s}
            {...lookOf(twirl)}
            move="seesaw"
            profile
            shadow={false}
            seed={2}
          />
        </g>
        <g className="seesaw-rider" style={{ transformOrigin: "258px 135px" }}>
          <Actor
            x={258}
            y={feetY}
            s={s}
            flip
            {...lookOf(dash)}
            move="seesaw"
            delay={-1.5}
            profile
            shadow={false}
            seed={5}
          />
        </g>
      </g>
      <text className="scene-shout wheee-l" x="22" y="40">
        WHEEE!
      </text>
      <text className="scene-shout wheee-r" x="298" y="40" textAnchor="end">
        WHEEE!
      </text>
    </svg>
  )
}

// Arms forward and down at -60deg: the hand lands at figure point (82.9, 61).
const TURNER_POSE: Pose = { ls: -60, le: 0, rs: -60, re: 0 }
const ROPE_Y = 104.6
const ROPE_X = 63

function JumpRope({ onJump }: { onJump: () => void }) {
  const sticky = crewMember("sticky")
  const zap = crewMember("zap")
  const boing = crewMember("boing")
  return (
    <svg viewBox="0 0 320 170" className="scene-svg" aria-hidden="true">
      <line className="scene-ground" x1="0" y1="155" x2="320" y2="155" />
      <g className="rope" onAnimationIteration={onJump}>
        <path
          className="scene-rope"
          d={`M${ROPE_X} ${ROPE_Y} Q160 209.4 ${320 - ROPE_X} ${ROPE_Y}`}
        />
      </g>
      <Actor
        x={40}
        y={155}
        s={0.7}
        {...lookOf(sticky)}
        move="turn"
        pose={TURNER_POSE}
        profile
        seed={0}
      />
      <Actor
        x={280}
        y={155}
        s={0.7}
        flip
        {...lookOf(zap)}
        move="turn"
        pose={TURNER_POSE}
        profile
        seed={3}
      />
      <Actor
        x={160}
        y={155}
        s={0.7}
        {...lookOf(boing)}
        move="jumprope"
        seed={7}
      />
    </svg>
  )
}

function SceneCard({
  title,
  caption,
  children,
  index,
}: {
  title: string
  caption: ReactNode
  children: ReactNode
  index: number
}) {
  return (
    <figure
      data-reveal
      className="scene-card"
      style={{ "--i": index } as CSSProperties}
    >
      <div className="scene-frame">{children}</div>
      <figcaption className="p-4">
        <p className="text-lg font-black tracking-tight">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{caption}</p>
      </figcaption>
    </figure>
  )
}

export function Scenes() {
  const [streak, setStreak] = useState(1337)
  return (
    <section
      id="scenes"
      data-region
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-24"
    >
      <h2 className="section-title">
        Meanwhile, in the <mark>margins</mark>
      </h2>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        What the crew gets up to when nobody is clicking on them.
      </p>
      <div className="mt-12 grid gap-7 md:grid-cols-3">
        <SceneCard
          index={0}
          title="Tug of war"
          caption="Flex versus Noodle. Day 41. Nobody has won. Nobody ever will."
        >
          <TugOfWar />
        </SceneCard>
        <SceneCard
          index={1}
          title="Seesaw"
          caption="Twirl and Dash have been going since breakfast. Neither will get off first."
        >
          <Seesaw />
        </SceneCard>
        <SceneCard
          index={2}
          title="Jump rope"
          caption={
            <>
              Boing&rsquo;s current streak:{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {streak.toLocaleString("en-US")}
              </span>{" "}
              jumps and counting.
            </>
          }
        >
          <JumpRope onJump={() => setStreak((n) => n + 1)} />
        </SceneCard>
      </div>
    </section>
  )
}
