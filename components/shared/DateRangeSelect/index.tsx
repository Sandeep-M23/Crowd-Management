'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar, Check } from 'lucide-react';
import type { TDateRangeKey } from '@/@types/pages/overview.types';
import type { TDateRangeSelect } from './DateRangeSelect.types';

const OPTIONS: { key: TDateRangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
];

export const DateRangeSelect = ({ value, onChange }: TDateRangeSelect) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const current = OPTIONS.find((o) => o.key === value)!;

  return (
    <div ref={ref} className='relative'>
      <button
        type='button'
        onClick={() => setOpen((v) => !v)}
        aria-haspopup='listbox'
        aria-expanded={open}
        className='flex h-10 w-[200px] items-center gap-2 rounded border border-gray-300 bg-white px-3 text-[15px]'
      >
        <Calendar size={18} strokeWidth={1.6} />
        {current.label}
      </button>

      {open && (
        <ul role='listbox' className='absolute right-0 top-12 z-20 w-[200px] rounded border border-line bg-white py-1 shadow-lg'>
          {OPTIONS.map((o) => (
            <li key={o.key} role='option' aria-selected={o.key === value}>
              <button
                type='button'
                onClick={() => {
                  onChange(o.key);
                  setOpen(false);
                }}
                className='flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-surface'
              >
                {o.label}
                {o.key === value && <Check size={14} className='text-primary' />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
