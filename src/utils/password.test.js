import assert from 'node:assert/strict';
import test from 'node:test';
import { savePassword, validatePassword } from './password.js';
import { routeFromLocation } from './pageFromHash.js';

test('password policy accepts long matching passphrases and rejects truncated input', () => {
  const password = 'a unique test passphrase';
  assert.equal(validatePassword(password, password), '');
  assert.ok(validatePassword('short', 'short'));
  assert.ok(validatePassword(password, password + ' '));
  const tooLong = 'ñ'.repeat(37);
  assert.ok(validatePassword(tooLong, tooLong));
});

test('only invite and recovery links can start password setup', () => {
  assert.deepEqual(routeFromLocation('/', '#access_token=unused&refresh_token=unused&type=invite'),
    { page: 'set-password', link: null });
  const token = 'a'.repeat(32);
  for (const type of ['invite', 'recovery']) {
    assert.deepEqual(routeFromLocation('/set-password', `#type=${type}&token_hash=${token}`).link,
      { type, token_hash: token });
  }
  for (const fragment of ['', '#type=invite', '#access_token=unused', `#type=signup&token_hash=${token}`]) {
    assert.equal(routeFromLocation('/set-password', fragment).link, null);
  }
});

test('invitation and recovery verify shop access before changing a password', async t => {
  const calls = [];
  let allowed = true;
  let admin = false;
  t.mock.method(globalThis, 'fetch', async (input, options) => {
    const path = new URL(input, 'https://shop.example.test').pathname;
    if (path === '/api/auth/config') {
      return Response.json({ url: 'https://shop.supabase.co', key: 'test' });
    }
    calls.push(path);
    if (path === '/auth/v1/verify') {
      return Response.json({
        access_token: 'test-access', refresh_token: 'test-refresh', expires_in: 3600,
        user: { id: 'test-user' },
      });
    }
    if (path === '/api/session') {
      if (admin) {
        return Response.json(options.headers.Authorization === 'Bearer elevated'
          ? { role: 'admin' } : { mfa: 'verify' });
      }
      assert.equal(options.headers.Authorization, 'Bearer test-access');
      return allowed ? Response.json({ role: 'staff' }) : Response.json({ message: 'Inactive' }, { status: 401 });
    }
    if (path === '/auth/v1/user') assert.equal(options.method, 'PUT');
    return Response.json({});
  });
  const save = (type, verifyFactor) => savePassword({
    verifyFactor,
    link: { type, token_hash: 'a'.repeat(64) }, password: 'a sample passphrase',
  });
  for (const type of ['invite', 'recovery']) {
    await save(type);
    assert.deepEqual(calls.splice(0), ['/auth/v1/verify', '/api/session', '/auth/v1/user', '/auth/v1/logout']);
  }
  allowed = false;
  await assert.rejects(save('invite'), /Inactive/);
  assert.deepEqual(calls.splice(0), ['/auth/v1/verify', '/api/session', '/auth/v1/logout']);
  admin = true;
  await assert.rejects(save('recovery', async () => 'insufficient'), /Two-step verification/);
  assert.ok(!calls.includes('/auth/v1/user'));
  calls.length = 0;
  await save('recovery', async () => 'elevated');
  assert.deepEqual(calls, ['/auth/v1/verify', '/api/session', '/api/session', '/auth/v1/user', '/auth/v1/logout']);
});
