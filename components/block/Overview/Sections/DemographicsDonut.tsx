'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { useDemographicsSeries } from '@/hooks/useOverviewData';
import Image from 'next/image';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

export const DemographicsDonut = () => {
  const load = useDemographicsSeries();

  const loading = load.state === 'loading';
  const data = load.state === 'ok' ? load.data : [];
  const male = data.reduce((sum, d) => sum + d.male, 0);
  const female = data.reduce((sum, d) => sum + d.female, 0);
  const total = male + female;
  const malePct = total ? Math.round((male / total) * 100) : 0;
  const femalePct = total ? 100 - malePct : 0;

  return (
    <section
      className='rounded-lg bg-white p-4'
      aria-label='Chart of demographics'
    >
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
          <div className='relative mx-auto mt-6 h-[190px] w-[190px]'>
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
                  <Cell fill='#7fb2b1' />
                  <Cell fill='#b5e0df' />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className='absolute inset-0 flex flex-col items-center justify-center text-center'>
              <span className='text-xs'>Total Crowd</span>
              <span className='text-base font-semibold'>100%</span>
            </div>
          </div>

          <ul className='mt-4 flex flex-col gap-2'>
            <li className='flex items-center gap-2 text-sm'>
              <Image
                src='/assets/svg/demograph-male.svg'
                alt=''
                width={12}
                height={31}
              />
              <span>
                <span className='font-semibold'>{malePct}%</span> Males
              </span>
            </li>
            <li className='flex items-center gap-2 text-sm'>
              <Image
                src='/assets/svg/demograph-female.svg'
                alt=''
                width={12}
                height={31}
              />
              <span>
                <span className='font-semibold'>{femalePct}%</span> Females
              </span>
            </li>
          </ul>
        </>
      )}
    </section>
  );
};
