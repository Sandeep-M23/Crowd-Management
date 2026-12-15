'use client';

import { useMemo } from 'react';
import type { TSite } from '@/@types/api/sites.types';
import type {
  TDateRangeKey,
  TLoad,
  TStat,
  TSummary,
} from '@/@types/pages/overview.types';
import {
  useDemographics,
  useDwell,
  useFootfall,
  useOccupancy,
} from '@/hooks/queries/useAnalytics';
import {
  formatHour,
  percentChange,
  resolveDate,
  shiftDate,
  todayDate,
} from '@/utils/helpers/others/date';

// Maps a query's state to the loading / error / ok shape the sections render
const toLoad = <R, T>(
  data: R | undefined,
  isError: boolean,
  pick: (data: R) => T,
): TLoad<T> => {
  if (data !== undefined) return { state: 'ok', data: pick(data) };
  return isError ? { state: 'error' } : { state: 'loading' };
};

const stat = (value: TLoad<number>, previous: TLoad<number>): TStat => {
  if (value.state !== 'ok' || previous.state !== 'ok') return { value, change: null };

  // A percentage against zero says nothing, so the card shows that there is no baseline
  return {
    value,
    change: previous.data === 0 ? 'none' : percentChange(value.data, previous.data),
  };
};

// Every figure is its own cached query, so each one renders as soon as it arrives
export const useOverviewData = (site: TSite | null, range: TDateRangeKey) => {
  const tz = site?.timezone ?? 'UTC';
  const date = resolveDate(range, tz);
  const prevDate = shiftDate(date, -1);
  // When viewing today, the comparison runs up to the same time of day yesterday
  const matchToday = date === todayDate(tz);

  const occ = useOccupancy({ site, date });
  const occPrev = useOccupancy({ site, date: prevDate, matchToday });
  const foot = useFootfall({ site, date });
  const footPrev = useFootfall({ site, date: prevDate, matchToday });
  const dwell = useDwell({ site, date });
  const dwellPrev = useDwell({ site, date: prevDate, matchToday });
  const demo = useDemographics({ site, date });

  const occupancy = useMemo(
    () =>
      toLoad(occ.data, occ.isError, (d) =>
        d.buckets.map((b) => ({ label: formatHour(b.utc, tz), value: b.avg })),
      ),
    [occ.data, occ.isError, tz],
  );

  const demographics = useMemo(
    () =>
      toLoad(demo.data, demo.isError, (d) =>
        d.buckets.map((b) => ({
          label: formatHour(b.utc, tz),
          male: b.male,
          female: b.female,
        })),
      ),
    [demo.data, demo.isError, tz],
  );

  // The latest occupancy bucket is the live figure
  const lastBucket = (data?: { buckets: { avg: number }[] }) => data?.buckets.at(-1)?.avg ?? 0;

  const summary: TSummary = {
    liveOccupancy: stat(
      toLoad(occ.data, occ.isError, lastBucket),
      toLoad(occPrev.data, occPrev.isError, lastBucket),
    ),
    footfall: stat(
      toLoad(foot.data, foot.isError, (d) => d.footfall),
      toLoad(footPrev.data, footPrev.isError, (d) => d.footfall),
    ),
    avgDwell: stat(
      toLoad(dwell.data, dwell.isError, (d) => d.avgDwellMinutes),
      toLoad(dwellPrev.data, dwellPrev.isError, (d) => d.avgDwellMinutes),
    ),
  };

  return { summary, occupancy, demographics };
};
