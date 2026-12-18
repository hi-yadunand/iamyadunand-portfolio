// Animate scale independently of the transforms used by the menu and reveals.
export function attachPressFeedback() {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const animations = new Map();
  let held;

  function play(button, frames, timing) {
    const scale = getComputedStyle(button).scale;
    animations.get(button)?.cancel();
    const animation = button.animate([{ scale: scale === "none" ? 1 : scale }, ...frames], timing);
    animations.set(button, animation);
    if (timing.fill !== "forwards") {
      animation.onfinish = () => {
        if (animations.get(button) === animation) animations.delete(button);
      };
    }
  }

  function press(event) {
    if (motion.matches || event.repeat || event.button > 0 || event.isPrimary === false) return;
    if (event.type === "keydown" && !["Enter", " "].includes(event.key)) return;
    let button = event.target.closest?.(
      "button, .btn, [role=button], [role=option], [role=menuitem], [role=tab], summary, a[aria-haspopup], .contact-form__choice"
    );
    if (button?.matches(".contact-form__choice")) button = button.querySelector(".btn");
    if (!button || button.matches(":disabled, [aria-disabled=true]")) return;
    release();
    const scale = button.offsetWidth > 320 ? .983 : .95;
    held = { button, scale };
    play(button, [{ scale }], { duration: 85, easing: "ease-out", fill: "forwards" });
  }

  function release(event) {
    if (!held || (event?.type === "keyup" && !["Enter", " "].includes(event.key))) return;
    const { button, scale } = held;
    held = null;
    // A fast click still gets a short compression before the spring returns.
    // The overshoot keyframe lets the button pass its rest size, then settle.
    play(button, [
      { scale, offset: .13, easing: "cubic-bezier(.18, 1.65, .35, 1)" },
      { scale: 1 + (1 - scale) * .4, offset: .55, easing: "ease-out" },
      { scale: 1 },
    ], { duration: 360 });
  }

  function reset() {
    held = null;
    animations.forEach(animation => animation.cancel());
    animations.clear();
  }

  document.addEventListener("pointerdown", press, options);
  document.addEventListener("keydown", press, options);
  for (const type of ["pointerup", "pointercancel", "keyup", "blur"]) {
    window.addEventListener(type, release, { signal: controller.signal });
  }
  motion.addEventListener("change", reset, options);
  return () => {
    controller.abort();
    reset();
  };
}

// The preview script marks the active service for both focus and hover.
export function attachServiceHighlight() {
  const list = document.querySelector("[data-swap] ul");
  if (!list) return;
  function move() {
    const row = list.querySelector("[data-swap-row][data-active]");
    if (!row) return;
    list.style.setProperty("--selected-top", row.offsetTop + "px");
    list.style.setProperty("--selected-height", row.offsetHeight + "px");
  }
  const selection = new MutationObserver(move);
  selection.observe(list, { subtree: true, attributeFilter: ["data-active"] });
  const layout = new ResizeObserver(move);
  layout.observe(list);
  move();
  return () => {
    selection.disconnect();
    layout.disconnect();
  };
}
