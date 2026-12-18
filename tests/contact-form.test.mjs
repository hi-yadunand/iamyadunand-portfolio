import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/assets/js/contact-form.js', import.meta.url), 'utf8');

function fixture({ valid = true, reduced = false, blocked = false } = {}) {
  let submit, draft, burst;
  const status = {};
  const button = {
    animate() {},
    append(node) { burst = node; },
    querySelector: () => burst,
  };
  const message = { style: {}, scrollHeight: 40, addEventListener() {} };
  const form = {
    querySelector: selector => selector === '[data-form-status]' ? status :
      selector === '#contact-message' ? message : button,
    reportValidity: () => valid,
    addEventListener(_, callback) { submit = () => callback({ preventDefault() {} }); },
  };
  const document = {
    querySelector: () => form,
    createElement: () => ({
      children: [],
      append(node) { this.children.push(node); },
      setAttribute(name, value) { this[name] = value; },
      animate: () => ({ finished: Promise.resolve() }),
      remove() { burst = null; },
    }),
  };
  const window = {
    addEventListener() {},
    matchMedia: () => ({ matches: reduced }),
    location: { assign(url) {
      if (blocked) throw new Error('Blocked email handoff');
      draft = url;
    } },
  };
  vm.runInNewContext(source.replace('export ', ''), {
    window, document, FormData: class { get() { return ''; } getAll() { return []; } },
  });
  return { submit, status, get burst() { return burst; }, get draft() { return draft; } };
}

test('a valid email draft gets one temporary, decorative burst and instructions to finish sending', async () => {
  const f = fixture();
  f.submit();
  assert.match(f.draft, /^mailto:/);
  assert.match(f.status.textContent, /Continue in your email app/);
  const burst = f.burst;
  assert.equal(burst['aria-hidden'], 'true');
  assert.ok(burst.children.length > 0);
  f.submit();
  assert.equal(f.burst, burst);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.burst, null);
});

test('invalid forms, failed handoffs and reduced motion skip the burst', () => {
  for (const options of [{ valid: false }, { blocked: true }, { reduced: true }]) {
    const f = fixture(options);
    f.submit();
    assert.equal(f.burst, undefined);
    assert.equal(Boolean(f.draft), Boolean(options.reduced));
    if (options.blocked) assert.match(f.status.textContent, /email me directly/);
  }
});
