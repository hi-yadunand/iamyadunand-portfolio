// Shares the existing GSAP runtime and first-visit gate with the page reveal.
const pageRevealEase = value => (1 - Math.cos(Math.PI * value)) / 2;

export function animatePreloader(loader, gsap, refresh = () => {}) {
  const root = loader.ownerDocument.documentElement;
  root.setAttribute('data-preloader-active', '');
  const cards = [...loader.querySelectorAll('[data-preloader-card]')];
  const images = [...loader.querySelectorAll('[data-preloader-card] img')];
  const counter = loader.querySelector('[data-preloader-count]');
  const page = loader.ownerDocument.querySelector('main');
  const header = loader.ownerDocument.querySelector('[data-header]');
  const rotations = [7, -7, 4, -4];
  const cardMotion = { duration: 0.78, stagger: 0.4, ease: 'sine.inOut' };
  const revealAt = Math.max(1.55, 0.56 + (cards.length - 1) * cardMotion.stagger);
  const revealDuration = 0.76;
  const snapshots = [page, header].filter(Boolean).map(element => ({
    element, style: element.getAttribute('style'),
  }));
  const progress = { value: 0 };
  let finished = false;
  let timeline;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    timeline?.kill();
    loader.style.display = 'none';
    snapshots.forEach(({ element, style }) => {
      if (style === null) element.removeAttribute('style');
      else element.setAttribute('style', style);
    });
    root.removeAttribute('data-preloader-active');
    loader.ownerDocument.dispatchEvent(new Event('portfolio:preloader-complete'));
    refresh();
  };
  // Restore the page as well as the overlay if animation execution stops.
  const fallback = setTimeout(finish, (revealAt + revealDuration + 0.45) * 1000);
  timeline = gsap.timeline({ onComplete: finish });

  gsap.set(cards, { scale: 0, rotation: 0, force3D: true });
  gsap.set(images, { scale: 2, opacity: 0, force3D: true });
  if (page) gsap.set(page, {
    scale: 0, rotation: 5, transformOrigin: '50% 50%',
    height: '100svh', overflow: 'hidden', position: 'relative', zIndex: 61,
    backgroundColor: 'var(--color-page)', willChange: 'transform', force3D: true,
  });
  if (header) gsap.set(header, { autoAlpha: 0, zIndex: 62 });

  // Match the reference: cards grow in place while their images zoom out.
  // Stable stacking avoids the abrupt depth changes in the old shuffle.
  timeline.to(cards, {
    scale: 1, rotation: index => rotations[index % rotations.length],
    ...cardMotion,
  }, 0)
    .to(images, {
      scale: 1, opacity: 1,
      ...cardMotion,
    }, 0)
    .to(progress, {
      value: 100, duration: revealAt, ease: 'sine.inOut',
      onUpdate: () => {
        if (counter) counter.textContent = `${Math.round(progress.value)}%`;
      },
    }, 0);

  // Reveal the headings as the page grows in from behind the card stack.
  timeline.call(() => {
    loader.ownerDocument.dispatchEvent(new Event('portfolio:preloader-reveal'));
  }, null, revealAt);

  if (page) timeline.to(page, {
    scale: 1, rotation: 0, duration: revealDuration,
    ease: pageRevealEase,
  }, revealAt);
  if (counter) timeline.to(counter, {
    opacity: 0, duration: 0.48, ease: 'sine.inOut',
  }, revealAt);
  if (header) timeline.to(header, {
    autoAlpha: 1, duration: 0.38, ease: 'sine.inOut',
  }, revealAt + revealDuration - 0.38);

  return revealAt;
}
