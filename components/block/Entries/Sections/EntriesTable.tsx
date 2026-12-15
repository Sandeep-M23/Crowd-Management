import type { TEntryRecord } from '@/@types/pages/entries.types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/helpers/others/cn';
import { formatClock, formatDwellClock } from '@/utils/helpers/others/date';

type TEntriesTable = {
  records: TEntryRecord[];
  timezone: string;
  loading: boolean;
  error: boolean;
  // True while the previous page is still shown and the next one loads
  refreshing: boolean;
  onRetry: () => void;
  rows: number;
};

const COLUMNS = ['Name', 'Sex', 'Entry', 'Exit', 'Dwell Time'];

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const EntriesTable = ({
  records,
  timezone,
  loading,
  error,
  refreshing,
  onRetry,
  rows,
}: TEntriesTable) => (
  <div
    className={cn(
      'overflow-x-auto rounded-lg border border-gray-300 bg-white transition-opacity',
      refreshing && 'opacity-60',
    )}
    aria-busy={loading || refreshing}
  >
    <table className='w-full min-w-[720px] text-left text-sm'>
      <thead className='bg-gray-200'>
        <tr>
          {COLUMNS.map((c) => (
            <th key={c} scope='col' className='px-6 py-[17px] font-semibold first:w-[26%]'>
              {c}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className='text-gray-600'>
        {loading &&
          Array.from({ length: rows }, (_, i) => (
            <tr key={i} className='border-t border-gray-200'>
              <td colSpan={COLUMNS.length} className='px-6 py-3'>
                <Skeleton className='h-6 w-full' />
              </td>
            </tr>
          ))}

        {!loading && error && (
          <tr>
            <td colSpan={COLUMNS.length} className='px-6 py-10 text-center text-muted'>
              Could not load entries.{' '}
              <button type='button' onClick={onRetry} className='text-primary underline'>
                Try again
              </button>
            </td>
          </tr>
        )}

        {!loading && !error && records.length === 0 && (
          <tr>
            <td colSpan={COLUMNS.length} className='px-6 py-10 text-center text-muted'>
              No entries for this period.
            </td>
          </tr>
        )}

        {!loading &&
          records.map((r) => (
            <tr key={`${r.personId}-${r.entryUtc}`} className='h-[49px] border-t border-gray-200'>
              <td className='px-6'>
                <span className='flex items-center gap-2'>
                  {/* Avatar placeholder */}
                  <span
                    aria-hidden='true'
                    className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[10px] font-medium text-primary-dark'
                  >
                    {initials(r.personName)}
                  </span>
                  {r.personName}
                </span>
              </td>
              <td className='px-6 capitalize'>{r.gender ?? '--'}</td>
              <td className='px-6'>{formatClock(r.entryUtc, timezone)}</td>
              <td className='px-6'>{r.exitUtc ? formatClock(r.exitUtc, timezone) : '--'}</td>
              <td className='px-6'>
                {r.dwellMinutes != null ? formatDwellClock(r.dwellMinutes) : '--'}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
);
