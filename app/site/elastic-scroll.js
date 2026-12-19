import { springValue } from "motion";

const WHEEL_DISTANCE = 360;
const WHEEL_GESTURE_GAP = 180;
const RELEASE_DELAY = 60;

export function atBottom(element) {
  return element.scrollTop >= element.scrollHeight - element.clientHeight - 1;
}

// The scroll position stays clamped. Only the surface moves, leaving the
// header, dialog controls and Lenis's measurements in their normal positions.
export function attachElasticScroll(dialog = null, onDismiss) {
  const scroller = dialog ?? document.scrollingElement;
  const events = dialog ?? window;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const { signal } = controller;
  const root = document.documentElement;
  // Pages with a fixed backdrop move their content so the backdrop stays matched.
  const top = document.querySelector("[data-elastic-content]") ?? document.querySelector("main");
  const bottom = document.querySelector(".portfolio-outro");
  // A soft, near-critical spring glides the surface back without a pause or bounce.
  const pull = springValue(0, { stiffness: 220, damping: 28, mass: 0.9, restDelta: 0.001 });
  let surface;
  let distance = 0;
  let releaseTimer;
  let ignoreWheelUntil = 0;
  let touch;
  let committed = false;
  let undoDismiss;

  function paint(value) {
    const fraction = Math.max(-1, Math.min(1, value));
    if (dialog) {
      if (fraction) dialog.style.setProperty("--edge-pull", fraction);
      else dialog.style.removeProperty("--edge-pull");
      return;
    }
    const next = fraction < 0 ? top : fraction > 0 ? bottom : null;
    if (surface !== next) surface?.style.removeProperty("translate");
    surface = next;
    if (surface) surface.style.translate = `0 ${-fraction * Math.min(96, innerHeight * 0.12)}px`;
    // Let the stylesheet paint the stretch below the footer in the footer color.
    root.toggleAttribute("data-elastic-footer", surface === bottom);
  }
  pull.on("change", paint);

  function release() {
    clearTimeout(releaseTimer);
    if (committed || !distance) return;
    distance = 0;
    if (motion.matches) pull.jump(0);
    else pull.set(0);
  }

  function update(pixels, threshold) {
    clearTimeout(releaseTimer);
    distance = Math.max(-threshold, Math.min(threshold, pixels));
    // Resist further travel as the edge stretches. The text and the gallery
    // both read this same spring, including while a partial pull returns.
    const ratio = distance / threshold;
    const progress = 2 * ratio / (1 + Math.abs(ratio));
    if (motion.matches) pull.jump(progress);
    else pull.set(progress);
    if (dialog && ratio === 1) {
      committed = true;
      undoDismiss = onDismiss();
    }
  }

  function blocked(event) {
    return committed || event.ctrlKey || window.visualViewport?.scale > 1 ||
      (!dialog && (motion.matches || document.documentElement.hasAttribute("data-preloader-active") ||
        document.querySelector("dialog[open]") ||
        event.target.closest?.("[data-lenis-prevent], textarea, select, [role=listbox]")));
  }

  function atEdge(delta) {
    return delta < 0 ? scroller.scrollTop <= 0 : atBottom(scroller);
  }

  function push(delta) {
    if (!atEdge(delta)) return release();
    if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
    update(distance + delta, WHEEL_DISTANCE);
    if (!committed) releaseTimer = setTimeout(release, RELEASE_DELAY);
  }

  events.addEventListener("wheel", event => {
    if (blocked(event) || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    // Momentum from scrolling through the images must not dismiss the project.
    // Wait for a fresh downward gesture that starts at the end.
    if (dialog && (event.deltaY < 0 || !atBottom(dialog) || event.timeStamp < ignoreWheelUntil)) {
      ignoreWheelUntil = event.timeStamp + WHEEL_GESTURE_GAP;
      if (event.deltaY > 0) return release();
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1;
    push(event.deltaY * unit);
  }, { passive: true, signal });

  events.addEventListener("touchstart", event => {
    release();
    touch = null;
    if (event.touches.length !== 1 || blocked(event)) return;
    const { clientX: x, clientY: y } = event.touches[0];
    touch = { x, y, atTop: scroller.scrollTop <= 0, atEnd: atBottom(scroller) };
  }, { passive: true, signal });

  events.addEventListener("touchmove", event => {
    if (!touch || event.touches.length !== 1 || committed) return;
    const { clientX, clientY } = event.touches[0];
    const delta = touch.y - clientY;
    if (Math.abs(delta) <= Math.abs(touch.x - clientX) ||
        !(delta > 0 ? touch.atEnd : touch.atTop) || !atEdge(delta)) return release();
    if (dialog && event.cancelable) event.preventDefault();
    const threshold = Math.min(180, Math.max(96, scroller.clientHeight * 0.22));
    update(delta, threshold);
  }, { passive: !dialog, signal });

  function endTouch() {
    touch = null;
    release();
  }
  events.addEventListener("touchend", endTouch, { signal });
  events.addEventListener("touchcancel", endTouch, { signal });
  if (dialog) {
    dialog.addEventListener("scroll", () => {
      if (!committed || !undoDismiss || atBottom(dialog)) return;
      undoDismiss();
      undoDismiss = undefined;
      committed = false;
      release();
    }, { passive: true, signal });
    dialog.addEventListener("keydown", event => {
      if (blocked(event) || event.altKey || event.metaKey || !atBottom(dialog)) return;
      if (event.key !== "ArrowDown" && event.key !== "PageDown") return;
      event.preventDefault();
      push(event.key === "PageDown" ? WHEEL_DISTANCE : 90);
    }, { signal });
  }

  function reset() {
    endTouch();
    if (!committed) pull.jump(0);
  }
  motion.addEventListener("change", reset, { signal });
  window.addEventListener("pagehide", reset, { signal });
  if (!dialog) {
    document.addEventListener("portfolio:project-open", reset, { signal });
    document.addEventListener("portfolio:edge-drag", event => {
      if (!event.detail || blocked(event)) return release();
      update(event.detail, WHEEL_DISTANCE);
    }, { signal });
  }
  return () => {
    controller.abort();
    clearTimeout(releaseTimer);
    pull.destroy();
    paint(0);
  };
}
