'use client';

import { useCallback, useEffect, useState } from 'react';
import type { TSite } from '@/@types/api/sites.types';
import type {
  TDateRangeKey,
  TDemographicsPoint,
  TSummary,
  TTrendPoint,
} from '@/@types/pages/overview.types';
import {
  handleDemographics,
  handleDwell,
  handleFootfall,
  handleOccupancy,
} from '@/utils/apis/analytics';
import { REFRESH_MS } from '@/utils/constants/others/config';
import { formatHour, getRange, percentChange } from '@/utils/helpers/others/date';

type TOverviewData = {
  summary: TSummary | null;
  occupancy: TTrendPoint[];
  demographics: TDemographicsPoint[];
  loading: boolean;
};

const EMPTY: TOverviewData = { summary: null, occupancy: [], demographics: [], loading: true };

// Loads the overview figures for a site and range, then refreshes quietly every minute
export const useOverviewData = (site: TSite | null, range: TDateRangeKey) => {
  const [data, setData] = useState<TOverviewData>(EMPTY);

  const load = useCallback(async () => {
    if (!site) return;
    const { current, previous } = getRange(range, site.timezone);
    const payload = (r: { fromUtc: number; toUtc: number }) => ({ siteId: site.siteId, ...r });

    const [ff, ffPrev, dwell, dwellPrev, occ, occPrev, demo] = await Promise.all([
      handleFootfall({ payload: payload(current) }),
      handleFootfall({ payload: payload(previous) }),
      handleDwell({ payload: payload(current) }),
      handleDwell({ payload: payload(previous) }),
      handleOccupancy({ payload: payload(current) }),
      handleOccupancy({ payload: payload(previous) }),
      handleDemographics({ payload: payload(current) }),
    ]);

    const occBuckets = occ?.status === 200 ? occ.data.buckets : [];
    const occPrevBuckets = occPrev?.status === 200 ? occPrev.data.buckets : [];
    const live = occBuckets.at(-1)?.avg ?? 0;
    const livePrev = occPrevBuckets.at(-1)?.avg ?? 0;
    const foot = ff?.data.footfall ?? 0;
    const avgDwell = dwell?.data.avgDwellMinutes ?? 0;

    setData({
      loading: false,
      summary: {
        liveOccupancy: live,
        liveOccupancyChange: percentChange(live, livePrev),
        footfall: foot,
        footfallChange: percentChange(foot, ffPrev?.data.footfall ?? 0),
        avgDwellMinutes: avgDwell,
        avgDwellChange: percentChange(avgDwell, dwellPrev?.data.avgDwellMinutes ?? 0),
      },
      occupancy: occBuckets.map((b) => ({ label: formatHour(b.utc, site.timezone), value: b.avg })),
      demographics:
        demo?.status === 200
          ? demo.data.buckets.map((b) => ({
              label: formatHour(b.utc, site.timezone),
              male: b.male,
              female: b.female,
            }))
          : [],
    });
  }, [site, range]);

  useEffect(() => {
    setData(EMPTY);
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  return data;
};
