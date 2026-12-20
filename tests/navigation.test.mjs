import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/assets/js/navigation.js', import.meta.url), 'utf8');

function setupNavigation() {
  const attributes = new Set();
  const rootAttributes = new Set(['data-preloader-active']);
  const header = Object.assign(new EventTarget(), {
    toggleAttribute(name, enabled) { if (enabled) attributes.add(name); else attributes.delete(name); },
  });
  const document = Object.assign(new EventTarget(), {
    documentElement: { hasAttribute: name => rootAttributes.has(name) },
    querySelector: selector => selector === '[data-header]' ? header : null,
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
    window.dispatchEvent(new Event('scroll'));
  }
  return { attributes, rootAttributes, document, window, controller, scrollTo };
}

test('scrolling hides and reveals the bar without changing its theme', () => {
  const { attributes, rootAttributes, document, controller, scrollTo } = setupNavigation();
  rootAttributes.delete('data-preloader-active');
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  for (const [y, hidden] of [[100, false], [110, true], [1700, true], [1650, false], [100, false]]) {
    scrollTo(y);
    assert.equal(attributes.has('data-hidden'), hidden);
    assert(!attributes.has('data-on-dark'));
  }
  controller.abort();
  scrollTo(1700);
  assert(!attributes.has('data-hidden'), 'cleanup removes the scroll listener');
});

test('the navbar and menu keep black branding on borderless white glass in both themes', () => {
  const css = readFileSync(new URL('../public/assets/css/navigation.css', import.meta.url), 'utf8');
  const glass = css.match(/header\[data-header\], #site-menu \{([^}]*)\}/)[1];
  assert.match(glass, /color: #000;/);
  assert.match(glass, /background: rgb\(255 255 255 \/ \d+%\)/);
  assert.match(glass, /--nav-glass: blur\(/);
  assert.doesNotMatch(glass, /box-shadow:[^;]*inset|border: [1-9]/);
  assert.doesNotMatch(css, /mix-blend-mode: difference|filter: invert\(/);
  assert.doesNotMatch(css, /data-theme/);
  assert.match(css, /backdrop-filter: var\(--nav-glass\)/);
  assert.doesNotMatch(css, /data-on-dark|data-nav-theme/);
});

test('restored scroll positions keep the compact brand and menu available', () => {
  const { attributes, rootAttributes, document, window, scrollTo } = setupNavigation();
  scrollTo(640);
  assert(!attributes.has('data-hidden'), 'wait for the loader to finish');
  rootAttributes.delete('data-preloader-active');
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  assert(!attributes.has('data-hidden'));
  scrollTo(720);
  assert(attributes.has('data-hidden'));
  window.scrollY = 0;
  window.dispatchEvent(new Event('pageshow'));
  assert(!attributes.has('data-hidden'));
});

test('the menu follows the shared scroll lock and native cancellation', async () => {
  const controller = new AbortController();
  let sync;
  let open = false;
  let animations = [];
  const content = { scrollTop: 120 };
  const close = {
    focus() { this.focused = true; },
    click() { open = false; sync(); },
  };
  const menu = Object.assign(new EventTarget(), {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
    getAnimations: () => animations,
    getBoundingClientRect: () => ({ left: 100, right: 600, top: 20, bottom: 300 }),
    querySelector: selector => selector === '.menu-content' ? content : close,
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
  vm.runInNewContext(source.replace('export ', '') + '\nbindMenu(menu, root, signal);', {
    menu, root, location, MutationObserver, signal: controller.signal,
  });
  assert(!menu.open);
  open = true;
  sync();
  assert(menu.open && close.focused);
  assert.equal(content.scrollTop, 0);
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });
  animations = [{ transitionProperty: 'grid-template-rows', finished }];
  close.click();
  assert(menu.open, 'the compact bar stays hidden during the collapse');
  assert(content.inert && !menu.inert, 'the toggle remains usable during collapse');
  open = true;
  sync();
  finish();
  await finished;
  assert(menu.open && !content.inert, 'reopening interrupts collapse');
  close.click();
  await finished;
  assert(!menu.open, 'a completed collapse closes the modal');
  open = true;
  sync();
  const click = new Event('click');
  Object.defineProperty(click, 'target', {
    value: { closest: selector => selector === 'a[href]' ? new URL('/services', location) : null },
  });
  menu.dispatchEvent(click);
  open = false;
  sync();
  assert(!menu.open);
  assert(rootAttributes.has('data-menu-instant'), 'page links disable the menu close animation');
  animations = [];
  open = true;
  sync();
  assert.equal(rootAttributes.has('data-menu-instant'), false, 'opening the menu restores its animation');
  menu.dispatchEvent(new Event('cancel', { cancelable: true }));
  assert(!open && !menu.open);
  open = true;
  sync();
  const tap = (clientX, clientY) => menu.dispatchEvent(Object.assign(new Event('click'), { clientX, clientY }));
  tap(170, 60);
  assert(open && menu.open, 'clicking inside the panel keeps it open');
  tap(10, 500);
  assert(!open && !menu.open, 'clicking the dimmed page dismisses the menu');
  open = true;
  sync();
  controller.abort();
  assert(!menu.open && !sync);
});

test('menu previews follow pointer and keyboard navigation and reset on close', () => {
  const controller = new AbortController();
  const links = Array.from({ length: 4 }, () => Object.assign(new EventTarget(), { matches: () => true }));
  const nav = Object.assign(new EventTarget(), { children: links });
  const previews = links.map(() => ({
    setAttribute() { this.active = true; },
    removeAttribute() { this.active = false; },
  }));
  const menu = Object.assign(new EventTarget(), {
    querySelector: () => nav,
    querySelectorAll: () => previews,
  });
  vm.runInNewContext(source.replace('export ', '') + '\nbindMenuPreviews(menu, signal);', {
    menu, signal: controller.signal,
  });
  const current = () => previews.filter(image => image.active);
  menu.dispatchEvent(new Event('beforetoggle'));
  assert(previews.every(image => image.loading === 'eager'));
  for (const index of [0, 1, 2, 3, 1]) {
    links[index].dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType: 'mouse' }));
    assert.deepEqual(current(), [previews[index]]);
  }
  nav.dispatchEvent(new Event('pointerleave'));
  assert.deepEqual(current(), []);
  links[0].dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType: 'touch' }));
  assert.deepEqual(current(), []);
  links[2].dispatchEvent(new Event('focus'));
  assert.deepEqual(current(), [previews[2]]);
  nav.dispatchEvent(new Event('focusout'));
  assert.deepEqual(current(), []);
  links[3].dispatchEvent(new Event('focus'));
  menu.dispatchEvent(new Event('close'));
  assert.deepEqual(current(), []);
  controller.abort();
});

test('all pages use the same desktop and mobile navigation with a local intro', () => {
  const read = file => readFileSync(new URL('../out/' + file, import.meta.url), 'utf8');
  const normalize = markup => markup.replace(/ aria-current="page"/g, '')
    .replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
  const home = read('index.html');
  const homeHeader = normalize(home.match(/<header\b[\s\S]*?<\/header>/)[0]);
  const homeMenu = normalize(home.match(/<dialog id="site-menu"[\s\S]*?<\/dialog>/)[0]);

  assert.match(homeHeader, /aria-controls="site-menu"/);
  assert.match(homeMenu, /aria-label="Close menu"/);
  for (const bar of [homeHeader, homeMenu]) {
    assert.match(bar, /class="nav-icon"[^>]*><i><\/i><i><\/i><\/span>/);
  }
  assert.doesNotMatch(homeMenu, /data-clock|Write me/);
  assert.match(homeMenu, /class="btn" href="\/contact#brief">.*?class="button-line">Start a project<\/span>/);
  assert(homeMenu.includes('<img src="/images/profile/menu-portrait.webp"'));
  const previews = [...homeMenu.matchAll(/<img src="\/images\/menu-previews\/(\w+)\.webp"/g)];
  assert.deepEqual(previews.map(match => match[1]), ['home', 'work', 'services', 'contact']);
  assert.doesNotMatch(homeMenu, /<video\b/);
  assert.match(homeHeader, /class="nav-brand"/);
  const nav = homeMenu.match(/<nav\b[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    ['/', '/work', '/services', '/contact']);

  for (const file of ['index.html', 'work.html', 'services.html', 'contact.html', 'privacy.html']) {
    const html = read(file);
    const header = html.match(/<header\b[\s\S]*?<\/header>/)[0];
    const menu = html.match(/<dialog id="site-menu"[\s\S]*?<\/dialog>/)[0];
    assert.equal(normalize(header), homeHeader, file);
    assert.equal(normalize(menu), homeMenu, file);
    assert.equal((html.match(/<[a-z][^>]*\sdata-nav-intro\b/g) || []).length, 1, file);
    assert(!header.includes('data-on-dark'), file);
    assert(!header.includes('data-nav-theme'), file);
  }
});
