import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center gap-2 px-4">
        <a
          href="#top"
          className="mr-auto shrink-0 font-semibold tracking-tight whitespace-nowrap"
        >
          {siteConfig.name}
        </a>
        <nav aria-label="Main" className="flex items-center gap-1">
          {siteConfig.navLinks.map((link) => (
            <Button
              key={link.href}
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              asChild
            >
              <a href={link.href}>{link.label}</a>
            </Button>
          ))}
        </nav>
        <ModeToggle />
      </div>
    </header>
  )
}
