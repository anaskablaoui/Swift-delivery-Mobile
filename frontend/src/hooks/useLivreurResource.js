import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function errorMessage(error) {
  const msg = error.response?.data?.message || error.response?.data?.error || error.response?.data?.erreur || error.message;
  return typeof msg === 'string' ? msg : 'Une erreur est survenue.';
}

// fetcher doit être stable (useCallback). Annule les requêtes au départ de l’écran.
export default function useLivreurResource(fetcher, delay = 0) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setRevision(n => n + 1);
  }, []);

  useFocusEffect(useCallback(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const timer = setTimeout(async () => {
      try {
        const result = await fetcher(controller.signal);
        if (active) setData(result);
      } catch (err) {
        if (active) {
          setData(null);
          setError(errorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }, delay);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetcher, delay, revision]));

  return { data, setData, loading, error, refresh };
}
