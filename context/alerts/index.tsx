'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { TAlertsContext } from '@/@types/context/alerts-context.types';
import type { TAlertItem } from '@/@types/pages/overview.types';
import { useSocket } from '@/hooks/useSocket';
import { useSite } from '@/context/site';
import { handleEntries } from '@/utils/apis/analytics';
import { getRange } from '@/utils/helpers/others/date';
import { parseAlert, parseLiveOccupancy } from '@/utils/helpers/others/socket';

const AlertsContext = createContext<TAlertsContext | null>(null);

const MAX_ALERTS = 50;

export const AlertsProvider = ({ children }: TChildren) => {
  const { site } = useSite();
  const [alerts, setAlerts] = useState<TAlertItem[]>([]);
  const [liveOccupancy, setLiveOccupancy] = useState<number | null>(null);
  const [open, setOpenState] = useState(false);
  const [unread, setUnread] = useState(false);
  const siteIdRef = useRef<string | null>(null);

  siteIdRef.current = site?.siteId ?? null;

  // Recent entries seed the drawer so it is not empty before the first socket event
  useEffect(() => {
    if (!site) return;
    let active = true;
    setAlerts([]);
    setLiveOccupancy(null);

    const seed = async () => {
      const { current } = getRange('today', site.timezone);
      const result = await handleEntries({
        payload: { siteId: site.siteId, ...current, pageNumber: 1, pageSize: 15 },
      });
      if (!active || result?.status !== 200) return;

      const items: TAlertItem[] = result.data.records.map((r) => ({
        id: `${r.personId}-${r.entryUtc}`,
        at: r.entryUtc,
        title: `${r.personName} Entered`,
        zone: r.zoneName ?? 'Unknown zone',
        severity: r.severity === 'high' || r.severity === 'medium' ? r.severity : 'low',
      }));
      setAlerts((prev) => (prev.length ? prev : items));
    };

    seed();
    return () => {
      active = false;
    };
  }, [site]);

  const onAlert = useCallback((data: unknown) => {
    const alert = parseAlert(data);
    if (!alert) return;
    if (alert.siteId && siteIdRef.current && alert.siteId !== siteIdRef.current) return;

    setAlerts((prev) => [alert, ...prev].slice(0, MAX_ALERTS));
    setUnread(true);
  }, []);

  const onLiveOccupancy = useCallback((data: unknown) => {
    const parsed = parseLiveOccupancy(data);
    if (!parsed) return;
    if (parsed.siteId && siteIdRef.current && parsed.siteId !== siteIdRef.current) return;

    setLiveOccupancy(parsed.value);
  }, []);

  useSocket({ enabled: Boolean(site), onAlert, onLiveOccupancy });

  const setOpen = useCallback((value: boolean) => {
    setOpenState(value);
    if (value) setUnread(false);
  }, []);

  const value = useMemo(
    () => ({ alerts, unread, open, setOpen, liveOccupancy }),
    [alerts, unread, open, setOpen, liveOccupancy],
  );

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
};

export const useAlerts = () => {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error('useAlerts must be used inside AlertsProvider');
  return ctx;
};
