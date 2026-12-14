'use client';

import { useCallback, useState } from 'react';

// Loading flags keyed by action name, e.g. loading.footfall
export const useLoading = () => {
  const [loading, setState] = useState<Record<string, boolean>>({});

  const setLoading: TSetActionLoading = useCallback((action, value) => {
    setState((prev) => (prev[action] === value ? prev : { ...prev, [action]: value }));
  }, []);

  return { loading, setLoading };
};
