'use client';

import { DateRangeSelect } from '@/components/shared/DateRangeSelect';
import { useAlerts } from '@/context/alerts';
import { useSite } from '@/context/site';
import { useOverviewData } from '@/hooks/useOverviewData';
import { DemographicsChart } from './Sections/DemographicsChart';
import { DemographicsDonut } from './Sections/DemographicsDonut';
import { OccupancyChart } from './Sections/OccupancyChart';
import { SummaryCards } from './Sections/SummaryCards';

export const Overview = () => {
  const { site, range, setRange } = useSite();
  const { liveOccupancy } = useAlerts();
  const { summary, occupancy, demographics, loading } = useOverviewData(site, range);

  return (
    <div className='flex flex-col gap-6'>
      {/* Page header */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-medium'>Overview</h2>
        <DateRangeSelect value={range} onChange={setRange} />
      </div>

      {/* Occupancy */}
      <section className='flex flex-col gap-4' aria-label='Occupancy'>
        <h2 className='text-lg font-medium'>Occupancy</h2>
        <SummaryCards
          summary={summary}
          liveOccupancy={range === 'today' ? liveOccupancy : null}
          loading={loading}
        />
        <OccupancyChart data={occupancy} loading={loading} live={range === 'today'} />
      </section>

      {/* Demographics */}
      <section className='flex flex-col gap-4' aria-label='Demographics'>
        <h2 className='text-lg font-medium'>Demographics</h2>
        <div className='grid items-start gap-4 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)]'>
          <DemographicsDonut data={demographics} loading={loading} />
          <DemographicsChart data={demographics} loading={loading} />
        </div>
      </section>
    </div>
  );
};
