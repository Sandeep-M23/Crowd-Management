'use client';

import { useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { useAlerts } from '@/context/alerts';
import { useSite } from '@/context/site';
import { formatStamp } from '@/utils/helpers/others/date';
import { cn } from '@/utils/helpers/others/cn';

const BADGE = {
  high: 'bg-severity-high text-white',
  medium: 'bg-severity-medium text-white',
  low: 'bg-severity-low text-white',
};

const LABEL = { high: 'High', medium: 'Medium', low: 'Low' };

export const AlertsDrawer = () => {
  const { alerts, open, setOpen } = useAlerts();
  const { site } = useSite();
  const tz = site?.timezone ?? 'UTC';

  // Escape closes the drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className='fixed inset-0 z-40 flex justify-end' role='dialog' aria-modal='true' aria-label='Alerts'>
      {/* Backdrop */}
      <button type='button' aria-label='Close alerts' onClick={() => setOpen(false)} className='absolute inset-0 bg-black/40' />

      <aside className='relative flex h-full w-[320px] flex-col rounded-l-lg bg-white p-3'>
        <div className='flex items-center justify-between px-1 pb-3 pt-1'>
          <h2 className='text-lg font-medium'>Alerts</h2>
          <button type='button' onClick={() => setOpen(false)} aria-label='Close' className='text-ink'>
            <X size={20} />
          </button>
        </div>

        <ul className='flex flex-1 flex-col gap-3 overflow-y-auto pr-0.5' aria-live='polite'>
          {alerts.length === 0 && <li className='px-1 text-sm text-muted'>No alerts yet.</li>}

          {alerts.map((a, i) => {
            const { date, time } = formatStamp(a.at, tz);

            return (
              <li
                key={a.id}
                className={cn(
                  'rounded-lg border px-3 py-3',
                  i === 0 ? 'border-primary bg-primary-soft' : 'border-gray-300 bg-white',
                )}
              >
                <p className='text-sm text-gray-700'>
                  {date} <span className='ml-1 font-medium text-ink'>{time}</span>
                </p>
                <p className='mt-1 text-[15px] font-semibold'>{a.title}</p>
                <div className='mt-1 flex items-end justify-between'>
                  <span className='flex items-center gap-1.5 text-sm text-gray-700'>
                    <MapPin size={14} />
                    {a.zone}
                  </span>
                  <span className={cn('rounded px-2 py-0.5 text-xs font-medium', BADGE[a.severity])}>
                    {LABEL[a.severity]}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
};
