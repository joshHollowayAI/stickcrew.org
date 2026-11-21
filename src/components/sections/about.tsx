import { Actor } from "@/components/crew/actor"
import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { siteConfig } from "@/config/site"

/** Flex hammers a nail, Twirl paints the sign, Snooze supervises. */
function ConstructionSite() {
  const flex = crewMember("flex")
  const twirl = crewMember("twirl")
  const snooze = crewMember("snooze")
  return (
    <svg
      viewBox="0 0 360 210"
      className="scene-svg"
      role="img"
      aria-label="The crew building a sign that says coming soon"
    >
      <line className="scene-ground" x1="0" y1="196" x2="360" y2="196" />

      {/* sign */}
      <rect
        className="sign-post"
        x="214"
        y="108"
        width="8"
        height="88"
        rx="1"
      />
      <rect
        className="sign-post"
        x="322"
        y="108"
        width="8"
        height="88"
        rx="1"
      />
      <rect
        className="sign-board"
        x="196"
        y="34"
        width="152"
        height="76"
        rx="6"
      />
      <text className="sign-text" x="272" y="66" fontSize="25">
        COMING
      </text>
      <text className="sign-text sign-text-wet" x="272" y="98" fontSize="30">
        SOON
      </text>
      <rect className="drip" x="244" y="99" width="3.5" height="9" rx="1.75" />
      <rect
        className="drip drip-2"
        x="291"
        y="99"
        width="3.5"
        height="7"
        rx="1.75"
      />

      {/* crate, nail and the bonk */}
      <g className="crate">
        <rect
          className="crate-box"
          x="90"
          y="140"
          width="60"
          height="56"
          rx="2"
        />
        <path
          className="crate-slats"
          d="M90 158 H150 M90 177 H150 M120 140 V196"
        />
        <path className="nail" d="M107 138.5 H117 M112 138.5 V143" />
      </g>
      <g className="bonk">
        <path d="M112 118 L115 126 L123 124 L117 130 L123 136 L115 134 L112 142 L109 134 L101 136 L107 130 L101 124 L109 126 Z" />
      </g>

      <Actor
        x={70}
        y={196}
        s={0.8}
        {...lookOf(flex)}
        holding={{ left: "hammer" }}
        move="hammer"
        profile
        seed={1}
      />
      <Actor
        x={170}
        y={196}
        s={0.66}
        {...lookOf(snooze)}
        move="sleep"
        seed={4}
      />
      <text className="scene-zzz" x="180" y="104">
        z
      </text>
      <text className="scene-zzz scene-zzz-2" x="186" y="96">
        Z
      </text>
      <Actor
        x={238}
        y={196}
        s={0.72}
        {...lookOf(twirl)}
        holding={{ left: "roller" }}
        move="paint"
        profile
        seed={6}
      />
    </svg>
  )
}

export function About() {
  return (
    <section
      id="about"
      data-region
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pt-24 pb-36"
    >
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <h2 className="section-title">
            <mark>About</mark>
          </h2>
          <p className="mt-4 text-lg text-pretty">
            {siteConfig.company} was established in {siteConfig.established}.{" "}
            {siteConfig.mission}
          </p>
          <p className="mt-3 text-pretty text-muted-foreground">
            More is on the way. The crew is building it right now, so please
            excuse the hammering, the wet paint and whoever is asleep on the
            job.
          </p>

          <section
            id="ai-policy"
            aria-labelledby="ai-policy-title"
            className="policy-card mt-8 scroll-mt-24"
          >
            <h3
              id="ai-policy-title"
              className="text-xl font-black tracking-tight"
            >
              How we use AI
            </h3>
            <ul className="mt-3 space-y-2 text-pretty">
              <li className="policy-yes">
                We use AI only for this website and our logos.
              </li>
              <li className="policy-no">
                We do not use AI to create our videos or our entertainment.
              </li>
            </ul>
          </section>
        </div>
        <div data-reveal className="scene-card">
          <div className="scene-frame">
            <ConstructionSite />
          </div>
        </div>
      </div>
    </section>
  )
}
