'use client';

import { useQuery } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { TAlertsContext } from '@/@types/context/alerts-context.types';
import type { TAlertItem } from '@/@types/pages/overview.types';
import { useSite } from '@/context/site';
import { entriesQuery } from '@/hooks/queries/useEntries';
import { useSocket } from '@/hooks/useSocket';
import { PAGE_SIZE } from '@/utils/constants/others/config';
import { todayDate } from '@/utils/helpers/others/date';
import { parseAlert, parseLiveOccupancy } from '@/utils/helpers/others/socket';

const AlertsContext = createContext<TAlertsContext | null>(null);

const MAX_ALERTS = 50;

export const AlertsProvider = ({ children }: TChildren) => {
  const { site } = useSite();
  const [liveAlerts, setLiveAlerts] = useState<TAlertItem[]>([]);
  const [liveOccupancy, setLiveOccupancy] = useState<number | null>(null);
  const [open, setOpenState] = useState(false);
  const [unread, setUnread] = useState(false);
  const siteIdRef = useRef<string | null>(null);

  siteIdRef.current = site?.siteId ?? null;

  // Recent entries fill the drawer before the first socket event. They are only needed once the drawer is opened,
  // and the page size matches the entries table, so both use the same cache entry
  const { data, isLoading } = useQuery({
    ...entriesQuery({ site, date: todayDate(site?.timezone ?? 'UTC'), page: 1, pageSize: PAGE_SIZE }),
    enabled: Boolean(site) && open,
  });

  const seeded = useMemo<TAlertItem[]>(
    () =>
      (data?.records ?? []).map((r) => ({
        id: `${r.personId}-${r.entryUtc}`,
        at: r.entryUtc,
        title: `${r.personName} Entered`,
        zone: r.zoneName ?? 'Unknown zone',
        severity: r.severity === 'high' || r.severity === 'medium' ? r.severity : 'low',
      })),
    [data],
  );

  const alerts = useMemo(() => {
    const liveIds = new Set(liveAlerts.map((a) => a.id));
    return [...liveAlerts, ...seeded.filter((a) => !liveIds.has(a.id))].slice(0, MAX_ALERTS);
  }, [liveAlerts, seeded]);

  // Live state belongs to one site, so switching site starts it over
  useEffect(() => {
    setLiveAlerts([]);
    setLiveOccupancy(null);
  }, [site?.siteId]);

  const onAlert = useCallback((payload: unknown) => {
    const alert = parseAlert(payload);
    if (!alert) return;
    if (alert.siteId && siteIdRef.current && alert.siteId !== siteIdRef.current) return;

    setLiveAlerts((prev) => [alert, ...prev].slice(0, MAX_ALERTS));
    setUnread(true);
  }, []);

  const onLiveOccupancy = useCallback((payload: unknown) => {
    const parsed = parseLiveOccupancy(payload);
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
    () => ({ alerts, loading: isLoading, unread, open, setOpen, liveOccupancy }),
    [alerts, isLoading, unread, open, setOpen, liveOccupancy],
  );

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
};

export const useAlerts = () => {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error('useAlerts must be used inside AlertsProvider');
  return ctx;
};
