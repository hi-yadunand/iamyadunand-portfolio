// Shared by every page through the base layout module.
export function initNavigation(signal) {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const root = document.documentElement;
  const menu = document.querySelector('#site-menu');
  if (menu) {
    bindMenu(menu, root, signal);
    bindMenuPreviews(menu, signal);
  }
  let previousY = window.scrollY;

  function update(event) {
    if (root.hasAttribute('data-preloader-active')) return;
    const y = Math.max(0, window.scrollY);
    if (event?.type !== 'scroll' || Math.abs(y - previousY) >= 5 || y <= 100) {
      header.toggleAttribute('data-hidden', event?.type === 'scroll' && y > 100 && y > previousY);
      previousY = y;
    }
  }

  window.addEventListener('scroll', update, { passive: true, signal });
  // Keep the glass bar reachable when the reader stops on a section.
  window.addEventListener('scrollend', update, { signal });
  window.addEventListener('resize', update, { signal });
  window.addEventListener('pageshow', update, { signal });
  document.addEventListener('portfolio:preloader-complete', update, { signal });
  update();
}

function bindMenuPreviews(menu, signal) {
  const nav = menu.querySelector('.menu-links');
  const previews = menu.querySelectorAll('.menu-preview > img');
  let active;

  // Start loading the offscreen images during the first menu expansion.
  menu.addEventListener('beforetoggle', () => {
    for (const image of previews) image.loading = 'eager';
  }, { once: true, signal });

  function show(image) {
    if (image === active) return;
    active?.removeAttribute('data-preview-active');
    image?.setAttribute('data-preview-active', '');
    active = image;
  }

  [...nav.children].forEach((link, index) => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(previews[index]);
    }, { signal });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) show(previews[index]);
    }, { signal });
  });

  const reset = () => show(null);
  nav.addEventListener('pointerleave', reset, { signal });
  nav.addEventListener('focusout', reset, { signal });
  menu.addEventListener('close', reset, { signal });
}

// The base module controls the toggles, Escape, aria-expanded and Lenis.
// Use a native modal to isolate the page and restore focus on dismissal.
function bindMenu(menu, root, signal) {
  const content = menu.querySelector('.menu-content');
  const toggle = menu.querySelector('.menu-close');
  let pendingExit;
  function sync() {
    const open = root.hasAttribute('data-menu-open');
    if (open) {
      pendingExit = null;
      content.inert = false;
      toggle.ariaLabel = 'Close menu';
      if (!menu.open) {
        menu.showModal();
        content.scrollTop = 0;
      }
      toggle.focus({ preventScroll: true });
      return;
    }
    if (!menu.open) return;

    // Keep the toggle usable during collapse, but disable the fading links.
    const exit = menu.getAnimations()
      .find(animation => animation.transitionProperty === 'grid-template-rows');
    if (!exit) return menu.close();

    pendingExit = exit;
    content.inert = true;
    menu.inert = false;
    toggle.ariaLabel = 'Open menu';
    const finish = () => {
      if (pendingExit === exit && menu.open && !root.hasAttribute('data-menu-open')) menu.close();
    };
    exit.finished.then(finish, finish);
  }

  function dismiss() {
    if (root.hasAttribute('data-menu-open')) menu.querySelector('[data-menu-toggle]').click();
  }

  menu.addEventListener('click', event => {
    if (event.target !== menu) return;
    const { left, top, right, bottom } = menu.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dismiss();
  }, { signal });

  menu.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  }, { signal });
  const observer = new MutationObserver(sync);
  observer.observe(root, { attributeFilter: ['data-menu-open'] });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    menu.close();
  }, { once: true });
  sync();
}
