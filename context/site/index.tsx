'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Cookies from 'js-cookie';
import type { TSiteContext } from '@/@types/context/site-context.types';
import type { TDateRangeKey } from '@/@types/pages/overview.types';
import { useSites } from '@/hooks/queries/useSites';
import { COOKIES } from '@/utils/constants/others/cookies';

const SiteContext = createContext<TSiteContext | null>(null);

export const SiteProvider = ({ children }: TChildren) => {
  const { data: sites = [], isPending } = useSites();
  const [selectedId, setSelectedId] = useState<string | null>(
    () => Cookies.get(COOKIES.SITE_ID) ?? null,
  );
  const [range, setRange] = useState<TDateRangeKey>('today');

  const selectSite = useCallback((id: string) => {
    setSelectedId(id);
    Cookies.set(COOKIES.SITE_ID, id, { sameSite: 'strict' });
  }, []);

  // Keep the remembered site if it still exists, otherwise fall back to the first one
  const site = useMemo(
    () => sites.find((s) => s.siteId === selectedId) ?? sites[0] ?? null,
    [sites, selectedId],
  );

  const value = useMemo(
    () => ({ sites, site, loading: isPending, selectSite, range, setRange }),
    [sites, site, isPending, selectSite, range],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
};

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
};
