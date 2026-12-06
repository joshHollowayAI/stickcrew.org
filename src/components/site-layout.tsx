import { useEffect, type ReactNode } from "react"

import { useScrollEffects } from "@/components/crew/hooks"
import { Peeker } from "@/components/peeker"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

/**
 * Opening a link like /#about from another page lands at the top: the
 * browser looks for #about before React has drawn it. Jump there once the
 * page and its fonts are in.
 */
function useScrollToHashOnLoad() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) {
      return
    }
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled) {
        document.getElementById(id)?.scrollIntoView({ behavior: "instant" })
      }
    })
    return () => {
      cancelled = true
    }
  }, [])
}

/** The header, footer and page-wide effects every page shares. */
export function SiteLayout({ children }: { children: ReactNode }) {
  useScrollEffects()
  useScrollToHashOnLoad()

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <Peeker />
    </div>
  )
}
