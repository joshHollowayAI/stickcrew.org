import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
// Imported on its own so the stick-rig plugin (vite.config.ts) can compile it.
import "./styles/figure.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
)
