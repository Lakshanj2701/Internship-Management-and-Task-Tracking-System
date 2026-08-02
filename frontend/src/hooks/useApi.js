import { useCallback, useEffect, useState } from 'react';
import { extractError } from '../utils/errorHandler';

/**
 * Runs `apiFn` on mount and whenever `deps` change, exposing
 * { data, loading, error, refetch, setData } so pages get consistent
 * loading/error/empty handling without repeating boilerplate.
 */
export function useApi(apiFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    return apiFn()
      .then((result) => {
        setData(result);
        return result;
      })
      .catch((err) => {
        setError(extractError(err).message);
        throw err;
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    refetch().catch(() => {});
  }, [refetch]);

  return { data, loading, error, refetch, setData };
}
