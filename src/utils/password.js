import { api, getAuth, passwordAuth } from './api.js';

export function validatePassword(password, confirmation) {
  if ([...password].length < 15) return 'Use at least 15 characters.';
  if (new TextEncoder().encode(password).length > 72) return 'Use a password of at most 72 bytes. Some characters take multiple bytes.';
  if (password !== confirmation) return 'Passwords do not match.';
  return '';
}

export async function requestRecovery(email) {
  const auth = await passwordAuth();
  // Keep the same response for unknown addresses and provider rate limits.
  const { error } = await auth.resetPasswordForEmail(email.trim());
  if (error && (!error.status || error.status >= 500)) {
    throw new Error('Password recovery is unavailable. Please try again later.');
  }
}

export async function savePassword({ link, current, password, verifyFactor }) {
  // Invite and recovery credentials never replace a signed-in browser session.
  const auth = await passwordAuth();
  let updated = false;
  try {
    let session;
    if (link) {
      const { data } = await auth.verifyOtp(link);
      session = data.session;
      if (!session) throw new Error('This link is invalid or expired. Request a new link.');
    } else {
      const existing = await getAuth();
      const { data: { user } } = await existing.getUser();
      if (!user?.email) throw new Error('Sign in again to change your password.');
      const { data } = await auth.signInWithPassword({ email: user.email, password: current });
      session = data.session;
      if (!session || session.user.id !== user.id) throw new Error('Could not verify the current password.');
    }
    const profile = await api('session', { accessToken: session.access_token });
    if (profile.mfa === 'verify') {
      const accessToken = await verifyFactor(auth);
      const verified = await api('session', { accessToken });
      if (verified.role !== 'admin') throw new Error('Two-step verification is required.');
    }
    const { error } = await auth.updateUser(link ? { password } : { password, current_password: current });
    if (error) throw new Error('Password update failed. Choose a different password and request a fresh link if needed.');
    updated = true;
  } finally {
    await auth.signOut({ scope: updated ? 'global' : 'local' });
  }
  if (!link) {
    await (await getAuth()).signOut({ scope: 'local' });
    window.history.replaceState({}, '', '/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}
