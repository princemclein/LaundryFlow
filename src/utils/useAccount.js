import { useEffect, useState } from 'react';
import { api, getAuth } from './api';

export function useAccount(isPublic) {
  const [account, setAccount] = useState();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isPublic) return;
    let subscription;
    let pending;
    let disposed = false;
    let scheduled;

    async function check() {
      if (disposed) return;
      pending?.abort();
      pending = new AbortController();
      const { signal } = pending;
      try {
        const profile = await api('session', { signal });
        if (!signal.aborted) setAccount(profile);
      } catch (error) {
        if (signal.aborted) return;
        setAccount(null);
        setMessage(error.message);
      }
    }

    function expire(event) {
      pending?.abort();
      clearTimeout(scheduled);
      setAccount(null);
      setMessage(event.detail);
      getAuth().then((auth) => auth.signOut({ scope: 'local' }));
    }

    getAuth().then((auth) => {
      if (disposed) return;
      subscription = auth.onAuthStateChange((event, session) => {
        pending?.abort();
        clearTimeout(scheduled);
        if (!session) setAccount(null);
        else {
          if (event === 'INITIAL_SESSION') setAccount(undefined);
          scheduled = setTimeout(check, 0);
        }
      }).data.subscription;
    }).catch((error) => {
      if (disposed) return;
      setAccount(null);
      setMessage(error.message);
    });
    window.addEventListener('session-expired', expire);
    return () => {
      disposed = true;
      clearTimeout(scheduled);
      pending?.abort();
      subscription?.unsubscribe();
      window.removeEventListener('session-expired', expire);
    };
  }, [isPublic]);

  async function signIn(email, password) {
    setMessage('');
    const auth = await getAuth();
    const { error } = await auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error('Sign-in failed. Check your email and password and try again.');
    // The auth listener verifies the shop role before mounting a workspace.
  }

  async function signOut() {
    const auth = await getAuth();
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

  return { account, message, signIn, signOut };
}
