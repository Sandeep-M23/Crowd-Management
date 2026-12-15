'use client';

import { useQuery } from '@tanstack/react-query';
import { handleSites } from '@/utils/apis/sites';
import { QUERY_KEYS } from '@/utils/constants/others/queryKeys';

// The site list almost never changes, so it is kept for the whole session
export const useSites = () =>
  useQuery({
    queryKey: QUERY_KEYS.sites,
    queryFn: ({ signal }) => handleSites({ signal }),
    staleTime: Infinity,
  });
