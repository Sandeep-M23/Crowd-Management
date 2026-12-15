import { RangeFilter } from '@/components/block/Layout/RangeFilter';
import { DemographicsChart } from '@/components/block/Overview/Sections/DemographicsChart';
import { DemographicsDonut } from '@/components/block/Overview/Sections/DemographicsDonut';
import { OccupancyChart } from '@/components/block/Overview/Sections/OccupancyChart';
import { SummaryCards } from '@/components/block/Overview/Sections/SummaryCards';

export default function OverviewPage() {
  return (
    <div className='flex flex-col gap-6'>
      {/* Page header */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-medium'>Overview</h2>
        <RangeFilter />
      </div>

      {/* Occupancy */}
      <section className='flex flex-col gap-3' aria-label='Occupancy'>
        <h2 className='-mb-0.5 text-lg font-medium'>Occupancy</h2>
        <SummaryCards />
        <OccupancyChart />
      </section>

      {/* Demographics */}
      <section className='flex flex-col gap-3' aria-label='Demographics'>
        <h2 className='-mb-0.5 text-lg font-medium'>Demographics</h2>
        <div className='grid gap-3 lg:grid-cols-[minmax(0,328px)_minmax(0,1fr)]'>
          <DemographicsDonut />
          <DemographicsChart />
        </div>
      </section>
    </div>
  );
}
