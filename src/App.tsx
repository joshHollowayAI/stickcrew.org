import { About } from "@/components/sections/about"
import { CrewSection } from "@/components/sections/crew-section"
import { DanceFloor } from "@/components/sections/dance-floor"
import { Hero } from "@/components/sections/hero"
import { Parade } from "@/components/sections/parade"
import { Play } from "@/components/sections/play"
import { Scenes } from "@/components/sections/scenes"
import { SiteLayout } from "@/components/site-layout"

/** The home page. */
export function App() {
  return (
    <SiteLayout>
      <Hero />
      <Parade />
      <CrewSection />
      <Play />
      <DanceFloor />
      <Scenes />
      <About />
    </SiteLayout>
  )
}

export default App
