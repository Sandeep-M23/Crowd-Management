'use client';

import { useState } from 'react';
import { Pagination } from '@/components/shared/Pagination';
import { useSite } from '@/context/site';
import { useEntries } from '@/hooks/queries/useEntries';
import { PAGE_SIZE } from '@/utils/constants/others/config';
import { resolveDate } from '@/utils/helpers/others/date';
import { EntriesTable } from './EntriesTable';

// The table and its pagination share the page number, so they are the one interactive part of the page
export const EntriesList = () => {
  const { site, range } = useSite();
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
    <>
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
    </>
  );
};
