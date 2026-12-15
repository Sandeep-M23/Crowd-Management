// One place for every cache key, so invalidation and prefetching use the exact same shape
export const QUERY_KEYS = {
  sites: ['sites'] as const,
  analytics: (name: string, siteId: string | undefined, date: string, matchToday = false) =>
    ['analytics', name, siteId, date, matchToday] as const,
  entries: (siteId: string | undefined, date: string, page: number, pageSize: number) =>
    ['entries', siteId, date, page, pageSize] as const,
};
