# Yadunand Pavithran’s portfolio

The portfolio uses the Next.js App Router and React. The five public pages
are prerendered, and the existing animation and form modules start after
React hydrates.

## Develop locally

```sh
npm ci
npm run dev
```

The development site is available at `http://localhost:3000`. Edit the route
components in `app/`, shared layout components in `app/site/`, and styles,
images, and browser animation modules in `public/`.

## UI components

Reusable React controls live in `components/ui/`. This is also the shadcn/ui
convention, so generated controls and shared imports can use the same folder.
The contact budget dropdown and animated cursor use TypeScript and colocated
CSS Modules. Page-level styles live in `public/assets/css/`.

To add shadcn/ui components that use Tailwind utility classes:

1. Run `npm install -D tailwindcss @tailwindcss/postcss`. Register
   `@tailwindcss/postcss` in `postcss.config.mjs`, and import
   `app/globals.css` from `app/layout.jsx`. In that stylesheet, import
   `tailwindcss/theme.css` in the `theme` layer and
   `tailwindcss/utilities.css` in the `utilities` layer to keep the site's
   existing CSS reset.
2. Run `npx shadcn@latest init` and choose Base UI. Point the generated
   `components.json` at `app/globals.css` and set its UI alias to
   `@/components/ui` so new controls land in the existing directory.

## Build and test

```sh
npm run build
npm test
```

Publish `out/` to a static host. The export includes extensionless canonical
URLs, directory indexes, legacy `.html` addresses, and the existing `CNAME`
and `.nojekyll` files. The existing full-document navigation drives the
portfolio’s page transitions, and the shared runtime manages Lenis.
