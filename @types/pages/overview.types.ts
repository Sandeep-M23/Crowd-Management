import type { TSeverity } from '@/@types/api/sites.types';

// 'today', 'yesterday' or a specific day as YYYY-MM-DD
export type TDateRangeKey = string;

export type TAlertItem = {
  id: string;
  at: number;
  title: string;
  zone: string;
  severity: TSeverity;
};

// Each overview section loads on its own, so every value has its own state
export type TLoad<T> = { state: 'loading' } | { state: 'error' } | { state: 'ok'; data: T };

export type TStat = {
  value: TLoad<number>;
  // Percentage against the previous day; null while that comparison loads
  change: number | null;
};

export type TSummary = {
  liveOccupancy: TStat;
  footfall: TStat;
  avgDwell: TStat;
};

export type TTrendPoint = { ts: number; value: number };
export type TDemographicsPoint = { label: string; male: number; female: number };

// Time axis covering a whole day, so a chart for today keeps room for the hours still to come
export type TDayAxis = {
  tz: string;
  domain: [number, number];
  ticks: number[];
};
