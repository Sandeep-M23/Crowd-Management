'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TSite } from '@/@types/api/sites.types';
import type {
  TDateRangeKey,
  TDemographicsPoint,
  TLoad,
  TStat,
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

const LOADING = { state: 'loading' } as const;

type TResponse<T> = { status: number; data: T } | undefined;

const toLoad = <T, R>(res: TResponse<R>, pick: (data: R) => T): TLoad<T> =>
  res?.status === 200 ? { state: 'ok', data: pick(res.data) } : { state: 'error' };

const stat = (value: TLoad<number>, previous: TLoad<number>): TStat => ({
  value,
  change:
    value.state === 'ok' && previous.state === 'ok' ? percentChange(value.data, previous.data) : null,
});

// The API can take many seconds per call, so each figure loads and renders on its own
export const useOverviewData = (site: TSite | null, range: TDateRangeKey) => {
  const [occ, setOcc] = useState<TLoad<TTrendPoint[]>>(LOADING);
  const [occPrev, setOccPrev] = useState<TLoad<number>>(LOADING);
  const [foot, setFoot] = useState<TLoad<number>>(LOADING);
  const [footPrev, setFootPrev] = useState<TLoad<number>>(LOADING);
  const [dwell, setDwell] = useState<TLoad<number>>(LOADING);
  const [dwellPrev, setDwellPrev] = useState<TLoad<number>>(LOADING);
  const [demo, setDemo] = useState<TLoad<TDemographicsPoint[]>>(LOADING);

  // Ignores responses that belong to a site or day the user has already left
  const runId = useRef(0);
  const invalidate = useCallback(() => {
    runId.current += 1;
  }, []);

  const load = useCallback(
    (reset: boolean) => {
      if (!site) return;
      const id = ++runId.current;
      const { current, previous } = getRange(range, site.timezone);
      const payload = (r: { fromUtc: number; toUtc: number }) => ({ siteId: site.siteId, ...r });
      const fresh = () => id === runId.current;

      if (reset) {
        [setOcc, setOccPrev, setFoot, setFootPrev, setDwell, setDwellPrev, setDemo].forEach((set) =>
          set(LOADING as never),
        );
      }

      handleOccupancy({ payload: payload(current) }).then((res) => {
        if (!fresh()) return;
        setOcc(
          toLoad(res, (d) =>
            d.buckets.map((b) => ({ label: formatHour(b.utc, site.timezone), value: b.avg })),
          ),
        );
      });
      handleOccupancy({ payload: payload(previous) }).then((res) => {
        if (fresh()) setOccPrev(toLoad(res, (d) => d.buckets.at(-1)?.avg ?? 0));
      });

      handleFootfall({ payload: payload(current) }).then((res) => {
        if (fresh()) setFoot(toLoad(res, (d) => d.footfall));
      });
      handleFootfall({ payload: payload(previous) }).then((res) => {
        if (fresh()) setFootPrev(toLoad(res, (d) => d.footfall));
      });

      handleDwell({ payload: payload(current) }).then((res) => {
        if (fresh()) setDwell(toLoad(res, (d) => d.avgDwellMinutes));
      });
      handleDwell({ payload: payload(previous) }).then((res) => {
        if (fresh()) setDwellPrev(toLoad(res, (d) => d.avgDwellMinutes));
      });

      handleDemographics({ payload: payload(current) }).then((res) => {
        if (!fresh()) return;
        setDemo(
          toLoad(res, (d) =>
            d.buckets.map((b) => ({
              label: formatHour(b.utc, site.timezone),
              male: b.male,
              female: b.female,
            })),
          ),
        );
      });
    },
    [site, range],
  );

  // A new site or day starts from scratch; the minute refresh keeps what is on screen
  useEffect(() => {
    load(true);
    const timer = setInterval(() => load(false), REFRESH_MS);
    return () => {
      clearInterval(timer);
      invalidate();
    };
  }, [load, invalidate]);

  // The latest occupancy bucket is the live figure
  const live = useMemo<TLoad<number>>(
    () => (occ.state === 'ok' ? { state: 'ok', data: occ.data.at(-1)?.value ?? 0 } : occ),
    [occ],
  );

  const summary: TSummary = {
    liveOccupancy: stat(live, occPrev),
    footfall: stat(foot, footPrev),
    avgDwell: stat(dwell, dwellPrev),
  };

  return { summary, occupancy: occ, demographics: demo };
};
