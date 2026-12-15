import type { TEntryRecord } from '@/@types/pages/entries.types';

export type TRangePayload = {
  siteId: string;
  fromUtc: number;
  toUtc: number;
};

export type TEntriesPayload = TRangePayload & {
  pageNumber: number;
  pageSize: number;
};

export type TFootfallResponse = { footfall: number };
export type TDwellResponse = { avgDwellMinutes: number; dwellRecords: number };

export type TOccupancyBucket = { utc: number; local?: string; avg: number };
export type TOccupancyResponse = { buckets: TOccupancyBucket[] };

export type TDemographicsBucket = { utc: number; local?: string; male: number; female: number };
export type TDemographicsResponse = { buckets: TDemographicsBucket[] };

export type TEntriesResponse = {
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: TEntryRecord[];
};

// Arguments of the analytics API functions; the signal lets a request be cancelled
export type TRangeCall = TCallOptions & { payload: TRangePayload };
export type TEntriesCall = TCallOptions & { payload: TEntriesPayload };
