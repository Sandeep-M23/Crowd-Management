import type { TStat } from '@/@types/pages/overview.types';

// Position that recharts hands to a custom reference line label
export type TLiveLabel = {
  viewBox?: { x: number; y: number };
};

export type TStatBlock = {
  label: string;
  stat: TStat;
  format: (value: number) => string;
  against: string;
  override?: number | null;
};

export type TChange = {
  change: TStat['change'];
  against: string;
};
