'use client';

import { useEffect, useState } from 'react';
import type { TEntryRecord } from '@/@types/pages/entries.types';
import { Pagination } from '@/components/shared/Pagination';
import { DateRangeSelect } from '@/components/shared/DateRangeSelect';
import { useSite } from '@/context/site';
import { useLoading } from '@/hooks/useLoading';
import { handleEntries } from '@/utils/apis/analytics';
import { PAGE_SIZE } from '@/utils/constants/others/config';
import { getRange, todayInput } from '@/utils/helpers/others/date';
import { EntriesTable } from './Sections/EntriesTable';

export const Entries = () => {
  const { site, range, setRange } = useSite();
  const { loading, setLoading } = useLoading();
  const [records, setRecords] = useState<TEntryRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // A new site or day always starts from the first page
  useEffect(() => {
    setPage(1);
  }, [site?.siteId, range]);

  useEffect(() => {
    if (!site) return;
    let active = true;

    const load = async () => {
      const { current } = getRange(range, site.timezone);
      const result = await handleEntries({
        payload: { siteId: site.siteId, ...current, pageNumber: page, pageSize: PAGE_SIZE },
        setLoading,
      });
      if (!active) return;

      if (result?.status === 200) {
        setRecords(result.data.records);
        setTotalPages(Math.max(result.data.totalPages, 1));
      } else {
        setRecords([]);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [site, range, page, setLoading]);

  return (
    <div className='flex flex-col gap-4'>
      {/* Page header */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-medium'>Crowd Entries</h2>
        <DateRangeSelect value={range} onChange={setRange} max={todayInput(site?.timezone ?? 'UTC')} />
      </div>

      <EntriesTable
        records={records}
        timezone={site?.timezone ?? 'UTC'}
        loading={loading.entries ?? true}
        rows={PAGE_SIZE}
      />

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
};
