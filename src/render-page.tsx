import { StrictMode, type ReactNode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
// Imported on its own so the stick-rig plugin (vite.config.ts) can compile it.
import "./styles/figure.css"
import { ThemeProvider } from "@/components/theme-provider.tsx"

/** Starts a page. Each HTML page has a small entry file that calls this. */
export function renderPage(page: ReactNode) {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ThemeProvider>{page}</ThemeProvider>
    </StrictMode>
  )
}
