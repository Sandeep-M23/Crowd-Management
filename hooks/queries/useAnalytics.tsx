'use client';

import { useQuery } from '@tanstack/react-query';
import {
  handleDemographics,
  handleDwell,
  handleFootfall,
  handleOccupancy,
} from '@/utils/apis/analytics';
import { REFRESH_MS } from '@/utils/constants/others/config';
import { QUERY_KEYS } from '@/utils/constants/others/queryKeys';
import { getDayWindow, isLiveDay } from '@/utils/helpers/others/date';
import type { TDayQuery, TFetcher } from '@/@types/hooks/queries.types';

// The key holds the day, not timestamps, so the cache hits. The window is worked out when the request runs.
// A finished day never changes and is kept forever; a live day refreshes every minute while the tab is visible.
const useDayQuery = <T,>(name: string, fetcher: TFetcher<T>, { site, date, matchToday = false }: TDayQuery) => {
  const live = site ? isLiveDay(date, site.timezone, matchToday) : false;

  return useQuery({
    queryKey: QUERY_KEYS.analytics(name, site?.siteId, date, matchToday),
    queryFn: ({ signal }) =>
      fetcher({
        payload: { siteId: site!.siteId, ...getDayWindow(date, site!.timezone, matchToday) },
        signal,
      }),
    enabled: Boolean(site),
    staleTime: live ? 30_000 : Infinity,
    refetchInterval: live ? REFRESH_MS : false,
  });
};

export const useFootfall = (query: TDayQuery) => useDayQuery('footfall', handleFootfall, query);
export const useDwell = (query: TDayQuery) => useDayQuery('dwell', handleDwell, query);
export const useOccupancy = (query: TDayQuery) => useDayQuery('occupancy', handleOccupancy, query);
export const useDemographics = (query: TDayQuery) =>
  useDayQuery('demographics', handleDemographics, query);
