import { useEffect, useState } from 'react';
import { api, getAuth } from './api.js';
import { clearActivity, watchActivity } from './inactivity.js';

export async function signInWithPassword(client, email, password) {
  const { data, error } = await client.signInWithPassword({ email: email.trim(), password });
  if (error && (!error.status || error.status >= 500)) {
    throw new Error('Could not reach the sign-in service. Check your connection and try again.');
  }
  if (error || !data?.session?.access_token) {
    throw new Error('Sign-in failed. Check your email and password and try again.');
  }
  return data.session.access_token;
}

export function useAccount(isPublic) {
  const [account, setAccount] = useState();
  const [message, setMessage] = useState('');

  const [auth, setAuth] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    if (isPublic || auth) return;
    let disposed = false;
    getAuth().then((client) => {
      if (!disposed) setAuth(client);
    }).catch((error) => {
      if (disposed) return;
      setAccount(null);
      setMessage(error.message);
    });
    return () => { disposed = true; };
  }, [isPublic, auth]);

  useEffect(() => {
    if (isPublic || !auth) return;
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      setToken(session?.access_token ?? null);
      if (!session) {
        clearActivity();
        if (event === 'SIGNED_OUT' && window.location.pathname === '/change-password') {
          setMessage('Sign in again to continue.');
        }
        setAccount(null);
      }
    });

    function expire(event) {
      setToken(null);
      setAccount(null);
      setMessage(event.detail);
      auth.signOut({ scope: 'local' });
    }
    window.addEventListener('session-expired', expire);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener('session-expired', expire);
    };
  }, [auth, isPublic]);

  const signedIn = Boolean(token);
  useEffect(() => {
    if (!signedIn || !auth) return;
    return watchActivity({
      expire() {
        setToken(null);
        setAccount(null);
        setMessage('Signed out after 30 minutes of inactivity.');
        void auth.signOut({ scope: 'local' });
      },
      heartbeat() {
        api('session').catch(() => {
          // The API dispatches session-expired on 401. A network failure can retry on later input.
        });
      },
    });
  }, [auth, signedIn]);

  useEffect(() => {
    if (isPublic || !auth || !token) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    api('session', { accessToken: token, signal }).then((profile) => {
      if (!controller.signal.aborted) setAccount(profile);
    }).catch((error) => {
      if (controller.signal.aborted) return;
      setAccount(null);
      setToken(null);
      setMessage(signal.aborted ? 'Checking access timed out. Please try again.' : error.message);
      if (error.status === 401) auth.signOut({ scope: 'local' });
    });
    return () => controller.abort();
  }, [auth, token, isPublic]);

  async function signIn(email, password) {
    setMessage('');
    const client = auth ?? await getAuth();
    const accessToken = await signInWithPassword(client, email, password);
    clearActivity();
    // The initial config request may have failed before the listener was attached.
    setAuth(client);
    setToken(accessToken);
  }

  async function signOut() {
    const { error } = await auth.signOut({ scope: 'local' });
    if (error) {
      window.alert('Logout failed. Check your connection and try again.');
      return;
    }
    setMessage('');
    setAccount(null);
    window.history.replaceState({}, '', '/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  const checkingAccess = account === null && token;
  return { account: checkingAccess ? undefined : account, message, signIn, signOut, auth, onVerified: setToken };
}
