import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePassword } from './password.js';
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
