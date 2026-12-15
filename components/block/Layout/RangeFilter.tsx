'use client';

import { DateRangeSelect } from '@/components/shared/DateRangeSelect';
import { useSite } from '@/context/site';
import { todayDate } from '@/utils/helpers/others/date';

// Day picker bound to the selected site, shared by the overview and entries pages
export const RangeFilter = () => {
  const { site, range, setRange } = useSite();

  return <DateRangeSelect value={range} onChange={setRange} max={todayDate(site?.timezone ?? 'UTC')} />;
};
