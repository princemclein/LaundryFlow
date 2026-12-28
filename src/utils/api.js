const apiBase = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

export async function api(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${apiBase}/api/${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : {},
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
    throw error;
  }
  return data;
}
