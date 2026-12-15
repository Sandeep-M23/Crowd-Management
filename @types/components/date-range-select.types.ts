import type { TDateRangeKey } from '@/@types/pages/overview.types';

export type TDateRangeSelect = {
  value: TDateRangeKey;
  onChange: (value: TDateRangeKey) => void;
  // Latest day that can be picked, as YYYY-MM-DD
  max: string;
};
