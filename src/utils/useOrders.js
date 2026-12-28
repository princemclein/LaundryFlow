import { useEffect, useState } from 'react';
import { api } from './api';

export function useOrders(number, tracking = false) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const path = number === undefined ? 'orders'
    : `${tracking ? 'tracking' : 'orders'}/${encodeURIComponent(number)}`;

  useEffect(() => {
    if (tracking && !number) return;
    const controller = new AbortController();
    const { signal } = controller;
    api(path, { signal }).then(setData).catch((err) => {
      if (!signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [number, tracking, path]);

  async function save(action, body) {
    setSaving(true);
    try {
      const updated = await api(`${path}/${action}`, {
        method: action === 'status' ? 'PATCH' : 'POST',
        body: { ...body, previousStatus: data.orderStatus, balance: data.outstandingBalance },
      });
      setData(updated);
    } finally {
      setSaving(false);
    }
  }

  return { order: data, orders: data?.orders ?? [], loading: !data && !error, error, saving, save };
}
