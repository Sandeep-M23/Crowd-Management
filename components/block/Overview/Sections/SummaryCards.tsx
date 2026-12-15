'use client';

import { TrendingDown, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/helpers/others/cn';
import { formatDwell } from '@/utils/helpers/others/date';
import type { TChange, TStatBlock } from '@/@types/components/overview.types';
import { useAlerts } from '@/context/alerts';
import { useSummary } from '@/hooks/useOverviewData';

const Change = ({ change, against }: TChange) => {
  // The comparison loads separately, so it may arrive after the value
  if (change === null) return <Skeleton className='mt-2 h-10 w-36' />;

  const up = change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;

  return (
    <p className='mt-2 flex flex-col text-sm leading-5 text-[#030303]'>
      <Icon size={18} className={cn(up ? 'text-trend-up' : 'text-trend-down')} />
      <span>
        {Math.abs(change)}% {up ? 'More' : 'Less'} than {against}
      </span>
    </p>
  );
};

const StatBlock = ({ label, stat, format, against, override }: TStatBlock) => {
  const value = override ?? (stat.value.state === 'ok' ? stat.value.data : null);

  return (
    <div className='rounded-lg bg-white px-4 pb-3 pt-[14px] text-[#030303]'>
      <h3 className='text-base font-medium leading-5'>{label}</h3>

      {value !== null ? (
        <p className='mt-3 text-2xl font-medium leading-8'>{format(value)}</p>
      ) : stat.value.state === 'error' ? (
        <p className='mt-3 text-2xl font-medium leading-8 text-muted'>--</p>
      ) : (
        <Skeleton className='mt-3 h-8 w-28' />
      )}

      {stat.value.state === 'error' && override == null ? (
        <p className='mt-2 text-sm leading-5 text-muted'>Could not load</p>
      ) : (
        <Change change={stat.change} against={against} />
      )}
    </div>
  );
};

export const SummaryCards = () => {
  const { summary, isToday } = useSummary();
  const { liveOccupancy: socketOccupancy } = useAlerts();
  // The live figure from the socket only applies to today
  const liveOccupancy = isToday ? socketOccupancy : null;
  const against = isToday ? 'yesterday' : 'the day before';
  const round = (v: number) => Math.round(v).toLocaleString();

  return (
    <div className='grid gap-3 md:grid-cols-3'>
      <StatBlock
        label={isToday ? 'Live Occupancy' : 'Last Occupancy'}
        stat={summary.liveOccupancy}
        format={round}
        against={against}
        override={liveOccupancy}
      />
      <StatBlock
        label={isToday ? "Today's Footfall" : 'Footfall'}
        stat={summary.footfall}
        format={round}
        against={against}
      />
      <StatBlock
        label='Avg Dwell Time'
        stat={summary.avgDwell}
        format={formatDwell}
        against={against}
      />
    </div>
  );
};
