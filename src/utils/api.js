import { createClient } from '@supabase/supabase-js';

let client;

function tabAuthOptions(url) {
  const project = new URL(url).hostname.split('.')[0];
  // Retire the old shared session without copying it into newly opened tabs.
  localStorage.removeItem(`sb-${project}-auth-token`);
  // Supabase also uses storageKey as the cross-tab BroadcastChannel name.
  const tabKey = `laundryflow-${project}-tab`;
  let id = sessionStorage.getItem(tabKey);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(tabKey, id);
  }
  return { storage: sessionStorage, storageKey: `${tabKey}-${id}`, detectSessionInUrl: false };
}

export async function getAuth() {
  if (!client) {
    const { url, key } = await api('auth/config');
    client ??= createClient(url, key, {
      auth: tabAuthOptions(url),
      global: {
        fetch: (input, options) => fetch(input, {
          ...options, signal: options?.signal ?? AbortSignal.timeout(20000),
        }),
      },
    });
  }
  return client.auth;
}

let passwordAttempt = 0;

export async function passwordAuth() {
  const { url, key } = await api('auth/config');
  return createClient(url, key, {
    auth: {
      storageKey: `laundryflow-password-${++passwordAttempt}`,
      autoRefreshToken: false, persistSession: false, detectSessionInUrl: false,
    },
  }).auth;
}

const apiBase = import.meta.env?.DEV ? (import.meta.env.VITE_API_URL || 'http://localhost:5000') : '';

export async function api(path, { method = 'GET', body, signal, accessToken } = {}) {
  const headers = body ? { 'Content-Type': 'application/json' } : {};
  const isPublic = path === 'auth/config' || path === 'pickup-instructions' || path.startsWith('tracking/');
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  } else if (!isPublic) {
    const auth = await getAuth();
    const { data } = await auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  let response;
  try {
    response = await fetch(`${apiBase}/api/${path}`, {
      method,
      signal: path === 'auth/config' ? AbortSignal.timeout(15000) : signal,
      headers,
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not reach LaundryFlow. Check the server connection and try again.', { cause: error });
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed. Please try again.');
    error.status = response.status;
    error.errors = data.errors;
    if (response.status === 401 && !isPublic && !accessToken) {
      window.dispatchEvent(new CustomEvent('session-expired', { detail: error.message }));
    }
    throw error;
  }
  return data;
}
