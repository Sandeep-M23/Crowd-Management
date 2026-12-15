import Image from 'next/image';
import { cn } from '@/utils/helpers/others/cn';
import type { TLogo } from '@/@types/components/logo.types';

// Full logo, or just the icon when showText is false
export const Logo = ({ className, showText = true }: TLogo) => (
  <div className={cn('shrink-0', className)}>
    {showText ? (
      <Image src='/assets/logo/logo.svg' alt='Kloudspot' width={111} height={32} priority />
    ) : (
      <Image src='/assets/logo/icon.png' alt='Kloudspot' width={25} height={32} priority />
    )}
  </div>
);
