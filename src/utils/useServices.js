import { useEffect, useState } from 'react';
import { api } from './api';

export function useServices({ availableOnly = false } = {}) {
  const [services, setServices] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api(availableOnly ? 'services?available=true' : 'services', { signal })
      .then(setServices)
      .catch((error) => { if (!signal.aborted) setLoadError(error.message); });
    return () => controller.abort();
  }, [availableOnly]);

  return { services: services ?? [], setServices, loading: !services && !loadError, loadError };
}
