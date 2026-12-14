import { cn } from '@/utils/helpers/others/cn';
import type { TLogo } from './Logo.types';

// Placeholder wordmark until the brand asset is available
export const Logo = ({ className, showText = true }: TLogo) => (
  <div className={cn('flex items-center gap-2 text-white', className)}>
    <svg width='32' height='32' viewBox='0 0 32 32' fill='none' aria-hidden='true'>
      <path
        d='M16 3a11 11 0 0 0-8.4 18.1L6 29l7.4-3.2A11 11 0 1 0 16 3Z'
        fill='white'
      />
      <circle cx='16' cy='14' r='2.2' fill='#0b5d5a' />
      <path d='M11.5 14a4.5 4.5 0 0 1 9 0M8.8 14a7.2 7.2 0 0 1 14.4 0' stroke='#0b5d5a' strokeWidth='1.6' strokeLinecap='round' />
    </svg>
    {showText && <span className='text-xl font-semibold tracking-tight'>kloudspot</span>}
  </div>
);
