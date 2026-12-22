// The shared base module passes the installed Lenis and its GSAP libraries here.
// ESM caches this module once per document; no second library/runtime is loaded.
let runtime;
const ENTRY_KEY = "portfolio-page-entry";
const HEADER_OFFSET = -80;
const SCROLL_TO_MOTION = {
  duration: 1.05,
  easing: (progress) => (1 - Math.cos(Math.PI * progress)) / 2,
};
const TRANSITION_EASE = "cubic-bezier(0.42, 0, 0.42, 1)";

export function anchorTarget(doc, hash) {
  if (!hash || hash === "#") return 0;
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
  const target = doc.getElementById(id) || doc.getElementsByName(id)[0];
  return target || (id === "top" ? 0 : null);
}

export function navigationURL(event, currentURL) {
  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target?.closest?.("a[href]");
  if (!link || link.hasAttribute("download") ||
      (link.target && link.target.toLowerCase() !== "_self") ||
      link.relList?.contains("external") ||
      link.closest("[data-native-navigation]") ||
      link.closest("[data-no-transition]") ||
      link.hasAttribute("data-no-transition")) return null;
  const href = link.getAttribute("href");
  if (!href?.trim()) return null;
  let url;
  try { url = new URL(href, currentURL); } catch { return null; }
  if (!/^https?:$/.test(url.protocol) || url.origin !== new URL(currentURL).origin) return null;
  return { link, url };
}

function focusTarget(target) {
  const element = target === 0 ? document.querySelector("main") : target;
  if (!element?.focus) return;
  const temporary = !element.hasAttribute("tabindex");
  if (temporary) element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: true });
  if (temporary) element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
}

function animateGlassButton(gsap, surface, signal) {
  const button = surface.parentElement;
  const sheet = surface.querySelector(".button-sheet");
  const glow = surface.querySelector(".button-glow");
  const line = button.querySelector(".button-line");
  const control = button.closest(".contact-form__choice, .portfolio-cta__link") || button;
  let animation;
  let active = false;
  gsap.set(sheet, { y: 0, yPercent: 110 });

  function update() {
    const next = control.matches(":hover, :focus-visible, :has(input:focus-visible)");
    if (active === next) return;
    active = next;
    // Stop the pending reveal as well as any tweens already in progress.
    animation?.kill();
    animation = gsap.timeline();
    if (active) {
      animation
        .fromTo(glow, { rotation: 0 }, { rotation: 120, duration: 1, ease: "power1.out" }, 0)
        .fromTo(glow, { scale: 6, opacity: 0 }, { scale: 2, opacity: 1, duration: .5, ease: "power1.out" }, 0)
        .to(glow, { opacity: 0, duration: 1, ease: "power1.out" }, .5)
        .to(sheet, { yPercent: 0, duration: .6, ease: "power2.inOut" }, .2)
        .to(line, { yPercent: -110, duration: .7, ease: "back.out(2)" }, .2);
    } else {
      animation
        .to(glow, { opacity: 0, duration: 1, ease: "power2.out" }, 0)
        .to(sheet, { yPercent: 110, duration: .5, ease: "power1.out" }, 0)
        .to(line, { yPercent: 0, duration: .8, ease: "back.out(2)" }, 0);
    }
  }

  for (const event of ["mouseenter", "mouseleave", "focusin", "focusout"]) {
    control.addEventListener(event, update, { signal });
  }
  signal.addEventListener("abort", () => {
    animation?.kill();
    gsap.set([sheet, glow, line], { clearProps: "transform,opacity" });
  }, { once: true });
  update();
}

// Translate separately from hover transforms and keep sticky pictures moving
// for the duration of the section that owns them.
function animateImages(gsap, images) {
  for (const image of images) {
    const trigger = image.closest("[data-swap-img]") ? image.closest("[data-swap]")
      : image.closest("[data-process-img]") ? image.closest("[data-process]")
      : image.parentElement;
    const travel = image.matches(".code-thrive-highlight__image, .workflow__device, .project-mockup") ? 9 : 5;
    gsap.fromTo(image, { "--image-offset": `-${travel}%` }, {
      "--image-offset": `${travel}%`,
      ease: "none",
      scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true },
    });
  }
}

function animateHomeSections(gsap, hero) {
  // Give the title and the incoming photo different speeds on the same scroll.
  const intro = hero.querySelector(".helix-hero__intro");
  gsap.timeline({
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  })
    .to(intro, { yPercent: 38, scale: 0.88, ease: "none", duration: 1 }, 0)
    .to(intro, { opacity: 0, ease: "sine.inOut", duration: 0.7 }, 0.25)
    .to(hero.querySelector(".helix-hero__footer"), { opacity: 0, ease: "sine.out", duration: 0.34 }, 0);

  const media = document.querySelector("[data-about-media]");
  const photo = media.firstElementChild;
  const zoom = () => Math.min(0.3, media.clientWidth / photo.offsetWidth - 1);
  gsap.fromTo(photo, { scale: () => 1 + zoom(), yPercent: -12 }, {
    scale: () => 1 - zoom(), yPercent: 12, ease: "none",
    scrollTrigger: {
      trigger: media, start: "top bottom", end: "bottom top",
      scrub: true, invalidateOnRefresh: true,
    },
  });

  for (const card of document.querySelectorAll("[data-project-entrance]")) {
    const preview = card.querySelector("[data-project-preview]");
    gsap.fromTo(card, {
      y: () => Math.min(preview.offsetHeight * 0.25, window.innerHeight * 0.16),
      scale: 0.96, opacity: 0.35,
    }, {
      y: 0, scale: 1, opacity: 1, clearProps: "transform,opacity", ease: "sine.out",
      scrollTrigger: {
        trigger: card.parentElement, start: "top bottom",
        end: () => `top+=${preview.offsetHeight / 2} 57%`,
        scrub: true, invalidateOnRefresh: true,
      },
    });
  }
}

// Measure actual line breaks only on layout changes. Keep the spaces between
// lines so copying the paragraph and restoring its plain text both work.
function measureNoteLines(paragraph) {
  const text = paragraph.textContent;
  const range = document.createRange();
  const starts = [];
  let previousTop;
  for (const word of text.matchAll(/\S+/g)) {
    range.setStart(paragraph.firstChild, word.index);
    range.setEnd(paragraph.firstChild, word.index + word[0].length);
    const top = range.getBoundingClientRect().top;
    if (top !== previousTop) starts.push(word.index);
    previousTop = top;
  }
  return starts.map((start, index) => {
    const mask = document.createElement("span");
    const line = document.createElement("span");
    line.textContent = text.slice(start, starts[index + 1]);
    line.style.setProperty("--delay", 1 - index / Math.max(1, starts.length - 1));
    mask.append(line);
    return mask;
  });
}

function animateProjectNotes(section, gsap, ScrollTrigger, lenis, cta) {
  const cards = [...section.querySelectorAll(".project-note")];
  if (cards.length < 2) return;
  const buttons = cards.map(card => card.querySelector("button"));
  const copies = cards.map(card => card.querySelector(".project-note__copy"));
  const paragraphs = copies.map(copy => copy.firstElementChild);
  const summaries = paragraphs.map(paragraph => paragraph.textContent);
  const controller = new AbortController();
  const { signal } = controller;
  // A unit of travel opens one note (40%) then holds it for reading (60%).
  const open = 0.4;
  const hold = 1 - open;
  const duration = cards.length + 0.3;
  const firstRest = open + hold / 2;
  // The full pass includes the approach, the pinned stage and the exit.
  const pass = cards.length + 1;
  const pinned = cards.length - 1;
  const position = { progress: 0 };
  let active;
  let layout;
  section.style.setProperty("--count", cards.length);
  section.setAttribute("data-tracked", "");

  function restoreText() {
    paragraphs.forEach((paragraph, i) => { paragraph.textContent = summaries[i]; });
  }

  function measure(fontsChanged = false) {
    const { width, fontSize } = window.getComputedStyle(paragraphs[0]);
    const size = width + "/" + fontSize;
    if (fontsChanged || size !== layout) {
      if (layout) restoreText();
      const lines = paragraphs.map(measureNoteLines);
      paragraphs.forEach((paragraph, i) => paragraph.replaceChildren(...lines[i]));
      layout = size;
    }
    const heights = copies.map(copy => copy.offsetHeight);
    cards.forEach((card, i) => card.style.setProperty("--copy-height", heights[i] + "px"));
  }

  // The outgoing card closes over the same distance that the next one opens.
  // Derive both from scroll position, including when reversing or jumping.
  function render() {
    const travel = position.progress * pass;
    section.style.setProperty("--spread", position.progress);
    cta?.style.setProperty("--spread", position.progress);
    section.style.setProperty("--progress", Math.min(1, travel / cards.length));
    // Center the first reading interval at the pin, regardless of note count.
    const time = Math.max(0, firstRest + (travel - 1) / pinned * (duration - firstRest));
    const index = Math.min(cards.length - 1, Math.floor(time));
    const elapsed = time - index;
    const opening = Math.min(1, elapsed / open);
    const next = opening < 0.5 ? index - 1 : index;
    // The highlight keeps moving through the hold. On closing it stays
    // at the top and fades out instead of sweeping backwards.
    const phase = opening + Math.max(0, elapsed - open) / hold * 0.5;
    const sweep = Math.min(1, phase / 1.3);
    cards.forEach((card, i) => {
      const amount = i === index ? opening : i === index - 1 ? 1 - opening : 0;
      const glow = i === index ? sweep : i === index - 1 ? 1 : 0;
      card.style.setProperty("--open", amount);
      card.style.setProperty("--glow", glow);
      if (active !== next) {
        buttons[i].setAttribute("aria-expanded", i === next);
        copies[i].parentElement.setAttribute("aria-hidden", i !== next);
      }
    });
    active = next;
  }

  measure();
  if (document.fonts?.status === "loading") {
    document.fonts.ready.then(() => {
      if (!signal.aborted) measure(true);
    });
  }
  // A single smoothed playhead keeps the backdrop, masks and cards in sync.
  const animation = gsap.to(position, { progress: 1, ease: "none", paused: true, onUpdate: render });
  const trigger = ScrollTrigger.create({
    trigger: section, start: "top bottom", end: "bottom top",
    animation, scrub: 0.22,
    onRefresh: self => { measure(); animation.progress(self.progress); },
  });
  render();
  buttons.forEach((button, index) => {
    button.disabled = false;
    const select = immediate => {
      const progress = (1 + pinned * index / (duration - firstRest)) / pass;
      const target = trigger.start + progress * (trigger.end - trigger.start);
      lenis.scrollTo(target, { ...SCROLL_TO_MOTION, immediate });
    };
    button.addEventListener("click", () => select(false), { signal });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) select(true);
    }, { signal });
  });

  return () => {
    controller.abort();
    restoreText();
    section.removeAttribute("data-tracked");
    cta?.style.removeProperty("--spread");
    for (const name of ["--count", "--progress", "--spread"]) section.style.removeProperty(name);
    cards.forEach((card, index) => {
      card.style.removeProperty("--open");
      card.style.removeProperty("--glow");
      card.style.removeProperty("--copy-height");
      buttons[index].disabled = true;
      buttons[index].setAttribute("aria-expanded", "true");
      copies[index].parentElement.removeAttribute("aria-hidden");
    });
  };
}

function fadeNotesToWhite(gsap, notes, cta) {
  gsap.fromTo([notes, cta], { "--notes-fade": 0 }, {
    "--notes-fade": 1,
    ease: "none",
    scrollTrigger: { trigger: cta, start: "top bottom", end: "top center", scrub: 1 },
  });
}

function animateSectionJoin(gsap, previous, next, stage = next.querySelector(".project-notes__stage")) {
  // Let the previous section trail while the next one rises over it.
  gsap.fromTo(previous, { y: 0 }, {
    y: () => window.innerHeight * 0.18,
    ease: "none",
    scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
  });

  // The next section's content follows the panel with a little depth.
  if (stage) {
    gsap.fromTo(stage, { y: () => window.innerHeight * 0.12 }, {
      y: 0,
      ease: "none",
      scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
    });
  }
}

function animateRecordEntry(gsap, outgoing, panel, trigger, frame) {
  gsap.fromTo(outgoing, { scale: 1 }, {
    scale: 0.84,
    ease: "none",
    scrollTrigger: { trigger, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
  });

  gsap.fromTo(frame, { "--record-dim": 0 }, {
    "--record-dim": 0.55,
    ease: "none",
    scrollTrigger: { trigger, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
  });

  const distance = () => Math.min(
    window.innerHeight * 0.085,
    Number.parseFloat(window.getComputedStyle(panel).paddingTop) * 0.75,
  );
  gsap.fromTo(panel.firstElementChild, { y: distance }, {
    y: () => -distance(),
    ease: "none",
    scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
  });
}

function animateFooter(gsap, backdrop) {
  // Measure the untransformed footer so its layers can move independently.
  const footer = document.querySelector("[data-profile-footer]");
  if (footer) {
    gsap.fromTo(footer, { "--footer-progress": 0 }, {
      "--footer-progress": 1,
      ease: "none",
      scrollTrigger: { trigger: footer, start: "top bottom", end: "bottom bottom", scrub: true },
    });
  }

  gsap.fromTo(backdrop, { "--footer-reveal": 0 }, {
    "--footer-reveal": 1,
    ease: "sine.inOut",
    scrollTrigger: {
      trigger: backdrop,
      start: "bottom 72%",
      end: "bottom 53%",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
}

function animateProjectIndex(gsap, index) {
  // Keep the panel full bleed while its contents approach the reader.
  gsap.fromTo(index.firstElementChild, { scale: 0.7 }, {
    scale: 1,
    clearProps: "transform",
    ease: "none",
    scrollTrigger: {
      trigger: index,
      start: "top bottom",
      end: "top top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
}

// Each offscreen bend is split at its outermost point. Find where the
// rounded tip clears the viewport so the hidden turn takes no scroll time.
function ribbonRange(path) {
  const length = path.getTotalLength();
  const { a, e } = path.getScreenCTM();
  const radius = parseFloat(getComputedStyle(path).strokeWidth) / 2;
  const left = -e / a - radius;
  const right = (document.documentElement.clientWidth - e) / a + radius;

  function edgeDistance(end) {
    const x = path.getPointAtLength(end).x;
    if (x >= left && x <= right) return end;

    let outside = end;
    let inside = length - end;
    while (Math.abs(outside - inside) > 0.1) {
      const mid = (outside + inside) / 2;
      const point = path.getPointAtLength(mid).x;
      if (x < left ? point < left : point > right) outside = mid;
      else inside = mid;
    }
    return outside;
  }

  const start = edgeDistance(0);
  const end = edgeDistance(length);
  return { from: start ? 1 - start / length : 1.001, to: 1 - end / length, length: end - start };
}

const WORKFLOW_ANCHOR = 74;

function animateWorkflow(gsap, workflow, layout, onRefresh) {
  const mobile = layout === "side";
  const section = workflow.closest(".workflow");
  const steps = workflow.querySelectorAll(".workflow__step");
  // Reserve extra scroll distance and move the composition through it on
  // the ribbon timeline. The page keeps its normal wheel and touch behavior.
  gsap.set(section, { "--extra-rows": steps.length * (mobile ? 0.3 : 0.5) });
  // Ease through the longer phone bends without stopping at the joins.
  const sweep = mobile ? t => t - 0.05 * Math.sin(2 * Math.PI * t) : "none";
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: () => `top+=${workflow.offsetTop} ${WORKFLOW_ANCHOR}%`,
      end: `bottom ${WORKFLOW_ANCHOR}%`,
      scrub: true,
      onRefresh,
      invalidateOnRefresh: true,
    },
  });
  timeline.fromTo(section.querySelectorAll(":scope > :not(svg)"), { y: 0 }, {
    y: () => parseFloat(getComputedStyle(section).paddingBottom),
    ease: "none",
    duration: steps.length,
  }, 0);

  // Give each equal-height row one timeline unit. Split that unit by arc
  // length so the tip keeps its speed when it passes onto a new layer.
  steps.forEach((step, index) => {
    const paths = [...step.querySelectorAll(`.workflow__ribbon--${layout} [data-workflow-path]`)];
    const ranges = paths.map(ribbonRange);
    const total = ranges.reduce((sum, range) => sum + range.length, 0);
    let start = index;
    paths.forEach((path, part) => {
      const duration = ranges[part].length / total;
      // GSAP invalidates both values on resize, including tablet rotation.
      timeline.fromTo(path, { attr: { "stroke-dashoffset": () => ribbonRange(path).from } },
        { attr: { "stroke-dashoffset": () => ribbonRange(path).to }, ease: sweep, duration }, start);
      start += duration;
    });
    timeline.fromTo(step.querySelector(".workflow__copy"),
      { opacity: 0.65, y: 10 },
      { opacity: 1, y: 0, ease: "sine.out", duration: 0.38 }, index + 0.06);
    timeline.fromTo(step.querySelector(".workflow__visual"),
      { scale: 0.93, y: 16 },
      { scale: 1, y: 0, ease: "sine.inOut", duration: 0.5 }, index + 0.18);
  });

  // On phones the artwork sits below the copy, later along the curve.
  timeline
    .fromTo(workflow.querySelector(".workflow__device--design .workflow__details"),
      { opacity: 0 }, { opacity: 1, duration: 0.35 }, mobile ? 1.37 : 1.24)
    .fromTo(workflow.querySelector(".workflow__device--develop .workflow__screen"),
      { "--preview-reveal": "0%" },
      { "--preview-reveal": "100%", ease: "sine.inOut", duration: 0.46 }, mobile ? 2.31 : 2.17)
    .fromTo(workflow.querySelector(".workflow__phone"),
      { opacity: 0, yPercent: 14 },
      { opacity: 1, yPercent: 0, ease: "sine.out", duration: 0.35 }, mobile ? 3.42 : 3.29);
}

// Match the reference's exponential response (per second). Lenis multiplies
// its lerp by 60 before applying the actual elapsed time for each frame.
const WHEEL_LERP = 6 / 60;
const DRAG_LERP = 12 / 60;

// Join the wheel's exponential coast to a slide without stopping between them.
// A cubic with zero end speed and a starting slope in [0, 3] cannot overshoot.
function slideMotion(current, projected, target, height) {
  const distance = target - current;
  const duration = Math.min(0.78, 0.32 + 0.46 * Math.abs(distance) / height);
  const speed = (projected - current) * WHEEL_LERP * 60;
  const slope = distance ? Math.max(0, Math.min(3, speed * duration / distance)) : 0;
  return {
    duration,
    easing: t => t * t * (3 - 2 * t) + slope * t * (1 - t) ** 2,
  };
}

function initPageDrag(lenis, motion, signal, reel) {
  let drag;
  let moved = false;
  document.addEventListener("pointerdown", event => {
    moved = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        lenis.isStopped || document.documentElement.hasAttribute("data-preloader-active")) return;

    const target = event.target;
    const inReel = reel?.contains(target);
    // Preserve text selection, links, form controls and dedicated drag surfaces.
    if (!inReel && (motion.matches || !target.closest("main, footer, .portfolio-cta") ||
        target.closest("a, button, label, input, select, textarea, [contenteditable], [role=button], dialog, [data-lenis-prevent], p, li, h1, h2, h3, h4, pre") ||
        [...target.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()))) return;
    drag = { id: event.pointerId, target, inReel, top: window.scrollY, y: event.clientY,
      lastY: event.clientY, time: event.timeStamp, speed: 0 };
  }, { signal });

  document.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId || lenis.isStopped) return;
    const distance = drag.y - event.clientY;
    if (!moved && Math.abs(distance) < 5) return;
    if (!moved) {
      moved = true;
      drag.target.setPointerCapture(event.pointerId);
      if (drag.inReel) reel.setAttribute("data-dragging", "");
    }
    const elapsed = Math.max(1, event.timeStamp - drag.time);
    const speed = (drag.lastY - event.clientY) / elapsed;
    drag.speed += (speed - drag.speed) * (1 - Math.exp(-elapsed / 50));
    drag.lastY = event.clientY;
    drag.time = event.timeStamp;
    const target = drag.top + distance;
    lenis.scrollTo(target, { programmatic: false, lerp: DRAG_LERP, immediate: motion.matches });
  }, { signal });

  function release(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const { top, inReel, speed, time } = drag;
    drag = null;
    if (!moved) return;
    if (inReel) reel.removeAttribute("data-dragging");
    if (lenis.isStopped || motion.matches || event.type !== "pointerup") return;
    // A pause before release removes momentum. Bound fast flicks on small screens.
    const limit = window.innerHeight * 0.65;
    const coast = event.timeStamp - time < 100 ? Math.max(-limit, Math.min(speed * 140, limit)) : 0;
    lenis.scrollTo(lenis.targetScroll + coast, { programmatic: false, lerp: WHEEL_LERP });
    if (inReel) reel.dispatchEvent(new CustomEvent("portfolio:drag-end", { detail: top }));
  }
  document.addEventListener("pointerup", release, { signal });
  document.addEventListener("pointercancel", release, { signal });
  document.addEventListener("lostpointercapture", release, { signal });
  // A drag from the page background can cross selectable text or an image.
  for (const type of ["selectstart", "dragstart"]) {
    document.addEventListener(type, event => {
      if (drag) event.preventDefault();
    }, { signal });
  }
  reel?.addEventListener("click", event => {
    if (moved && event.detail) event.preventDefault();
  }, { capture: true, signal });
}

// The reel is part of the page. Let Lenis accumulate the entire gesture, then
// align its projected resting position only while it is inside the gallery.
function initProjectReel(reel, lenis, motion, signal, finishInitialAlignment) {
  const slides = [...reel.children];
  // Slide offsets are local to the positioned showcase below the page intro.
  const topOf = slide => Math.round(window.scrollY + slide.getBoundingClientRect().top);
  const selected = () => reel.querySelector('[aria-expanded="true"]');
  const blocked = () => lenis.isStopped || selected() ||
    document.documentElement.hasAttribute("data-preloader-active");
  let timer;
  let origin;

  function cancel() {
    clearTimeout(timer);
    origin = undefined;
  }
  function settle() {
    const start = origin;
    cancel();
    if (blocked() || motion.matches) return;
    const projected = lenis.targetScroll;
    const first = topOf(slides[0]);
    if (projected < first || projected > topOf(slides.at(-1))) return;
    const index = Math.round((projected - first) / slides[0].offsetHeight);
    const nearest = topOf(slides[index]);
    // A single wheel notch or short swipe from rest should still advance.
    // Longer gestures and reversals settle at the nearest projected slide.
    // Font loading and fractional viewport sizes can shift a resting edge by a few pixels.
    const short = Math.abs(start - nearest) <= 6 && Math.abs(projected - start) >= 64;
    const target = short ? topOf(slides[index + Math.sign(projected - nearest)]) : nearest;
    lenis.scrollTo(target, slideMotion(window.scrollY, projected, target, slides[index].offsetHeight));
  }

  lenis.on("virtual-scroll", ({ event, deltaY }) => {
    if (motion.matches || event.ctrlKey || blocked()) return cancel();
    if (event.type === "touchstart") cancel();
    origin ??= window.scrollY;
    if (event.type !== "touchend" && (event.type !== "wheel" || !deltaY)) return;
    clearTimeout(timer);
    timer = setTimeout(settle, event.type === "wheel" ? 140 : 100);
  });
  signal.addEventListener("abort", cancel, { once: true });
  window.addEventListener("pagehide", cancel, { signal });
  window.addEventListener("popstate", cancel, { signal });
  document.addEventListener("pointerdown", cancel, { signal });

  function alignSelected(event) {
    cancel();
    const slide = selected();
    if (!slide) return;
    finishInitialAlignment();
    lenis.resize();
    const position = event?.detail?.preservePosition ? window.scrollY : topOf(slide);
    lenis.scrollTo(position, { immediate: true, force: true });
  }
  document.addEventListener("portfolio:project-open", alignSelected, { signal });
  document.addEventListener("portfolio:preloader-complete", alignSelected, { signal });
  alignSelected();

  document.addEventListener("keydown", event => {
    cancel();
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
        blocked() || window.scrollY > topOf(slides.at(-1)) + 1 ||
        (event.target !== document.body && !reel.contains(event.target))) return;
    const distance = window.scrollY - topOf(slides[0]);
    const index = distance < -1 ? -1 : Math.round(distance / slides[0].offsetHeight);
    const step = { ArrowUp: -1, ArrowDown: 1, PageUp: -1, PageDown: 1 }[event.key];
    if (step && slides[index + step]) {
      event.preventDefault();
      const slide = slides[index + step];
      lenis.scrollTo(topOf(slide));
      if (reel.contains(document.activeElement)) slide.focus({ preventScroll: true });
    } else if (index >= 0 && ["ArrowRight", " ", "Enter"].includes(event.key)) {
      event.preventDefault();
      slides[index].click();
    }
  }, { signal });

  reel.addEventListener("portfolio:drag-end", event => {
    origin = event.detail;
    settle();
  }, { signal });
}

export function initSiteScroll({ Lenis, gsap, ScrollTrigger }) {
  if (runtime) return runtime.lenis;
  const controller = new AbortController();
  const { signal } = controller;
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Only the full-screen reel needs Lenis to project a swipe's resting position.
  const projectReel = document.querySelector("[data-project-reel]");
  const navigationType = performance.getEntriesByType?.("navigation")[0]?.type;
  let multiTouch = false;
  // anchors:false gives the delegated handler exclusive ownership of fragments.
  const lenis = new Lenis({
    // Dampen continuous wheel input without restarting a timed ease on every event.
    lerp: WHEEL_LERP,
    syncTouchLerp: WHEEL_LERP,
    smoothWheel: !motion.matches,
    syncTouch: !motion.matches && Boolean(projectReel),
    autoRaf: false,
    anchors: false,
    allowNestedScroll: "smooth",
    respectReducedMotion: true,
    virtualScroll({ event }) {
      if (event.type === "touchstart") multiTouch = event.touches.length > 1;
      if (event.type.startsWith("touch") && (multiTouch || window.visualViewport?.scale > 1)) return false;
    },
  });
  let ticking = false;
  let suspended = false;
  let refresh;
  let syncFrame = 0;
  let exitAnimation;
  let entryAnimation;
  let navigating = false;
  let pendingURL;
  let recovery = 0;
  let userInteracted = false;
  let initialTop = root.hasAttribute("data-reload-top");
  let initialHash = Boolean(location.hash) && !["reload", "back_forward"].includes(navigationType);
  const initialInteraction = new AbortController();
  const finishInitialAlignment = () => {
    initialHash = false;
    initialTop = false;
    if (root.hasAttribute("data-reload-top")) {
      root.removeAttribute("data-reload-top");
      history.scrollRestoration = "auto";
    }
    initialInteraction.abort();
  };

  const tick = (seconds) => lenis.raf(seconds * 1000);
  const syncTicker = () => {
    const active = !motion.matches && !document.hidden && !suspended;
    lenis.options.smoothWheel = active;
    lenis.options.syncTouch = active && Boolean(projectReel);
    if (active === ticking) return;
    ticking = active;
    if (active) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", ScrollTrigger.update);

  initPageDrag(lenis, motion, signal, projectReel);
  if (projectReel) initProjectReel(projectReel, lenis, motion, signal, finishInitialAlignment);

  const images = document.querySelectorAll(
    ".project-mockup, .project-robot__body, .record-grid__image, .hover-reel__preview img, " +
    ".portfolio-cta__link img, .code-thrive-highlight__image, .workflow__device, " +
    ".helix-hero__portrait, .contact-intro__portrait, [data-process] img"
  );
  if (images.length) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => animateImages(gsap, images));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  if (document.querySelector(".button-surface")) {
    const media = gsap.matchMedia();
    media.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
      const buttons = new AbortController();
      for (const surface of document.querySelectorAll(".button-surface")) {
        animateGlassButton(gsap, surface, buttons.signal);
      }
      // Project details mount on demand and own their button until the dialog closes.
      document.addEventListener("portfolio:project-open", () => {
        const dialog = document.querySelector('dialog[open][aria-labelledby="project-title"]');
        const surface = dialog?.querySelector(".button-surface");
        if (!surface) return;
        const detail = new AbortController();
        animateGlassButton(gsap, surface, AbortSignal.any([buttons.signal, detail.signal]));
        dialog.addEventListener("close", () => detail.abort(), { once: true });
      }, { signal: buttons.signal });
      return () => buttons.abort();
    });
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const sections = document.querySelectorAll("[data-section-slide]");
  const hero = document.querySelector("[data-helix-hero]");
  if (hero || sections.length) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (hero) animateHomeSections(gsap, hero);
      for (const section of sections) {
        // Keep the measuring edge stationary, even when the content sticks later.
        gsap.fromTo(section.firstElementChild, { y: () => Math.min(110, window.innerHeight * 0.12) }, {
          y: 0, clearProps: "transform", ease: "power2.out",
          scrollTrigger: {
            trigger: section.parentElement, start: "top bottom", end: "top 40%",
            scrub: true, invalidateOnRefresh: true,
          },
        });
      }
    });
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const workflow = document.querySelector("[data-workflow]");
  if (workflow) {
    const media = gsap.matchMedia();
    // ScrollTrigger removes pins above the workflow before matchMediaInit.
    // Keep the original bounds, including the handoff to Project Notes.
    let bounds;
    let scrollY = window.scrollY;
    const rememberBounds = ({ start, end }) => {
      const anchor = window.innerHeight * WORKFLOW_ANCHOR / 100;
      bounds = { top: start + anchor, bottom: end + anchor };
    };
    window.addEventListener("scroll", () => {
      if (!motion.matches) scrollY = window.scrollY;
    }, { passive: true, signal });
    media.add("(prefers-reduced-motion: no-preference) and (width >= 56rem)", () => animateWorkflow(gsap, workflow, "wide", rememberBounds));
    media.add("(prefers-reduced-motion: no-preference) and (width < 56rem)", () => animateWorkflow(gsap, workflow, "side", rememberBounds));

    const section = workflow.closest(".workflow");
    const track = () => {
      const { top, bottom } = section.getBoundingClientRect();
      return { top: top + workflow.offsetTop, bottom };
    };
    let reduced = motion.matches;
    const keepReadingPosition = () => {
      if (reduced === motion.matches) return;
      reduced = motion.matches;
      const { top, bottom } = reduced && bounds
        ? { top: bounds.top - scrollY, bottom: bounds.bottom - scrollY }
        : track();
      if (top >= window.innerHeight || bottom <= 0) return;
      requestAnimationFrame(() => {
        if (signal.aborted) return;
        const anchor = window.innerHeight * WORKFLOW_ANCHOR / 100;
        const progress = Math.max(0, Math.min(1, (anchor - top) / (bottom - top)));
        const next = track();
        const shift = next.top - top + progress * ((next.bottom - next.top) - (bottom - top));
        if (shift) lenis.scrollTo(window.scrollY + shift, { immediate: true });
      });
    };
    gsap.addEventListener("matchMediaInit", keepReadingPosition);
    signal.addEventListener("abort", () => {
      gsap.removeEventListener("matchMediaInit", keepReadingPosition);
      media.revert();
    }, { once: true });
  }

  const transition = document.querySelector("[data-record-transition]");
  if (transition) {
    const outgoing = transition.querySelector(".record-transition__outgoing");
    const incoming = transition.querySelector(".record-transition__incoming");
    const record = incoming.firstElementChild;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      transition.setAttribute("data-record-transition-active", "");
      const measure = () => {
        const pinTop = Math.min(0, window.innerHeight - outgoing.offsetHeight);
        transition.style.setProperty("--record-transition-pin-top", `${pinTop}px`);
      };
      measure();
      const resize = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
      resize?.observe(outgoing);
      window.addEventListener("resize", measure);

      animateRecordEntry(gsap, outgoing, record, incoming, transition);

      const revealFocusedService = (event) => {
        const top = incoming.getBoundingClientRect().top;
        if (event.target.matches(":focus-visible") && top < window.innerHeight) {
          scrollToSitePosition(window.scrollY + top - window.innerHeight, true);
        }
      };
      outgoing.addEventListener("focusin", revealFocusedService);
      return () => {
        resize?.disconnect();
        window.removeEventListener("resize", measure);
        outgoing.removeEventListener("focusin", revealFocusedService);
        transition.removeAttribute("data-record-transition-active");
        transition.style.removeProperty("--record-transition-pin-top");
      };
    });
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const projectIndex = document.querySelector(".project-index");
  if (projectIndex) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => animateProjectIndex(gsap, projectIndex));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const notes = document.querySelector(".project-notes");
  if (notes) {
    const media = gsap.matchMedia();
    const cta = document.querySelector(".portfolio-cta");
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 40rem)", () =>
      animateProjectNotes(notes, gsap, ScrollTrigger, lenis, cta));
    if (cta) {
      media.add("(prefers-reduced-motion: no-preference)", () => fadeNotesToWhite(gsap, notes, cta));
    }
    const workflowSection = document.querySelector(".workflow");
    if (workflowSection) {
      media.add("(prefers-reduced-motion: no-preference)", () =>
        animateSectionJoin(gsap, workflowSection, notes));
    }
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const recentWork = document.querySelector("[data-recent-work]");
  const aboutSection = document.querySelector("[data-about-section]");
  if (recentWork && aboutSection) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () =>
      animateSectionJoin(gsap, aboutSection, recentWork, recentWork.firstElementChild));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const codeThrive = document.querySelector(".record-transition__outgoing");
  if (recentWork && codeThrive) {
    const media = gsap.matchMedia();
    // Code and Thrive already slides its own content in on entry.
    media.add("(prefers-reduced-motion: no-preference)", () =>
      animateSectionJoin(gsap, recentWork, codeThrive, null));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const backdrop = document.querySelector("[data-footer-backdrop]");
  if (backdrop) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => animateFooter(gsap, backdrop));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const lastWorkSlide = projectReel?.lastElementChild;
  const workCta = backdrop?.querySelector(".portfolio-cta__scene");
  if (lastWorkSlide && backdrop) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () =>
      animateSectionJoin(gsap, lastWorkSlide, backdrop, workCta));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const closeMenu = () => {
    if (root.hasAttribute("data-menu-open")) document.querySelector("[data-menu-toggle]")?.click();
  };
  const scrollToAnchor = (target, options) => {
    lenis.scrollTo(target, {
      ...SCROLL_TO_MOTION,
      // About sets its own responsive landing position with scroll-margin-top.
      offset: target === 0 || target.id === "about" ? 0 : HEADER_OFFSET,
      force: true,
      ...options,
    });
  };
  const alignInitialHash = () => {
    if (!initialHash || userInteracted) return;
    const target = anchorTarget(document, location.hash);
    if (target !== null) scrollToAnchor(target, { immediate: true });
  };
  const requestRefresh = () => {
    if (signal.aborted || suspended) return;
    refresh?.kill();
    refresh = gsap.delayedCall(0.08, () => {
      // resize() resets Lenis's wheel destination to the current position.
      // Let the active gesture finish before remeasuring all the sections.
      if (lenis.isScrolling === "smooth" && !initialTop && !initialHash) {
        requestRefresh();
        return;
      }
      lenis.resize();
      ScrollTrigger.refresh();
      alignInitialHash();
      if (initialTop && !userInteracted) lenis.scrollTo(0, { immediate: true, force: true });
      if (document.readyState === "complete" && document.fonts?.status !== "loading" &&
          !root.hasAttribute("data-preloader-active")) finishInitialAlignment();
    });
  };
  const syncNativePosition = () => {
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    lenis.time = 0;
    ScrollTrigger.update();
  };
  const afterNativeRestore = () => {
    cancelAnimationFrame(syncFrame);
    // One frame after the browser restores history; this is not a second loop.
    syncFrame = requestAnimationFrame(() => {
      syncFrame = 0;
      if (!signal.aborted) { lenis.resize(); syncNativePosition(); }
    });
  };

  const resetExit = () => {
    clearTimeout(recovery);
    exitAnimation?.cancel();
    exitAnimation = undefined;
    navigating = false;
    pendingURL = undefined;
    root.removeAttribute("data-site-leaving");
  };
  const revealRestoredPage = () => {
    if (motion.matches || root.hasAttribute("data-native-page-transitions") || !document.body.animate) return;
    entryAnimation?.cancel();
    entryAnimation = document.body.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220, easing: TRANSITION_EASE,
    });
    entryAnimation.finished.catch(() => {});
  };
  const leave = (url, menu) => {
    navigating = true;
    pendingURL = url;
    finishInitialAlignment();
    // Settle Lenis at the current position before the outgoing frame is captured.
    if (lenis.isScrolling === "smooth") syncNativePosition();
    // Remove a fallback entrance before the outgoing transition starts.
    root.removeAttribute("data-site-enter");
    entryAnimation?.cancel();
    const navigate = () => {
      if (!navigating || signal.aborted) return;
      try {
        sessionStorage.setItem(ENTRY_KEY, JSON.stringify({
          to: url.href, from: location.href, at: Date.now(), menuHeight: menu?.offsetHeight,
        }));
      } catch { /* Navigation also works when storage is unavailable. */ }
      try { location.assign(url.href); } catch { resetExit(); return; }
      // Recovery only: never wait on this timer before navigating. It avoids a
      // frozen source document if navigation is cancelled or fails.
      recovery = setTimeout(resetExit, 1800);
    };
    if (menu || root.hasAttribute("data-native-page-transitions")) {
      // Menu links start loading immediately, even without native transitions.
      navigate();
      return;
    }
    root.setAttribute("data-site-leaving", "");
    // Frame the visible portion of the page even when navigating from a footer link.
    const { top, bottom } = document.body.getBoundingClientRect();
    const viewport = {
      transformOrigin: `50% ${-top + window.innerHeight / 2}px`,
      "--corner-inset-top": `${Math.max(0, -top)}px`,
      "--corner-inset-bottom": `${Math.max(0, bottom - window.innerHeight)}px`,
    };
    exitAnimation = document.body.animate([
      {
        ...viewport,
        transform: "var(--site-transition-flat)",
        "--site-transition-rounding": "0",
      },
      {
        ...viewport,
        transform: "var(--site-transition-receded)",
        "--site-transition-rounding": "1",
      },
    ], {
      duration: 610, easing: TRANSITION_EASE, fill: "both",
    });
    exitAnimation.finished.then(navigate, navigate);
  };

  document.addEventListener("click", (event) => {
    const destination = navigationURL(event, location.href);
    if (!destination) return;
    const { link, url } = destination;
    const isPageLink = !url.hash && !link.getAttribute("href").startsWith("#");
    const samePageLink = url.pathname === location.pathname && url.search === location.search;
    // Clicking the page you are already on returns to the top without a reload.
    if (isPageLink && samePageLink) {
      event.preventDefault();
      if (navigating) return;
      finishInitialAlignment();
      closeMenu();
      if (location.hash) {
        try { history.replaceState(history.state, "", url.href); } catch { location.assign(url.href); return; }
      }
      scrollToAnchor(0, {
        immediate: motion.matches,
        onComplete: () => focusTarget(0),
      });
      return;
    }
    const refreshCurrentPage = url.pathname === location.pathname &&
      (!url.search || url.search === location.search);
    // A different query string still moves to the clean page URL.
    if (isPageLink && refreshCurrentPage) {
      event.preventDefault();
      if (navigating) return;
      finishInitialAlignment();
      closeMenu();
      try {
        sessionStorage.removeItem("yadunand-loaded");
        sessionStorage.removeItem(ENTRY_KEY);
      } catch { /* Navigation also works when storage is unavailable. */ }
      if (url.pathname === location.pathname && url.search === location.search) {
        // Removing only a fragment with assign() would stay in this document.
        if (location.hash) history.replaceState(history.state, "", url.href);
        location.reload();
      }
      else location.assign(url.href);
      return;
    }
    const samePage = (url.pathname === location.pathname && url.search === location.search) ||
      (url.pathname === "/" && location.pathname === "/");
    if (samePage) {
      const target = anchorTarget(document, url.hash);
      if (target === null) return; // Leave unknown/text fragments to the browser.
      event.preventDefault();
      if (navigating) return;
      finishInitialAlignment();
      closeMenu();
      if (url.href !== location.href) {
        try { history.pushState(history.state, "", url.href); } catch { location.assign(url.href); return; }
      }
      scrollToAnchor(target, {
        immediate: motion.matches,
        onComplete: () => focusTarget(target),
      });
      return;
    }
    // Only HTML/document navigation receives a transition. Assets and explicit
    // opt-outs keep the browser's normal handling.
    const htmlPage = /(?:\/|\.html?|\/[^/.]+)$/i.test(url.pathname);
    if (!htmlPage || link.hasAttribute("data-no-transition") || motion.matches ||
        (!root.hasAttribute("data-native-page-transitions") && !document.body.animate)) return;
    event.preventDefault();
    if (!navigating) leave(url, link.closest("#site-menu"));
  }, { signal });

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        lenis.isStopped || lenis.isScrolling !== "smooth" ||
        !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"].includes(event.key) ||
        event.target?.closest?.("input, textarea, select, button, [contenteditable]")) return;
    // Cancel pending wheel/anchor inertia, then let the browser perform its
    // native keyboard scroll/focus action. Never prevent the key event.
    syncNativePosition();
  }, { signal });

  const markInteraction = () => { userInteracted = true; finishInitialAlignment(); };
  if (initialHash || initialTop) for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(type, markInteraction, { passive: true, signal: initialInteraction.signal });
  }
  window.addEventListener("popstate", () => {
    finishInitialAlignment();
    resetExit();
    closeMenu();
    syncNativePosition(); // Stop a previous programmatic scroll first.
    afterNativeRestore();
  }, { signal });
  window.addEventListener("hashchange", afterNativeRestore, { signal });
  window.addEventListener("portfolio:scroll-to-top", () => {
    finishInitialAlignment();
    closeMenu();
    lenis.scrollTo(0, { immediate: true, force: true });
  }, { signal });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncNativePosition();
    syncTicker();
  }, { signal });
  motion.addEventListener("change", () => {
    const destination = pendingURL;
    resetExit();
    entryAnimation?.cancel();
    root.removeAttribute("data-site-enter");
    syncNativePosition();
    syncTicker();
    if (destination) location.assign(destination.href);
  }, { signal });
  window.addEventListener("pageshow", (event) => {
    suspended = false;
    resetExit();
    syncTicker();
    if (event.persisted || navigationType === "back_forward") {
      finishInitialAlignment();
      root.removeAttribute("data-site-enter");
      closeMenu();
      afterNativeRestore();
      revealRestoredPage();
    }
    requestRefresh();
  }, { signal });
  const observer = "ResizeObserver" in window ? new ResizeObserver(requestRefresh) : null;
  const main = document.querySelector("main");
  if (main) observer?.observe(main);
  window.addEventListener("pagehide", (event) => {
    suspended = true;
    finishInitialAlignment();
    syncTicker();
    resetExit();
    entryAnimation?.cancel();
    refresh?.kill();
    cancelAnimationFrame(syncFrame);
    if (event.persisted) return;
    observer?.disconnect();
    lenis.destroy();
    controller.abort();
  }, { signal });

  // Native history restoration stays automatic except while a homepage reload
  // reveals its hero. Stop initial positioning once the visitor interacts.
  syncTicker();
  runtime = { lenis, requestRefresh };
  requestRefresh();
  // The fallback entrance is self-contained CSS, including if this module fails.
  const menuArrival = root.getAttribute("data-site-enter") === "menu";
  const arrivalElement = menuArrival ? document.querySelector("[data-header]") : document.body;
  const arrivalAnimationName = menuArrival ? "menu-collapse" : "site-page-arrive";
  const clearArrival = () => root.removeAttribute("data-site-enter");
  document.addEventListener("animationend", (event) => {
    if (event.target === arrivalElement && event.animationName === arrivalAnimationName) clearArrival();
  }, { signal });
  // The module can execute after the CSS entrance has already finished.
  if (root.hasAttribute("data-site-enter") && arrivalElement?.getAnimations) {
    const arrival = arrivalElement.getAnimations().find((animation) => animation.animationName === arrivalAnimationName);
    if (arrival) arrival.finished.then(clearArrival, clearArrival);
    else clearArrival();
  }
  return lenis;
}

// Render scroll-linked scenes in the same frame as the document moves.
export function onSiteScroll(render) {
  if (runtime) runtime.lenis.on("scroll", render);
  else window.addEventListener("scroll", render, { passive: true });
}

export function requestSiteRefresh() {
  runtime?.requestRefresh();
}

export function scrollToSitePosition(position, immediate = false) {
  if (runtime) runtime.lenis.scrollTo(position, { ...SCROLL_TO_MOTION, immediate });
  else window.scrollTo({ top: position, behavior: immediate ? "instant" : "smooth" });
}
