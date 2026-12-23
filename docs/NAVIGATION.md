# Website-wide smooth scrolling and page transitions

Implemented against the current static site on 2026-11-07. Existing performance
changes and the approved footer effect were captured in the baseline and retained.

## Repository layout

- Edit the Next.js route components in `app/` and the shared React components
  in `app/site/`. Run `npm run build` to generate the static HTML in `out/`.
- Site styles and browser scripts live in `public/assets/css/` and
  `public/assets/js/`. The model, video, and analytics script live alongside them.
- `public/images/` holds illustrations, profile assets, project previews, and
  section-specific images.
- `public/_astro/` holds the retained browser runtime, base stylesheet, and fonts.
- `docs/` holds the design, navigation, and performance notes. `tests/` holds
  the automated checks.

## Public page URLs

Navigation uses `/`, `/projects`, `/services`, `/contact` and `/privacy`.

The legacy `/work` route also serves the gallery and normalizes to `/projects`.
The existing early page helper replaces an old `.html` address with its clean
equivalent before processing arrival animations. Query strings, fragments and
history state are preserved without a reload or added history entry. Canonical
links use the clean public addresses.

The existing transition handler also recognizes extensionless document links.
Assets, external links, downloads and reduced-motion navigation stay native.
File-only preview servers, including VS Code Live Server, now use generated
directory indexes for `/projects`, `/services`, `/contact` and
`/privacy`. Both forms with and without a trailing slash load the actual page;
the early helper normalizes the visible URL to its clean form. Assets in these
entry documents use root paths so they also load before normalization. Directory
indexes contain the page itself, so there is no redirect loop or folder listing.

Next.js prerenders one document per route. The build copies the inner
pages and the legacy alias to directory indexes with the same content and canonical URLs as the
exported `.html` files. Use `/projects#all-projects` and `/contact` for the
project register and contact form.

## Coverage and repository audit

Each page and its generated directory index uses the shared
Lenis/GSAP integration. Next.js exports these page files to `out/`.

- `index.html`
- `projects.html`
- `services.html`
- `contact.html`
- `privacy.html`

Audited the shared base module, navigation, header/menu, project filters and
previews, sliders, services accordion/FAQ, sticky workflow, hero/drone sticky
sections, contact forms, footer animations, anchors and legacy scripts. The
existing full pages already shared the bundled Lenis installation. The gaps were
exclusive anchor handling, consistent lifecycle/reduced-motion handling and
page-to-page transitions. No active independent vertical scroll container was
found in the current HTML. Horizontal tracks/carousels and native form scrolling
were retained; unused legacy scripts were not loaded or removed.

## Shared implementation

`assets/js/site-scroll.js` owns the application-level Lenis configuration. Every
document creates one instance from the installed Lenis package. Wheel input
uses damping so successive events keep moving without restarting an easing
curve, with the PRODUX reference settings (`lerp` 0.11, wheel multiplier 0.8).
Arrow, W/S, PageUp/PageDown and Home/End keys also scroll through Lenis like the
reference. In-page links use a 1.05-second eased scroll.

One GSAP ticker callback passes milliseconds to Lenis; Lenis scroll events update
the same ScrollTrigger instance. `autoRaf: false` prevents another scrolling
loop. The callback detaches in hidden/suspended documents and while reduced
motion is requested, and attaches only once on resume. Existing drone, ASCII
and particle renderers retain their visual behaviour and are not scroll engines.

Built-in Lenis anchor handling is disabled so it cannot compete with default
fragment jumps or the delegated handler. `allowNestedScroll: true` uses the
bundled engine's native-container detection. The same Lenis instance handles
touch swipes and inertia with `syncTouch`. Menus and form controls marked
with `data-lenis-prevent` keep native scrolling.

Font/load refresh requests are coalesced using the same GSAP scheduler. Main
layout changes request a refresh, while existing component-specific refreshes
remain in place. Native sticky sections, current services/FAQ accordions and
workflow markup/controller logic are untouched. There is no replacement services
section or restoration of an earlier sticky-services design.

### Necessary generated-bundle bridge

Because the Lenis constructor and GSAP instances are private variables inside
the static bundle, `_astro/BaseLayout.astro_astro_type_script_index_0_lang.Dpw5V1aT.js`
contains three narrow application-level changes:

1. Import the shared initializer and refresh function from `assets/js/site-scroll.js`.
2. Replace the previous inline `kc()` Lenis setup with that initializer, passing
   the existing `Cc`, `hi` and `Q` instances. Existing menu code still sees `Dc`.
3. Send the existing font/load refresh requests through the shared batching hook.

A source comparison verified that reversing only those changes reproduces the
original bundle exactly. No GSAP, ScrollTrigger, Lenis vendor code, registration,
section animation calculations or library versions were altered. If an Astro
source/build project is introduced later, move this bridge into its source so a
new generated build does not overwrite it.

## Anchors, history, focus and URL handling

- A single delegated click handler manages valid same-document anchors with the
  existing `-72px` header offset. `#`, missing `#top`, and current-page Home links
  scroll to the top. IDs are decoded safely; legacy named anchors are supported.
- Normal same-page anchor clicks push one history entry, retaining other history
  state. Repeating the same hash does not add duplicate entries.
- Completion focuses the destination with `preventScroll`; a temporary `tabindex`
  is removed on blur. Missing/malformed/text fragments retain browser handling.
- Direct document/hash visits align after layout settles. Reload/back-forward
  entries keep the browser's saved position rather than being forced to the hash.
  Initial correction stops when the visitor interacts.
- Homepage reloads without a fragment start at the hero for the starter
  animation. Browser restoration is temporarily manual, and Lenis synchronizes
  to zero through loader layout changes. Automatic restoration resumes when
  initial layout finishes or the visitor interacts. Back/forward is preserved.
- Home links navigate normally from other pages. At `/`, Home scrolls to the top
  without reloading. Explicit fragment links keep in-page scrolling; modified
  clicks retain native browser behavior.
- Native history restoration is not replaced by a manual position store. A
  single one-shot frame after traversal synchronizes Lenis with the browser's
  restored position and cancels an obsolete programmatic scroll.
- Arrow/W/S, PageUp/PageDown and Home/End keys scroll smoothly through Lenis
  on every page like the reference site. Form controls, editable content,
  dialogs, nested-scroll areas and modified keys keep native behaviour, and keys
  already handled by the project gallery stay untouched.
- Query strings and hashes remain part of the destination URL.
- External links, downloads, assets, mail/telephone links, non-self targets,
  modified clicks, middle clicks and component-prevented clicks stay native.

Optional developer exceptions: `data-native-navigation` on an anchor/container
opts out of both delegated anchors and page transitions; `data-no-transition`
on an anchor opts out of a cross-document animation. No visible controls were added.

## Multi-page transitions

Same-origin HTML links use native cross-document View Transitions in supporting
browsers. Navigation starts immediately with `location.assign`, and the browser
retains both viewport snapshots for the overlapping animation. The outgoing
page recedes to 84% scale over 850 ms. A blur builds behind the incoming page
as it rises into view from the same scale with a slight tilt. It reaches full
size 1.38 seconds into the transition. A dark backdrop frames both pages.

`assets/js/page-transitions.js` registers `pageswap` and `pagereveal` in the head,
before first render. It prevents the fallback entrance from animating beneath
the native snapshot transition. Browsers without cross-document transition
support use a 610 ms outgoing recession, normal navigation, and a standalone
rising entrance. A fallback arrival at a fragment sharpens in place so the
target stays visible.
The browser owns each new document/history entry, and every document initializes
its own runtime. Existing per-page scripts and form state follow normal document
navigation; there is no fetch router or script reinjection.

A small addition to each existing head startup script consumes a short-lived
session intent before first paint. This skips a repeated loader only for an
intentional internal arrival. The destination uses entry CSS if a native
transition is unavailable or skipped. Reloads retain their starter loader.
Direct fragment links remain in-page moves.

Back/forward-cache restoration cancels a stale outgoing animation, retains the
Lenis instance, and resumes one ticker. Supporting browsers use native snapshots
for history transitions; fallback browsers retain a brief restored-page reveal.
Permanent departure disconnects observers/listeners and destroys the departing
Lenis instance.

Animation/storage failures retain navigation fallbacks. A recovery timer resets
the source page if navigation is cancelled/fails; it starts after the navigation
attempt and never delays it. Entry CSS ends at its normal transform even if the
shared module fails. Transition completion or cancellation clears native state.

## Elastic scrolling and project dismissal

`app/site/elastic-scroll.js` moves only an open project dialog at its edge.
Page tops and footers do not stretch on any route. Wheel input inside the
dialog and touch use the same spring. The page stays still while a project
dialog is open.

At the last image, start a fresh downward scroll or swipe up to close the
project. The gallery and bold text follow the same spring. A short pull
returns both to rest. Momentum from reaching the last image cannot close
the project. Arrow Down advances the pull and Page Down completes it.
Reduced motion keeps the text feedback and skips the movement.

## Mobile and reduced motion

Pinch zoom and panning while zoomed stay native on phones and tablets.
Nested scroll areas and horizontal interactions use no extra scroll engines.

Reduced motion disables wheel and touch smoothing and the scrolling ticker callback,
makes managed anchor moves immediate and skips page transitions. Live preference
changes update the engine and cancel animations without blocking navigation.
Existing section-animation startup still uses the base module's original motion
gate; no section effects were rewritten in this task.

## Files created/modified

Created:

- `assets/js/site-scroll.js` — shared scrolling, anchors, lifecycle and link transitions.
- `assets/css/site-navigation.css` — overlapping snapshot animations, fallback entrance and scroll compatibility.
- `assets/js/page-transitions.js` — early native transition lifecycle and navigation exceptions.
- `tests/site-scroll.test.mjs` — isolated controller/history/accessibility/lifecycle tests.
- `tests/site-integration.test.mjs` — all-page loading/link/runtime checks.
- `NAVIGATION.md` — this implementation and verification report.

Modified:

- The generated base module listed above: only the three integration changes.
- The root HTML documents and directory indexes each load one shared stylesheet
  and process entry intent in the head script.

All page-body markup, existing stylesheets, images, fonts, model assets, page
content, section order and existing custom animation scripts match the fresh
baseline. Earlier uncommitted performance work was preserved. No commits/pushes.

## Verification and limitations

Run:

```sh
node --test tests/site-*.test.mjs
git diff --check
```

The tests cover all nine HTML entries, script uniqueness, local links and assets,
the Lenis ticker, touch smoothing, pinch zoom, nested scrolling, reduced motion, anchor
handling, focus and history, page transitions, reloads, and cache cleanup.
Tests use controlled DOM/library fixtures plus actual repository sources; they
are **not real-browser tests**. The available browser list was empty. No browser
console, live wheel/touch feel, visual/viewport or real history restoration
results are claimed.

Manual checks still required:

1. At 375, 390, 768, 1024 and 1440px, compare every full page's layout and test
   mouse wheel, trackpad, touch, keyboard, menu, filters, sliders, services
   accordion/FAQ, sticky workflow, drone and footer effects.
2. Test same-page `#all-projects`, cross-page `contact.html#brief`, direct hash
   URLs, repeated anchors, reload at a saved position and rapid anchor clicks.
3. Test Back/Forward with and without bfcache, including after scrolling away
   from an anchor, menu interaction and navigating away mid-fade.
4. Test natural scrolling in native textarea/menu/modal/carousel containers where
   available, plus the documented opt-outs for any custom future component.
5. Test reduced motion on initial load and after changing the OS preference,
   blocked session storage, disabled JavaScript, slow navigation and animation
   cancellation. With storage blocked, native navigation works but the token-based
   arrival fade may be unavailable.
6. Check the browser console for module errors, network failures, missing assets,
   focus/scroll jumps and unwanted persisted opacity. Use a local HTTP server or
   the deployed site; file-URL module loading follows browser restrictions.
