// The site runtime starts after hydration. Fade only the skeleton so the
// underlying page keeps its natural size and scroll position throughout.
export function animatePreloader(loader, gsap, refresh = () => {}) {
  const root = loader.ownerDocument.documentElement;
  root.setAttribute('data-preloader-active', '');
  // Reveal headings beneath the still-opaque skeleton. Scroll and navigation
  // keep their completion signal so they don't change position mid-fade.
  loader.ownerDocument.dispatchEvent(new Event('portfolio:preloader-reveal'));
  const duration = 0.8;
  let finished = false;
  let fade;

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    fade?.kill();
    loader.style.display = 'none';
    root.removeAttribute('data-preloader-active');
    loader.ownerDocument.dispatchEvent(new Event('portfolio:preloader-complete'));
    refresh();
  }

  // Release scroll handlers even if the fade stalls.
  const fallback = setTimeout(finish, 1500);
  fade = gsap.to(loader, { opacity: 0, duration, ease: 'sine.inOut', onComplete: finish });
  // The shared runtime adds this delay to its intro animations.
  return 0;
}
