import type { TRangePayload } from '@/@types/api/analytics.types';
import type { TSite } from '@/@types/api/sites.types';

export type TDayQuery = {
  site: TSite | null;
  // The day as YYYY-MM-DD in the site's timezone
  date: string;
  // For the "same time yesterday" side of a comparison
  matchToday?: boolean;
};

export type TFetcher<T> = (args: { payload: TRangePayload; signal?: AbortSignal }) => Promise<T>;

export type TEntriesQuery = {
  site: TSite | null;
  date: string;
  page: number;
  pageSize: number;
};
