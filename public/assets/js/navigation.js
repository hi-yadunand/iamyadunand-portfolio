// Shared by every page through the base layout module.
export function initNavigation(signal) {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const root = document.documentElement;
  const darkSections = [...document.querySelectorAll('[data-dark]')];
  const menu = document.querySelector('#site-menu');
  if (menu) bindMenu(menu, root, signal);

  function update() {
    // Section geometry is scaled during the preloader's page reveal.
    if (root.hasAttribute('data-preloader-active')) return;
    const viewportHeight = window.innerHeight;
    const onDark = darkSections.some(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top > 40 || rect.bottom < 40) return false;
      const [start, end] = (section.dataset.dark || '0:1').split(':').map(Number);
      const progress = -rect.top / Math.max(1, rect.height - viewportHeight);
      return progress >= start && progress <= end;
    });
    header.toggleAttribute('data-on-dark', onDark);
    header.toggleAttribute('data-compact', window.scrollY > 100);
  }

  window.addEventListener('scroll', update, { passive: true, signal });
  window.addEventListener('resize', update, { signal });
  window.addEventListener('pageshow', update, { signal });
  document.addEventListener('portfolio:preloader-complete', update, { signal });
  update();
}

// The base module controls the toggles, Escape, aria-expanded and Lenis.
// Use a native modal to isolate the page and restore focus on dismissal.
function bindMenu(menu, root, signal) {
  function sync() {
    const open = root.hasAttribute('data-menu-open');
    if (open && !menu.open) {
      menu.showModal();
      menu.scrollTop = 0;
    } else if (!open && menu.open) {
      menu.close();
    }
  }

  const observer = new MutationObserver(sync);
  observer.observe(root, { attributeFilter: ['data-menu-open'] });
  menu.addEventListener('cancel', event => {
    event.preventDefault();
    if (root.hasAttribute('data-menu-open')) menu.querySelector('[data-menu-toggle]').click();
  }, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    menu.close();
  }, { once: true });
  sync();
}
