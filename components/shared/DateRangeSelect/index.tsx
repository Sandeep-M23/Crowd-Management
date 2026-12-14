'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar, Check } from 'lucide-react';
import { formatRangeLabel } from '@/utils/helpers/others/date';
import type { TDateRangeSelect } from './DateRangeSelect.types';

const PRESETS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
];

export const DateRangeSelect = ({ value, onChange, max }: TDateRangeSelect) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const custom = PRESETS.every((p) => p.key !== value);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div ref={ref} className='relative'>
      <button
        type='button'
        onClick={() => setOpen((v) => !v)}
        aria-haspopup='dialog'
        aria-expanded={open}
        className='flex h-10 w-[200px] items-center gap-2 rounded border border-gray-300 bg-white px-3 text-[15px]'
      >
        <Calendar size={18} strokeWidth={1.6} />
        {formatRangeLabel(value)}
      </button>

      {open && (
        <div role='dialog' aria-label='Choose a day' className='absolute right-0 top-12 z-20 w-[240px] rounded border border-line bg-white py-1 shadow-lg'>
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type='button'
              onClick={() => {
                onChange(p.key);
                setOpen(false);
              }}
              className='flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-surface'
            >
              {p.label}
              {p.key === value && <Check size={14} className='text-primary' />}
            </button>
          ))}

          {/* Any other day, e.g. when the latest data is older than yesterday */}
          <div className='border-t border-line px-3 pb-2 pt-3'>
            <label htmlFor='pick-day' className='mb-1 block text-xs text-muted'>
              Pick a date
            </label>
            <input
              id='pick-day'
              type='date'
              max={max}
              value={custom ? value : ''}
              onChange={(e) => {
                if (!e.target.value) return;
                onChange(e.target.value);
                setOpen(false);
              }}
              className='h-9 w-full rounded border border-gray-300 px-2 text-sm'
            />
          </div>
        </div>
      )}
    </div>
  );
};
