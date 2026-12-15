'use client';

import { SPLASH_MS } from '@/utils/constants/others/config';
import { PATH } from '@/utils/constants/others/paths';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SplashScreen } from './index';

export const SplashGate = () => {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const crossesLogin =
      previous.current !== null &&
      (previous.current === PATH.LOGIN || pathname === PATH.LOGIN);

    const isFirstLoad = previous.current === null;
    previous.current = pathname;

    if (!isFirstLoad && !crossesLogin) return;

    // Restart the countdown so an earlier timer cannot hide the splash too soon
    setVisible(true);
    clearTimeout(timer.current);

    timer.current = setTimeout(() => setVisible(false), SPLASH_MS);
  }, [pathname]);

  // Clear the pending timer when the app unmounts
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!visible) return null;

  return (
    <div className='fixed inset-0 z-50'>
      <SplashScreen />
    </div>
  );
};
