import assert from 'node:assert/strict';
import test from 'node:test';
import { signInWithPassword } from './useAccount.js';

test('a successful sign-in supplies the role check token even without an auth listener', async () => {
  const client = {
    async signInWithPassword({ email }) {
      assert.equal(email, 'admin@example.test');
      return { data: { session: { access_token: 'test-session' } }, error: null };
    },
  };
  assert.equal(await signInWithPassword(client, ' admin@example.test ', 'sample'), 'test-session');
});

test('missing sessions and an unavailable sign-in service return visible errors', async () => {
  const signIn = (result) => signInWithPassword({
    signInWithPassword: async () => result,
  }, 'staff@example.test', 'sample');
  await assert.rejects(signIn({ data: { session: null } }), /Sign-in failed/);
  await assert.rejects(signIn({ error: { status: 503 } }), /Could not reach/);
});
