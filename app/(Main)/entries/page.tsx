import { EntriesList } from '@/components/block/Entries/Sections/EntriesList';
import { RangeFilter } from '@/components/block/Layout/RangeFilter';

export default function EntriesPage() {
  return (
    <div className='flex flex-col gap-[14px]'>
      {/* Page header */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-medium'>Crowd Entries</h2>
        <RangeFilter />
      </div>

      <EntriesList />
    </div>
  );
}
