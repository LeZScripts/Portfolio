import test from 'node:test';
import assert from 'node:assert/strict';
import { enableSectionScroll } from '../src/sectionScroll.js';

test('section scrolling starts only on input and leaves open dialogs alone', t => {
  const moves = [];
  let dialog = false;
  let wheel;
  globalThis.innerHeight = 800;
  globalThis.document = {
    documentElement: { scrollHeight: 3550 },
    querySelector: () => dialog
  };
  globalThis.window = {
    scrollY: 0,
    matchMedia: () => ({ matches: false }),
    addEventListener: (_, fn) => { wheel = fn; },
    removeEventListener: (_, fn) => { assert.equal(wheel, fn); wheel = null; },
    scrollTo({top}) { moves.push(top); this.scrollY = top; }
  };
  t.after(() => { delete globalThis.innerHeight; delete globalThis.document; delete globalThis.window; });
  const cleanup = enableSectionScroll([0, 860, 1660, 2300, 3100].map(offsetTop => ({ offsetTop, offsetHeight: 800 })));
  const scroll = (timeStamp, deltaY = 80) => wheel({
    timeStamp, deltaY, deltaX: 0, cancelable: true, preventDefault() {}
  });
  assert.deepEqual(moves, []);
  scroll(0);
  scroll(40);
  scroll(800);
  scroll(1600);
  dialog = true;
  scroll(2400);
  assert.deepEqual(moves, [860,1660,2300]);
  dialog = false;
  scroll(3200);
  scroll(4000, -80);
  assert.deepEqual(moves, [860,1660,2300,2750,2300]);
  cleanup();
  assert.equal(wheel, null);
});
