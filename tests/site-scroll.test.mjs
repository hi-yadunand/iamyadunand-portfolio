import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { boot } from '../app/site/boot.js';

const source = readFileSync(new URL('../public/assets/js/site-scroll.js', import.meta.url), 'utf8');
class Events {
  handlers = new Map();
  addEventListener(name, fn, options = {}) {
    const list = this.handlers.get(name) || []; list.push(fn); this.handlers.set(name, list);
    options.signal?.addEventListener('abort', () => this.handlers.set(name, (this.handlers.get(name) || []).filter(x => x !== fn)), { once: true });
  }
  fire(name, props = {}) { for (const fn of [...(this.handlers.get(name) || [])]) fn(props); }
}
class Node extends Events {
  attrs = new Map(); target = ''; focused = false;
  relList = { contains: value => (this.attrs.get('rel') || '').split(' ').includes(value) };
  classList = { add: (...values) => values.forEach(v => this.attrs.set(`class:${v}`, '')) };
  hasAttribute(name) { return this.attrs.has(name); }
  setAttribute(name, value) { this.attrs.set(name, value); }
  getAttribute(name) { return this.attrs.get(name) ?? null; }
  removeAttribute(name) { this.attrs.delete(name); }
  closest(selector) {
    if (selector === 'a[href]') return this;
    if (selector === '[data-native-navigation]' && this.hasAttribute('data-native-navigation')) return this;
    if (selector === '[data-no-transition]' && this.hasAttribute('data-no-transition')) return this;
    return null;
  }
  focus(options) { this.focused = options; }
}
function fixture({ workflow = null, reel = null, reduced = false, url = 'https://portfolio.test/index.html', type = 'navigate', complete = false, reloadTop = false, nativeTransitions = false } = {}) {
  const win = new Events(), doc = new Events(), motion = new Events(); motion.matches = reduced;
  const root = new Node(), body = new Node(), main = new Node(), target = new Node();
  if (nativeTransitions) root.setAttribute('data-native-page-transitions', '');
  let current = new URL(url); const assigned = [], entries = [], instances = [], frames = new Map(), timers = new Map(), animations = [], delayed = [], callbacks = new Set(), storage = new Map(); let sequence = 0;
  const location = { get href() { return current.href; }, get origin() { return current.origin; }, get pathname() { return current.pathname; }, get search() { return current.search; }, get hash() { return current.hash; }, assign(value) { assigned.push(value); }, set(value) { current = new URL(value, current); } };
  const history = { state: { existing: true }, scrollRestoration: 'auto', pushState(state, _, href) { this.state = state; entries.push(href); location.set(href); }, replaceState(state, _, href) { this.state = state; location.set(href); } };
  if (reloadTop) { root.setAttribute('data-reload-top', ''); history.scrollRestoration = 'manual'; }
  Object.assign(doc, { documentElement: root, body, readyState: complete ? 'complete' : 'interactive', hidden: false, fonts: { status: 'loaded' }, referrer: '', getElementById: id => id === 'brief' || id === 'space id' ? target : null, getElementsByName: id => id === 'legacy' ? [target] : [] });
  doc.querySelectorAll = () => [];
  doc.querySelector = selector => {
    if (selector === 'main') return main;
    if (selector === '.workflow') return workflow;
    if (selector === '[data-recent-work]') return workflow?.previousElementSibling;
    if (selector === '[data-project-reel]') return reel;
    if (selector === '[data-menu-toggle]') return { click() { root.removeAttribute('data-menu-open'); } };
    return null;
  };
  Object.assign(win, { scrollY: 0, innerHeight: 900, scrollTo: options => { win.scrollY = options.top; }, matchMedia: () => motion });
  const requestAnimationFrame = fn => { frames.set(++sequence, fn); return sequence; };
  const cancelAnimationFrame = id => frames.delete(id);
  const setTimeout = (fn, ms) => { timers.set(++sequence, { fn, ms }); return sequence; };
  const clearTimeout = id => timers.delete(id);
  body.getBoundingClientRect = () => ({ top: -win.scrollY, bottom: 3000 - win.scrollY });
  body.animate = (keyframes, options) => {
    let resolve, reject; const finished = new Promise((a, b) => { resolve = a; reject = b; });
    const animation = { keyframes, options, finished, finish: resolve, cancel() { reject(new Error('cancelled')); } };
    animations.push(animation); return animation;
  };
  body.getAnimations = () => [];
  class Lenis {
    constructor(options) {
      this.options = options; this.calls = []; this.time = 20; this.destroyed = 0;
      this.targetScroll = 0; this.limit = 2100; instances.push(this);
    }
    on(name, fn) { this.onEvent = { name, fn }; }
    raf(time) { this.lastFrame = time; }
    resize() { this.resizes = (this.resizes || 0) + 1; }
    scrollTo(value, options) {
      this.calls.push({ value, options });
      if (typeof value === 'number') { win.scrollY = value; this.targetScroll = value; }
      options?.onComplete?.();
    }
    destroy() { this.destroyed++; }
  }
  const gsap = { ticker: { add: fn => callbacks.add(fn), remove: fn => callbacks.delete(fn), lagSmoothing() {} }, delayedCall(seconds, fn) { const call = { seconds, fn, killed: false, kill() { this.killed = true; } }; delayed.push(call); return call; } };
  const tweens = [];
  gsap.fromTo = (target, from, to) => tweens.push({ target, from, to });
  gsap.matchMedia = () => ({ add: (_, setup) => setup(), revert() {} });
  const ScrollTrigger = { update() {}, refresh() {} };
  class ResizeObserver { constructor(fn) { this.fn = fn; } observe() {} disconnect() { this.disconnected = true; } }
  win.ResizeObserver = ResizeObserver;
  const sessionStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const context = vm.createContext({ window: win, document: doc, location, history, sessionStorage, performance: { getEntriesByType: () => [{ type }] }, URL, AbortController, ResizeObserver, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, Date });
  vm.runInContext(source.replace(/^export /gm, '') + '\nglobalThis.api = { initSiteScroll, requestSiteRefresh, anchorTarget, navigationURL };', context);
  const lenis = context.api.initSiteScroll({ Lenis, gsap, ScrollTrigger });
  const link = href => { const node = new Node(); node.setAttribute('href', href); return node; };
  const click = (node, extras = {}) => { const event = { button: 0, target: node, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...extras }; doc.fire('click', event); return event; };
  return { win, doc, root, body, main, target, tweens, motion, location, history, assigned, entries, instances, frames, timers, animations, callbacks, storage, sessionStorage, lenis, api: context.api, link, click, context, Lenis, gsap, ScrollTrigger,
    refresh() { const call = delayed.at(-1); if (call && !call.killed) { call.killed = true; call.fn(); } },
    frame() { const jobs = [...frames.values()]; frames.clear(); jobs.forEach(fn => fn()); } };
}

test('one Lenis ticker smooths the wheel and leaves ordinary swipes native', () => {
  const f = fixture();
  assert.equal(f.api.initSiteScroll({ Lenis: f.Lenis, gsap: f.gsap, ScrollTrigger: f.ScrollTrigger }), f.lenis);
  assert.equal(f.instances.length, 1); assert.equal(f.callbacks.size, 1);
  assert.equal(f.lenis.options.lerp, 0.075); assert.equal(f.lenis.options.wheelMultiplier, 0.7);
  assert.equal(f.lenis.options.autoRaf, false);
  assert.equal(f.lenis.options.duration, undefined, 'wheel input uses damping');
  assert.equal(f.lenis.options.syncTouch, false); assert.equal(f.lenis.options.syncTouchLerp, 0.075);
  assert.equal(f.lenis.options.allowNestedScroll, 'smooth'); assert.equal(f.lenis.options.anchors, false);
  [...f.callbacks][0](2); assert.equal(f.lenis.lastFrame, 2000);
  assert.equal(f.lenis.onEvent.name, 'scroll'); assert.equal(f.lenis.onEvent.fn, f.ScrollTrigger.update);
});

test('background dragging follows the pointer, bounds flicks and stops coasting after a pause', () => {
  const f = fixture();
  const target = {
    childNodes: [],
    closest: selector => selector === 'main, footer, .portfolio-cta' ? f.main : null,
    setPointerCapture: id => assert.equal(id, 1),
  };
  const pointer = (type, clientY, timeStamp, extras = {}) => f.doc.fire(type, {
    type, pointerId: 1, pointerType: 'mouse', button: 0, target, clientY, timeStamp, ...extras,
  });
  pointer('pointerdown', 600, 0);
  pointer('pointermove', 599, 2);
  assert.equal(f.lenis.calls.length, 0);
  pointer('pointermove', 200, 30);
  assert.equal(f.lenis.calls[0].value, 400);
  assert.equal(f.lenis.calls[0].options.lerp, 12 / 60);
  assert.equal(f.lenis.calls[0].options.programmatic, false);
  f.lenis.targetScroll = 400;
  pointer('pointerup', 200, 32);
  assert.equal(f.lenis.calls.at(-1).value, 400 + f.win.innerHeight * 0.65);
  assert.equal(f.lenis.calls.at(-1).options.lerp, 0.075);

  pointer('pointerdown', 200, 1000);
  pointer('pointermove', 500, 1050);
  f.lenis.targetScroll = f.win.scrollY;
  pointer('pointerup', 500, 1200);
  assert.equal(f.lenis.calls.at(-1).value, f.lenis.targetScroll);

  const count = f.lenis.calls.length;
  for (const extras of [{ target: { closest: () => f.main } }, { shiftKey: true }, { pointerType: 'touch' }, { target: { ...target, childNodes: [{ nodeType: 3, textContent: 'Copy me' }] } }]) {
    pointer('pointerdown', 500, 1300, extras);
    pointer('pointermove', 200, 1350);
    pointer('pointerup', 200, 1360);
  }
  f.motion.matches = true;
  pointer('pointerdown', 500, 1400);
  pointer('pointermove', 200, 1450);
  assert.equal(f.lenis.calls.length, count);
});

test('only the Work reel projects touch momentum when motion is enabled', () => {
  const reel = new Node();
  reel.children = [];
  reel.querySelector = () => null;
  const f = fixture({ reel });
  assert.equal(f.lenis.options.syncTouch, true);
  f.motion.matches = true;
  f.motion.fire('change');
  assert.equal(f.lenis.options.syncTouch, false);
  f.motion.matches = false;
  f.motion.fire('change');
  assert.equal(f.lenis.options.syncTouch, true);
});

test('slide alignment carries forward momentum and lands without overshoot', () => {
  const { context } = fixture();
  for (const projected of [100, -100, 0, 2400]) {
    const { easing, duration } = context.slideMotion(0, projected, 600, 800);
    assert.equal(easing(0), 0);
    assert.equal(easing(1), 1);
    for (let i = 1; i <= 100; i++) assert(easing(i / 100) >= easing((i - 1) / 100));
    if (projected === 100) {
      const initialSpeed = easing(0.00001) * 600 / (0.00001 * duration);
      const wheelSpeed = projected * 0.075 * 60;
      assert(Math.abs(initialSpeed - wheelSpeed) < 1);
    }
  }
});

test('the gallery follows continuous input and settles only after the final gesture', () => {
  const f = fixture();
  const reel = new Node();
  const introHeight = 500;
  reel.children = Array.from({ length: 5 }, (_, i) => ({
    offsetHeight: 800,
    getBoundingClientRect: () => ({ top: introHeight + 800 * i - f.win.scrollY }),
  }));
  let selected = null;
  reel.querySelector = () => selected;
  const controller = new AbortController();
  f.context.initProjectReel(reel, f.lenis, f.motion, controller.signal, () => {});
  const gesture = f.lenis.onEvent.fn;
  const wheel = deltaY => gesture({ event: { type: 'wheel' }, deltaY });
  function settle() {
    assert.equal(f.timers.size, 1);
    f.timers.values().next().value.fn();
    assert.equal(f.timers.size, 0);
  }

  wheel(100);
  f.lenis.targetScroll = 100;
  settle();
  assert.equal(f.lenis.calls.length, 0, 'reading the intro does not trigger snapping');

  wheel(100);
  wheel(1100);
  wheel(600);
  assert.equal(f.lenis.calls.length, 0);
  f.lenis.targetScroll = introHeight + 1800;
  settle();
  assert.equal(f.lenis.calls.at(-1).value, introHeight + 1600);

  wheel(-100);
  f.lenis.targetScroll = introHeight + 1500;
  settle();
  assert.equal(f.lenis.calls.at(-1).value, introHeight + 800, 'a short deliberate scroll advances from rest');

  // A late font swap in the intro shifted the resting slide by two pixels.
  f.win.scrollY += 2;
  gesture({ event: { type: 'touchstart' }, deltaY: 0 });
  gesture({ event: { type: 'touchmove' }, deltaY: 500 });
  assert.equal(f.timers.size, 0, 'no snapping while a finger is down');
  gesture({ event: { type: 'touchend' }, deltaY: 0 });
  f.lenis.targetScroll = introHeight + 1025;
  settle();
  assert.equal(f.lenis.calls.at(-1).value, introHeight + 1600);

  wheel(1800);
  f.lenis.targetScroll = introHeight + 3400;
  settle();
  assert.equal(f.lenis.calls.length, 3, 'scrolling into the footer stays uninterrupted');
  wheel(-500);
  selected = reel.children[3];
  f.doc.fire('portfolio:project-open');
  assert.equal(f.timers.size, 0);
  assert.equal(f.lenis.calls.at(-1).value, introHeight + 2400);
  f.win.scrollY = 2350;
  f.doc.fire('portfolio:project-open', { detail: { preservePosition: true } });
  assert.equal(f.lenis.calls.at(-1).value, 2350, 'expanding a visible card preserves its position');
  wheel(-100);
  assert.equal(f.timers.size, 0, 'the open dialog owns its scroll');
  selected = null;
  f.motion.matches = true;
  wheel(300);
  assert.equal(f.timers.size, 0, 'reduced motion keeps native scrolling');
  controller.abort();
});

test('Project notes scrubs between cards, holds them open, and restores plain text on cleanup', () => {
  const { context, gsap, lenis, ScrollTrigger, doc, win } = fixture();
  win.getComputedStyle = () => ({ width: '400px', fontSize: '16px' });
  const styled = () => Object.assign(new Node(), {
    style: { setProperty(key, value) { this[key] = value; }, removeProperty(key) { delete this[key]; } },
    append(child) { this.child = child; },
  });
  const section = styled();
  doc.createElement = styled;
  doc.createRange = () => ({
    setStart(_, index) { this.index = index; }, setEnd() {},
    getBoundingClientRect() { return { top: this.index < 10 ? 0 : 20 }; },
  });
  const cards = Array.from({ length: 5 }, (_, i) => {
    const button = new Node();
    const paragraph = { textContent: 'First row second row', replaceChildren(...lines) { this.lines = lines; } };
    const copy = { offsetHeight: 100 + i, parentElement: new Node(), firstElementChild: paragraph };
    return Object.assign(styled(), { button, copy, querySelector: selector => selector === 'button' ? button : copy });
  });
  section.querySelectorAll = () => cards;
  let trigger;
  ScrollTrigger.create = options => {
    trigger = options;
    return { progress: 0, start: 100, end: 6100 };
  };
  gsap.to = (target, options) => ({
    progress(value) { target.progress = value; options.onUpdate(); },
  });
  const cleanup = context.animateProjectNotes(section, gsap, ScrollTrigger, lenis);
  assert.equal(trigger.start, 'top bottom');
  assert.equal(trigger.end, 'bottom top');
  assert(trigger.scrub > 0);
  assert.equal(cards[0].style['--copy-height'], '100px');
  assert.equal(cards[4].style['--copy-height'], '104px');
  const lines = cards[0].copy.firstElementChild.lines;
  assert.deepEqual(lines.map(mask => mask.child.textContent), ['First row ', 'second row']);
  assert(lines[0].child.style['--delay'] > lines[1].child.style['--delay']);
  const seek = time => trigger.animation.progress((1 + (time - 0.7) * 4 / 4.6) / 6);
  const amounts = () => cards.map(card => +card.style['--open'].toFixed(3));
  for (const [progress, tint] of [[0, 0], [1 / 6, 0], [0.5, 0.5], [5 / 6, 1], [1, 1], [1 / 6, 0]]) {
    trigger.animation.progress(progress);
    assert.equal(section.style['--notes-tint'], tint, 'only the pinned portion of Project notes changes color');
  }
  assert.equal(section.style['--progress'], 0.2);
  assert.deepEqual(amounts(), [1, 0, 0, 0, 0]);
  seek(0.2);
  assert.deepEqual(amounts(), [0.5, 0, 0, 0, 0]);
  assert(Math.abs(cards[0].style['--glow'] - 0.5 / 1.3) < 1e-6);
  seek(0.4);
  assert(cards[0].style['--glow'] < 0.8, 'white wash waits for the reading interval');
  seek(0.8);
  assert.equal(cards[0].style['--glow'], 1);
  for (const index of [0, 1, 2, 3, 4, 3, 0]) {
    for (const hold of [0.41, 0.99]) {
      seek(index + hold);
      assert.equal(cards[index].button.getAttribute('aria-expanded'), true);
      assert.equal(cards[index].copy.parentElement.getAttribute('aria-hidden'), false);
      assert.equal(amounts()[index], 1);
      assert.equal(amounts().reduce((sum, value) => sum + value), 1);
    }
  }
  for (const time of [1.1, 1.3, 1.1]) {
    seek(time);
    assert.equal(cards[0].style['--glow'], 1, 'closing fades the highlight in place');
    assert.deepEqual(amounts(), time === 1.1 ? [0.75, 0.25, 0, 0, 0] : [0.25, 0.75, 0, 0, 0]);
  }
  cards[0].copy.offsetHeight = 150;
  trigger.onRefresh({ progress: 1 });
  assert.equal(cards[0].style['--copy-height'], '150px');
  assert.deepEqual(amounts(), [0, 0, 0, 0, 1]);
  cards[3].button.fire('click');
  trigger.animation.progress((lenis.calls.at(-1).value - 100) / 6000);
  assert.deepEqual(amounts(), [0, 0, 0, 1, 0]);
  cards[1].button.matches = () => true;
  cards[1].button.fire('focus');
  trigger.animation.progress((lenis.calls.at(-1).value - 100) / 6000);
  assert.deepEqual(amounts(), [0, 1, 0, 0, 0]);
  assert.equal(lenis.calls.at(-1).options.immediate, true);
  cleanup();
  assert.equal(section.hasAttribute('data-tracked'), false);
  assert.equal(section.style['--notes-tint'], undefined);
  assert(cards.every(card => card.style['--copy-height'] === undefined));
  assert(cards.every(card => card.style['--open'] === undefined && card.style['--glow'] === undefined));
  assert(cards.every(card => card.button.disabled && card.button.getAttribute('aria-expanded') === 'true'));
  assert(cards.every(card => !card.copy.parentElement.hasAttribute('aria-hidden')));
});

test('How I work starts with the object alone, then reveals the intro and each step on scroll', () => {
  const { context, gsap } = fixture();
  const lines = [new Node(), new Node(), new Node()];
  const stage = { offsetHeight: 800, querySelectorAll: () => lines };
  const steps = Array.from({ length: 5 }, () => {
    const copy = [new Node(), new Node()];
    const marker = new Node();
    return { copy, querySelectorAll: () => copy, querySelector: () => marker };
  });
  const track = Object.assign(new Node(), { querySelector: () => stage, querySelectorAll: () => steps });
  const initial = new Map(), triggers = [];
  const sweeps = new Map();
  gsap.set = (targets, props) => {
    if ('--sweep' in props) sweeps.set(targets, props['--sweep']);
    else targets.forEach(target => initial.set(target, props.opacity));
  };
  gsap.timeline = ({ scrollTrigger }) => {
    triggers.push(scrollTrigger);
    return { from() { return this; }, to() { return this; } };
  };

  const cleanup = context.animateWorkflow(gsap, track);
  assert(track.hasAttribute('data-staged'));
  for (const text of [...lines, ...steps.flatMap(step => step.copy)]) assert.equal(initial.get(text), 0);
  assert.equal(triggers[0].trigger, track);
  assert.equal(triggers[0].start, 'top top');
  assert.deepEqual(triggers.slice(1).map(trigger => trigger.trigger), steps);
  assert.equal(sweeps.size, steps.length, 'each number starts before its orange sweep');
  assert([...sweeps.values()].every(value => value === 0));
  assert(triggers.every(trigger => trigger.scrub));
  cleanup();
  assert(!track.hasAttribute('data-staged'));
});

test('How I work trails behind The record as it rises', () => {
  const { context, gsap, win } = fixture();
  const workflow = new Node();
  const record = new Node();
  const shell = new Node();
  record.firstElementChild = shell;
  const tweens = [];
  gsap.fromTo = (target, from, to) => tweens.push({ target, from, to });
  context.animateSectionJoin(gsap, workflow, record, record.firstElementChild);
  assert.equal(tweens.length, 2);
  const [trail, content] = tweens;
  assert.equal(trail.target, workflow);
  assert.equal(trail.from.y, 0);
  assert.equal(trail.to.y(), win.innerHeight * 0.18);
  assert.equal(trail.to.scrollTrigger.trigger, record);
  assert.equal(trail.to.scrollTrigger.start, 'top bottom');
  assert.equal(trail.to.scrollTrigger.end, 'top top');
  assert.equal(trail.to.scrollTrigger.scrub, true);
  assert.equal(content.target, shell);
  assert.equal(content.from.y(), win.innerHeight * 0.12);
  assert.equal(content.to.y, 0);
  assert.equal(content.to.scrollTrigger.trigger, record);
  assert.equal(content.to.scrollTrigger.start, 'top bottom');
  assert.equal(content.to.scrollTrigger.end, 'top top');
  assert.equal(content.to.scrollTrigger.scrub, true);
});


test('Selected projects trails behind How I work as it enters at full size', () => {
  const recent = new Node();
  const workflow = Object.assign(new Node(), { previousElementSibling: recent });
  const { tweens, win } = fixture({ workflow });
  assert.equal(tweens.length, 1);
  const [trail] = tweens;
  assert.equal(trail.target, recent);
  assert.equal(trail.from.y, 0);
  assert.equal(trail.to.y(), win.innerHeight * 0.18);
  assert.equal(trail.to.scrollTrigger.trigger, workflow);
  assert.equal(trail.to.scrollTrigger.start, 'top bottom');
  assert.equal(trail.to.scrollTrigger.end, 'top top');
  assert.equal(trail.to.scrollTrigger.scrub, true);
});

test('the about section trails behind Recent work as it rises', () => {
  const { context, gsap, win } = fixture();
  const about = new Node();
  const recent = new Node();
  const shell = new Node();
  const tweens = [];
  gsap.fromTo = (target, from, to) => tweens.push({ target, from, to });
  context.animateSectionJoin(gsap, about, recent, shell);
  assert.equal(tweens.length, 2);
  const [trail, content] = tweens;
  assert.equal(trail.target, about);
  assert.equal(trail.from.y, 0);
  assert.equal(trail.to.y(), win.innerHeight * 0.18);
  assert.equal(trail.to.scrollTrigger.trigger, recent);
  assert.equal(trail.to.scrollTrigger.start, 'top bottom');
  assert.equal(trail.to.scrollTrigger.end, 'top top');
  assert.equal(trail.to.scrollTrigger.scrub, true);
  assert.equal(content.target, shell);
  assert.equal(content.from.y(), win.innerHeight * 0.12);
  assert.equal(content.to.y, 0);
  assert.equal(content.to.scrollTrigger.trigger, recent);
  assert.equal(content.to.scrollTrigger.start, 'top bottom');
  assert.equal(content.to.scrollTrigger.end, 'top top');
  assert.equal(content.to.scrollTrigger.scrub, true);
});

test('Recent work mockups travel 9% inside their frames as the cards scroll', () => {
  const { context, gsap } = fixture();
  const mockup = Object.assign(new Node(), { parentElement: new Node() });
  mockup.closest = () => null;
  mockup.matches = selector => selector.includes('.project-mockup');
  const other = Object.assign(new Node(), { parentElement: new Node() });
  other.closest = () => null;
  other.matches = () => false;
  const tweens = [];
  gsap.fromTo = (target, from, to) => tweens.push({ target, from, to });
  context.animateImages(gsap, [mockup, other]);
  assert.equal(tweens.length, 2);
  const [recent, standard] = tweens;
  assert.equal(recent.target, mockup);
  assert.equal(recent.from['--image-offset'], '-9%');
  assert.equal(recent.to['--image-offset'], '9%');
  assert.equal(recent.to.ease, 'none');
  assert.equal(recent.to.scrollTrigger.trigger, mockup.parentElement);
  assert.equal(recent.to.scrollTrigger.start, 'top bottom');
  assert.equal(recent.to.scrollTrigger.end, 'bottom top');
  assert.equal(recent.to.scrollTrigger.scrub, true);
  assert.equal(standard.from['--image-offset'], '-5%');
  assert.equal(standard.to['--image-offset'], '5%');
});

test('the last Work slide trails behind the call to action as it rises', () => {
  const { context, gsap, win } = fixture();
  const slide = new Node();
  const cta = new Node();
  const scene = new Node();
  const tweens = [];
  gsap.fromTo = (target, from, to) => tweens.push({ target, from, to });
  context.animateSectionJoin(gsap, slide, cta, scene);
  assert.equal(tweens.length, 2);
  const [trail, content] = tweens;
  assert.equal(trail.target, slide);
  assert.equal(trail.from.y, 0);
  assert.equal(trail.to.y(), win.innerHeight * 0.18);
  assert.equal(trail.to.scrollTrigger.trigger, cta);
  assert.equal(trail.to.scrollTrigger.start, 'top bottom');
  assert.equal(trail.to.scrollTrigger.end, 'top top');
  assert.equal(trail.to.scrollTrigger.scrub, true);
  assert.equal(content.target, scene);
  assert.equal(content.from.y(), win.innerHeight * 0.12);
  assert.equal(content.to.y, 0);
  assert.equal(content.to.scrollTrigger.trigger, cta);
  assert.equal(content.to.scrollTrigger.start, 'top bottom');
  assert.equal(content.to.scrollTrigger.end, 'top top');
  assert.equal(content.to.scrollTrigger.scrub, true);
});

test('footer parallax tracks the whole reveal and settles at the end of the page', () => {
  const { context, gsap, doc } = fixture();
  const backdrop = new Node(), footer = new Node();
  doc.querySelector = selector => selector === '[data-profile-footer]' ? footer : null;
  const tweens = [];
  gsap.fromTo = (target, from, to) => tweens.push({ target, from, to });
  context.animateFooter(gsap, backdrop);
  const { from, to } = tweens.find(tween => tween.target === footer);
  assert.equal(from['--footer-progress'], 0);
  assert.equal(to['--footer-progress'], 1);
  assert.equal(to.ease, 'none');
  assert.equal(to.scrollTrigger.trigger, footer);
  assert.equal(to.scrollTrigger.start, 'top bottom');
  assert.equal(to.scrollTrigger.end, 'bottom bottom');
  assert.equal(to.scrollTrigger.scrub, true);
});

test('the white panel pulls in as its bottom edge reveals the footer', () => {
  const { context, gsap } = fixture();
  const backdrop = new Node();
  let tween;
  gsap.fromTo = (target, from, to) => { tween = { target, from, to }; };
  context.animateFooter(gsap, backdrop);
  assert.equal(tween.target, backdrop);
  assert.equal(tween.from['--footer-reveal'], 0);
  assert.equal(tween.to['--footer-reveal'], 1);
  const { scrollTrigger } = tween.to;
  assert.equal(scrollTrigger.trigger, backdrop);
  assert.equal(scrollTrigger.start, 'bottom 72%');
  assert.equal(scrollTrigger.end, 'bottom 53%');
  assert.equal(scrollTrigger.scrub, true);
});

test('layout refresh waits for smooth scrolling to finish without resetting its destination', () => {
  const f = fixture();
  f.lenis.isScrolling = 'smooth';
  f.refresh();
  assert.equal(f.lenis.resizes, undefined);
  f.lenis.isScrolling = false;
  f.refresh();
  assert.equal(f.lenis.resizes, 1);
});

test('the homepage passes large wheel gestures through to Lenis without limiting travel', () => {
  const { lenis } = fixture();
  for (const deltaY of [3550, -3550]) {
    const gesture = { deltaY, event: { type: 'wheel' } };
    assert.notEqual(lenis.options.virtualScroll(gesture), false);
    assert.equal(gesture.deltaY, deltaY);
  }
});

test('pinch zoom and panning a zoomed page bypass touch smoothing', () => {
  const { win, lenis } = fixture();
  const touch = (type, length) => lenis.options.virtualScroll({ event: { type, touches: { length } } });
  assert.notEqual(touch('touchstart', 1), false);
  assert.equal(touch('touchstart', 2), false);
  assert.equal(touch('touchmove', 1), false);
  assert.equal(touch('touchend', 0), false);
  win.visualViewport = { scale: 2 };
  assert.equal(touch('touchstart', 1), false);
  assert.equal(touch('touchmove', 1), false);
  win.visualViewport.scale = 1;
  assert.notEqual(touch('touchstart', 1), false);
  assert.notEqual(touch('touchmove', 1), false);
});

test('reduced motion uses native wheel and touch input with no ticker, including live changes', () => {
  const f = fixture({ reduced: true });
  assert.equal(f.instances.length, 1); assert.equal(f.callbacks.size, 0); assert.equal(f.lenis.options.smoothWheel, false);
  assert.equal(f.lenis.options.syncTouch, false);
  assert.equal(f.click(f.link('projects.html')).defaultPrevented, false);
  f.click(f.link('#brief')); assert.equal(f.lenis.calls.at(-1).options.immediate, true);
  f.motion.matches = false; f.motion.fire('change'); f.motion.fire('change');
  assert.equal(f.callbacks.size, 1); assert.equal(f.lenis.options.smoothWheel, true);
  assert.equal(f.lenis.options.syncTouch, false);
  f.motion.matches = true; f.motion.fire('change'); assert.equal(f.callbacks.size, 0);
  assert.equal(f.lenis.options.syncTouch, false);
});

test('menu actions start scrolling or changing pages while the menu is still collapsing', () => {
  for (const [href, nativeTransitions] of [
    ['/projects', true], ['/projects#brief', true], ['/services', true], ['/contact#brief', false],
  ]) {
    const f = fixture({ url: 'https://portfolio.test/projects', nativeTransitions });
    const link = f.link(href);
    const finished = new Promise(() => {});
    const menu = { offsetHeight: 320, getAnimations: () => [{ transitionProperty: 'grid-template-rows', finished }] };
    link.closest = selector => selector === '#site-menu' ? menu : Node.prototype.closest.call(link, selector);
    assert(f.click(link).defaultPrevented);
    if (href.startsWith('/projects')) {
      assert.equal(f.lenis.calls.at(-1).value, href === '/projects' ? 0 : f.target);
    } else {
      assert.deepEqual(f.assigned, ['https://portfolio.test' + href]);
      assert.equal(JSON.parse(f.storage.get('portfolio-page-entry')).menuHeight, 320);
    }
  }
});

test('anchors update history once, use the fixed-header offset and manage focus', () => {
  const f = fixture(); f.root.setAttribute('data-menu-open', '');
  const event = f.click(f.link('#brief')); assert(event.defaultPrevented);
  assert.equal(f.root.hasAttribute('data-menu-open'), false);
  assert.equal(f.entries.length, 1); assert.equal(f.location.hash, '#brief'); assert.equal(f.history.state.existing, true);
  const call = f.lenis.calls.at(-1); assert.equal(call.value, f.target); assert.equal(call.options.offset, -80); assert.equal(call.options.force, true);
  assert.equal(f.target.focused.preventScroll, true); assert.equal(f.target.getAttribute('tabindex'), '-1');
  f.target.fire('blur'); assert.equal(f.target.hasAttribute('tabindex'), false);
  f.click(f.link('#brief')); assert.equal(f.entries.length, 1);
  f.click(f.link('#top')); assert.equal(f.lenis.calls.at(-1).value, 0); assert.equal(f.lenis.calls.at(-1).options.offset, 0);
  assert.equal(f.api.anchorTarget(f.doc, '#space%20id'), f.target); assert.equal(f.api.anchorTarget(f.doc, '#legacy'), f.target);
  assert.equal(f.click(f.link('#does-not-exist')).defaultPrevented, false);
  assert.equal(f.click(f.link('#%ZZ')).defaultPrevented, false);
});

test('About uses the same CSS landing position for menu clicks and direct links', () => {
  for (const direct of [false, true]) {
    const f = fixture({ url: direct ? 'https://portfolio.test/#about' : 'https://portfolio.test/' });
    f.target.id = 'about';
    f.doc.getElementById = id => id === 'about' ? f.target : null;
    if (direct) f.refresh();
    else f.click(f.link('/#about'));
    const call = f.lenis.calls.at(-1);
    assert.equal(call.value, f.target);
    assert.equal(call.options.offset, 0);
    assert.equal(call.options.immediate, direct);
  }
});

test('an in-document route change resets the shared scroll engine immediately', () => {
  const f = fixture();
  f.win.scrollY = 600;
  f.win.fire('portfolio:scroll-to-top');
  const call = f.lenis.calls.at(-1);
  assert.equal(f.win.scrollY, 0);
  assert.equal(call.options.immediate, true);
  assert.equal(call.options.force, true);
});

test('Home navigates normally from other pages and returns to the top when already at home', () => {
  for (const path of ['/', '/contact', '/projects', '/?from=work#projects']) {
    const f = fixture({ url: `https://portfolio.test${path}`, nativeTransitions: true });
    let reloads = 0;
    f.location.reload = () => reloads++;
    f.storage.set('yadunand-loaded', '1');
    f.storage.set('portfolio-page-entry', 'stale');
    const event = f.click(f.link('/'));
    assert(event.defaultPrevented);
    assert.equal(reloads, 0, path);
    if (path === '/contact' || path === '/projects') {
      assert.deepEqual(f.assigned, ['https://portfolio.test/']);
      assert.equal(f.storage.has('yadunand-loaded'), true);
      assert.equal(JSON.parse(f.storage.get('portfolio-page-entry')).to, 'https://portfolio.test/');
      assert.equal(f.lenis.calls.length, 0, 'Home on another route uses document navigation');
    } else if (path === '/') {
      assert.deepEqual(f.assigned, []);
      assert.equal(f.lenis.calls.at(-1).value, 0, 'Home on the current homepage scrolls to the top');
    } else {
      assert.deepEqual(f.assigned, ['https://portfolio.test/']);
      assert.equal(f.lenis.calls.length, 0, 'Home navigates to the clean homepage URL');
    }
  }
  const f = fixture({ url: 'https://portfolio.test/' });
  let reloads = 0;
  f.location.reload = () => reloads++;
  assert.equal(f.click(f.link('/'), { ctrlKey: true }).defaultPrevented, false);
  const count = f.lenis.calls.length;
  f.click(f.link('#'));
  assert.equal(reloads, 0, 'explicit fragment links still scroll within the page');
  assert.equal(f.lenis.calls.length, count + 1);
  assert.equal(f.lenis.calls.at(-1).value, 0);
});

test('current-page links return to the top without reloading every route', () => {
  for (const path of ['/', '/projects', '/services', '/contact', '/privacy']) {
    for (const hash of ['', '#brief']) {
      for (const reduced of [false, true]) {
        const f = fixture({ url: `https://portfolio.test${path}${hash}`, reduced, nativeTransitions: true });
        let reloads = 0;
        f.location.reload = () => reloads++;
        f.storage.set('yadunand-loaded', '1');
        f.storage.set('portfolio-page-entry', 'stale');
        assert(f.click(f.link(path)).defaultPrevented);
        assert.equal(reloads, 0, `${path}${hash}`);
        assert.equal(f.location.hash, '', 'a page link removes the section fragment without reloading');
        assert.equal(f.storage.has('yadunand-loaded'), true);
        assert.equal(f.storage.has('portfolio-page-entry'), true);
        assert.deepEqual(f.assigned, []);
        assert.equal(f.lenis.calls.at(-1).value, 0);
        assert.equal(f.lenis.calls.at(-1).options.immediate, reduced);
        assert.equal(f.animations.length, 0);
      }
    }
  }
  const f = fixture({ url: 'https://portfolio.test/services?campaign=work#brief' });
  assert(f.click(f.link('/services')).defaultPrevented);
  assert.deepEqual(f.assigned, ['https://portfolio.test/services']);
  const blocked = fixture({ url: 'https://portfolio.test/services?campaign=work' });
  blocked.sessionStorage.removeItem = () => { throw new Error('Storage blocked'); };
  assert.doesNotThrow(() => blocked.click(blocked.link('/services')));
  assert.deepEqual(blocked.assigned, ['https://portfolio.test/services']);
});

test('external, special, modified, target, download and opt-out links stay native', () => {
  const f = fixture();
  for (const href of ['https://external.test/', 'mailto:me@example.test', 'tel:1234', 'javascript:void(0)', '/images/photo.webp']) assert.equal(f.click(f.link(href)).defaultPrevented, false);
  for (const extra of [{ button: 1 }, { metaKey: true }, { ctrlKey: true }, { altKey: true }, { shiftKey: true }, { defaultPrevented: true }]) assert.equal(f.click(f.link('projects.html'), extra).defaultPrevented, extra.defaultPrevented || false);
  for (const attr of ['download', 'data-native-navigation', 'data-no-transition']) { const link = f.link('projects.html'); link.setAttribute(attr, ''); assert.equal(f.click(link).defaultPrevented, false); }
  const wrapper = f.link('projects.html'); wrapper.closest = selector => selector === '[data-no-transition]' ? { hasAttribute: name => name === 'data-no-transition' } : null; assert.equal(f.click(wrapper).defaultPrevented, false);
  const blank = f.link('projects.html'); blank.target = '_blank'; assert.equal(f.click(blank).defaultPrevented, false);
  assert.equal(f.animations.length, 0);
});

test('fallback page transition navigates after the outgoing card recedes with URL/query/hash intact', async () => {
  const f = fixture();
  f.win.scrollY = 500;
  f.lenis.isScrolling = 'smooth';
  const event = f.click(f.link('contact.html?project=Robot#brief')); assert(event.defaultPrevented);
  assert.equal(f.lenis.calls.at(-1).value, 500);
  assert.equal(f.lenis.calls.at(-1).options.immediate, true);
  assert.equal(f.assigned.length, 0); assert.equal(f.animations[0].options.duration, 610);
  const [flat, receded] = f.animations[0].keyframes;
  assert.equal(receded.transform, 'var(--site-transition-receded)');
  assert.equal(flat['--site-transition-rounding'], '0');
  assert.equal(receded['--site-transition-rounding'], '1');
  for (const frame of [flat, receded]) {
    assert.equal(frame['--corner-inset-top'], '500px');
    assert.equal(frame['--corner-inset-bottom'], '1600px');
    assert.equal(frame.transformOrigin, '50% 950px');
  }
  assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  f.click(f.link('projects.html')); assert.equal(f.animations.length, 1);
  f.animations[0].finish(); await Promise.resolve();
  assert.equal(f.assigned[0], 'https://portfolio.test/contact.html?project=Robot#brief');
  assert.equal(JSON.parse(f.storage.get('portfolio-page-entry')).to, f.assigned[0]);
  assert.equal(f.timers.size, 1); // Recovery is scheduled after navigation, not before it.
  f.root.setAttribute('data-site-enter', '');
  f.doc.fire('animationend', { target: f.body, animationName: 'unrelated-animation' });
  assert(f.root.hasAttribute('data-site-enter'));
  f.doc.fire('animationend', { target: f.body, animationName: 'site-page-arrive' });
  assert.equal(f.root.hasAttribute('data-site-enter'), false);
});

test('native overlapping page navigation starts immediately without transforming the document', () => {
  const f = fixture({ nativeTransitions: true });
  f.body.animate = undefined;
  const event = f.click(f.link('/contact?project=Robot#brief'));
  assert(event.defaultPrevented);
  assert.deepEqual(f.assigned, ['https://portfolio.test/contact?project=Robot#brief']);
  assert.equal(f.animations.length, 0);
  assert.equal(f.lenis.calls.length, 0);
  assert.equal(f.root.hasAttribute('data-site-leaving'), false);
  assert.equal(JSON.parse(f.storage.get('portfolio-page-entry')).to, f.assigned[0]);
  f.click(f.link('/projects'));
  assert.equal(f.assigned.length, 1, 'one pending navigation at a time');
  [...f.timers.values()][0].fn();
  f.click(f.link('/projects'));
  assert.equal(f.assigned.length, 2, 'a cancelled navigation can recover');

  const g = fixture({ nativeTransitions: true });
  g.sessionStorage.setItem = () => { throw new Error('blocked'); };
  assert.doesNotThrow(() => g.click(g.link('/contact')));
  assert.equal(g.assigned.length, 1);
});

test('animation/storage fallback and reduced-motion changes do not block navigation', async () => {
  const f = fixture(); f.body.animate = undefined;
  assert.equal(f.click(f.link('contact.html')).defaultPrevented, false);
  const g = fixture(); g.sessionStorage.setItem = () => { throw new Error('blocked'); };
  g.click(g.link('contact.html')); g.animations[0].finish(); await Promise.resolve(); assert.equal(g.assigned.length, 1);
  const h = fixture(); h.click(h.link('contact.html')); h.motion.matches = true; h.motion.fire('change'); assert.equal(h.assigned.length, 1);
});

test('an interrupted fade still navigates; failed navigation recovery permits another click', async () => {
  const f = fixture(); f.click(f.link('contact.html')); f.animations[0].cancel();
  await Promise.resolve(); assert.equal(f.assigned.length, 1);
  [...f.timers.values()][0].fn();
  assert(f.click(f.link('projects.html')).defaultPrevented); assert.equal(f.animations.length, 2);
  const g = fixture(); g.location.assign = () => { throw new Error('navigation blocked'); };
  g.click(g.link('contact.html')); g.animations[0].finish(); await Promise.resolve();
  assert(g.click(g.link('projects.html')).defaultPrevented); assert.equal(g.animations.length, 2);
});

test('direct hashes align after layout; reload/back-forward and user input keep saved positions', () => {
  const f = fixture({ url: 'https://portfolio.test/contact.html#brief' });
  f.refresh(); assert.equal(f.lenis.calls.at(-1).value, f.target); assert.equal(f.lenis.calls.at(-1).options.immediate, true);
  f.doc.readyState = 'complete'; f.api.requestSiteRefresh(); f.refresh(); const count = f.lenis.calls.length;
  f.api.requestSiteRefresh(); f.refresh(); assert.equal(f.lenis.calls.length, count);
  for (const type of ['reload', 'back_forward']) { const g = fixture({ type, url: 'https://portfolio.test/contact.html#brief' }); g.refresh(); assert.equal(g.lenis.calls.length, 0); }
  const h = fixture({ url: 'https://portfolio.test/contact.html#brief' }); h.win.fire('wheel'); h.refresh(); assert.equal(h.lenis.calls.length, 0);
});

test('native back/forward restoration is synchronized after one frame, not replaced with hash scrolling', () => {
  const f = fixture(); f.click(f.link('#brief')); f.win.scrollY = 500;
  f.win.fire('popstate'); assert.equal(f.lenis.calls.at(-1).value, 500); assert.equal(f.frames.size, 1);
  f.win.scrollY = 120; f.frame(); assert.equal(f.lenis.calls.at(-1).value, 120);
  assert.equal(f.lenis.time, 0); assert.equal(f.history.scrollRestoration, 'auto'); assert.equal(f.frames.size, 0);
});

test('homepage reload stays at the hero through loader layout changes, then releases positioning', () => {
  const f = fixture({ reloadTop: true, type: 'reload', complete: true });
  f.root.setAttribute('data-preloader-active', '');
  f.ScrollTrigger.refresh = () => { f.win.scrollY = 4800; };
  f.refresh();
  assert.equal(f.win.scrollY, 0);
  assert.equal(f.lenis.calls.at(-1).options.immediate, true);
  assert.equal(f.history.scrollRestoration, 'manual');
  assert(f.root.hasAttribute('data-reload-top'));

  f.root.removeAttribute('data-preloader-active');
  f.api.requestSiteRefresh(); f.refresh();
  assert.equal(f.win.scrollY, 0);
  assert.equal(f.history.scrollRestoration, 'auto');
  assert.equal(f.root.hasAttribute('data-reload-top'), false);

  f.ScrollTrigger.refresh = () => {};
  f.win.scrollY = 900;
  f.api.requestSiteRefresh(); f.refresh();
  assert.equal(f.win.scrollY, 900, 'later refreshes preserve intentional scrolling');

  const interrupted = fixture({ reloadTop: true, type: 'reload', complete: true });
  interrupted.win.scrollY = 500;
  interrupted.win.fire('wheel'); interrupted.refresh();
  assert.equal(interrupted.win.scrollY, 500);
  assert.equal(interrupted.history.scrollRestoration, 'auto');
});

test('keyboard scrolling glides like the reference site and keeps form editing native', () => {
  const press = (f, code, extras = {}) => {
    const event = {
      code, target: { closest: () => null }, defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; }, ...extras,
    };
    f.doc.fire('keydown', event);
    return event;
  };
  const f = fixture();
  f.lenis.targetScroll = 300; f.win.scrollY = 300;
  assert.equal(press(f, 'ArrowDown').defaultPrevented, true);
  assert.equal(f.lenis.calls.at(-1).value, 300 + f.win.innerHeight * 0.6);
  assert.equal(f.lenis.calls.at(-1).options, undefined, 'the default Lenis lerp smooths keyboard input');
  for (const [code, start, expected] of [
    ['KeyW', 300, 0], ['ArrowUp', 900, 360], ['KeyS', 300, 840],
    ['PageDown', 300, 300 + f.win.innerHeight * 0.9], ['PageUp', 900, 90],
    ['End', 0, f.lenis.limit], ['Home', 800, 0], ['PageDown', 2000, f.lenis.limit],
  ]) {
    f.lenis.targetScroll = start;
    press(f, code);
    assert.equal(f.lenis.calls.at(-1).value, expected, code);
  }
  const count = f.lenis.calls.length;
  for (const extras of [
    { target: { closest: () => ({}) } }, { ctrlKey: true }, { metaKey: true }, { altKey: true },
    { defaultPrevented: true }, { code: 'KeyA' }, { code: 'Tab' },
  ]) press(f, extras.code || 'ArrowDown', extras);
  assert.equal(f.lenis.calls.length, count, 'form fields, shortcuts, handled keys and other keys stay native');
  f.lenis.isStopped = true; press(f, 'ArrowDown'); f.lenis.isStopped = false;
  assert.equal(f.lenis.calls.length, count, 'a stopped scroll engine leaves keys to the browser');
  const reduced = fixture({ reduced: true });
  press(reduced, 'ArrowDown');
  assert.equal(reduced.lenis.calls.length, 0, 'reduced motion keeps native keyboard scrolling');
});

test('hidden tabs and bfcache pause/resume one ticker; permanent departure cleans up', async () => {
  const f = fixture(); f.doc.hidden = true; f.doc.fire('visibilitychange'); assert.equal(f.callbacks.size, 0);
  f.doc.hidden = false; f.doc.fire('visibilitychange'); assert.equal(f.callbacks.size, 1);
  f.click(f.link('contact.html')); f.win.fire('pagehide', { persisted: true }); assert.equal(f.callbacks.size, 0); assert.equal(f.lenis.destroyed, 0);
  f.win.fire('pageshow', { persisted: true }); assert.equal(f.callbacks.size, 1); assert.equal(f.animations.at(-1).options.duration, 220);
  f.frame(); f.win.fire('pagehide', { persisted: false }); assert.equal(f.callbacks.size, 0); assert.equal(f.lenis.destroyed, 1);
  assert.equal((f.doc.handlers.get('click') || []).length, 0);
  await Promise.resolve();
});

test('the incoming header resumes the menu collapse from the original click time', () => {
  const f = fixture({ url: 'https://portfolio.test/services' });
  const style = new Map();
  f.root.style = { setProperty: (name, value) => style.set(name, value) };
  f.context.matchMedia = query => ({ matches: query.includes('no-preference') });
  f.context.Date = { now: () => 1250 };
  f.storage.set('portfolio-page-entry', JSON.stringify({ to: f.location.href, at: 1100, menuHeight: 320 }));
  vm.runInContext(boot, f.context);
  assert.equal(f.root.getAttribute('data-site-enter'), 'menu');
  assert.equal(style.get('--menu-start-height'), '320px');
  assert.equal(style.get('--menu-delay'), '-150ms');
});

test('early entry helper only fades intentional arrivals and never strands a direct/reload page', () => {
  const script = boot;
  for (const [kind, reduced, intent, expected] of [
    ['navigate', false, true, true], ['navigate', true, true, false],
    ['reload', false, true, false], ['back_forward', false, true, false], ['navigate', false, false, false],
  ]) {
    const f = fixture({ type: kind, reduced });
    if (intent) f.storage.set('portfolio-page-entry', JSON.stringify({ to: f.location.href, from: 'https://portfolio.test/projects.html', at: Date.now() }));
    f.context.matchMedia = query => ({ matches: query.includes('no-preference') ? !reduced : reduced });
    vm.runInContext(script, f.context);
    assert.equal(f.root.hasAttribute('data-site-enter'), expected);
    assert.equal(f.storage.has('portfolio-page-entry'), false);
  }
});

test('the head applies the theme cookie before paint and defaults to light', () => {
  for (const path of ['/', '/projects', '/services', '/contact', '/privacy']) {
    for (const [cookie, legacy, expected] of [
      ['yadunand-theme=dark', null, 'dark'], ['a=1; yadunand-theme=light', null, 'light'],
      ['', null, 'light'], ['', 'dark', 'dark'], ['yadunand-theme=light', 'dark', 'light'],
    ]) {
      const f = fixture({ url: 'https://portfolio.test' + path });
      f.root.setAttribute('data-theme', 'light');
      const writes = [];
      Object.defineProperty(f.context.document, 'cookie', { configurable: true, get: () => cookie, set: v => writes.push(v) });
      let stored = legacy;
      f.context.localStorage = { getItem: key => (key === 'yadunand-theme' ? stored : null), removeItem: () => { stored = null; } };
      f.context.matchMedia = () => ({ matches: true });
      vm.runInContext(boot, f.context);
      assert.equal(f.root.getAttribute('data-theme'), expected, path + ' ' + cookie + ' ' + legacy);
      if (!cookie && legacy) {
        assert.match(writes[0], /^yadunand-theme=dark; Max-Age=31536000; Path=\/; SameSite=Lax(; Secure)?$/);
        assert.equal(stored, null, 'the legacy localStorage value moves to the cookie');
      }
      assert(f.root.hasAttribute('class:motion'));
    }
  }
});

test('homepage head disables saved-scroll restoration before a reload paints', () => {
  const script = boot;
  for (const [kind, hash, reset] of [['reload', '', true], ['reload', '#work', false], ['back_forward', '', false], ['navigate', '', false]]) {
    const f = fixture({ type: kind, url: `https://portfolio.test/${hash}` });
    f.win.scrollY = 4800;
    f.context.matchMedia = query => ({ matches: query.includes('no-preference') });
    vm.runInContext(script, f.context);
    assert.equal(f.win.scrollY, reset ? 0 : 4800);
    assert.equal(f.history.scrollRestoration, reset ? 'manual' : 'auto');
    assert.equal(f.root.hasAttribute('data-reload-top'), reset);
  }
});

test('every rendered page replays its loader on reload after a previous visit', () => {
  const routes = ['work', 'projects', 'services', 'contact', 'privacy'];
  const pages = ['index.html', ...routes.flatMap(route => [`${route}.html`, `${route}/index.html`])];
  for (const page of pages) {
    const script = boot;
    for (const [kind, reduced] of [['reload', false], ['reload', true], ['navigate', false]]) {
      const f = fixture({ type: kind, reduced, url: `https://portfolio.test/${page}` });
      f.storage.set('yadunand-loaded', '1');
      f.storage.set('portfolio-page-entry', JSON.stringify({ to: f.location.href, from: 'https://portfolio.test/', at: Date.now() }));
      f.context.matchMedia = query => ({ matches: query.includes('no-preference') ? !reduced : reduced });
      vm.runInContext(script, f.context);
      assert.equal(f.root.hasAttribute('class:loaded'), kind !== 'reload', page);
      assert.equal(f.root.hasAttribute('class:motion'), !reduced, page);
      assert.equal(f.root.hasAttribute('data-site-enter'), kind === 'navigate' && !reduced, page);
      assert.equal(f.storage.has('portfolio-page-entry'), false, page);
    }
  }
});

test('the gallery uses the same arrival transition as other pages', () => {
  const f = fixture({ type: 'navigate', url: 'https://portfolio.test/projects' });
  f.context.matchMedia = query => ({ matches: query.includes('no-preference') });
  f.storage.set('portfolio-page-entry', JSON.stringify({ to: f.location.href, from: 'https://portfolio.test/', at: Date.now() }));
  vm.runInContext(boot, f.context);
  assert(f.root.hasAttribute('class:loaded'));
  assert(f.root.hasAttribute('data-site-enter'));
  for (const type of ['reload', 'back_forward']) {
    const g = fixture({ type, url: 'https://portfolio.test/projects' });
    g.context.matchMedia = query => ({ matches: query.includes('no-preference') });
    g.storage.set('portfolio-page-entry', JSON.stringify({ to: g.location.href, from: 'https://portfolio.test/', at: Date.now() }));
    vm.runInContext(boot, g.context);
    assert.equal(g.root.hasAttribute('class:loaded'), false, type);
    assert.equal(g.root.hasAttribute('data-site-enter'), false, type);
  }
});

test('extensionless document navigation keeps transitions, query strings and fragments', async () => {
  const f = fixture({ url: 'https://portfolio.test/' });
  assert(f.click(f.link('/contact?project=Robot#brief')).defaultPrevented);
  f.animations[0].finish(); await Promise.resolve();
  assert.equal(f.assigned[0], 'https://portfolio.test/contact?project=Robot#brief');
  assert.equal(JSON.parse(f.storage.get('portfolio-page-entry')).to, f.assigned[0]);
  const reduced = fixture({ reduced: true });
  assert.equal(reduced.click(reduced.link('/projects')).defaultPrevented, false);
  assert.equal(reduced.animations.length, 0);
  const native = fixture();
  for (const href of ['/assets/js/drone-services.js', '/images/profile/iamyadunandhero.webp', '/robots.txt']) {
    assert.equal(native.click(native.link(href)).defaultPrevented, false);
  }
});

test('legacy page URLs normalize before arrival animation without losing URL or history state', () => {
  const script = boot;
  for (const [original, expected] of [
    ['/index.html?from=home#top', '/?from=home#top'],
    ['/projects.html?filter=web#all-projects', '/projects?filter=web#all-projects'],
    ['/services.html#faq', '/services#faq'],
    ['/contact.html?project=Robot#brief', '/contact?project=Robot#brief'],
    ['/projects.html', '/projects'], ['/privacy.html', '/privacy'],
    ['/projects', '/projects'], ['/', '/'],
    ['/projects/index.html', '/projects'],
    ['/projects?project=swarp#all-projects', '/projects?project=swarp#all-projects'],
    ['/work/index.html', '/projects'],
    ['/work', '/projects'],
    ['/work/', '/projects'],
    ['/work.html?filter=web#all-projects', '/projects?filter=web#all-projects'],
    ['/work?project=swarp#all-projects', '/projects?project=swarp#all-projects'],
    ['/services/?from=nav#faq', '/services?from=nav#faq'],
    ['/contact/?project=Robot#brief', '/contact?project=Robot#brief'],
    ['/contact/index.html?project=Robot#brief', '/contact?project=Robot#brief'],
    ['/projects/', '/projects'], ['/privacy/', '/privacy'],
  ]) {
    const f = fixture({ url: `https://portfolio.test${original}` });
    f.context.matchMedia = () => ({ matches: false });
    f.storage.set('portfolio-page-entry', JSON.stringify({ to: f.location.href, from: 'https://portfolio.test/', at: Date.now() }));
    vm.runInContext(script, f.context);
    assert.equal(f.location.href, `https://portfolio.test${expected}`);
    assert.equal(f.history.state.existing, true);
    assert.equal(f.entries.length, 0, 'Normalization replaces the current entry');
    assert.equal(f.assigned.length, 0, 'Normalization does not reload the document');
    assert(f.root.hasAttribute('data-site-enter'), original);
    assert.equal(f.storage.has('portfolio-page-entry'), false);
  }
  const blocked = fixture();
  blocked.context.matchMedia = () => ({ matches: false });
  blocked.history.replaceState = () => { throw new Error('History unavailable'); };
  assert.doesNotThrow(() => vm.runInContext(script, blocked.context));
  assert.equal(blocked.assigned.length, 0);
});
