'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { useDemographicsSeries } from '@/hooks/useOverviewData';

export const DemographicsChart = () => {
  const load = useDemographicsSeries();
  const loading = load.state === 'loading';
  const data = load.state === 'ok' ? load.data : [];

  return (
  <section className='rounded-lg bg-white p-4' aria-label='Demographics analysis'>
    <div className='flex items-center justify-between'>
      <h3 className='text-base font-medium'>Demographics Analysis</h3>
      <div className='flex items-center gap-4 text-sm text-[#666666]'>
        <span className='flex items-center gap-1.5'>
          <span className='h-2 w-2 rounded-full' style={{ background: '#7fb2b1' }} />
          Male
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-2 w-2 rounded-full' style={{ background: '#b5e0df' }} />
          Female
        </span>
      </div>
    </div>

    <div className='mt-3 h-[300px]'>
      {loading ? (
        <Skeleton className='h-full w-full' />
      ) : load.state === 'error' ? (
        <p className='flex h-full items-center justify-center text-sm text-muted'>
          Could not load demographics.
        </p>
      ) : data.length === 0 ? (
        <p className='flex h-full items-center justify-center text-sm text-muted'>
          No demographics data for this period.
        </p>
      ) : (
        <ResponsiveContainer width='100%' height='100%'>
          <AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id='maleFill' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='0%' stopColor='#009490' stopOpacity={0.12} />
                <stop offset='100%' stopColor='#009490' stopOpacity={0} />
              </linearGradient>
              <linearGradient id='femaleFill' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='0%' stopColor='#47b2b0' stopOpacity={0.12} />
                <stop offset='100%' stopColor='#47b2b0' stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke='#e5e7eb' strokeDasharray='2 4' />
            <XAxis
              dataKey='label'
              tickLine={false}
              axisLine={false}
              interval='preserveStartEnd'
              minTickGap={28}
              tick={{ fontSize: 14, fill: '#666666' }}
              tickMargin={14}
              height={68}
              label={{ value: 'Time', position: 'insideBottom', offset: 6, fontSize: 13, fill: '#111827', fontWeight: 500 }}
            />
            <YAxis
              axisLine={{ stroke: '#d1d5db' }}
              tickLine={false}
              tick={{ fontSize: 14, fill: '#666666' }}
              tickMargin={10}
              label={{ value: 'Count', angle: -90, position: 'insideLeft', fontSize: 13, fill: '#111827', fontWeight: 500 }}
            />
            <Area type='monotone' dataKey='male' stroke='#2a7f7d' strokeOpacity={0.6} strokeWidth={2} fill='url(#maleFill)' isAnimationActive={false} />
            <Area type='monotone' dataKey='female' stroke='#47b2b0' strokeOpacity={0.5} strokeWidth={2} fill='url(#femaleFill)' isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  </section>
);
};
