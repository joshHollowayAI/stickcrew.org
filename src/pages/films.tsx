import { CrewActor, lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import { Doodles, TitleLetter } from "@/components/doodle-title"
import { SiteLayout } from "@/components/site-layout"
import { siteConfig } from "@/config/site"

const TITLE = "FILMS"

/** The Films page (served at /films/). */
export function FilmsPage() {
  const boing = crewMember("boing")
  const talker = crewMember("talker")
  const zap = crewMember("zap")

  return (
    <SiteLayout>
      <section
        id="top"
        data-region
        className="relative scroll-mt-20 overflow-x-clip pb-20 sm:pb-28"
      >
        <Doodles />

        <div className="relative mx-auto w-full max-w-6xl px-4 pt-10 sm:pt-16">
          <h1 className="hero-title films-title">
            <span className="sr-only">Films</span>
            <span aria-hidden="true" className="hero-title-row">
              {[...TITLE].map((char, i) => (
                <TitleLetter key={i} char={char} index={i}>
                  {/* Boing takes a seat on top of the F. */}
                  {i === 0 && (
                    <span className="title-sitter">
                      <StickFigure
                        {...lookOf(boing)}
                        move="sit"
                        profile
                        shadow={false}
                        seed={1}
                      />
                    </span>
                  )}
                </TitleLetter>
              ))}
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

          <p className="mt-8 max-w-2xl text-xl font-semibold text-pretty sm:text-2xl">
            {siteConfig.company} makes a selection of short and feature-length
            films.
          </p>
        </div>

        <div className="relative mx-auto mt-10 h-52 w-full max-w-6xl px-4 sm:h-64">
          <div className="absolute inset-x-4 top-0 bottom-9">
            <CrewActor
              member={talker}
              seed={3}
              className="absolute bottom-0 left-[6%] w-16 sm:w-20"
            />
            <CrewActor
              member={zap}
              seed={7}
              className="absolute right-[6%] bottom-0 w-16 sm:w-20"
            />
          </div>
          <div className="absolute inset-x-4 bottom-9 border-t-[3px] border-foreground" />
          <p className="absolute inset-x-4 bottom-1 text-center text-xs text-muted-foreground sm:text-sm">
            <span className="hint-hover">Click anyone for a surprise.</span>
            <span className="hint-touch">Tap anyone for a surprise.</span>
          </p>
        </div>
      </section>
    </SiteLayout>
  )
}
