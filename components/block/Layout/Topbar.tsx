'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChevronDown } from 'lucide-react';
import { useAlerts } from '@/context/alerts';
import { useSite } from '@/context/site';
import { cn } from '@/utils/helpers/others/cn';

export const Topbar = () => {
  const { sites, site, selectSite, loading } = useSite();
  const { unread, setOpen } = useAlerts();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className='flex h-16 shrink-0 items-center border-b border-line bg-white px-3'>
      <h1 className='text-[19px] font-medium'>Crowd Solutions</h1>
      <span className='ml-[27px] mr-[22px] h-6 w-px bg-gray-400' aria-hidden='true' />

      <div ref={menuRef} className='relative'>
        <button
          type='button'
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup='listbox'
          aria-expanded={menuOpen}
          disabled={loading || sites.length === 0}
          className='flex h-[35px] min-w-[158px] items-center gap-2 rounded-lg border border-[#1e1e1f] px-3 text-base disabled:opacity-60'
        >
          <Image src='/assets/svg/topbar-location.svg' alt='' width={16} height={16} />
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

      <div className='ml-auto flex items-center gap-[22px]'>
        {/* Language toggle (visual only for now) */}
        <div className='flex h-[47px] items-center rounded-full border border-[#e2e2ea] bg-white p-[6.5px]' role='group' aria-label='Language'>
          {(['en', 'ar'] as const).map((l) => (
            <button
              key={l}
              type='button'
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-sm',
                lang === l ? 'bg-accent text-white' : 'text-[#44444f]',
              )}
            >
              {l === 'en' ? 'En' : 'ع'}
            </button>
          ))}
        </div>

        <button type='button' onClick={() => setOpen(true)} aria-label='Open alerts' className='relative text-ink'>
          <Bell size={24} strokeWidth={1.5} />
          {unread && (
            <span className='absolute right-0 top-0 flex h-2 w-2'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF5E61] opacity-75' />
              <Image src='/assets/svg/topbar-alert-dot.svg' alt='' width={8} height={8} className='relative' />
            </span>
          )}
        </button>

        <div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-medium text-primary-dark' aria-hidden='true'>
          S
        </div>
      </div>
    </header>
  );
};
