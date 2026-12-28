import { createClient } from '@supabase/supabase-js';

let client;

export async function getAuth() {
  if (!client) {
    const { url, key } = await api('auth/config');
    client ??= createClient(url, key, { auth: { detectSessionInUrl: false } });
  }
  return client.auth;
}

const apiBase = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = body ? { 'Content-Type': 'application/json' } : {};
  const isPublic = path === 'auth/config' || path === 'pickup-instructions' || path.startsWith('tracking/');
  if (!isPublic) {
    const auth = await getAuth();
    const { data } = await auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  let response;
  try {
    response = await fetch(`${apiBase}/api/${path}`, {
      method,
      signal,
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
    error.errors = data.errors;
    if (response.status === 401 && !isPublic) {
      window.dispatchEvent(new CustomEvent('session-expired', { detail: error.message }));
    }
    throw error;
  }
  return data;
}
