import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
        <section id="top" className="scroll-mt-20">
          <h1 className="text-4xl font-semibold tracking-tight">Stick Crew</h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Welcome to stickcrew.org
          </p>
        </section>

        {/* Placeholder sections so the nav links have somewhere to go. */}
        <section id="about" className="mt-24 scroll-mt-20">
          <h2 className="text-2xl font-semibold tracking-tight">About</h2>
          <p className="mt-3 text-muted-foreground">
            More about Stick Crew is coming soon.
          </p>
        </section>

        <section id="contact" className="mt-24 scroll-mt-20">
          <h2 className="text-2xl font-semibold tracking-tight">Contact</h2>
          <p className="mt-3 text-muted-foreground">
            Contact details are coming soon.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

export default App
