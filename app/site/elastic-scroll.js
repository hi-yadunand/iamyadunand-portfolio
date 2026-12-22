import { springValue } from "motion";

const WHEEL_DISTANCE = 360;
const WHEEL_GESTURE_GAP = 180;
const RELEASE_DELAY = 60;

export function atBottom(element) {
  return element.scrollTop >= element.scrollHeight - element.clientHeight - 1;
}

// The scroll position stays clamped. Only an open project dialog moves,
// leaving its controls and scroll measurements in their normal positions.
export function attachElasticScroll(dialog, onDismiss) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const { signal } = controller;
  // A soft, near-critical spring glides the dialog back without a pause or bounce.
  const pull = springValue(0, { stiffness: 220, damping: 28, mass: 0.9, restDelta: 0.001 });
  let distance = 0;
  let releaseTimer;
  let ignoreWheelUntil = 0;
  let touch;
  let committed = false;
  let undoDismiss;

  function paint(value) {
    const fraction = Math.max(-1, Math.min(1, value));
    if (fraction) dialog.style.setProperty("--edge-pull", fraction);
    else dialog.style.removeProperty("--edge-pull");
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
    if (ratio === 1) {
      committed = true;
      undoDismiss = onDismiss();
    }
  }

  function blocked(event) {
    return committed || event.ctrlKey || window.visualViewport?.scale > 1 ||
      event.target.closest?.("[data-lenis-prevent], textarea, select, [role=listbox]");
  }

  function atEdge(delta) {
    return delta < 0 ? dialog.scrollTop <= 0 : atBottom(dialog);
  }

  function push(delta) {
    if (!atEdge(delta)) return release();
    if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
    update(distance + delta, WHEEL_DISTANCE);
    if (!committed) releaseTimer = setTimeout(release, RELEASE_DELAY);
  }

  dialog.addEventListener("wheel", event => {
    if (blocked(event) || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    // Momentum from scrolling through the images must not dismiss the project.
    // Wait for a fresh downward gesture that starts at the end.
    if (event.deltaY < 0 || !atBottom(dialog) || event.timeStamp < ignoreWheelUntil) {
      ignoreWheelUntil = event.timeStamp + WHEEL_GESTURE_GAP;
      if (event.deltaY > 0) return release();
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? dialog.clientHeight : 1;
    push(event.deltaY * unit);
  }, { passive: true, signal });

  dialog.addEventListener("touchstart", event => {
    release();
    touch = null;
    if (event.touches.length !== 1 || blocked(event)) return;
    const { clientX: x, clientY: y } = event.touches[0];
    touch = { x, y, atTop: dialog.scrollTop <= 0, atEnd: atBottom(dialog) };
  }, { passive: true, signal });

  dialog.addEventListener("touchmove", event => {
    if (!touch || event.touches.length !== 1 || committed) return;
    const { clientX, clientY } = event.touches[0];
    const delta = touch.y - clientY;
    if (Math.abs(delta) <= Math.abs(touch.x - clientX) ||
        !(delta > 0 ? touch.atEnd : touch.atTop) || !atEdge(delta)) return release();
    if (event.cancelable) event.preventDefault();
    const threshold = Math.min(180, Math.max(96, dialog.clientHeight * 0.22));
    update(delta, threshold);
  }, { passive: false, signal });

  function endTouch() {
    touch = null;
    release();
  }
  dialog.addEventListener("touchend", endTouch, { signal });
  dialog.addEventListener("touchcancel", endTouch, { signal });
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

  function reset() {
    endTouch();
    if (!committed) pull.jump(0);
  }
  motion.addEventListener("change", reset, { signal });
  window.addEventListener("pagehide", reset, { signal });
  return () => {
    controller.abort();
    clearTimeout(releaseTimer);
    pull.destroy();
    paint(0);
  };
}
