// Run in the head: pagereveal can happen before deferred page modules execute.
(() => {
  const root = document.documentElement;
  if (!('onpageswap' in window) || !('onpagereveal' in window)) return;
  root.setAttribute('data-native-page-transitions', '');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function skip(transition) {
    // Skipping the snapshot in favor of the loader rejects the ready promise.
    transition.ready?.catch(error => {
      if (error.name !== 'AbortError') throw error;
    });
    transition.skipTransition();
  }

  // Every page change uses the card transition, menu links included.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target?.closest?.('a[href]');
    if (!link || link.hasAttribute('download') ||
        (link.target && link.target.toLowerCase() !== '_self')) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    root.removeAttribute('data-skip-page-transition');
    if (link.closest('[data-native-navigation]') || link.closest('[data-no-transition]') ||
        link.hasAttribute('data-no-transition') ||
        link.relList?.contains('external') ||
        (url.pathname === location.pathname && !url.hash &&
          (!url.search || url.search === location.search) &&
          !link.getAttribute('href').startsWith('#'))) {
      root.setAttribute('data-skip-page-transition', '');
    }
  }, { capture: true });

  // Close an open menu instantly so the outgoing snapshot shows the page, not the menu.
  function closeMenu() {
    const menu = document.getElementById?.('site-menu');
    if (root.hasAttribute('data-menu-open')) {
      const toggle = document.querySelector('[data-menu-toggle]');
      if (toggle?.click) toggle.click();
      root.removeAttribute('data-menu-open');
    }
    if (menu?.open) menu.close();
  }

  window.addEventListener('pageswap', event => {
    if (!event.viewTransition) return;
    if (motion.matches || root.hasAttribute('data-skip-page-transition')) {
      skip(event.viewTransition);
      return;
    }
    closeMenu();
  });

  window.addEventListener('pagereveal', event => {
    const transition = event.viewTransition;
    if (!transition) return;
    const loader = document.querySelector('[data-preloader]');
    const showingLoader = root.classList.contains('motion') &&
      !root.classList.contains('loaded') && loader?.style.display !== 'none';
    if (motion.matches || showingLoader) {
      skip(transition);
      return;
    }
    // Snapshot animation owns the whole viewport; avoid a second body entrance.
    root.removeAttribute('data-site-enter');
    root.setAttribute('data-page-transition-active', '');
    const cleanup = () => root.removeAttribute('data-page-transition-active');
    transition.finished.then(cleanup, cleanup);
    const stop = () => { if (motion.matches) skip(transition); };
    motion.addEventListener('change', stop);
    transition.finished.then(
      () => motion.removeEventListener('change', stop),
      () => motion.removeEventListener('change', stop),
    );
  });

  window.addEventListener('pageshow', () => root.removeAttribute('data-skip-page-transition'));
})();
