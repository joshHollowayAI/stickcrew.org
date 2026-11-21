import { useScrollEffects } from "@/components/crew/hooks"
import { Peeker } from "@/components/peeker"
import { About } from "@/components/sections/about"
import { CrewSection } from "@/components/sections/crew-section"
import { DanceFloor } from "@/components/sections/dance-floor"
import { Hero } from "@/components/sections/hero"
import { Parade } from "@/components/sections/parade"
import { Play } from "@/components/sections/play"
import { Scenes } from "@/components/sections/scenes"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export function App() {
  useScrollEffects()

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Parade />
        <CrewSection />
        <Play />
        <DanceFloor />
        <Scenes />
        <About />
      </main>
      <SiteFooter />
      <Peeker />
    </div>
  )
}

export default App
