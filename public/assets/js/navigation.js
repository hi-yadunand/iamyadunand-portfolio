// Shared by every page through the base layout module.
export function initNavigation(signal) {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const root = document.documentElement;
  const darkSections = [...document.querySelectorAll('[data-dark]')];
  const menu = document.querySelector('#site-menu');
  if (menu) bindMenu(menu, header, root, signal);

  function update() {
    // Section geometry is scaled during the preloader's page reveal.
    if (root.hasAttribute('data-preloader-active')) return;
    header.toggleAttribute('data-compact', window.scrollY > 100);
    // At the top, keep the server-rendered theme while the body slides into view.
    if (root.hasAttribute('data-site-enter') && window.scrollY === 0) return;
    const viewportHeight = window.innerHeight;
    const onDark = darkSections.some(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top > 40 || rect.bottom < 40) return false;
      const [start, end] = (section.dataset.dark || '0:1').split(':').map(Number);
      const progress = -rect.top / Math.max(1, rect.height - viewportHeight);
      return progress >= start && progress <= end;
    });
    header.toggleAttribute('data-on-dark', onDark);
  }

  window.addEventListener('scroll', update, { passive: true, signal });
  window.addEventListener('resize', update, { signal });
  window.addEventListener('pageshow', update, { signal });
  document.addEventListener('portfolio:preloader-complete', update, { signal });
  update();
}

// The base module controls the toggles, Escape, aria-expanded and Lenis.
// Use a native modal to isolate the page and restore focus on dismissal.
function bindMenu(menu, header, root, signal) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeTransition;

  function showMenu() {
    // A second click or Escape can arrive before the snapshot is ready.
    if (signal.aborted || !root.hasAttribute('data-menu-open') || menu.open) return;
    root.removeAttribute('data-menu-instant');
    menu.showModal();
    menu.scrollTop = 0;
  }

  function stopTransition() {
    activeTransition?.skipTransition();
    activeTransition = undefined;
  }

  // The base module handles links and buttons before their clicks bubble.
  let closeAction;
  menu.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    closeAction = undefined;
    if (event.target.closest('.menu-close')) closeAction = 'button';
    else if (link?.origin === location.origin && !event.defaultPrevented &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) closeAction = 'link';
  }, { capture: true, signal });

  function closeMenu(settle) {
    if (signal.aborted || root.hasAttribute('data-menu-open') || !menu.open) return;
    // Link clicks settle instantly so only the page transition plays.
    if (settle) root.setAttribute('data-menu-instant', '');
    menu.close();
    if (!settle) return;
    // Capture the revealed page without a second dialog wipe or header slide.
    for (const element of [menu, header]) {
      for (const animation of element.getAnimations()) {
        if (animation.transitionProperty) animation.finish();
      }
    }
  }

  function sync() {
    const open = root.hasAttribute('data-menu-open');
    const action = closeAction;
    closeAction = undefined;
    stopTransition();
    if (open === menu.open) return;
    // Page links already run their own transition.
    if (!open && action !== 'button') return closeMenu(action === 'link');
    if (!document.startViewTransition || motion.matches) {
      return open ? showMenu() : closeMenu(false);
    }

    const transition = document.startViewTransition(open ? showMenu : () => closeMenu(true));
    activeTransition = transition;
    transition.ready.catch(error => {
      if (error.name !== 'AbortError') throw error;
    });
    transition.finished.then(() => {
      if (activeTransition === transition) activeTransition = undefined;
    });
  }

  const observer = new MutationObserver(sync);
  observer.observe(root, { attributeFilter: ['data-menu-open'] });
  motion.addEventListener('change', stopTransition, { signal });
  menu.addEventListener('cancel', event => {
    event.preventDefault();
    if (root.hasAttribute('data-menu-open')) menu.querySelector('[data-menu-toggle]').click();
  }, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    stopTransition();
    menu.close();
  }, { once: true });
  sync();
}
