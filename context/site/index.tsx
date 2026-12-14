'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Cookies from 'js-cookie';
import type { TSite } from '@/@types/api/sites.types';
import type { TSiteContext } from '@/@types/context/site-context.types';
import type { TDateRangeKey } from '@/@types/pages/overview.types';
import { handleSites } from '@/utils/apis/sites';
import { COOKIES } from '@/utils/constants/others/cookies';

const SiteContext = createContext<TSiteContext | null>(null);

export const SiteProvider = ({ children }: TChildren) => {
  const [sites, setSites] = useState<TSite[]>([]);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<TDateRangeKey>('today');

  useEffect(() => {
    let active = true;

    const load = async () => {
      const result = await handleSites();
      if (!active) return;

      if (result?.status === 200) {
        setSites(result.data);
        // Keep the remembered site if it still exists, otherwise take the first one
        const saved = Cookies.get(COOKIES.SITE_ID);
        const initial = result.data.find((s) => s.siteId === saved) ?? result.data[0];
        setSiteId(initial?.siteId ?? null);
      }
      setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const selectSite = useCallback((id: string) => {
    setSiteId(id);
    Cookies.set(COOKIES.SITE_ID, id, { sameSite: 'strict' });
  }, []);

  const site = useMemo(() => sites.find((s) => s.siteId === siteId) ?? null, [sites, siteId]);

  const value = useMemo(
    () => ({ sites, site, loading, selectSite, range, setRange }),
    [sites, site, loading, selectSite, range],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
};

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
};
