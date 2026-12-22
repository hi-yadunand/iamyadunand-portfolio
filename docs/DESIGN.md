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

Home, Work, Services, and Privacy use the shared scroll reveal. The closing
headline zooms into the period in “what’s next.” and the footer rises into view.
Contact uses the standard footer in document flow. Reduced motion uses the
headline and footer in document flow on every page.

## Collapsing navigation

Below 1100px, the header shows the name and three-dot button in one centered
row. On wider screens, the panel beside the name shows the four links at
the top of the page. After 100px of scrolling, it shrinks into the three-dot
button unless a link has keyboard focus.

Work opens `/work` and About targets `/#about`. The full-screen menu uses a
native dialog for focus management. The shared runtime manages scrolling,
Escape and the menu buttons. Reduced motion disables transitions.
The bar and menu use the portfolio’s PP Neue Montreal typeface.

Loading screens and titles use Yadunand Pavithran. The menu uses a still
from the profile video. Project notes describe existing work. Contact opens
an email app using the portfolio's published address.

## Services accordion

Five service cards with lightly rounded corners sit directly on the page.
Product & UI/UX Design starts open. Hovering over a card reveals its description
and feature tags, highlights its toggle in orange, and blurs the other cards. Moving
outside the list closes the hover preview. Touch and keyboard users can
activate the buttons to open and close cards. A keyboard-focused card stays
sharp. When a tap or keyboard selection closes a panel above the new heading,
the heading holds its screen position until the fold finishes or the visitor
scrolls. Hover previews leave the page scroll position alone.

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

The portfolio uses PP Neue Montreal, personal copy and contact details,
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

## Page skeletons

On first visits and reloads, `app/site/preloader.jsx` renders placeholders
for the navigation and the current page’s opening content. The skeleton
uses CSS shapes and requests no images. Once the site runtime starts,
`public/assets/js/preloader.js` starts the heading animations and fades the
skeleton over 800 ms. The page stays at its normal size. Navigation and
scroll handlers receive the completion signal after the fade. Home and
Contact start their WebGL backgrounds at that point and blend them in once
the first frame is ready.

Images reserve their space with width and height attributes or a fixed crop.
The static export creates a stylesheet of tiny blurred WebP previews from
`public/images`. Each preview is centered and never tiles. Transparent
images skip the preview so a second copy cannot show through. Full images
stay sharp once loaded, including cache hits and lazy gallery screenshots.
Keep the dimensions in the project data in sync with replacement images.

Internal links retain their arrival fade. Repeat visits in the same session
and reduced-motion visitors skip the skeleton. A 1.5-second timeout releases
the page if the fade stalls. If the runtime fails to start, CSS fades the
overlay from 3.2 to 4 seconds.

Homepage reloads without a URL fragment disable browser scroll restoration in
the head and start at the hero. The scroll controller synchronizes to zero
after layout refreshes until the loader and initial layout finish, then restores
automatic history handling. User interaction cancels initial positioning.
Back/forward navigation and explicit fragment URLs retain their existing
positioning. Regression checks simulate a saved footer position and layout
changes during the loader; live browser verification remains unavailable.

## Color themes

The footer offers Light and Dark on every page. Light is the default. The
head script reads `portfolio-theme` from local storage before the first paint.
The new palette expands from the pointer coordinates to the farthest viewport
corner. Keyboard activation uses the button center. Visitors who prefer
reduced motion or lack View Transitions support see an immediate change.

The compact navbar and expanded menu share a translucent tint, 40px
backdrop blur and a one-pixel edge inspired by [Sunday](https://www.sunday.ai/).
The edge is 10% charcoal in light mode and 20% white in dark mode.
Opening the menu also dims the page.

The [Liquid Glass](https://github.com/bilalgursen/liquid-glass) renderer
adds light and refraction behind the controls. Its three source files and
MIT license live in `components/liquid-glass`. Two multiline patterns in
`dom-snapshot.ts` use ES2017-compatible character classes. The renderer
loads after the opening animation. CSS keeps the frosted glass visible
while it loads and on devices without WebGL2.

The favicon retains its original white circle in a lossless WebP.
The theme selector slides its highlight independently of the circular reveal.

The homepage title uses the selected palette over the Waves hero.
The WebGL1 canvas keeps the supplied shader and uniforms. CSS converts its
blue-to-white output to a luminance mask and screens it over `--color-signal`,
so the wave follows the site's orange without tinting the white background.
The renderer pauses offscreen and in hidden tabs, draws a still frame for
reduced motion, and falls back to a CSS gradient without WebGL.

## Interaction feedback

Buttons compress during a press and spring back on release. The homepage
service highlight follows pointer and keyboard selection. Project cards
expand from their artwork and keep the gallery's scroll position. The Work
total counts up on entry, and the project percentage follows scrolling in
either direction. Scrolling up during dismissal restores the project.
Reduced motion keeps state changes immediate.

## Overlapping page transitions

During internal navigation, the outgoing page zooms back to 84% scale and
blurs behind the incoming page. The incoming page rises from that same scale
and expands to fill the viewport. The overlapping motion lasts 1.38 seconds
against a `#111` backdrop.

The corner sizes in `app/globals.css` follow the scale used on
[Sunday](https://www.sunday.ai/). At the default font size, inset images use
4 px, thumbnails 6 px, controls 8 px, cards and navigation 12 px, and page
transitions 16 px. Gallery images use the width of their own column to vary the radius between
8 and 16 px. Selected projects uses square corners. Large sections use
12–24 px depending on viewport width.

Native cross-document View Transitions preserve overlapping viewport snapshots
without transforming the actual document layout. The early shared head script
handles the snapshot lifecycle. Full overlap requires browser support; the
fallback animates each document separately. Reloads replay the starter loader,
and reduced motion skips both effects. See `NAVIGATION.md` for behavior and
validation details.

## Homepage section transitions

The homepage order is Hero, About, Recent work, Code and Thrive, All projects,
How I work, The record and Project notes. All projects stays at full size
throughout the scroll. Reduced motion keeps the sections in normal flow.

About trails while Recent work rises over it. Recent work trails while Code
and Thrive rises over it. Code and Thrive trails while All projects rises over
it. How I work trails while The record rises over it. The record and Project notes
share the same background color, so their join has no parallax and no color
step. At the end of Work, extra space separates the
reel from the footer call to action. The last project slide trails while the
call to action rises over it. In each join the next section is painted above
the trailing one. About, How I work, The record and the Work ending also move
the next section's content in from a little lower and end at their normal
positions; Code and Thrive slides its content in on entry. Reduced motion
keeps the sections in normal flow.

The homepage Recent work section is headed “Selected projects”. Its 12-column
grid pairs a large and a small card, then centers a wide card. The second
pair reverses the sizes. Tablets stagger the cards and phones stack them.
Hovering a project brings it forward and dims the others.

Inside the Recent work cards, each project image shifts from -9% to 9% of its
height against the card as the card crosses the viewport. The image stays
scaled at 1.2 so the frame stays covered at both ends. Other content images
keep the 5% travel.

## Home project notes

A–09 adapts the accordion from the supplied ICOMAT homepage. All five
project names stay visible. Each note opens over the first 40% of its
scroll interval and stays open for the remaining 60%. The previous note
closes as the next opens. Scrolling back reverses the line reveals,
card highlights and expanding orange glow. The accordion uses one ScrollTrigger
with 220 ms of smoothing and measures each note's height separately.

The background follows the color change on produx.design. One shared tween
moves both The record and Project notes from near-black (`#080808`) to burnt
orange (`#993f08`). It starts when The record enters the viewport and ends
when the notes leave it, scrubbed with no white center. Both sections always
have the same color, so the join between them shows no visible difference. A
separate white highlight travels up each opening card and fades in place as
the card closes. On desktop the cards blur the background behind them.

The white “Let's create what's next.” panel follows the notes in normal flow.
Extra space separates the orange notes from the panel and shows the page
background. The panel stays white in both themes. Reduced motion keeps the
notes at the near-black base color.

Clicking a project name or focusing it with the keyboard moves to the
middle of its reading interval. All notes appear in full when JavaScript
is unavailable, reduced motion is enabled or the viewport is under 40rem tall.
