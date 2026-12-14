'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import type { TDemographicsPoint, TLoad } from '@/@types/pages/overview.types';
import { Skeleton } from '@/components/ui/skeleton';

type TDemographicsChart = {
  data: TLoad<TDemographicsPoint[]>;
};

const MALE = '#7fb5ae';
const FEMALE = '#b5e0dc';

export const DemographicsChart = ({ data: load }: TDemographicsChart) => {
  const loading = load.state === 'loading';
  const data = load.state === 'ok' ? load.data : [];

  return (
  <section className='rounded-lg bg-white p-4' aria-label='Demographics analysis'>
    <div className='flex items-center justify-between'>
      <h3 className='text-base font-medium'>Demographics Analysis</h3>
      <div className='flex items-center gap-4 text-sm text-gray-500'>
        <span className='flex items-center gap-1.5'>
          <span className='h-2 w-2 rounded-full' style={{ background: MALE }} />
          Male
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-2 w-2 rounded-full' style={{ background: FEMALE }} />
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
          <AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 20 }}>
            <defs>
              <linearGradient id='maleFill' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='0%' stopColor={MALE} stopOpacity={0.3} />
                <stop offset='100%' stopColor={MALE} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id='femaleFill' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='0%' stopColor={FEMALE} stopOpacity={0.35} />
                <stop offset='100%' stopColor={FEMALE} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke='#e5e7eb' strokeDasharray='2 4' />
            <XAxis
              dataKey='label'
              tickLine={false}
              axisLine={false}
              interval='preserveStartEnd'
              minTickGap={28}
              tick={{ fontSize: 13, fill: '#6b7280' }}
              label={{ value: 'Time', position: 'insideBottom', offset: -14, fontSize: 13 }}
            />
            <YAxis
              axisLine={{ stroke: '#d1d5db' }}
              tickLine={false}
              tick={{ fontSize: 13, fill: '#6b7280' }}
              label={{ value: 'Count', angle: -90, position: 'insideLeft', fontSize: 13 }}
            />
            <Area type='monotone' dataKey='male' stroke={MALE} strokeWidth={1.5} fill='url(#maleFill)' isAnimationActive={false} />
            <Area type='monotone' dataKey='female' stroke={FEMALE} strokeWidth={1.5} fill='url(#femaleFill)' isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  </section>
);
};
