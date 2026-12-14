import type { TAlertItem } from '@/@types/pages/overview.types';

export type TAlertsContext = {
  alerts: TAlertItem[];
  unread: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  liveOccupancy: number | null;
};
