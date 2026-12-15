'use client';

import { keepPreviousData, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { TSite } from '@/@types/api/sites.types';
import { handleEntries } from '@/utils/apis/analytics';
import { REFRESH_MS } from '@/utils/constants/others/config';
import { QUERY_KEYS } from '@/utils/constants/others/queryKeys';
import { getDayWindow, isLiveDay } from '@/utils/helpers/others/date';

type TEntriesQuery = {
  site: TSite | null;
  date: string;
  page: number;
  pageSize: number;
};

// Shared by the hook and by prefetching, so both use the exact same key and request
export const entriesQuery = ({ site, date, page, pageSize }: TEntriesQuery) => {
  const live = site ? isLiveDay(date, site.timezone) : false;

  return queryOptions({
    queryKey: QUERY_KEYS.entries(site?.siteId, date, page, pageSize),
    queryFn: ({ signal }) =>
      handleEntries({
        payload: {
          siteId: site!.siteId,
          ...getDayWindow(date, site!.timezone),
          pageNumber: page,
          pageSize,
        },
        signal,
      }),
    enabled: Boolean(site),
    staleTime: live ? 30_000 : Infinity,
    refetchInterval: live ? REFRESH_MS : false,
  });
};

export const useEntries = (params: TEntriesQuery) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    ...entriesQuery(params),
    // The previous page stays on screen while the next one loads, so the table never flashes empty
    placeholderData: keepPreviousData,
  });

  // Warm the next page so that clicking "next" is instant
  const totalPages = query.data?.totalPages ?? 0;
  const { site, date, page, pageSize } = params;
  useEffect(() => {
    if (page < totalPages) {
      queryClient.prefetchQuery(entriesQuery({ site, date, page: page + 1, pageSize }));
    }
  }, [queryClient, site, date, page, pageSize, totalPages]);

  return query;
};
