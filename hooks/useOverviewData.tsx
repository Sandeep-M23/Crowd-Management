'use client';

import { useMemo } from 'react';
import type { TDayAxis, TLoad, TStat, TSummary } from '@/@types/pages/overview.types';
import {
  useDemographics,
  useDwell,
  useFootfall,
  useOccupancy,
} from '@/hooks/queries/useAnalytics';
import { useSite } from '@/context/site';
import {
  formatHour,
  getDayWindow,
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

  return { value, change: percentChange(value.data, previous.data) };
};

// The latest occupancy bucket is the live figure
const lastBucket = (data?: { buckets: { avg: number }[] }) => data?.buckets.at(-1)?.avg ?? 0;

// The selected site and day that every overview section reads from
export const useOverviewDay = () => {
  const { site, range } = useSite();
  const tz = site?.timezone ?? 'UTC';
  const date = resolveDate(range, tz);

  return {
    site,
    tz,
    date,
    prevDate: shiftDate(date, -1),
    isToday: date === todayDate(tz),
  };
};

// Summary cards: each figure is its own cached query, so each one renders as soon as it arrives
export const useSummary = () => {
  const { site, date, prevDate, isToday } = useOverviewDay();

  // When viewing today, the comparison runs up to the same time of day yesterday
  const occ = useOccupancy({ site, date });
  const occPrev = useOccupancy({ site, date: prevDate, matchToday: isToday });
  const foot = useFootfall({ site, date });
  const footPrev = useFootfall({ site, date: prevDate, matchToday: isToday });
  const dwell = useDwell({ site, date });
  const dwellPrev = useDwell({ site, date: prevDate, matchToday: isToday });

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

  return { summary, isToday };
};

// Occupancy chart series. It shares its query with the summary cards, so the request is made once
export const useOccupancySeries = () => {
  const { site, date, isToday } = useOverviewDay();
  const { data, isError } = useOccupancy({ site, date });

  const series = useMemo(
    () =>
      toLoad(data, isError, (d) =>
        d.buckets.map((b) => ({ ts: b.utc, value: b.avg })),
      ),
    [data, isError],
  );

  return { series, isToday };
};

// Male and female series, labelled by hour; the donut and the line chart share one query
export const useDemographicsSeries = () => {
  const { site, tz, date } = useOverviewDay();
  const { data, isError } = useDemographics({ site, date });

  return useMemo(
    () =>
      toLoad(data, isError, (d) =>
        d.buckets.map((b) => ({
          label: formatHour(b.utc, tz),
          male: b.male,
          female: b.female,
        })),
      ),
    [data, isError, tz],
  );
};

const HOUR = 60 * 60 * 1000;

// A fixed 0:00 to 24:00 axis for the occupancy chart, with a label every two hours.
// Today's data stops at the current hour, which leaves the empty space on the right that the rest of the day fills.
export const useDayAxis = (): TDayAxis => {
  const { tz, date } = useOverviewDay();

  return useMemo(() => {
    const { fromUtc } = getDayWindow(date, tz);

    return {
      tz,
      domain: [fromUtc, fromUtc + 24 * HOUR],
      ticks: Array.from({ length: 12 }, (_, i) => fromUtc + i * 2 * HOUR),
    };
  }, [tz, date]);
};
