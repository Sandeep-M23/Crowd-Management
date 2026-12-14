import type { TSite } from '@/@types/api/sites.types';
import type { TDateRangeKey } from '@/@types/pages/overview.types';

export type TSiteContext = {
  sites: TSite[];
  site: TSite | null;
  loading: boolean;
  selectSite: (siteId: string) => void;
  range: TDateRangeKey;
  setRange: (range: TDateRangeKey) => void;
};
