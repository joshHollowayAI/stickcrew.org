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
