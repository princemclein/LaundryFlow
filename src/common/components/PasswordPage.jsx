import { useEffect, useRef, useState } from 'react';
import Authenticator from './Authenticator';
import { requestRecovery, savePassword, validatePassword } from '../../utils/password';
import logo from '../assets/brand/Logo.png';
import whiteLogo from '../assets/brand/Logo_white.png';

const field = 'mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-base text-heading outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';

export default function PasswordPage({ route, theme, account }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [challenge, setChallenge] = useState(null);
  const pending = useRef(null);
  useEffect(() => () => pending.current?.cancel(), []);

  function verifyFactor(auth) {
    return new Promise((resolve, reject) => {
      const cancel = () => reject(new Error('Verification cancelled. Your password was not changed.'));
      pending.current = { cancel };
      setChallenge({ auth, resolve, cancel });
    });
  }
  const forgot = route.page === 'forgot-password';
  const change = route.page === 'change-password';
  const invalid = route.page === 'set-password' && !route.link;
  const title = forgot ? 'Forgot password?' : change ? 'Change password'
    : route.link?.type === 'invite' ? 'Set up your staff password' : 'Reset password';

  async function submit(event) {
    event.preventDefault();
    if (busy || invalid) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = fields.get('password');
    const current = fields.get('current');
    if (!forgot) {
      const issue = validatePassword(password, fields.get('confirmation'));
      if (issue) return setError(issue);
      if (change && password === current) return setError('Choose a different password.');
    }
    setBusy(true);
    setError('');
    try {
      if (forgot) await requestRecovery(fields.get('email'));
      else await savePassword({ link: route.link, password, current, verifyFactor });
      form.reset();
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      pending.current = null;
      setChallenge(null);
      setBusy(false);
    }
  }

  if (challenge) {
    return <Authenticator auth={challenge.auth} mode="verify" onVerified={challenge.resolve} onCancel={challenge.cancel} />;
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-heading">
      <div className="w-full max-w-sm">
        <img className="mx-auto mb-7 w-52" src={theme === 'dark' ? whiteLogo : logo} alt="LaundryFlow" />
        <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {invalid ? (
            <p role="alert" className="mt-4 text-sm">This link is missing or invalid. Request a new link.</p>
          ) : done ? (
            <p role="status" className="mt-4 text-sm">
              {forgot ? 'If the address is registered, check your email for a reset link.' : 'Password saved. Sign in with your new password.'}
            </p>
          ) : (
            <form className="mt-5 space-y-5" onSubmit={submit}>
              {forgot ? (
                <label className="block text-sm font-medium">
                  Admin or staff email
                  <input name="email" type="email" autoComplete="username" className={field} required maxLength={255} />
                </label>
              ) : (
                <>
                  {change && (
                    <label className="block text-sm font-medium">
                      Current password
                      <input name="current" type="password" autoComplete="current-password" className={field} required />
                    </label>
                  )}
                  <label className="block text-sm font-medium">
                    New password
                    <input name="password" type="password" autoComplete="new-password" className={field} required aria-describedby="password-help" />
                    <span id="password-help" className="mt-2 block text-xs font-normal text-muted">Use at least 15 characters. A unique passphrase works well.</span>
                  </label>
                  <label className="block text-sm font-medium">
                    Confirm new password
                    <input name="confirmation" type="password" autoComplete="new-password" className={field} required />
                  </label>
                </>
              )}
              {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
              <button disabled={busy} type="submit" className="min-h-11 w-full rounded-lg bg-brand px-4 text-sm font-medium text-on-brand disabled:opacity-60">
                {busy ? 'Please wait…' : forgot ? 'Send reset link' : 'Save password'}
              </button>
            </form>
          )}
          {(invalid || (error && route.link)) && (
            <a className="mt-4 block text-sm font-medium text-brand" href="/forgot-password">Request a reset link</a>
          )}
        </section>
        <a className="mt-6 block text-center text-sm font-medium text-brand hover:underline"
          href={change && account ? `/${account.role}/dashboard` : '/login'}>
          {change && account ? 'Back to dashboard' : 'Back to sign in'}
        </a>
      </div>
    </main>
  );
}
