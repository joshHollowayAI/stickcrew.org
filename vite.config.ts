import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { stickRig } from "./plugins/stick-rig.ts"

// https://vite.dev/config/
export default defineConfig({
  plugins: [stickRig(), react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  // One HTML file per page. Each loads its own entry in src/.
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        films: resolve(import.meta.dirname, "films/index.html"),
      },
    },
  },
})
