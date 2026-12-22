'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    if (!path) return;
    setError('');
    api(path).then(setData).catch((e) => { setError(e.message); setData((d) => d ?? []); });
  }, [path]);
  useEffect(() => { setData(null); load(); }, [load]);
  return { data, loading: data === null, error, reload: load, setData };
}
