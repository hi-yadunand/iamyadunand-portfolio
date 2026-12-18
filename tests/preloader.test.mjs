import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/assets/js/preloader.js', import.meta.url), 'utf8');
const bundle = readFileSync(new URL('../public/_astro/BaseLayout.astro_astro_type_script_index_0_lang.Dpw5V1aT.js', import.meta.url), 'utf8');

function animationFixture() {
  const attributes = new Set(), events = [], timers = new Map();
  const loader = {
    style: {},
    ownerDocument: {
      documentElement: {
        setAttribute(name) { attributes.add(name); },
        removeAttribute(name) { attributes.delete(name); },
      },
      dispatchEvent(event) {
        const revealing = event.type === 'portfolio:preloader-reveal';
        assert.equal(attributes.has('data-preloader-active'), revealing);
        assert.equal(loader.style.display, revealing ? undefined : 'none');
        events.push(event.type);
      },
    },
  };
  let fade, refreshed = 0, killed = 0;
  const gsap = {
    to(target, vars) {
      assert.equal(target, loader, 'only the skeleton should animate');
      fade = vars;
      return { kill() { killed++; } };
    },
  };
  const context = vm.createContext({
    loader, gsap, Event, refresh: () => refreshed++,
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  });
  const delay = vm.runInContext(source.replace('export ', '') + '\nanimatePreloader(loader, gsap, refresh);', context);
  return { loader, attributes, events, fade, timers, delay,
    get refreshed() { return refreshed; }, get killed() { return killed; } };
}

test('the skeleton fades over the incoming content before releasing scroll handlers', () => {
  const f = animationFixture();
  assert(f.attributes.has('data-preloader-active'));
  assert.equal(f.fade.opacity, 0);
  assert.equal(f.fade.delay ?? 0, 0);
  assert.equal(f.delay, 0, 'the page intro should overlap the fade');
  assert.deepEqual(f.events, ['portfolio:preloader-reveal']);
  assert.equal(f.fade.ease, 'sine.inOut');
  assert(f.fade.duration >= 0.6 && f.fade.duration <= 1);
  assert.equal(f.loader.style.animation, undefined, 'the CSS fallback must stay active');
  f.fade.onComplete();
  f.fade.onComplete();
  assert.deepEqual(f.events, ['portfolio:preloader-reveal', 'portfolio:preloader-complete']);
  assert.equal(f.refreshed, 1);
  assert.equal(f.timers.size, 0);
});

test('an interrupted fade cannot leave the skeleton covering the page', () => {
  const f = animationFixture();
  const [[finish, timeout]] = f.timers;
  assert(timeout > f.fade.duration * 1000 && timeout < 4000);
  finish();
  assert.equal(f.killed, 1);
  assert.deepEqual(f.events, ['portfolio:preloader-reveal', 'portfolio:preloader-complete']);
  assert.equal(f.refreshed, 1);
});

function gate({ hidden = false, blockedStorage = false } = {}) {
  const loader = {}, calls = [], stored = [];
  const start = bundle.indexOf('function Vc(){');
  const end = bundle.indexOf('function ', start + 10);
  const context = vm.createContext({
    Oc: false, hi: {}, requestSiteRefresh() {},
    document: { querySelector: () => loader },
    getComputedStyle: () => ({ display: hidden ? 'none' : 'grid' }),
    sessionStorage: {
      setItem(key, value) {
        if (blockedStorage) throw new Error('Storage blocked');
        stored.push([key, value]);
      },
    },
    animatePreloader: () => { calls.push(loader); return 0; },
  });
  vm.runInContext(bundle.slice(start, end), context);
  return { run: () => vm.runInContext('Vc()', context), calls, stored };
}

test('internal navigation and reduced-motion visitors skip the hidden loader', () => {
  const skipped = gate({ hidden: true });
  assert.equal(skipped.run(), 0);
  assert.equal(skipped.calls.length, 0);
  assert.equal(skipped.stored.length, 0);

  const first = gate();
  assert.equal(first.run(), 0);
  assert.equal(first.run(), 0);
  assert.equal(first.calls.length, 1);
  assert.deepEqual(first.stored, [['yadunand-loaded', '1']]);
});

test('blocked session storage still allows the loader to run and finish', () => {
  const first = gate({ blockedStorage: true });
  assert.equal(first.run(), 0);
  assert.equal(first.calls.length, 1);
});
