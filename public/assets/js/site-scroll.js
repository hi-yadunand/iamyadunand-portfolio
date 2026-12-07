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

function initProjectsTunnel(tunnel, gsap, signal) {
  const stage = tunnel.querySelector(".projects-tunnel__stage");
  const copy = tunnel.querySelector(".projects-tunnel__copy");
  const hint = tunnel.querySelector(".projects-tunnel__hint");
  const plane = tunnel.querySelector(".projects-tunnel__cards");
  const cards = [...plane.children];
  const wide = window.matchMedia("(min-width: 48rem)");
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    tunnel.setAttribute("data-projects-tunnel-active", "");
    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: tunnel,
        start: "top top",
        end: "bottom 45%",
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    });
    const cardDuration = 0.56;
    const stagger = (1 - cardDuration) / Math.max(1, cards.length - 1);
    for (const [index, card] of cards.entries()) {
      const angle = (18 + index * 137.5) * Math.PI / 180;
      const start = index * stagger;
      gsap.set(card, {
        "--project-orbit-x": `${Math.cos(angle) * (28 + (index % 3) * 8)}%`,
        "--project-orbit-y": `${Math.sin(angle) * (26 + (index % 2) * 9)}%`,
        xPercent: -50,
        yPercent: -50,
        rotation: (index % 2 === 0 ? 1 : -1) * (3 + (index % 5) * 2),
        opacity: 0,
      });
      timeline
        .fromTo(card, { z: () => wide.matches ? -1700 : -1050 }, {
          z: () => wide.matches ? 440 : 310,
          duration: cardDuration,
        }, start)
        .fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "sine.inOut" }, start)
        .to(card, { opacity: 0, duration: 0.17, ease: "sine.inOut" }, start + cardDuration - 0.17);
    }
    timeline
      .fromTo(copy, { scale: 1 }, { scale: 1.08, duration: 0.74 }, 0)
      .to(copy, { opacity: 0, duration: 0.26, ease: "sine.inOut" }, 0.74);
    gsap.to(hint, {
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: tunnel,
        start: "top top",
        end: "top -25%",
        scrub: 0.32,
      },
    });

    const panX = gsap.quickTo(plane, "x", { duration: 0.55, ease: "sine.out" });
    const panY = gsap.quickTo(plane, "y", { duration: 0.55, ease: "sine.out" });
    const move = (event) => {
      if (event.pointerType !== "mouse") return;
      const { left, top, width, height } = stage.getBoundingClientRect();
      panX((0.5 - (event.clientX - left) / width) * 44);
      panY((0.5 - (event.clientY - top) / height) * 44);
    };
    const reset = () => {
      panX(0);
      panY(0);
    };
    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", reset);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", reset);
      tunnel.removeAttribute("data-projects-tunnel-active");
    };
  });
  signal.addEventListener("abort", () => media.revert(), { once: true });
}

function initSelectedProjects(section, gsap, ScrollTrigger, signal) {
  const track = section.querySelector(".selected-projects__track");
  const stage = section.querySelector(".selected-projects");
  const list = section.querySelector(".selected-projects__items");
  const items = [...list.children];
  const intervals = items.length - 1;
  if (intervals < 1) return;

  const links = [...section.querySelectorAll(".selected-projects__link")];
  const frames = items.map(item => item.querySelector(".selected-projects__frame"));
  const details = items.map(item => item.querySelector(".selected-projects__details"));
  const current = section.querySelector(".selected-projects__current-copy");
  const media = gsap.matchMedia();
  let scrollTrigger;

  media.add({
    stack: "(min-width: 64rem) and (min-height: 32rem) and (prefers-reduced-motion: no-preference)",
    strip: "(width < 64rem) and (min-height: 36rem) and (prefers-reduced-motion: no-preference)",
  }, ({ conditions: { stack } }) => {
    const screens = stack ? items.length : Math.ceil(items.length / 2);
    section.setAttribute("data-selected-projects-mode", stack ? "stack" : "strip");
    section.style.setProperty("--selected-projects-screens", screens);
    frames.forEach(frame => { frame.tabIndex = -1; });

    let activeIndex = -1;
    let captionAnimation;
    let slideWidth = 0;

    const render = ({ progress }) => {
      const position = progress * intervals;
      if (stack) {
        // Every card moves relative to the same scroll position in the pinned stage.
        items.forEach((item, index) => {
          const distance = index - position;
          item.style.setProperty("--selected-projects-offset", Math.max(-1, Math.min(1, distance)));
          item.style.setProperty("--selected-projects-depth", items.length - Math.round(Math.abs(distance)));
          item.toggleAttribute("data-selected-projects-visible", Math.abs(distance) < 1.5);
        });
      } else {
        list.style.setProperty("--selected-projects-shift", `${-position * slideWidth}px`);
      }

      const index = Math.round(position);
      // Allow the current caption to hold briefly while two tilted cards overlap.
      if (index === activeIndex || (stack && activeIndex >= 0 && Math.abs(index - position) >= 0.4)) return;

      items[activeIndex]?.removeAttribute("data-selected-projects-current");
      links[activeIndex]?.removeAttribute("aria-current");
      if (activeIndex >= 0) frames[activeIndex].tabIndex = -1;
      items[index].setAttribute("data-selected-projects-current", "");
      links[index].setAttribute("aria-current", "true");
      frames[index].tabIndex = 0;

      if (stack) {
        [...details[index].children].forEach((field, fieldIndex) => {
          current.children[fieldIndex].textContent = field.textContent;
        });
        captionAnimation?.cancel();
        if (activeIndex >= 0) {
          captionAnimation = current.animate?.([
            { opacity: 0.35, transform: "translateY(0.5rem)" },
            { opacity: 1, transform: "none" },
          ], { duration: 320, easing: TRANSITION_EASE });
        }
      }
      activeIndex = index;
    };

    const measure = (trigger) => {
      if (!stack) slideWidth = items[1].offsetLeft - items[0].offsetLeft;
      render(trigger);
    };
    scrollTrigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: () => `+=${Math.max(1, track.offsetHeight - stage.offsetHeight)}`,
      onRefresh: measure,
      onUpdate: render,
    });
    measure(scrollTrigger);

    return () => {
      scrollTrigger = undefined;
      captionAnimation?.cancel();
      links[activeIndex]?.removeAttribute("aria-current");
      items[activeIndex]?.removeAttribute("data-selected-projects-current");
      frames.forEach(frame => frame.removeAttribute("tabindex"));
      items.forEach(item => {
        item.removeAttribute("data-selected-projects-visible");
        item.style.removeProperty("--selected-projects-offset");
        item.style.removeProperty("--selected-projects-depth");
      });
      list.style.removeProperty("--selected-projects-shift");
      section.style.removeProperty("--selected-projects-screens");
      section.removeAttribute("data-selected-projects-mode");
    };
  });
  signal.addEventListener("abort", () => media.revert(), { once: true });

  return (target) => {
    if (!scrollTrigger) return;
    const index = items.indexOf(target);
    if (index >= 0) return scrollTrigger.start + (scrollTrigger.end - scrollTrigger.start) * index / intervals;
  };
}

export function initSiteScroll({ Lenis, gsap, ScrollTrigger }) {
  if (runtime) return runtime.lenis;
  const controller = new AbortController();
  const { signal } = controller;
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const navigationType = performance.getEntriesByType?.("navigation")[0]?.type;
  const register = document.querySelector(".works-register");
  // anchors:false gives the delegated handler exclusive ownership of fragments.
  // Nested/horizontal containers and touch retain their own native scrolling.
  const lenis = new Lenis({
    // Dampen continuous wheel input without restarting a timed ease on every event.
    lerp: 0.095,
    smoothWheel: !motion.matches,
    syncTouch: false,
    autoRaf: false,
    anchors: false,
    allowNestedScroll: true,
    respectReducedMotion: true,
    virtualScroll(gesture) {
      const { event, deltaY } = gesture;
      if (motion.matches || event.type !== "wheel" || event.ctrlKey || !deltaY ||
          !register?.hasAttribute("data-register-scroll")) return;
      const travel = Number.parseFloat(register.style.getPropertyValue("--register-scroll-distance"));
      if (!(travel > 0)) return;
      const current = window.scrollY;
      const direction = Math.sign(deltaY);
      const target = lenis.targetScroll;
      const start = current + register.getBoundingClientRect().top;
      const end = start + travel;
      const entry = direction > 0 ? start : end;
      const exit = direction > 0 ? end : start;
      if (direction * (exit - current) <= 0 || direction * (target + deltaY - entry) <= 0) return;

      // Limit the queue for the project register. The footer camera catches up to the full scroll.
      const lead = Math.max(0, direction * (entry - current)) + window.innerHeight * 0.6;
      const available = lead - direction * (target - current);
      // A zero delta would let the browser scroll natively while Lenis is still catching up.
      gesture.deltaY = direction * Math.min(Math.abs(deltaY), Math.max(Number.EPSILON, available));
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
    // With the ticker detached, reduced-motion wheel events must stay native
    // instead of entering Lenis's animation queue.
    lenis.options.smoothWheel = !motion.matches;
    const active = !motion.matches && !document.hidden && !suspended;
    if (active === ticking) return;
    ticking = active;
    if (active) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", ScrollTrigger.update);

  const projectsTunnel = document.querySelector("[data-projects-tunnel]");
  if (projectsTunnel) initProjectsTunnel(projectsTunnel, gsap, signal);

  const portfolioGrid = document.querySelector("[data-portfolio-scroll-grid]");
  if (portfolioGrid) {
    const columns = portfolioGrid.querySelectorAll("[data-scroll-grid-column]");
    const columnSpeeds = [-0.6, 0.48, -1, 0.34, 0.65];
    const distance = (column) => Math.min(portfolioGrid.clientWidth, window.innerHeight) * 0.14
      * columnSpeeds[Number(column.dataset.scrollGridColumn)];
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(columns, { "--scroll-grid-drift": (_, column) => `${-distance(column)}px` }, {
        "--scroll-grid-drift": (_, column) => `${distance(column)}px`,
        ease: "none",
        scrollTrigger: {
          trigger: portfolioGrid,
          start: "top 65%",
          end: "bottom 35%",
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });
    });
    signal.addEventListener("abort", () => media.revert(), { once: true });
  }

  const recentWork = document.querySelector("[data-recent-work]");
  const projectPosition = recentWork && initSelectedProjects(recentWork, gsap, ScrollTrigger, signal);

  const workflow = document.querySelector("[data-workflow]");
  if (workflow) {
    const path = workflow.querySelector("[data-workflow-path]");
    const svg = path.ownerSVGElement;
    const mobile = window.matchMedia("(width < 64rem)");
    const desktopPath = path.getAttribute("d");
    const desktopViewBox = svg.getAttribute("viewBox");
    const fitStroke = () => {
      if (!mobile.matches) {
        if (svg.hasAttribute("data-workflow-fitted")) {
          svg.setAttribute("viewBox", desktopViewBox);
          path.setAttribute("d", desktopPath);
          svg.removeAttribute("data-workflow-fitted");
        }
        return;
      }

      const width = svg.clientWidth;
      const height = svg.clientHeight;
      if (!width || height < 72) return;

      // Draw the mobile curl in CSS pixels and stretch only the spacing between bends.
      svg.setAttribute("viewBox", `${24 - width / 2} 0 ${width} ${height}`);
      let curve = "M22 10 C38 10 42 33 26 36 C12 40 8 21 20 20 C31 19 32 40 32 54";
      const bends = [16, 32, 16, 32, 16, 32, 24];
      const distance = (height - 66) / bends.length;
      let x = 32;
      let y = 54;
      for (const bend of bends) {
        const nextY = y + distance;
        curve += ` C${x} ${y + distance * 0.45} ${bend} ${nextY - distance * 0.45} ${bend} ${nextY}`;
        x = bend;
        y = nextY;
      }
      path.setAttribute("d", curve);
      svg.setAttribute("data-workflow-fitted", "");
    };
    fitStroke();
    const strokeResize = "ResizeObserver" in window ? new ResizeObserver(fitStroke) : null;
    strokeResize?.observe(svg);
    mobile.addEventListener("change", fitStroke, { signal });
    window.addEventListener("resize", fitStroke, { signal });

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(path, { attr: { "stroke-dashoffset": () => mobile.matches ? 0.97 : 0.9 } }, {
        attr: { "stroke-dashoffset": 0 },
        ease: "none",
        scrollTrigger: {
          trigger: workflow,
          start: "top 82%",
          end: "bottom 90%",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });
      for (const step of workflow.querySelectorAll(".workflow__step")) {
        gsap.fromTo(step.children, { opacity: 0, y: 20 }, {
          opacity: 1,
          y: 0,
          ease: "sine.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: step,
            start: "top 80%",
            end: "top 53%",
            scrub: 0.4,
          },
        });
      }
    });
    signal.addEventListener("abort", () => {
      strokeResize?.disconnect();
      media.revert();
    }, { once: true });
  }

  const transition = document.querySelector("[data-record-transition]");
  if (transition) {
    const outgoing = transition.querySelector(".record-transition__outgoing");
    const incoming = transition.querySelector(".record-transition__incoming");
    const record = incoming.firstElementChild;
    const media = gsap.matchMedia();
    // Keep the content inside the dark section at both ends of the scroll.
    const distance = () => Math.min(
      window.innerHeight * 0.085,
      Number.parseFloat(window.getComputedStyle(record).paddingTop) * 0.75,
    );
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

      gsap.fromTo(record, { "--record-edge-progress": 1 }, {
        "--record-edge-progress": 0,
        ease: "none",
        scrollTrigger: {
          trigger: incoming,
          start: "top bottom",
          end: "top 30%",
          scrub: 0.32,
        },
      });

      gsap.fromTo(record.firstElementChild, { y: distance }, {
        y: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: incoming,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.32,
          invalidateOnRefresh: true,
        },
      });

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

  const closeMenu = () => {
    if (root.hasAttribute("data-menu-open")) document.querySelector("[data-menu-toggle]")?.click();
  };
  const scrollToAnchor = (target, options) => {
    const position = projectPosition?.(target);
    lenis.scrollTo(position ?? target, {
      ...SCROLL_TO_MOTION,
      offset: position === undefined && target !== 0 ? HEADER_OFFSET : 0,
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
  const leave = (url) => {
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
        sessionStorage.setItem(ENTRY_KEY, JSON.stringify({ to: url.href, from: location.href, at: Date.now() }));
      } catch { /* Navigation also works when storage is unavailable. */ }
      try { location.assign(url.href); } catch { resetExit(); return; }
      // Recovery only: never wait on this timer before navigating. It avoids a
      // frozen source document if navigation is cancelled or fails.
      recovery = setTimeout(resetExit, 1800);
    };
    if (root.hasAttribute("data-native-page-transitions")) {
      // Navigation begins now; the browser animates both documents together.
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
    const refreshCurrentPage = url.pathname === location.pathname &&
      (!url.search || url.search === location.search);
    // Current-page links reload; explicit fragments keep their in-page target.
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
    if (!navigating) leave(url);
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
  const arrivalAnimationName = "site-page-arrive";
  const clearArrival = () => root.removeAttribute("data-site-enter");
  document.addEventListener("animationend", (event) => {
    if (event.target === document.body && event.animationName === arrivalAnimationName) clearArrival();
  }, { signal });
  // The module can execute after the CSS entrance has already finished.
  if (root.hasAttribute("data-site-enter") && document.body.getAnimations) {
    const arrival = document.body.getAnimations().find((animation) => animation.animationName === arrivalAnimationName);
    if (arrival) arrival.finished.then(clearArrival, clearArrival);
    else clearArrival();
  }
  return lenis;
}

export function requestSiteRefresh() {
  runtime?.requestRefresh();
}

export function scrollToSitePosition(position, immediate = false) {
  if (runtime) runtime.lenis.scrollTo(position, { ...SCROLL_TO_MOTION, immediate });
  else window.scrollTo({ top: position, behavior: immediate ? "instant" : "smooth" });
}
