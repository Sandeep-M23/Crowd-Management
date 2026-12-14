'use client';

import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import type { TDemographicsPoint, TLoad } from '@/@types/pages/overview.types';
import { Skeleton } from '@/components/ui/skeleton';

type TDemographicsDonut = {
  data: TLoad<TDemographicsPoint[]>;
};

const MALE = '#7fb5ae';
const FEMALE = '#b5e0dc';

// Simple person glyphs for the legend, in the series colours
const Person = ({ color, wide }: { color: string; wide?: boolean }) => (
  <svg width='18' height='30' viewBox='0 0 18 30' aria-hidden='true'>
    <circle cx='9' cy='4' r='3.5' fill={color} />
    {wide ? (
      <path d='M9 9c-3 0-5 2-5 5l1 6h2l1 8h2l1-8h2l1-6c0-3-2-5-5-5Z' fill={color} />
    ) : (
      <path d='M5 10h8v9h-2v10H7V19H5Z' fill={color} />
    )}
  </svg>
);

export const DemographicsDonut = ({ data: load }: TDemographicsDonut) => {
  const loading = load.state === 'loading';
  const data = load.state === 'ok' ? load.data : [];
  const male = data.reduce((sum, d) => sum + d.male, 0);
  const female = data.reduce((sum, d) => sum + d.female, 0);
  const total = male + female;
  const malePct = total ? Math.round((male / total) * 100) : 0;
  const femalePct = total ? 100 - malePct : 0;

  return (
    <section className='rounded-lg bg-white p-4' aria-label='Chart of demographics'>
      <h3 className='text-base font-medium'>Chart of Demographics</h3>

      {loading ? (
        <Skeleton className='mx-auto mt-6 h-[190px] w-[190px] rounded-full' />
      ) : load.state === 'error' ? (
        <p className='flex h-[260px] items-center justify-center text-sm text-muted'>
          Could not load demographics.
        </p>
      ) : total === 0 ? (
        <p className='flex h-[260px] items-center justify-center text-sm text-muted'>
          No demographics data for this period.
        </p>
      ) : (
        <>
          <div className='relative mx-auto mt-4 h-[190px] w-[190px]'>
            <ResponsiveContainer width='100%' height='100%'>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Male', value: male },
                    { name: 'Female', value: female },
                  ]}
                  dataKey='value'
                  innerRadius={62}
                  outerRadius={90}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={3}
                  cornerRadius={8}
                  stroke='none'
                  isAnimationActive={false}
                >
                  <Cell fill={MALE} />
                  <Cell fill={FEMALE} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className='absolute inset-0 flex flex-col items-center justify-center text-center'>
              <span className='text-xs'>Total Crowd</span>
              <span className='text-base font-medium'>100%</span>
            </div>
          </div>

          <ul className='mt-4 flex flex-col gap-2'>
            <li className='flex items-center gap-2 text-sm'>
              <Person color={MALE} />
              {malePct}% Males
            </li>
            <li className='flex items-center gap-2 text-sm'>
              <Person color={FEMALE} wide />
              {femalePct}% Females
            </li>
          </ul>
        </>
      )}
    </section>
  );
};
