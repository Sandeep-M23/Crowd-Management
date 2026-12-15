import { TrendingDown, TrendingUp } from 'lucide-react';
import type { TStat, TSummary } from '@/@types/pages/overview.types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/helpers/others/cn';
import { formatDwell } from '@/utils/helpers/others/date';

type TSummaryCards = {
  summary: TSummary;
  liveOccupancy: number | null;
  isToday: boolean;
};

type TStatBlock = {
  label: string;
  stat: TStat;
  format: (value: number) => string;
  against: string;
  override?: number | null;
};

const Change = ({ change, against }: { change: TStat['change']; against: string }) => {
  // The comparison loads separately, so it may arrive after the value
  if (change === null) return <Skeleton className='mt-3 h-10 w-36' />;

  if (change === 'none') {
    return <p className='mt-3 text-sm text-muted'>No data {against} to compare</p>;
  }

  const up = change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;

  return (
    <p className='mt-3 flex flex-col gap-1 text-sm'>
      <Icon size={18} className={cn(up ? 'text-emerald-500' : 'text-red-600')} />
      <span>
        {Math.abs(change)}% {up ? 'More' : 'Less'} than {against}
      </span>
    </p>
  );
};

const StatBlock = ({ label, stat, format, against, override }: TStatBlock) => {
  const value = override ?? (stat.value.state === 'ok' ? stat.value.data : null);

  return (
    <div className='flex-1'>
      <h3 className='text-[15px] font-medium'>{label}</h3>

      {value !== null ? (
        <p className='mt-2 text-2xl font-medium'>{format(value)}</p>
      ) : stat.value.state === 'error' ? (
        <p className='mt-2 text-2xl font-medium text-muted'>--</p>
      ) : (
        <Skeleton className='mt-2 h-8 w-28' />
      )}

      {stat.value.state === 'error' && override == null ? (
        <p className='mt-3 text-sm text-muted'>Could not load</p>
      ) : (
        <Change change={stat.change} against={against} />
      )}
    </div>
  );
};

export const SummaryCards = ({ summary, liveOccupancy, isToday }: TSummaryCards) => {
  const against = isToday ? 'yesterday' : 'the day before';
  const round = (v: number) => Math.round(v).toLocaleString();

  return (
    <div className='grid gap-4 lg:grid-cols-[2fr_1fr]'>
      {/* Live occupancy and footfall share one card with a divider */}
      <div className='flex rounded-lg bg-white p-4'>
        <StatBlock
          label={isToday ? 'Live Occupancy' : 'Last Occupancy'}
          stat={summary.liveOccupancy}
          format={round}
          against={against}
          override={liveOccupancy}
        />
        <span className='mx-4 w-px bg-line' aria-hidden='true' />
        <StatBlock
          label={isToday ? "Today's Footfall" : 'Footfall'}
          stat={summary.footfall}
          format={round}
          against={against}
        />
      </div>

      <div className='flex rounded-lg bg-white p-4'>
        <StatBlock
          label='Avg Dwell Time'
          stat={summary.avgDwell}
          format={formatDwell}
          against={against}
        />
      </div>
    </div>
  );
};
