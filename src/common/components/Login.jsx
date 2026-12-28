import { useState } from 'react';
import logo from '../assets/brand/Logo.png';
import whiteLogo from '../assets/brand/Logo_white.png';

const inputClass = 'mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-base text-heading outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';

export default function Login({ theme, message, onSignIn }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      await onSignIn(fields.get('email'), fields.get('password'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-heading">
      <div className="w-full max-w-sm">
        <img className="mx-auto mb-7 w-52" src={theme === 'dark' ? whiteLogo : logo} alt="LaundryFlow" />
        <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <p className="mt-1 text-sm text-muted">For shop admins and staff</p>
          <form className="mt-6 space-y-5" onSubmit={submit}>
            <label className="block text-sm font-medium">
              Email address
              <input className={inputClass} type="email" name="email" autoComplete="username" required />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input className={inputClass} type="password" name="password" autoComplete="current-password" required />
            </label>
            {(error || message) && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error || message}</p>}
            <button type="submit" disabled={busy}
              className="min-h-11 w-full rounded-lg bg-brand px-4 text-sm font-medium text-on-brand hover:bg-brand/90 disabled:opacity-60">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <a href="/forgot-password" className="mt-4 block text-center text-sm font-medium text-brand hover:underline">
            Forgot password?
          </a>
        </section>
        <p className="mt-6 text-center text-sm text-muted">
          Picking up laundry? <a href="/track" className="font-medium text-brand hover:underline">Track your order</a>
        </p>
      </div>
    </main>
  );
}
