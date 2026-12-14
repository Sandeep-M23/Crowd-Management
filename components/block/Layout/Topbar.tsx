'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChevronDown, MapPin } from 'lucide-react';
import { useAlerts } from '@/context/alerts';
import { useSite } from '@/context/site';
import { cn } from '@/utils/helpers/others/cn';

export const Topbar = () => {
  const { sites, site, selectSite, loading } = useSite();
  const { unread, setOpen } = useAlerts();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the site menu on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className='flex h-16 shrink-0 items-center gap-4 border-b border-line bg-white px-6'>
      <h1 className='text-lg font-medium tracking-tight'>Crowd Solutions</h1>
      <span className='h-6 w-px bg-gray-400' aria-hidden='true' />

      {/* Site selector */}
      <div ref={menuRef} className='relative'>
        <button
          type='button'
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup='listbox'
          aria-expanded={menuOpen}
          disabled={loading || sites.length === 0}
          className='flex h-9 min-w-[158px] items-center gap-2 rounded-md border border-gray-400 px-3 text-[15px] disabled:opacity-60'
        >
          <MapPin size={16} fill='currentColor' />
          <span className='flex-1 text-left'>{site?.name ?? (loading ? 'Loading…' : 'No site')}</span>
          <ChevronDown size={16} />
        </button>

        {menuOpen && (
          <ul role='listbox' className='absolute left-0 top-11 z-20 w-56 rounded-md border border-line bg-white py-1 shadow-lg'>
            {sites.map((s) => (
              <li key={s.siteId} role='option' aria-selected={s.siteId === site?.siteId}>
                <button
                  type='button'
                  onClick={() => {
                    selectSite(s.siteId);
                    setMenuOpen(false);
                  }}
                  className='flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-surface'
                >
                  {s.name}
                  {s.siteId === site?.siteId && <Check size={14} className='text-primary' />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className='ml-auto flex items-center gap-5'>
        {/* Language toggle (visual only for now) */}
        <div className='flex h-11 items-center rounded-full border border-line p-1 shadow-sm' role='group' aria-label='Language'>
          {(['en', 'ar'] as const).map((l) => (
            <button
              key={l}
              type='button'
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-sm',
                lang === l ? 'bg-primary text-white' : 'text-ink',
              )}
            >
              {l === 'en' ? 'En' : 'ع'}
            </button>
          ))}
        </div>

        {/* Notifications */}
        <button type='button' onClick={() => setOpen(true)} aria-label='Open alerts' className='relative text-ink'>
          <Bell size={24} strokeWidth={1.5} />
          {unread && <span className='absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-red-500' />}
        </button>

        {/* Avatar placeholder */}
        <div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-medium text-primary-dark' aria-hidden='true'>
          S
        </div>
      </div>
    </header>
  );
};
