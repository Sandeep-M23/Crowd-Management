'use client';

import { Logo } from '@/components/shared/Logo';
import { useAuth } from '@/context/auth';
import { NAV } from '@/utils/constants/others/nav';
import { cn } from '@/utils/helpers/others/cn';
import { Menu } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export const Sidebar = () => {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { signOut } = useAuth();

  return (
    <aside
      className={cn(
        'sidebar-bg relative flex shrink-0 flex-col overflow-hidden text-white transition-[width] duration-200',
        collapsed ? 'w-[72px]' : 'w-60',
      )}
    >
      {/* Mesh overlay */}
      <svg
        className='pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]'
        aria-hidden='true'
      >
        <g stroke='#7fe0d4' strokeWidth='1.2' fill='none'>
          <path d='M-20 520 L120 330 L260 560 L90 700 Z' />
          <path d='M120 330 L330 250 L260 560' />
          <path d='M90 700 L330 740 L260 560' />
          <path d='M-20 900 L180 790 L330 740' />
          <path d='M180 790 L360 980' />
        </g>
      </svg>

      {/* Brand and toggle */}
      <div
        className={cn(
          'relative flex h-16 items-center px-5',
          collapsed ? 'justify-center px-0' : 'justify-between',
        )}
      >
        <Logo showText={!collapsed} />
        {!collapsed && (
          <button
            type='button'
            onClick={() => setCollapsed((v) => !v)}
            aria-label='Collapse sidebar'
            className='text-white/80 hover:text-white'
          >
            <Menu size={18} />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          type='button'
          onClick={() => setCollapsed((v) => !v)}
          aria-label='Expand sidebar'
          className='relative mx-auto mt-1 text-white/80 hover:text-white'
        >
          <Menu size={18} />
        </button>
      )}

      {/* Navigation */}
      <nav className='relative mt-3 flex flex-col gap-1 px-3'>
        {NAV.map(({ label, href, icon }) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-[50px] items-center gap-4 rounded-md px-4 text-base tracking-[-0.01em] transition-colors',
                active ? 'bg-white/30' : 'hover:bg-white/10',
                collapsed && 'justify-center px-0',
              )}
            >
              {active && (
                <span className='absolute -left-[0.2px] top-2 h-[34px] w-1.5 rounded-full bg-white' />
              )}
              <Image src={icon} alt='' width={20} height={20} />
              {!collapsed && label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <button
        type='button'
        onClick={() => {
          toast.success('Logging out…');
          signOut();
        }}
        className={cn(
          'relative mt-auto mb-6 flex items-center gap-4 px-7 text-base tracking-[-0.01em] text-white/90 hover:text-white',
          collapsed && 'justify-center px-0',
        )}
      >
        <Image src='/assets/svg/nav-logout.svg' alt='' width={20} height={20} />
        {!collapsed && 'Logout'}
      </button>
    </aside>
  );
};
