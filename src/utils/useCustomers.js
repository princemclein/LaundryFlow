import { useEffect, useState } from 'react';
import { api } from './api';

const date = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeZone: 'Asia/Manila' });
const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });

export const customerDate = (value) => date.format(new Date(value));
export const customerAmount = (value) => currency.format(value);

export function useCustomers({ id, selection = false } = {}) {
  const invalid = id != null && !/^[1-9]\d*$/.test(id);
  const [data, setData] = useState(null);
  const [error, setError] = useState(invalid ? 'Invalid customer ID.' : '');
  const path = id != null ? `customers/${id}` : selection ? 'customers?selection=true' : 'customers';

  useEffect(() => {
    if (invalid || id === null) return;
    const controller = new AbortController();
    const { signal } = controller;
    api(path, { signal })
      .then(setData)
      .catch((err) => { if (!signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [id, invalid, path]);

  return { data, setData, error, loading: id !== null && !data && !error };
}
