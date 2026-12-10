import { useCallback, useEffect, useState } from 'react';
import { request } from '../utils/request';

// Loads admin-managed content for one app page, e.g. usePage('terms')
export default function usePage(key) {
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setPage(await request(`/pages/${key}`));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return { page, error, loading: !page && !error, refreshing, refresh };
}
