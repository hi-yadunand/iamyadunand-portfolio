import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/assets/js/navigation.js', import.meta.url), 'utf8');

function setupNavigation({ introHeight = 1700, darkIntro = true, navTheme } = {}) {
  const attributes = new Set(navTheme === 'light' ? [] : ['data-on-dark']);
  const rootAttributes = new Set(['data-preloader-active']);
  const header = Object.assign(new EventTarget(), {
    dataset: { navTheme },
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

test('the header follows the section theme and hides on downward scroll past 100 pixels', () => {
  const { attributes, rootAttributes, rect, document, window, controller, scrollTo } = setupNavigation();
  assert(attributes.has('data-on-dark'), 'collapsed loader geometry must not turn the header black');
  window.dispatchEvent(new Event('resize'));
  assert(attributes.has('data-on-dark'));

  rootAttributes.delete('data-preloader-active');
  Object.assign(rect, { top: 0, bottom: 1700, height: 1700 });
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  assert(attributes.has('data-on-dark'), 'a dark intro uses white text');

  scrollTo(100);
  assert(!attributes.has('data-hidden'));
  scrollTo(110);
  assert(attributes.has('data-hidden'));
  scrollTo(1700);
  assert(!attributes.has('data-on-dark'), 'light sections use dark text');
  assert(attributes.has('data-hidden'));
  scrollTo(1650);
  assert(!attributes.has('data-hidden'), 'scrolling back up reveals the bar');
  scrollTo(100);
  assert(!attributes.has('data-hidden'));
  scrollTo(1700);

  controller.abort();
  Object.assign(rect, { top: 0, bottom: 1700, height: 1700 });
  document.dispatchEvent(new Event('portfolio:preloader-complete'));
  assert.equal(attributes.has('data-on-dark'), false, 'cleanup removes the reveal listener');
});

test('the light navigation stays light over dark sections on Contact', () => {
  const { attributes, rootAttributes, scrollTo } = setupNavigation({ navTheme: 'light' });
  rootAttributes.delete('data-preloader-active');
  for (const y of [0, 180, 90, 800, 0]) {
    scrollTo(y);
    assert(!attributes.has('data-on-dark'));
  }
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

test('the menu follows the shared scroll lock and native cancellation', () => {
  const controller = new AbortController();
  let sync;
  let open = false;
  const content = { scrollTop: 120 };
  const close = {
    focus() { this.focused = true; },
    click() { open = false; sync(); },
  };
  const menu = Object.assign(new EventTarget(), {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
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
  const click = new Event('click');
  Object.defineProperty(click, 'target', {
    value: { closest: selector => selector === 'a[href]' ? new URL('/services', location) : null },
  });
  menu.dispatchEvent(click);
  open = false;
  sync();
  assert(!menu.open);
  assert(rootAttributes.has('data-menu-instant'), 'page links disable the menu close animation');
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
  const normalize = markup => markup.replace(/ aria-current="page"| data-nav-theme="light"/g, '')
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
  assert.match(homeMenu, /href="\/contact#brief">Start a project/);
  assert(homeMenu.includes('<img src="/images/profile/menu-portrait.webp"'));
  const previews = [...homeMenu.matchAll(/<img src="\/images\/menu-previews\/(\w+)\.webp"/g)];
  assert.deepEqual(previews.map(match => match[1]), ['home', 'projects', 'services', 'contact']);
  assert.doesNotMatch(homeMenu, /<video\b/);
  assert.match(homeHeader, /class="nav-brand"/);
  const nav = homeMenu.match(/<nav\b[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    ['/', '/projects', '/services', '/contact']);

  for (const file of ['index.html', 'projects.html', 'services.html', 'contact.html', 'privacy.html']) {
    const html = read(file);
    const header = html.match(/<header\b[\s\S]*?<\/header>/)[0];
    const menu = html.match(/<dialog id="site-menu"[\s\S]*?<\/dialog>/)[0];
    assert.equal(normalize(header), homeHeader, file);
    assert.equal(normalize(menu), homeMenu, file);
    assert.equal((html.match(/<[a-z][^>]*\sdata-nav-intro\b/g) || []).length, 1, file);
    assert(!header.includes('data-on-dark'), file);
    assert.equal(header.includes('data-nav-theme="light"'), file === 'contact.html', file);
    if (file === 'contact.html') assert.doesNotMatch(html, /<main\b[^>]*\bdata-dark\b/);
  }
});
