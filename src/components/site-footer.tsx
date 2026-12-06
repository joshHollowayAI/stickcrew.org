import { YouTubeLogo } from "@/components/brand/youtube"
import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { StickFigure } from "@/components/crew/stick-figure"
import { siteConfig } from "@/config/site"

export function SiteFooter() {
  const year = new Date().getFullYear()
  const snooze = crewMember("snooze")

  return (
    <footer data-region className="relative border-t-[3px] border-foreground">
      {/* The footer's top border doubles as a tightrope. */}
      <div aria-hidden="true" className="tightrope-lane @container">
        <div className="tightrope-walker motion-loop">
          <StickFigure
            {...lookOf(snooze)}
            face="o"
            move="tightrope"
            pole
            shadow={false}
            seed={8}
          />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>
          &copy; {year} {siteConfig.company}. Established{" "}
          {siteConfig.established}. All rights reserved. No stick figures were
          harmed. Most of them reassembled.
        </p>
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
        >
          {siteConfig.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <a
            href="/#ai-policy"
            className="transition-colors hover:text-foreground"
          >
            AI policy
          </a>
          <a
            href={siteConfig.youtube.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <YouTubeLogo className="h-3.5" />
            YouTube
          </a>
        </nav>
      </div>
    </footer>
  )
}
