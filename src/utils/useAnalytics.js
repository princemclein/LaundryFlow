import { useEffect, useState } from 'react';
import { api } from './api';

export const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format;
const timestamp = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short',
});
export const manilaTime = (value) => timestamp.format(new Date(value));

export function useAnalytics(path) {
  const [result, setResult] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api(path, { signal })
      .then((data) => { if (!signal.aborted) setResult({ path, data }); })
      .catch((err) => { if (!signal.aborted) setResult({ path, error: err.message }); });
    return () => controller.abort();
  }, [path]);
  return result.path === path ? result : {};
}
