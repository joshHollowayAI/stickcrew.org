# stickcrew.org

The Stick Crew website. Built with Vite, React, TypeScript, Tailwind CSS v4 and [shadcn/ui](https://ui.shadcn.com).

## Development

```sh
npm install
npm run dev       # start the dev server
npm run build     # typecheck and build the static site into dist/
npm run preview   # serve the built site locally
```

## Adding shadcn components

```sh
npx shadcn@latest add <component>
```

Components land in `src/components/ui/`. Nav and footer links live in `src/config/site.ts`.

## The stick figures

Every character is one articulated SVG rig (`src/components/crew/stick-figure.tsx`).
Each joint rotates by a registered CSS custom property (`--ls` left shoulder,
`--lk` left knee, `--tr` torso and so on), so a move is just a keyframe animation
over those properties. All moves live in `src/styles/figure.css`; page-level
animation lives in `src/styles/site.css`.

- Add a move: add its name to `Move` in `src/components/crew/types.ts` and a
  `.sf[data-move="..."]` rule plus keyframes in `figure.css`. One-shot specials
  also need their duration in `SPECIAL_MS`.
- Add or change a crew member: `src/components/crew/crew.ts`.
- Ambient loops stop for visitors with reduced motion turned on; moves they
  trigger themselves still play.
