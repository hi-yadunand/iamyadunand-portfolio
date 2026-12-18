import { requestSiteRefresh, scrollToSitePosition } from './site-scroll.js';

// Compensate only for a collapsing panel above the selected heading. A fresh
// scroll or selection takes control immediately, even midway through the fold.
let anchor;
function holdHeading(card) {
  anchor?.abort();
  if (!card) return;
  const previous = card.parentElement.querySelector('[data-open]');
  if (!previous || !(previous.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
  const top = card.getBoundingClientRect().top;
  const controller = new AbortController();
  anchor = controller;
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'pagehide']) {
    window.addEventListener(type, () => controller.abort(), { passive: true, signal: controller.signal });
  }
  const panel = previous.querySelector('.fold');
  function adjust() {
    if (controller.signal.aborted) return;
    const delta = card.getBoundingClientRect().top - top;
    if (Math.abs(delta) >= .5) scrollToSitePosition(window.scrollY + delta, true);
    if (panel.getAnimations().some(animation => animation.transitionProperty === 'grid-template-rows')) {
      requestAnimationFrame(adjust);
    } else {
      controller.abort();
    }
  }
  requestAnimationFrame(adjust);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-accordion-btn]');
  if (button) holdHeading(button.closest('[data-accordion]'));
}, { capture: true });

const list = document.querySelector('.service-cards');

if (list) {
  const canHover = window.matchMedia('(hover: hover)');
  let openCard = list.querySelector('.service-card[data-open]');
  let hovering = false;

  function setOpenCard(card, activated = false) {
    if (openCard === card) return;

    // Hover previews should never move the page.
    holdHeading(activated ? card : null);
    openCard?.removeAttribute('data-open');
    openCard?.querySelector('button').setAttribute('aria-expanded', 'false');
    openCard = card;
    openCard?.setAttribute('data-open', '');
    openCard?.querySelector('button').setAttribute('aria-expanded', 'true');
  }

  // Height changes also move the rows under the pointer. Only switch cards
  // on pointer movement so the expanding panels cannot trigger each other.
  list.addEventListener('pointermove', (event) => {
    if (!canHover.matches || event.pointerType !== 'mouse' || event.buttons !== 0) return;
    const card = event.target.closest('.service-card');
    if (!card) return;
    hovering = true;
    setOpenCard(card);
  });

  list.addEventListener('pointerleave', (event) => {
    if (!hovering || event.pointerType !== 'mouse') return;
    hovering = false;
    setOpenCard(null);
  });

  list.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') hovering = false;
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('.service-card__button');
    const hoverClick = canHover.matches && hovering && event.detail > 0 &&
      (!event.pointerType || event.pointerType === 'mouse');
    if (!button || hoverClick) return;

    hovering = false;
    const card = button.closest('.service-card');
    setOpenCard(card === openCard ? null : card, true);
  });

  new ResizeObserver(requestSiteRefresh).observe(list);
}
