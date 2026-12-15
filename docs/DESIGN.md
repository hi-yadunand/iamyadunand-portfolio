# Footer animation reference

Scope: the shared portfolio footer background only. Existing content, profile
video, typography, orange wordmark particles, and links are preserved.

## Reference and evidence

- Reference: https://benjamincreative.me/, bottom project enquiry section.
- Inspected on 6 November 2026 using the supplied screenshot, a fresh Firecrawl
  capture, and the user's local export at
  `/Users/yadunand/Documents/GitHub/benjamincreative-me-20261106202230`.
- Live branding extraction reports `#111111` as the page background, `#FFFFFF`
  for primary text, and `#FB4618` for its orange accent. The portfolio keeps its
  own existing orange accent.
- The local scene configuration identifies gradient, circle, beam, zoom blur,
  dither, and ASCII layers with animated beam phases and speed. These establish
  that the original is a changing light field rather than a stationary ring.
- The supplied screenshot shows a near-black top grading toward charcoal below,
  with gray ASCII characters and a soft glow. The fresh screenshot URL was
  returned but its image download was unavailable; it was not visually inspected.

## Implementation choices

- Approximate the observed background grading with a `#030303` to `#171717`
  vertical gradient and a faint neutral radial glow. These gradient stops are
  visual estimates, not extracted original shader values.
- Draw a breathing ASCII ring with rotating highlights. Pre-render each glyph's
  glow in a padded sprite atlas to avoid blurring a full-footer image each frame.
  Cache grid geometry and trigonometric terms when the footer resizes.
  Anchor its origin to the footer's
  bottom edge so it expands upward, with the background glow aligned below.
  This is an original Canvas 2D
  approximation; it does not reuse the reference's proprietary shaders or runtime.
- Keep all background canvases behind content and outside the pointer hit area.
- Use the same shared assets on all 23 pages. Support mobile resizing, cap the
  backdrop canvas at one million pixels and a pixel ratio of 1, throttle drawing
  to 24 fps (12 during scrolling), and pause off screen or in hidden
  tabs. Reduced motion displays a still frame.

Live browser animation comparison was unavailable. Capture data and local scene
settings support the treatment, but exact motion and shader fidelity are not
claimed.

## Footer scroll reveal

Home, Projects, Services, and Privacy use the shared scroll reveal. The closing
headline zooms into the period in “what’s next.” and the footer rises into view.
Contact uses the standard footer in document flow. Reduced motion uses the
headline and footer in document flow on every page.

## Collapsing navigation

The [Lucas Studio reference](https://lucasstudio.framer.website/) was inspected
on 24 November 2026 through the supplied desktop states and a Firecrawl
capture of the homepage. The wide hero header places the brand on the left
and the navigation and call to action on the right. On scroll, the supplied
capture shows a centered, dark floating bar with a light call to action.

The portfolio uses Inter Tight Variable throughout the navigation bar and
an orange square drawn in CSS. The expanded header has a transparent
surface. The compact state has a charcoal surface, a subtle light border,
and a light “Let’s talk” button. The portfolio's chosen width caps are
112rem and 64rem. The bar takes 740 ms to resize in either direction. The
header compacts at 64px of scroll and expands again within 24px of the top.
On every page, the compact bar slides up once the opening content scrolls
out of view. It returns on upward scroll. The same navigation styles adapt
the text color for dark backgrounds, including the Contact page.
The bar stays visible while the mobile menu is open or a keyboard user is
focused on a navigation control. Reduced motion makes these changes instant.

Brand and content: loading screens and titles use Yadunand Pavithran. Navigation
images use local portfolio assets. Project notes describe existing work rather
than sample endorsements. Contact opens an email app using the portfolio's
published address; no delivery or response-time claim is made. The portfolio’s
project register is available at `/projects`.


## Services accordion

Five service cards with lightly rounded corners sit directly on the page.
Product & UI/UX Design starts open. Hovering over a card reveals its description
and feature tags, highlights its toggle in orange, and blurs the other cards. Moving
outside the list closes the hover preview. Touch and keyboard users can
activate the buttons to open and close cards. A keyboard-focused card stays
sharp. Scroll animation positions refresh after the card list changes height.

## Contact page layout

Reference: [Bram van Vugt’s contact page](https://www.bramvanvugt.com/contact),
captured on 10 November 2026. The two supplied desktop screenshots were visually
inspected. A fresh Firecrawl capture confirmed the field sequence, portrait link,
typography, and pill-shaped controls. The separately returned screenshot was
not inspected. Branding extraction reports Neuemontreal with a heading sample
of 76.8px and body sample of 20.4px; its general color extraction conflicts with
the light page visible in the supplied screenshots. Color extraction is not used.

Observed layout: two roughly equal columns with substantial open space, a
two-line introduction on the left, a square portrait next to an email link, and
the enquiry form on the right. Form controls have bottom borders, the service
choices are rounded pills, and the submit button has a small outlined circle.
The reference portrait is published at
`https://cdn.prod.website-files.com/6978dadfad803d74561d3cfc/6979ead3b10a3cca85c1cf7e_foioter-img.avif`;
the implementation uses the existing local `images/profile/iamyadunandhero.webp` instead.

Portfolio adaptation: retain Inter Tight, personal copy and contact details,
white text, and the orange interaction accent. The existing black ASCII
background files, horizon placement, palette, opacity, and animation settings
are unchanged. New layout styles live separately in `assets/css/contact-layout.css`.
The 2.5vw side gutters, 1.5vw column gap, responsive 48–88px heading, and generous
field spacing are implementation estimates based on the supplied images, not
extracted CSS. Below 768px the columns stack; this is an implementation choice
because the supplied evidence is desktop-only. Focus states and service checkbox
selection remain available with the keyboard.

The form asks for name, email, company, services, budget, deadline, and a project
description. Budget ranges are editable enquiry choices in INR, not published
service prices. Native validation requires name, email, and project description.
Submission prepares a local email draft and clearly tells visitors to send it
from their email app. It does not claim server delivery or clear entered details.
The original shared navigation and footer remain in place. All nine rendered
contact routes share the same layout and behavior. Local browser visual QA
remains unavailable without a connected browser.

## Project image loader

The supplied loader screenshot and the live public animation source at
`https://slater.app/17302/55042.js`, inspected on 11 November 2026, inform this
implementation. The reference scales four image wrappers from zero to full
size over 0.8 seconds, staggered by 0.5 seconds, with rotations of 7, -7, 4,
and -4 degrees. Each inner image simultaneously scales from 2 to 1 and fades
in, using `power3.out`. The counter runs for 1.9 seconds with `power2.inOut`.
The page scales up from zero with a five-degree rotation, using the reference's
`cubic-bezier(0.25, 0.1, 0.1, 0.95)` curve evaluated without another plugin.

The portfolio retains the `#111` background and centered stack, using local
Karuvin, Lobiatek, Zappo, and Spakgen images. Stable card stacking replaces
the earlier shuffle. Transform and opacity animations run on compositor
layers, and the counter remains near the bottom. The percentage follows the
entrance animation timeline.

Shared styles and animation live in `assets/css/preloader.css` and
`assets/js/preloader.js`. All rendered pages use the same markup. The existing
session flag skips repeat direct visits, while every browser reload replays
the loader on any page. Internal links retain their arrival fade, and
reduced-motion visitors skip the loader. The existing
four-second CSS fallback stays active if JavaScript fails. A 3.8-second
JavaScript fallback also restores the page and header styles if animation
execution stops. Completion restores authored inline styles and refreshes
scroll measurements after the temporary viewport crop. Mobile uses a smaller
stack, and the counter respects the bottom safe area. Browser preview was
unavailable, so the motion was checked against source rather than visually
verified in a live browser.

Homepage reloads without a URL fragment disable browser scroll restoration in
the head and start at the hero. The scroll controller synchronizes to zero
after layout refreshes until the loader and initial layout finish, then restores
automatic history handling. User interaction cancels initial positioning.
Back/forward navigation and explicit fragment URLs retain their existing
positioning. Regression checks simulate a saved footer position and layout
changes during the loader; live browser verification remains unavailable.

The homepage header and title use dark ink over the light Waves hero.
The WebGL1 canvas keeps the supplied shader and uniforms. CSS converts its
blue-to-white output to a luminance mask and screens it over `--color-signal`,
so the wave follows the site's orange without tinting the white background.
The renderer pauses offscreen and in hidden tabs, draws a still frame for
reduced motion, and falls back to a CSS gradient without WebGL.

## Overlapping page transitions

During internal navigation, the outgoing page zooms back to 84% scale and
blurs behind the incoming page. The incoming page rises from that same scale
and expands to fill the viewport. The overlapping motion lasts 1.38 seconds
against a `#111` backdrop.

Controls, panels and moving page edges use curvature-continuous corners where
supported. Controls and panels use CSS squircles, and animated clips use cubic
Bézier corners that join straight edges at zero curvature. The horizontal
radius is 4 px for controls, 5–8 px for panels and 6–10 px for page
edges at the default font size. Panel and page radii follow the shorter viewport
dimension, and the vertical radius is 75% of the horizontal radius.

Native cross-document View Transitions preserve overlapping viewport snapshots
without transforming the actual document layout. The early shared head script
handles the snapshot lifecycle. Full overlap requires browser support; the
fallback animates each document separately. Reloads replay the starter loader,
and reduced motion skips both effects. See `NAVIGATION.md` for behavior and
validation details.

## Homepage transition into The record

The supplied screenshot of the [Marginalia portfolio template](https://kedhar-components.pages.dev/#marginalia-portfolio-template)
shows the dark Projects section entering with an inset, rounded top edge below
the light Skills section. The live page capture confirms the section order.
The supplied image informs the edge treatment, and the scroll timing is a
portfolio implementation choice.

On the homepage, The record rises over Code and Thrive while the latter holds
its position, size, and brightness. A CSS clip widens the incoming section and
flattens its top corners as it moves from the bottom of the viewport to 30% from
the top. The content keeps its full layout width. Reduced motion displays both
sections in normal flow.

The footer uses the same edge animation over the pinned “Let's create what's
next.” section. On shorter footers, the edges reach full width at the end of
the page. The links settle into their original positions without changing
the footer height. Reduced motion skips the edge animation and parallax.

## Home project notes

[Marquee 01](https://21st.dev/@shadcnspace/components/marquee-01) uses compact
cards in two opposing horizontal lanes with faded edges. A–09 takes those
motion and layout cues with eight notes, portfolio project images, and
borderless cards in both themes. The lanes loop continuously while visible.
The static layout shows all notes when reduced motion is preferred or
JavaScript is unavailable.
