import test from 'node:test';
import assert from 'node:assert/strict';
import { scrollStops, enableSectionScroll } from '../src/sectionScroll.js';

test('sections, card steps, partial last card and short contact section', () => {
  const sections = [
    { top: 0, height: 800 },
    { top: 880, height: 800 },
    { top: 1680, height: 600 },
    { top: 2280, height: 1720, gallery: { inset: -40, distance: 820, step: 350 } },
    { top: 4000, height: 400 }
  ];
  assert.deepEqual(scrollStops(sections, 800, 3700), [0, 880, 1680, 2280, 2670, 3020, 3140, 3700]);
});

test('tall content remains reachable', () => {
  assert.deepEqual(scrollStops([{ top: 0, height: 1800 }], 700, 1100), [0, 550, 1100]);
});

test('wheel snaps once, ignores momentum and allows reverse and horizontal input', t => {
  let wheel;
  const moves = [];
  globalThis.window = {
    scrollY: 0, innerHeight: 800, matchMedia: () => ({ matches: false }),
    addEventListener: (_, fn) => { wheel = fn; },
    removeEventListener: (_, fn) => { assert.equal(fn, wheel); },
    scrollTo(options) { moves.push(options); this.scrollY = options.top; }
  };
  globalThis.document = { querySelector: () => null, documentElement: { scrollHeight: 2400 } };
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  const cleanup = enableSectionScroll([0,800,1600].map(offsetTop => ({
    offsetTop, offsetHeight: 800, querySelector: () => null
  })));
  const event = { deltaY: 100, deltaX: 0, preventDefault() {} };
  wheel(event);
  wheel(event);
  wheel({ ...event, deltaY: -100 });
  wheel({ ...event, deltaX: 200, preventDefault: assert.fail });
  assert.deepEqual(moves, [{top:800, behavior:'smooth'}, {top:0, behavior:'smooth'}]);
  cleanup();
});
