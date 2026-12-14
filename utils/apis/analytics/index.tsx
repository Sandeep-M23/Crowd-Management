import type {
  TDemographicsResponse,
  TDwellResponse,
  TEntriesPayload,
  TEntriesResponse,
  TFootfallResponse,
  TOccupancyResponse,
  TRangePayload,
} from '@/@types/api/analytics.types';
import { USE_MOCK } from '@/utils/constants/others/config';
import { handleError } from '@/utils/services/handleError';
import { http } from '@/utils/services/http';
import {
  mockDemographics,
  mockDwell,
  mockEntries,
  mockFootfall,
  mockOccupancy,
  mockResponse,
} from '@/utils/services/mock';

type TRangeCall = TLoadingProps & { payload: TRangePayload };
type TEntriesCall = TLoadingProps & { payload: TEntriesPayload };

export const handleFootfall = async ({ payload, setLoading }: TRangeCall) => {
  setLoading?.('footfall', true);

  try {
    if (USE_MOCK) return await mockResponse(mockFootfall(payload));
    return await http.post<TFootfallResponse>('/analytics/footfall', payload);
  } catch (error) {
    handleError(error, 'Could not load footfall');
  } finally {
    setLoading?.('footfall', false);
  }
};

export const handleDwell = async ({ payload, setLoading }: TRangeCall) => {
  setLoading?.('dwell', true);

  try {
    if (USE_MOCK) return await mockResponse(mockDwell(payload));
    return await http.post<TDwellResponse>('/analytics/dwell', payload);
  } catch (error) {
    handleError(error, 'Could not load dwell time');
  } finally {
    setLoading?.('dwell', false);
  }
};

export const handleOccupancy = async ({ payload, setLoading }: TRangeCall) => {
  setLoading?.('occupancy', true);

  try {
    if (USE_MOCK) return await mockResponse(mockOccupancy(payload));
    return await http.post<TOccupancyResponse>('/analytics/occupancy', payload);
  } catch (error) {
    handleError(error, 'Could not load occupancy');
  } finally {
    setLoading?.('occupancy', false);
  }
};

export const handleDemographics = async ({ payload, setLoading }: TRangeCall) => {
  setLoading?.('demographics', true);

  try {
    if (USE_MOCK) return await mockResponse(mockDemographics(payload));
    return await http.post<TDemographicsResponse>('/analytics/demographics', payload);
  } catch (error) {
    handleError(error, 'Could not load demographics');
  } finally {
    setLoading?.('demographics', false);
  }
};

export const handleEntries = async ({ payload, setLoading }: TEntriesCall) => {
  setLoading?.('entries', true);

  try {
    if (USE_MOCK) return await mockResponse(mockEntries(payload));
    return await http.post<TEntriesResponse>('/analytics/entry-exit', payload);
  } catch (error) {
    handleError(error, 'Could not load entries');
  } finally {
    setLoading?.('entries', false);
  }
};
