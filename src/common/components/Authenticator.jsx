import { useState } from 'react';

export default function Authenticator({ auth, onVerified, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function verify(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const code = new FormData(form).get('code');
    if (busy || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setError('');
    try {
      const factorId = (await auth.mfa.listFactors()).data?.totp[0]?.id;
      if (!factorId) throw new Error();
      const { data, error } = await auth.mfa.challengeAndVerify({ factorId, code });
      if (error || !data?.access_token) throw new Error();
      onVerified(data.access_token);
    } catch {
      form.reset();
      setError('Verification failed. Check the latest code and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-heading">
      <section className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-sm">
        <p className="mb-2 text-sm font-medium text-brand">LaundryFlow · Admin</p>
        <h1 className="text-2xl font-semibold">Verify your sign-in</h1>
        <p className="mt-3 text-sm text-muted">
          Enter the six-digit code from your authenticator app.
        </p>
        <form onSubmit={verify} className="mt-5 space-y-4">
          <label className="block text-sm font-medium">
            Authenticator code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}"
              maxLength={6} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-center text-lg tracking-widest" />
          </label>
          <button disabled={busy} className="min-h-11 w-full rounded-lg bg-brand text-sm font-medium text-on-brand">
            {busy ? 'Verifying…' : 'Verify code'}
          </button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
        <button type="button" disabled={busy} onClick={onCancel}
          className="mt-3 min-h-11 w-full text-sm font-medium text-brand">Cancel</button>
      </section>
    </main>
  );
}
