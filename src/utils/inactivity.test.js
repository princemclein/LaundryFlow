import test from 'node:test';
import assert from 'node:assert/strict';
import { watchActivity, idleTimeout } from './inactivity.js';

test('only user activity extends the idle deadline, including across page reloads', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 1000 });
  const store = new Map();
  const globals = {
    window: new EventTarget(),
    document: new EventTarget(),
    sessionStorage: {
      getItem: key => store.get(key),
      setItem: (key, value) => store.set(key, value),
      removeItem: key => store.delete(key),
    },
  };
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  const callbacks = { expire: t.mock.fn(), heartbeat: t.mock.fn() };
  const cleanup = watchActivity(callbacks);
  t.mock.timers.tick(10 * 60_000);
  window.dispatchEvent(new Event('keydown'));
  assert.equal(callbacks.heartbeat.mock.callCount(), 1);
  t.mock.timers.tick(idleTimeout - 1000);
  cleanup();
  const stop = watchActivity(callbacks);
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(callbacks.expire.mock.callCount(), 0);
  t.mock.timers.tick(1000);
  assert.equal(callbacks.expire.mock.callCount(), 1);
  assert.equal(store.size, 0);
  stop();
});
