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

Reusable TypeScript UI components live in `components/ui/` and are imported
through `@/components/ui`. The Tailwind entry point is `app/globals.css`,
loaded by the root layout and compiled by `@tailwindcss/postcss`. The
existing site reset and page styles come from `public/_astro/` and
`public/assets/css/`. Components can also use colocated CSS Modules.

`BlurReveal` uses the installed `motion` package. Use it with `as="h1"` or
`as="h2"` for headings, and add `inView` to reveal a heading when it scrolls
into view. Use `scrollDriven` to tie the letter-by-letter reveal to the
paragraph’s scroll progress, as in the homepage’s About Me section.

To enable the [shadcn CLI](https://ui.shadcn.com/docs/installation/next#run-the-cli)
for future components:

1. Temporarily replace both Tailwind imports in `app/globals.css` with
   `@import "tailwindcss";` so the CLI can detect the stylesheet.
2. Run `npx shadcn@latest init --base base`. Check that `components.json` sets
   `tailwind.css` to `app/globals.css`, leaves `tailwind.config` empty for
   Tailwind v4, and sets `aliases.ui` to `@/components/ui`.
3. Restore the separate Tailwind theme and utilities imports and the
   `@source` directive in `app/globals.css`. Keep the generated shadcn
   imports and theme variables, and review its global styles against the
   portfolio’s existing reset.

## Build and test

```sh
npm run build
npm test
```

Publish `out/` to a static host. The export includes extensionless canonical
URLs, directory indexes, legacy `.html` addresses, and the existing `CNAME`
and `.nojekyll` files. The static export serves the installed Lenis package at
`/assets/vendor/lenis.js`. Page transitions use the browser's View Transitions
API with a CSS fallback.

## Scrolling

`public/assets/js/site-scroll.js` runs Lenis and GSAP ScrollTrigger on the same
frame clock. Use `onSiteScroll(render)` for animations that follow the page
position. On every page, Lenis smooths wheel input and mouse drags on page
backgrounds with the reference site's settings (`lerp` 0.11, wheel multiplier
0.8). Arrow, W/S, PageUp/PageDown and Home/End keys also scroll through Lenis.
Swipes use native momentum except on Work, where the gallery uses the
projected end of a gesture to settle on a slide. Other sections move with
the scroll position and never snap.
Use `data-lenis-prevent` on controls that need native scrolling, such as the
contact message field. Reduced motion keeps native wheel and touch scrolling.
