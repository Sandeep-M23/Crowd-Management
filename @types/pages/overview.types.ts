import type { TSeverity } from '@/@types/api/sites.types';

export type TDateRangeKey = 'today' | 'yesterday';

export type TAlertItem = {
  id: string;
  at: number;
  title: string;
  zone: string;
  severity: TSeverity;
};

export type TSummary = {
  liveOccupancy: number;
  liveOccupancyChange: number;
  footfall: number;
  footfallChange: number;
  avgDwellMinutes: number;
  avgDwellChange: number;
};

export type TTrendPoint = { label: string; value: number };
export type TDemographicsPoint = { label: string; male: number; female: number };
