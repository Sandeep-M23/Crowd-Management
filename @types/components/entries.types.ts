import type { TEntryRecord } from '@/@types/pages/entries.types';

export type TEntriesTable = {
  records: TEntryRecord[];
  timezone: string;
  loading: boolean;
  error: boolean;
  // True while the previous page is still shown and the next one loads
  refreshing: boolean;
  onRetry: () => void;
  rows: number;
};
