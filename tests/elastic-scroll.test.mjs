import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../app/site/elastic-scroll.js', import.meta.url), 'utf8');

function fixture({ reduced = false } = {}) {
  const window = new EventTarget();
  const document = new EventTarget();
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  const dialog = Object.assign(new EventTarget(), {
    scrollTop: 800, clientHeight: 800, scrollHeight: 1600,
    style: {
      setProperty(key, value) { this[key] = value; },
      removeProperty(key) { delete this[key]; },
    },
  });
  let timer;
  let closed = 0;
  const context = vm.createContext({
    window, document, matchMedia: () => motion, innerHeight: 800, AbortController,
    setTimeout(fn) { timer = fn; return 1; },
    clearTimeout() { timer = null; },
    // Apply the spring target synchronously so gesture tests need no animation clock.
    springValue: () => ({
      on(_, paint) { this.set = this.jump = paint; },
      destroy() {},
    }),
  });
  vm.runInContext(source.replace(/^import .*$/gm, '').replace(/^export /gm, ''), context);
  const detach = context.attachElasticScroll(dialog, () => {
    closed++;
    return () => closed--;
  });
  function send(type, values = {}) {
    const event = new Event(type, { cancelable: true });
    for (const [key, value] of Object.entries(values)) Object.defineProperty(event, key, { value });
    dialog.dispatchEvent(event);
    return event.defaultPrevented;
  }
  return {
    dialog, send, detach,
    wheel: (deltaY, timeStamp = 0) => send('wheel', { deltaY, deltaX: 0, timeStamp }),
    touch: (type, clientY) => send(type, { touches: [{ clientX: 100, clientY }] }),
    pull: () => dialog.style['--edge-pull'] ?? 0,
    idle: () => timer?.(), closed: () => closed,
  };
}

test('only the open project dialog moves, and release and cleanup restore its position', () => {
  const f = fixture();
  f.dialog.scrollTop = 600;
  f.wheel(500, 0);
  assert.equal(f.pull(), 0, 'scrolling before the end does not move the dialog');
  f.dialog.scrollTop = 800;
  f.wheel(120, 400);
  const partial = f.pull();
  assert.ok(partial > 0 && partial < 1);
  f.idle();
  assert.equal(f.pull(), 0);
  f.wheel(120, 900);
  assert.ok(f.pull() > 0);
  f.detach();
  assert.equal(f.pull(), 0);
  f.wheel(500, 1200);
  assert.equal(f.pull(), 0);
});

test('the wheel gesture that reaches the last image cannot dismiss the gallery', () => {
  const f = fixture();
  f.dialog.scrollTop = 780;
  f.wheel(700, 0);
  f.dialog.scrollTop = 800;
  f.wheel(500, 50);
  f.wheel(400, 160);
  assert.equal(f.pull(), 0);
  assert.equal(f.closed(), 0);
  f.wheel(120, 400);
  assert.equal(f.pull(), 0.5);
  f.idle();
  assert.equal(f.pull(), 0);
  f.wheel(200, 900);
  assert.equal(f.closed(), 0);
  f.wheel(160, 970);
  f.wheel(500, 990);
  assert.equal(f.pull(), 1);
  assert.equal(f.closed(), 1);
});

test('scrolling back up interrupts dismissal and a new pull can close again', () => {
  const f = fixture();
  f.wheel(400);
  assert.equal(f.closed(), 1);
  f.dialog.scrollTop = 600;
  f.send('scroll');
  assert.equal(f.closed(), 0);
  assert.equal(f.pull(), 0);
  f.dialog.scrollTop = 800;
  f.wheel(400, 800);
  assert.equal(f.closed(), 1);
});

test('touch updates while dragging, unwinds on reversal and resets on cancellation', () => {
  const f = fixture();
  f.touch('touchstart', 600);
  assert.ok(f.touch('touchmove', 510));
  const partial = f.pull();
  assert.ok(partial > 0 && partial < 1);
  f.touch('touchmove', 540);
  assert.ok(f.pull() < partial);
  f.send('touchcancel');
  assert.equal(f.pull(), 0);
  f.dialog.scrollTop = 100;
  f.touch('touchstart', 600);
  f.dialog.scrollTop = 800;
  f.touch('touchmove', 300);
  f.send('touchend');
  assert.equal(f.closed(), 0);
  f.touch('touchstart', 600);
  f.touch('touchmove', 380);
  f.send('touchend');
  assert.equal(f.closed(), 1);
});

test('reduced motion keeps keyboard dismissal and leaves the dialog stationary', () => {
  const f = fixture({ reduced: true });
  f.send('wheel', { deltaX: 0, deltaY: 800, ctrlKey: true });
  f.send('wheel', { deltaX: 900, deltaY: 800 });
  assert.equal(f.pull(), 0);
  assert.ok(f.send('keydown', { key: 'ArrowDown' }));
  assert.ok(f.pull() > 0);
  assert.ok(f.send('keydown', { key: 'PageDown' }));
  assert.equal(f.closed(), 1);
});
