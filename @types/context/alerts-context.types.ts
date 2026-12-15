import type { TAlertItem } from '@/@types/pages/overview.types';

export type TAlertsContext = {
  alerts: TAlertItem[];
  // True while the history is loading for the first time after the drawer opens
  loading: boolean;
  unread: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  liveOccupancy: number | null;
};
