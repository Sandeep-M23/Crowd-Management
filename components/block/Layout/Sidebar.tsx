'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, Menu, Power, SquareArrowDownLeft } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { useAuth } from '@/context/auth';
import { PATH } from '@/utils/constants/others/paths';
import { cn } from '@/utils/helpers/others/cn';

type TSidebar = {
  collapsed: boolean;
  onToggle: () => void;
};

const NAV = [
  { label: 'Overview', href: PATH.OVERVIEW, icon: House },
  { label: 'Crowd Entries', href: PATH.ENTRIES, icon: SquareArrowDownLeft },
];

export const Sidebar = ({ collapsed, onToggle }: TSidebar) => {
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <aside
      className={cn(
        'sidebar-bg relative flex shrink-0 flex-col overflow-hidden text-white transition-[width] duration-200',
        collapsed ? 'w-[72px]' : 'w-60',
      )}
    >
      {/* Mesh overlay */}
      <svg className='pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]' aria-hidden='true'>
        <g stroke='#7fe0d4' strokeWidth='1.2' fill='none'>
          <path d='M-20 520 L120 330 L260 560 L90 700 Z' />
          <path d='M120 330 L330 250 L260 560' />
          <path d='M90 700 L330 740 L260 560' />
          <path d='M-20 900 L180 790 L330 740' />
          <path d='M180 790 L360 980' />
        </g>
      </svg>

      {/* Brand and toggle */}
      <div className='relative flex h-16 items-center justify-between px-5'>
        <Logo showText={!collapsed} />
        {!collapsed && (
          <button type='button' onClick={onToggle} aria-label='Collapse sidebar' className='text-white/80 hover:text-white'>
            <Menu size={18} />
          </button>
        )}
      </div>

      {collapsed && (
        <button type='button' onClick={onToggle} aria-label='Expand sidebar' className='relative mx-auto mt-1 text-white/80 hover:text-white'>
          <Menu size={18} />
        </button>
      )}

      {/* Navigation */}
      <nav className='relative mt-3 flex flex-col gap-2 px-3'>
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-[50px] items-center gap-3 rounded-md px-4 text-[15px] transition-colors',
                active ? 'bg-white/25' : 'hover:bg-white/10',
                collapsed && 'justify-center px-0',
              )}
            >
              {active && <span className='absolute -left-3 top-2 h-[34px] w-1.5 rounded-full bg-white' />}
              <Icon size={22} strokeWidth={1.6} />
              {!collapsed && label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <button
        type='button'
        onClick={signOut}
        className={cn(
          'relative mt-auto mb-6 flex items-center gap-3 px-8 text-[15px] text-white/90 hover:text-white',
          collapsed && 'justify-center px-0',
        )}
      >
        <Power size={20} strokeWidth={1.8} />
        {!collapsed && 'Logout'}
      </button>
    </aside>
  );
};
