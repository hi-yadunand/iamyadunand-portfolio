import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/assets/js/navigation.js', import.meta.url), 'utf8');

function setupNavigation({ introHeight = 1700, darkIntro = true } = {}) {
  const attributes = new Set(['data-on-dark']);
  const rootAttributes = new Set(['data-preloader-active']);
  const header = Object.assign(new EventTarget(), {
    toggleAttribute(name, enabled) { if (enabled) attributes.add(name); else attributes.delete(name); },
  });
  const rect = { top: 400, bottom: 400, height: 0 };
  const intro = { dataset: { dark: '0:0.32' }, getBoundingClientRect: () => rect };
  const document = Object.assign(new EventTarget(), {
    documentElement: { hasAttribute: name => rootAttributes.has(name) },
    querySelector: selector => selector === '[data-header]' ? header : null,
    querySelectorAll: () => darkIntro ? [intro] : [],
  });
  const window = Object.assign(new EventTarget(), {
    scrollY: 0, innerHeight: 1000,
    matchMedia: () => ({ matches: false }),
    clearTimeout() {}, setTimeout: () => 1,
  });
  const controller = new AbortController();
  const context = vm.createContext({ document, window, performance, signal: controller.signal });
  vm.runInContext(source.replace('export ', '') + '\ninitNavigation(signal);', context);
  function scrollTo(top) {
    window.scrollY = top;
    Object.assign(rect, { top: -top, bottom: introHeight - top, height: introHeight });
    window.dispatchEvent(new Event('scroll'));
  }
  return { attributes, rootAttributes, header, rect, document, window, controller, scrollTo };
}

test('the header follows the section theme and collapses only past 100 pixels', () => {
  const { attributes, rootAttributes, rect, document, window, controller, scrollTo } = setupNavigation();
  assert(attributes.has('data-on-dark'), 'collapsed loader geometry must not turn the header black');
  window.dispatchEvent(new Event('resize'));
  assert(attributes.has('data-on-dark'));

  rootAttributes.delete('data-preloader-active');
  Object.assign(rect, { top: 0, bottom: 1700, height: 1700 });
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  assert(attributes.has('data-on-dark'), 'a dark intro uses white text');

  scrollTo(100);
  assert(!attributes.has('data-compact'));
  scrollTo(101);
  assert(attributes.has('data-compact'));
  scrollTo(1700);
  assert(!attributes.has('data-on-dark'), 'light sections use dark text');
  assert(!attributes.has('data-hidden'), 'the menu stays available below the hero');
  scrollTo(100);
  assert(!attributes.has('data-compact'));
  scrollTo(1700);

  controller.abort();
  Object.assign(rect, { top: 0, bottom: 1700, height: 1700 });
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  assert.equal(attributes.has('data-on-dark'), false, 'cleanup removes the reveal listener');
});

test('page arrival keeps the initial header theme while the intro is offscreen', () => {
  const { attributes, rootAttributes, window, scrollTo } = setupNavigation();
  rootAttributes.delete('data-preloader-active');
  rootAttributes.add('data-site-enter');
  window.dispatchEvent(new Event('pageshow'));
  assert(attributes.has('data-on-dark'));
  rootAttributes.delete('data-site-enter');
  scrollTo(1700);
  assert(!attributes.has('data-on-dark'));
});

test('restored scroll positions keep the compact brand and menu available', () => {
  const { attributes, rootAttributes, document, window, scrollTo } = setupNavigation({ darkIntro: false });
  scrollTo(640);
  assert(!attributes.has('data-compact'), 'wait for the loader to finish');
  rootAttributes.delete('data-preloader-active');
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  assert(attributes.has('data-compact'));
  scrollTo(720);
  assert(!attributes.has('data-hidden'));
  window.scrollY = 0;
  window.dispatchEvent(new Event('pageshow'));
  assert(!attributes.has('data-compact'));
});

test('the menu follows the shared scroll lock and native cancellation', () => {
  const controller = new AbortController();
  let sync;
  let open = false;
  const finished = [];
  const header = {
    getAnimations: () => [{ transitionProperty: 'transform', finish: () => finished.push('header') }],
  };
  const menu = Object.assign(new EventTarget(), {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
    getAnimations: () => [{ transitionProperty: 'clip-path', finish: () => finished.push('menu') }],
    querySelector: () => ({ click() { open = false; sync(); } }),
  });
  class MutationObserver {
    constructor(callback) { sync = callback; }
    observe() {}
    disconnect() { sync = null; }
  }
  const rootAttributes = new Set();
  const root = {
    hasAttribute: key => key === 'data-menu-open' ? open : rootAttributes.has(key),
    setAttribute: key => rootAttributes.add(key),
    removeAttribute: key => rootAttributes.delete(key),
  };
  const location = new URL('https://portfolio.test/contact');
  const document = {};
  const motion = Object.assign(new EventTarget(), { matches: false });
  vm.runInNewContext(source.replace('export ', '') + '\nbindMenu(menu, header, root, signal);', {
    menu, header, root, location, document, window: { matchMedia: () => motion },
    MutationObserver, signal: controller.signal,
  });
  assert(!menu.open);
  open = true;
  sync();
  assert(menu.open);
  const click = new Event('click');
  Object.defineProperty(click, 'target', {
    value: { closest: selector => selector === 'a[href]' ? new URL('/services', location) : null },
  });
  menu.dispatchEvent(click);
  open = false;
  sync();
  assert(!menu.open);
  assert(rootAttributes.has('data-menu-instant'), 'page links disable the menu close animation');
  assert.deepEqual(finished, ['menu', 'header'], 'page links settle the navigation before the page changes');
  open = true;
  sync();
  assert.equal(rootAttributes.has('data-menu-instant'), false, 'opening the menu restores its animation');
  menu.dispatchEvent(new Event('cancel', { cancelable: true }));
  assert(!open && !menu.open);
  assert.equal(finished.length, 2, 'manual dismissal still animates');
  let reveal;
  let skips = 0;
  document.startViewTransition = update => {
    reveal = update;
    return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition() { skips++; } };
  };
  open = true;
  sync();
  assert(!menu.open, 'the outgoing snapshot still shows the page');
  reveal();
  assert(menu.open, 'the incoming snapshot shows the menu');
  const closeClick = new Event('click');
  Object.defineProperty(closeClick, 'target', {
    value: { closest: selector => selector === '.menu-close' ? menu : null },
  });
  menu.dispatchEvent(closeClick);
  open = false;
  sync();
  assert.equal(skips, 1, 'dismissal interrupts the opening transition');
  assert(menu.open, 'the close button captures the menu before dismissing it');
  reveal();
  assert(!menu.open, 'the incoming snapshot shows the page');
  assert.deepEqual(finished, ['menu', 'header', 'menu', 'header']);
  open = true;
  sync();
  reveal();
  menu.dispatchEvent(click);
  open = false;
  sync();
  assert(!menu.open, 'links close without starting a second transition');
  open = true;
  sync();
  open = false;
  sync();
  reveal();
  assert(!menu.open, 'a late snapshot cannot reopen a dismissed menu');
  motion.matches = true;
  open = true;
  sync();
  assert(menu.open, 'reduced motion opens immediately');
  menu.dispatchEvent(closeClick);
  open = false;
  sync();
  assert(!menu.open, 'reduced motion closes immediately');
  open = true;
  sync();
  controller.abort();
  assert(!menu.open && !sync);
});

test('all pages use the same desktop and mobile navigation with a local intro', () => {
  const read = file => readFileSync(new URL('../out/' + file, import.meta.url), 'utf8');
  const normalize = markup => markup.replace(/ aria-current="page"| data-on-dark=""/g, '')
    .replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
  const home = read('index.html');
  const homeHeader = normalize(home.match(/<header\b[\s\S]*?<\/header>/)[0]);
  const homeMenu = normalize(home.match(/<dialog id="site-menu"[\s\S]*?<\/dialog>/)[0]);

  assert.match(homeHeader, /aria-controls="site-menu"/);
  assert.match(homeMenu, /aria-label="Close menu"/);
  assert(homeMenu.includes('<img src="/images/profile/menu-portrait.webp"'));
  assert.doesNotMatch(homeMenu, /<video\b/);
  assert.deepEqual([...homeHeader.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    ['/', '/projects', '/services', '/contact']);

  for (const file of ['index.html', 'projects.html', 'services.html', 'contact.html', 'privacy.html']) {
    const html = read(file);
    const header = html.match(/<header\b[\s\S]*?<\/header>/)[0];
    const menu = html.match(/<dialog id="site-menu"[\s\S]*?<\/dialog>/)[0];
    assert.equal(normalize(header), homeHeader, file);
    assert.equal(normalize(menu), homeMenu, file);
    assert.equal((html.match(/<[a-z][^>]*\sdata-nav-intro\b/g) || []).length, 1, file);
    assert.equal(header.includes('data-on-dark'), file === 'contact.html', file);
  }
});
