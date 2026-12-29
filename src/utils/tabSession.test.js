import assert from 'node:assert/strict';
import test from 'node:test';

function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

test('admin and staff tabs keep independent Supabase sessions across refresh and logout', async t => {
  const shared = storage();
  const adminTab = storage();
  shared.setItem('sb-shop-auth-token', 'old-session');
  const mockGlobal = (key, value) => {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  };
  mockGlobal('localStorage', shared);
  mockGlobal('sessionStorage', adminTab);
  mockGlobal('window', new EventTarget());
  mockGlobal('document', { visibilityState: 'hidden' });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === '/api/auth/config') return Response.json({ url: 'https://shop.supabase.co', key: 'test' });
    if (url.endsWith('/logout?scope=local')) return new Response(null, { status: 204 });
    assert.ok(url.endsWith('/token?grant_type=password'));
    const { email } = JSON.parse(options.body);
    return Response.json({
      access_token: email, refresh_token: 'test', expires_in: 3600, user: { email },
    });
  });

  async function openTab(name, tab) {
    globalThis.sessionStorage = tab;
    const { getAuth } = await import(`./api.js?${name}`);
    const auth = await getAuth();
    t.after(() => auth.dispose());
    return auth;
  }
  const user = async auth => (await auth.getSession()).data.session?.user.email;
  const admin = await openTab('admin', adminTab);
  assert.equal(shared.getItem('sb-shop-auth-token'), null);
  await admin.signInWithPassword({ email: 'admin@example.test', password: 'test' });
  const staff = await openTab('staff', storage());
  assert.equal(await user(staff), undefined);
  assert.notEqual(admin.storageKey, staff.storageKey);
  await staff.signInWithPassword({ email: 'staff@example.test', password: 'test' });
  await admin.dispose();
  const refreshed = await openTab('refresh', adminTab);
  assert.equal(await user(refreshed), 'admin@example.test');
  assert.equal(await user(staff), 'staff@example.test');
  await staff.signOut({ scope: 'local' });
  assert.equal(await user(staff), undefined);
  assert.equal(await user(refreshed), 'admin@example.test');
});
