import { YouTubeIconLink } from "@/components/brand/youtube"
import { lookOf } from "@/components/crew/crew-actor"
import { crewMember } from "@/components/crew/crew"
import { useSpecial } from "@/components/crew/hooks"
import { StickFigure } from "@/components/crew/stick-figure"
import { ModeToggle } from "@/components/mode-toggle"
import { ScrollRunner } from "@/components/scroll-runner"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { cn, isCurrentPage } from "@/lib/utils"

export function SiteHeader() {
  const sticky = crewMember("sticky")
  const [active, play] = useSpecial()

  return (
    <header className="sticky top-0 z-50 border-b-2 border-foreground bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4">
        <a
          href="/#top"
          className="mr-auto flex shrink-0 items-center gap-2 text-lg font-black tracking-tight whitespace-nowrap"
          onPointerEnter={() => play("backflip")}
        >
          <StickFigure
            {...lookOf(sticky)}
            move={active ?? "idle"}
            shadow={false}
            className="w-6"
          />
          {siteConfig.name}
        </a>
        <nav aria-label="Main" className="flex items-center gap-0.5">
          {siteConfig.navLinks.map((link) => {
            const current = isCurrentPage(link.href)
            return (
              <Button
                key={link.href}
                variant="ghost"
                size="sm"
                className={cn(
                  "px-2 text-muted-foreground hover:text-foreground",
                  current &&
                    "text-foreground underline decoration-2 underline-offset-4",
                  link.compact && "hidden sm:inline-flex"
                )}
                asChild
              >
                <a href={link.href} aria-current={current ? "page" : undefined}>
                  {link.label}
                </a>
              </Button>
            )
          })}
        </nav>
        <YouTubeIconLink className="hidden sm:inline-flex" />
        <ModeToggle />
      </div>
      <ScrollRunner />
    </header>
  )
}
