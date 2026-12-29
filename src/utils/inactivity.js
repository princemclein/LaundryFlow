const key = 'laundryflow-last-activity';
const minute = 60_000;
export const idleTimeout = 30 * minute;

// A background token refresh is not user activity. Only send a heartbeat on input.
export function watchActivity({ expire, heartbeat }) {
  let last = Number(sessionStorage.getItem(key)) || Date.now();
  let synced = Date.now();
  let timer;
  let ended = false;
  const events = ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove'];

  function check() {
    if (ended) return;
    clearTimeout(timer);
    const remaining = last + idleTimeout - Date.now();
    if (remaining <= 0) {
      ended = true;
      sessionStorage.removeItem(key);
      expire();
      return;
    }
    timer = setTimeout(check, remaining);
  }
  function activity() {
    const now = Date.now();
    if (ended || now - last < 1000) return;
    if (now - last >= idleTimeout) return check();
    last = now;
    sessionStorage.setItem(key, String(last));
    if (now - synced >= 5 * minute) {
      synced = now;
      heartbeat();
    }
  }

  sessionStorage.setItem(key, String(last));
  check();
  for (const event of events) window.addEventListener(event, activity, { passive: true, capture: true });
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  return () => {
    clearTimeout(timer);
    for (const event of events) window.removeEventListener(event, activity, true);
    document.removeEventListener('visibilitychange', check);
    window.removeEventListener('pageshow', check);
  };
}

export function clearActivity() {
  sessionStorage.removeItem(key);
}
