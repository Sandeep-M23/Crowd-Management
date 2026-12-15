'use client';

import type { TLiveLabel } from '@/@types/components/overview.types';
import { Skeleton } from '@/components/ui/skeleton';
import { useDayAxis, useOccupancySeries } from '@/hooks/useOverviewData';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { formatHour } from '@/utils/helpers/others/date';

const LiveLabel = ({ viewBox }: TLiveLabel) => {
  if (!viewBox) return null;

  return (
    <g transform={`translate(${viewBox.x - 10}, ${viewBox.y - 20})`}>
      <rect width='20' height='40' rx='4' fill='#b42018' />
      <text
        transform='translate(14 34) rotate(-90)'
        fill='white'
        fontSize='10'
        fontWeight='600'
      >
        LIVE
      </text>
    </g>
  );
};

export const OccupancyChart = () => {
  const { series: load, isToday: live } = useOccupancySeries();
  const axis = useDayAxis();
  const loading = load.state === 'loading';
  const data = load.state === 'ok' ? load.data : [];

  return (
    <section className='rounded-lg bg-white p-4 pt-[14px]' aria-label='Overall occupancy'>
      <div className='flex items-center justify-between'>
        <h3 className='text-base font-medium'>Overall Occupancy</h3>
        <span className='flex items-center gap-1.5 text-sm text-[#666666]'>
          <span className='h-2 w-2 rounded-full bg-primary' />
          Occupancy
        </span>
      </div>

      <div className='h-[273px]'>
        {loading ? (
          <Skeleton className='h-full w-full' />
        ) : load.state === 'error' ? (
          <p className='flex h-full items-center justify-center text-sm text-muted'>
            Could not load occupancy.
          </p>
        ) : data.length === 0 ? (
          <p className='flex h-full items-center justify-center text-sm text-muted'>
            No occupancy data for this period.
          </p>
        ) : (
          <ResponsiveContainer width='100%' height='100%'>
            <AreaChart
              data={data}
              margin={{ top: 22, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id='occFill' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='0%' stopColor='#009490' stopOpacity={0.12} />
                  <stop offset='100%' stopColor='#009490' stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke='#e5e7eb' strokeDasharray='2 4' />
              <XAxis
                dataKey='ts'
                type='number'
                scale='time'
                domain={axis.domain}
                ticks={axis.ticks}
                tickFormatter={(ts: number) => formatHour(ts, axis.tz)}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 14, fill: '#666666' }}
                tickMargin={14}
                height={68}
                label={{
                  value: 'Time',
                  position: 'insideBottom',
                  offset: 6,
                  fontSize: 13,
                  fill: '#111827',
                  fontWeight: 500,
                }}
              />
              <YAxis
                axisLine={{ stroke: '#d1d5db' }}
                tickLine={false}
                tick={{ fontSize: 14, fill: '#666666' }}
                tickMargin={10}
                label={{
                  value: 'Count',
                  angle: -90,
                  position: 'insideLeft',
                  fontSize: 13,
                  fill: '#111827',
                  fontWeight: 500,
                }}
              />
              <Area
                type='monotone'
                dataKey='value'
                stroke='#2a7f7d'
                strokeOpacity={0.6}
                strokeWidth={2}
                fill='url(#occFill)'
                isAnimationActive={false}
              />
              {live && (
                <ReferenceLine
                  x={data[data.length - 1].ts}
                  stroke='#b42018'
                  strokeWidth={2}
                  strokeDasharray='2 3'
                  label={<LiveLabel />}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
};
