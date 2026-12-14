import { TrendingDown, TrendingUp } from 'lucide-react';
import type { TSummary } from '@/@types/pages/overview.types';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDwell } from '@/utils/helpers/others/date';
import { cn } from '@/utils/helpers/others/cn';

type TSummaryCards = {
  summary: TSummary | null;
  liveOccupancy: number | null;
  loading: boolean;
};

type TStat = { label: string; value: string; change: number };

const Change = ({ change }: { change: number }) => {
  const up = change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;

  return (
    <p className='mt-3 flex flex-col gap-1 text-sm'>
      <Icon size={18} className={cn(up ? 'text-emerald-500' : 'text-red-600')} />
      <span>
        {Math.abs(change)}% {up ? 'More' : 'Less'} than yesterday
      </span>
    </p>
  );
};

const Stat = ({ label, value, change }: TStat) => (
  <div className='flex-1'>
    <h3 className='text-[15px] font-medium'>{label}</h3>
    <p className='mt-2 text-2xl font-medium'>{value}</p>
    <Change change={change} />
  </div>
);

export const SummaryCards = ({ summary, liveOccupancy, loading }: TSummaryCards) => {
  if (loading || !summary) {
    return (
      <div className='grid gap-4 lg:grid-cols-[2fr_1fr]'>
        <Skeleton className='h-[136px] rounded-lg' />
        <Skeleton className='h-[136px] rounded-lg' />
      </div>
    );
  }

  return (
    <div className='grid gap-4 lg:grid-cols-[2fr_1fr]'>
      {/* Live occupancy and footfall share one card with a divider */}
      <div className='flex rounded-lg bg-white p-4'>
        <Stat
          label='Live Occupancy'
          value={String(liveOccupancy ?? summary.liveOccupancy)}
          change={summary.liveOccupancyChange}
        />
        <span className='mx-4 w-px bg-line' aria-hidden='true' />
        <Stat
          label="Today's Footfall"
          value={summary.footfall.toLocaleString()}
          change={summary.footfallChange}
        />
      </div>

      <div className='flex rounded-lg bg-white p-4'>
        <Stat
          label='Avg Dwell Time'
          value={formatDwell(summary.avgDwellMinutes)}
          change={summary.avgDwellChange}
        />
      </div>
    </div>
  );
};
