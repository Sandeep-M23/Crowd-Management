'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import type { TLoad, TTrendPoint } from '@/@types/pages/overview.types';
import { Skeleton } from '@/components/ui/skeleton';

type TOccupancyChart = {
  data: TLoad<TTrendPoint[]>;
  live: boolean;
};

const TEAL = '#5fa8a0';

// Red flag drawn at the top of the LIVE marker line
const LiveLabel = ({ viewBox }: { viewBox?: { x: number; y: number } }) => {
  if (!viewBox) return null;

  return (
    <g transform={`translate(${viewBox.x - 10}, ${viewBox.y - 4})`}>
      <rect width='20' height='40' rx='3' fill='#b71c1c' />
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

export const OccupancyChart = ({ data: load, live }: TOccupancyChart) => {
  const loading = load.state === 'loading';
  const data = load.state === 'ok' ? load.data : [];

  return (
  <section className='rounded-lg bg-white p-4' aria-label='Overall occupancy'>
    <div className='flex items-center justify-between'>
      <h3 className='text-base font-medium'>Overall Occupancy</h3>
      <span className='flex items-center gap-1.5 text-sm text-primary'>
        <span className='h-2 w-2 rounded-full bg-primary' />
        Occupancy
      </span>
    </div>

    <div className='mt-3 h-[260px]'>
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
          <AreaChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 20 }}>
            <defs>
              <linearGradient id='occFill' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='0%' stopColor={TEAL} stopOpacity={0.25} />
                <stop offset='100%' stopColor={TEAL} stopOpacity={0.02} />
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
            <Area
              type='monotone'
              dataKey='value'
              stroke={TEAL}
              strokeWidth={1.5}
              fill='url(#occFill)'
              isAnimationActive={false}
            />
            {live && (
              <ReferenceLine
                x={data[data.length - 1].label}
                stroke='#b71c1c'
                strokeDasharray='3 3'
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
