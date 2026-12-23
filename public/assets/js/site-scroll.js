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

function documentTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

function stickyAncestor(element) {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    if (getComputedStyle(node).position === "sticky") return node;
  }
  return null;
}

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
    const travel = image.matches(".code-thrive-highlight__image, .project-mockup") ? 9 : 5;
    gsap.fromTo(image, { "--image-offset": `-${travel}%` }, {
      "--image-offset": `${travel}%`,
      ease: "none",
      scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true },
    });
  }
}

function animateHomeSections(gsap, hero) {
  const intro = hero.querySelector(".helix-hero__intro");
  gsap.timeline({
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  })
    .to(intro, { yPercent: 38, scale: 0.88, ease: "none", duration: 1 }, 0)
    .to(intro, { opacity: 0, ease: "sine.inOut", duration: 0.7 }, 0.25)
    .to(hero.querySelector(".helix-hero__footer"), { opacity: 0, ease: "sine.out", duration: 0.34 }, 0);

  const header = document.querySelector(".selected-projects__header");
  if (!header) return;

  gsap.from(header.querySelector("a"), {
    y: 18, rotation: -2, opacity: 0, filter: "blur(4px)", duration: .8, ease: "power3.out",
    scrollTrigger: { trigger: header, start: "top 65%", once: true },
  });

  for (const card of document.querySelectorAll("[data-project-entrance]")) {
    // Start at the image edge so the caption is readable as it enters.
    const preview = card.querySelector("[data-project-preview]");
    gsap.timeline({ scrollTrigger: { trigger: preview, start: "bottom bottom", once: true } })
      .from(card.querySelector("p"), {
        y: 18, opacity: 0, duration: .9, ease: "power3.out",
      })
      .from(card.querySelectorAll(".project-card__tags span"), {
        y: 14, rotation: -2, opacity: 0, filter: "blur(4px)", duration: .65, stagger: .05, ease: "power3.out",
      }, .15);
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

function animateWorkflow(gsap, track) {
  const stage = track.querySelector(".workflow__stage");
  const lines = stage.querySelectorAll(".workflow__intro p, h2 span");
  track.setAttribute("data-staged", "");

  // Only start revealing the heading once the object has settled in the viewport.
  gsap.set(lines, { opacity: 0, yPercent: 65, filter: "blur(5px)" });
  // Stay pinned for twice the stage height and scrub with the same lag as the
  // showreel, so a fast scroll still reveals the heading calmly.
  gsap.timeline({
    scrollTrigger: {
      trigger: track, start: "top top", end: () => "+=" + stage.offsetHeight * 2,
      scrub: 1, invalidateOnRefresh: true,
    },
  })
    .to(lines, {
      opacity: 1, yPercent: 0, filter: "blur(0px)", duration: .32, stagger: .07, ease: "power3.out",
    }, .12)
    .to(lines, {
      opacity: 0, yPercent: -45, filter: "blur(3px)", duration: .2, stagger: .04, ease: "power2.in",
    }, 1);

  for (const step of track.querySelectorAll(".workflow__step")) {
    const copy = step.querySelectorAll("h3, p");
    gsap.set(copy, { opacity: 0, y: 24, filter: "blur(4px)" });
    gsap.timeline({ scrollTrigger: { trigger: step, start: "top 92%", end: "top 55%", scrub: 1 } })
      .from(step.querySelector(".workflow__marker"), { opacity: 0, scale: 0, duration: .6, ease: "power3.out" })
      .to(copy, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: .65, stagger: .15, ease: "power3.out",
      }, .2);
  }

  return () => track.removeAttribute("data-staged");
}

function animateProjectNotes(section, gsap, ScrollTrigger, lenis) {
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
    const pinnedProgress = (travel - 1) / pinned;
    section.style.setProperty("--progress", Math.min(1, travel / cards.length));
    // Keep the page color until the notes fill the viewport.
    section.style.setProperty("--notes-tint", Math.min(1, Math.max(0, pinnedProgress)));
    // Center the first reading interval at the pin, regardless of note count.
    const time = Math.max(0, firstRest + pinnedProgress * (duration - firstRest));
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
    for (const name of ["--count", "--progress", "--notes-tint"]) section.style.removeProperty(name);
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

// A heavy, gliding wheel: a slower ease and shorter wheel steps, so the
// scroll-driven sections play out over more travel. Lenis multiplies its lerp
// by 60 before applying the actual elapsed time for each frame.
const WHEEL_LERP = 0.075;
const WHEEL_MULTIPLIER = 0.7;
const DRAG_LERP = 12 / 60;
const KEY_DISTANCE = {
  ArrowDown: 0.6, KeyS: 0.6, ArrowUp: -0.6, KeyW: -0.6, PageDown: 0.9, PageUp: -0.9,
};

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
    wheelMultiplier: WHEEL_MULTIPLIER,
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
    ".project-mockup, .project-robot__body, .record-grid__image, " +
    ".portfolio-cta__link img, .code-thrive-highlight__image, " +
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

  const workflowTrack = document.querySelector("[data-workflow]");
  if (workflowTrack) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => animateWorkflow(gsap, workflowTrack));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const workflowSection = document.querySelector(".workflow");
  const recordSection = document.querySelector("[data-record-parallax]");
  if (workflowSection && recordSection) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () =>
      animateSectionJoin(gsap, workflowSection, recordSection, recordSection.firstElementChild));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const notes = document.querySelector(".project-notes");
  if (notes) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 40rem)", () =>
      animateProjectNotes(notes, gsap, ScrollTrigger, lenis));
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

  if (recentWork && workflowSection) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () =>
      animateSectionJoin(gsap, recentWork, workflowSection, null));
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const titles = document.querySelectorAll('[data-title-reveal="scroll"]');
  if (titles.length) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      for (const title of titles) {
        // Full-screen project slides keep their captions at the bottom edge.
        const slide = title.closest("[data-project-reel] > a");
        gsap.fromTo(title, { "--title-progress": 0 }, {
          "--title-progress": 1, ease: "none",
          scrollTrigger: {
            trigger: slide || title, start: slide ? "top 30%" : "top 96%",
            end: slide ? "top top" : "top 68%", scrub: .25,
          },
        });
      }
    });
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  // Apple-style text: titles and key lines fade out (rise, blur) as they leave
  // the top of the screen, and plain [data-fade-text] lines also fade in.
  // Both are scrubbed, so scrolling back plays them in reverse.
  const fadeTexts = document.querySelectorAll('[data-title-reveal], [data-fade-text]');
  if (fadeTexts.length) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      for (const text of fadeTexts) {
        // Inside a sticky stage the text never moves up on its own; fade it as
        // the section that holds the stage scrolls away instead.
        // Only a screen-sized sticky stage counts; a tall sticky section still
        // scrolls its text past the top normally.
        const sticky = stickyAncestor(text);
        const pinned = sticky && sticky.offsetHeight <= window.innerHeight * 1.2;
        const holder = pinned && (sticky.parentElement?.closest("section, [data-helix-hero]") || sticky.parentElement);
        gsap.fromTo(text, { "--text-exit": 0 }, {
          "--text-exit": 1, ease: "none",
          scrollTrigger: holder
            ? { trigger: holder, start: "bottom 95%", end: "bottom 40%", scrub: .35 }
            : {
                trigger: text,
                // Fade once the line passes 22% from the top, but never before the
                // first scroll: page titles already sit above that line at load.
                start: () => Math.max(1, documentTop(text) - window.innerHeight * .22),
                end: "bottom top", scrub: .35,
              },
        });
        const fade = text.getAttribute("data-fade-text");
        if (fade !== null && fade !== "exit") {
          gsap.fromTo(text, { "--text-enter": 0 }, {
            "--text-enter": 1, ease: "none",
            scrollTrigger: { trigger: text, start: "top 95%", end: "top 70%", scrub: .35 },
          });
        }
      }
    });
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

  // Smooth keyboard scrolling follows the reference site: arrows and W/S move
  // 0.6 screens, PageUp/PageDown 0.9 screens, and Home/End jump to the edges.
  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        lenis.isStopped || motion.matches ||
        event.target?.closest?.("input, textarea, select, [contenteditable], dialog, [role=dialog], [data-lenis-prevent]")) return;
    const distance = KEY_DISTANCE[event.code];
    const target = distance !== undefined ? lenis.targetScroll + window.innerHeight * distance
      : event.code === "Home" ? 0
      : event.code === "End" ? lenis.limit
      : null;
    if (target === null) return;
    event.preventDefault();
    lenis.scrollTo(Math.max(0, Math.min(target, lenis.limit)));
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
