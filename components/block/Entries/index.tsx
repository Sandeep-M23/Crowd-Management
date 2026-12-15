'use client';

import { useState } from 'react';
import { DateRangeSelect } from '@/components/shared/DateRangeSelect';
import { Pagination } from '@/components/shared/Pagination';
import { useSite } from '@/context/site';
import { useEntries } from '@/hooks/queries/useEntries';
import { PAGE_SIZE } from '@/utils/constants/others/config';
import { resolveDate, todayDate } from '@/utils/helpers/others/date';
import { EntriesTable } from './Sections/EntriesTable';

export const Entries = () => {
  const { site, range, setRange } = useSite();
  const tz = site?.timezone ?? 'UTC';
  const date = resolveDate(range, tz);

  // The page is remembered together with the site and day it belongs to, so changing either starts again at page 1
  const scope = `${site?.siteId}|${date}`;
  const [paging, setPaging] = useState({ scope, page: 1 });
  const page = paging.scope === scope ? paging.page : 1;

  const { data, isPending, isError, isPlaceholderData, refetch } = useEntries({
    site,
    date,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className='flex flex-col gap-4'>
      {/* Page header */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-medium'>Crowd Entries</h2>
        <DateRangeSelect value={range} onChange={setRange} max={todayDate(tz)} />
      </div>

      <EntriesTable
        records={data?.records ?? []}
        timezone={tz}
        loading={isPending}
        error={isError && !data}
        refreshing={isPlaceholderData}
        onRetry={() => refetch()}
        rows={PAGE_SIZE}
      />

      <Pagination
        page={page}
        totalPages={Math.max(data?.totalPages ?? 1, 1)}
        onChange={(next) => setPaging({ scope, page: next })}
      />
    </div>
  );
};
