import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../api/client';

interface FetchState<T> {
  data: T | undefined;
  loading: boolean;
  error: string | undefined;
}

export function useTrafficData<T>(path: string) {
  const [state, setState] = useState<FetchState<T>>({
    data: undefined,
    loading: true,
    error: undefined,
  });

  const fetchData = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: undefined }));
    try {
      const result = await apiClient.get<{ data: T }>(path);
      setState({ data: result.data, loading: false, error: undefined });
    } catch (err) {
      setState({
        data: undefined,
        loading: false,
        error: err instanceof Error ? err.message : 'Something went wrong',
      });
    }
  }, [path]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}
