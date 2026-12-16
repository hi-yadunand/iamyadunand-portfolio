// Shares the existing GSAP runtime and first-visit gate with the page reveal.
const pageRevealEase = value => (1 - Math.cos(Math.PI * value)) / 2;

function projectSequence(timeline, gsap, cards, images, counter, wide, expandAt) {
  const scale = wide ? 0.75 : 335 / 375;
  const mask = counter.parentElement;
  const progress = { value: 0 };
  gsap.set(images, { scale });
  gsap.set(cards, {
    opacity: 1,
    clipPath: `inset(${(1 - scale) * 50}%)`,
    yPercent: index => (index + 1) * (wide ? 100 : -200),
  });
  timeline.to(cards, {
    yPercent: index => (cards.length - 1 - index) * (wide ? -100 : 100),
    duration: 3, ease: 'power3.inOut',
  }, 0).to(cards, {
    clipPath: 'inset(0%)', duration: 1.15, ease: 'expo.inOut',
  }, expandAt).to(images, {
    scale: 1, duration: 1, ease: 'power4.inOut',
  }, expandAt);

  if (wide) {
    timeline.to(mask, {
      y: () => mask.offsetHeight - mask.parentElement.offsetHeight,
      duration: 2.5, ease: 'power2.inOut',
    }, 0).to(progress, {
      value: 100, duration: 2.5, ease: 'power2.inOut',
      onUpdate: () => { counter.textContent = String(Math.round(progress.value)).padStart(2, '0') + '%'; },
    }, 0).to(counter, {
      yPercent: -100, opacity: 0, duration: 0.4, ease: 'power3.in',
    }, 2.3);
  }
}

export function animatePreloader(loader, gsap, refresh = () => {}) {
  const root = loader.ownerDocument.documentElement;
  const projects = loader.dataset?.preloader === 'projects';
  const wide = projects && matchMedia('(min-width: 1024px)').matches;
  root.setAttribute('data-preloader-active', '');
  const cards = [...loader.querySelectorAll('[data-preloader-card]')];
  const images = [...loader.querySelectorAll('[data-preloader-card] img')];
  const counter = loader.querySelector('[data-preloader-count]');
  const page = loader.ownerDocument.querySelector('main');
  const header = loader.ownerDocument.querySelector('[data-header]');
  const rotations = [7, -7, 4, -4];
  const cardMotion = { duration: 0.78, stagger: 0.4, ease: 'sine.inOut' };
  const revealAt = projects ? (wide ? 2.3 : 2.5) : Math.max(1.55, 0.56 + (cards.length - 1) * cardMotion.stagger);
  const revealDuration = projects ? 1.15 : 0.76;
  const snapshots = (projects ? [] : [page, header]).filter(Boolean).map(element => ({
    element, style: element.getAttribute('style'),
  }));
  const progress = { value: 0 };
  let finished = false;
  let timeline;
  let imageDeadline;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    clearTimeout(imageDeadline);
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
  const imageWait = projects ? 900 : 0;
  const fallback = setTimeout(finish, imageWait + (revealAt + revealDuration + 0.45) * 1000);
  timeline = gsap.timeline({ onComplete: finish, paused: projects });

  if (projects) {
    projectSequence(timeline, gsap, cards, images, counter, wide, revealAt);
    // Give the covers time to decode without stranding visitors on slow connections.
    const deadline = new Promise(resolve => { imageDeadline = setTimeout(resolve, imageWait); });
    const decoded = Promise.allSettled(images.map(image => image.decode()));
    Promise.race([decoded, deadline]).then(() => {
      clearTimeout(imageDeadline);
      if (!finished) timeline.play();
    });
    return revealAt;
  }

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
