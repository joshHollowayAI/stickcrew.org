# stickcrew.org

The Stick Crew website. Built with Vite, React, TypeScript, Tailwind CSS v4 and [shadcn/ui](https://ui.shadcn.com).

## Development

```sh
npm install
npm run dev       # start the dev server
npm run build     # typecheck and build the static site into dist/
npm run preview   # serve the built site locally
```

## Working together and going live

The code lives in two GitHub repos:

- **[the-hhs-org/stickcrew.org](https://github.com/the-hhs-org/stickcrew.org)**
  (private) is where everyone works. Clone it, commit, and push to it.
- **[joshHollowayAI/stickcrew.org](https://github.com/joshHollowayAI/stickcrew.org)**
  (public) is connected to Vercel. Whatever lands on its `main` goes live on
  www.stickcrew.org. Only Josh pushes here.

Josh's copy has both as remotes, `origin` (shared) and `deploy` (Vercel). To
put the latest shared work live:

```sh
npm run deploy    # bring in origin/main, build, push to origin, push to deploy
```

It stops without pushing anything if the build fails or if the local `main`
has drifted from the shared one. The Vercel repo has to stay public: on
Vercel's free plan, private repos only deploy commits written by the account
owner.

The `old-placeholder` branch on the shared repo keeps the placeholder page
that sat there before the real site moved in.

## Adding shadcn components

```sh
npx shadcn@latest add <component>
```

Components land in `src/components/ui/`. Nav and footer links live in `src/config/site.ts`.

## Pages

Each page is its own HTML file with a small entry script:

| Page  | URL       | HTML               | Entry           | Content               |
| ----- | --------- | ------------------ | --------------- | --------------------- |
| Home  | `/`       | `index.html`       | `src/main.tsx`  | `src/App.tsx`         |
| Films | `/films/` | `films/index.html` | `src/films.tsx` | `src/pages/films.tsx` |

To add a page, copy the Films files, list the new HTML file under
`build.rolldownOptions.input` in `vite.config.ts`, and add it to `navLinks`.
Every page wraps its content in `SiteLayout` (header, footer, scroll effects).
Links from one page to a section of the home page start with a slash
(`/#crew`).

## The stick figures

Every character is one articulated SVG rig (`src/components/crew/stick-figure.tsx`).
Each joint rotates by a registered CSS custom property (`--ls` left shoulder,
`--lk` left knee, `--tr` torso and so on), so a move is just a keyframe animation
over those properties. All moves live in `src/styles/figure.css`; page-level
animation lives in `src/styles/site.css`.

- Add a move: add its name to `Move` in `src/components/crew/types.ts` and a
  `.sf[data-move="..."]` rule plus keyframes in `figure.css`. One-shot specials
  also need their duration in `SPECIAL_MS`. Set the move with the `animation`
  shorthand and leave delays to the figure's `delay` prop.
- At build time the Vite plugin in `plugins/stick-rig.ts` splits every move
  into one animation per joint. Animating the custom properties directly
  makes the browser restyle every part of every figure on every frame, which
  ran Chrome out of memory once a few dozen figures were on the page. You
  write moves the plain way and never see the split. That is also why
  `figure.css` is imported from `render-page.tsx` rather than `index.css`, where
  Tailwind would inline it before the plugin ran.
- Add or change a crew member: `src/components/crew/crew.ts`.
- The logo (the seal with Sticky in the middle) is `src/components/brand/seal-logo.tsx`.
  The company name, mission line and YouTube channel live in `src/config/site.ts`.
- Speedy Run, the runner game, is `src/components/game/speedy-run.tsx`. Its
  tuning numbers (gravity, jump, speeds, gaps) are constants at the top.
- The favicon is `public/favicon.svg`. The link preview image (what Messages
  and social sites show) is drawn in `scripts/social/og-image.html`. After
  changing either, run `sh scripts/social/render.sh` to redraw
  `og-image.png`, `apple-touch-icon.png` and `favicon.ico` (needs Chrome).
- Ambient loops stop for visitors with reduced motion turned on; moves they
  trigger themselves still play.
