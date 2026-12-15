import type {
  TDemographicsResponse,
  TDwellResponse,
  TEntriesPayload,
  TEntriesResponse,
  TFootfallResponse,
  TOccupancyResponse,
  TRangePayload,
} from '@/@types/api/analytics.types';
import { postData } from '@/utils/services';

type TRangeCall = TCallOptions & { payload: TRangePayload };
type TEntriesCall = TCallOptions & { payload: TEntriesPayload };

// The signal lets TanStack Query cancel a request that is no longer needed
export const handleFootfall = ({ payload, signal }: TRangeCall) =>
  postData<TFootfallResponse>('/analytics/footfall', payload, { signal });

export const handleDwell = ({ payload, signal }: TRangeCall) =>
  postData<TDwellResponse>('/analytics/dwell', payload, { signal });

export const handleOccupancy = ({ payload, signal }: TRangeCall) =>
  postData<TOccupancyResponse>('/analytics/occupancy', payload, { signal });

export const handleDemographics = ({ payload, signal }: TRangeCall) =>
  postData<TDemographicsResponse>('/analytics/demographics', payload, { signal });

export const handleEntries = ({ payload, signal }: TEntriesCall) =>
  postData<TEntriesResponse>('/analytics/entry-exit', payload, { signal });
