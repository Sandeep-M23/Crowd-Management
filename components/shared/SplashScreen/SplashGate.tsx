'use client';

import { SPLASH_MAX_MS, SPLASH_MS } from '@/utils/constants/others/config';
import { PATH } from '@/utils/constants/others/paths';
import { useIsFetching } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SplashScreen } from './index';

// How long the data layer must stay idle before the page is treated as ready
const IDLE_MS = 250;

export const SplashGate = () => {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);
  const minTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const maxTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fetching = useIsFetching();
  const [visible, setVisible] = useState(true);
  const [minElapsed, setMinElapsed] = useState(false);

  // Show the splash on the first load and whenever the user crosses the login page
  useEffect(() => {
    const crossesLogin =
      previous.current !== null &&
      (previous.current === PATH.LOGIN || pathname === PATH.LOGIN);

    const isFirstLoad = previous.current === null;
    previous.current = pathname;

    if (!isFirstLoad && !crossesLogin) return;

    // Restart both countdowns so an earlier timer cannot hide the splash too soon
    setVisible(true);
    setMinElapsed(false);
    clearTimeout(minTimer.current);
    clearTimeout(maxTimer.current);

    minTimer.current = setTimeout(() => setMinElapsed(true), SPLASH_MS);
    // Safety net: a slow or failing request must not keep the splash up forever
    maxTimer.current = setTimeout(() => setVisible(false), SPLASH_MAX_MS);
  }, [pathname]);

  // Hide once the minimum time has passed and the page's data has loaded, so the user lands on a finished screen
  useEffect(() => {
    if (!visible || !minElapsed) return;

    // The login page loads no data, so it only needs the minimum time
    if (pathname === PATH.LOGIN) {
      setVisible(false);
      return;
    }

    if (fetching > 0) return;

    // The next batch of requests (for example the figures after the site list) may be about to start
    const idle = setTimeout(() => setVisible(false), IDLE_MS);
    return () => clearTimeout(idle);
  }, [visible, minElapsed, fetching, pathname]);

  // Clear the pending timers when the app unmounts
  useEffect(
    () => () => {
      clearTimeout(minTimer.current);
      clearTimeout(maxTimer.current);
    },
    [],
  );

  if (!visible) return null;

  return (
    <div className='fixed inset-0 z-50'>
      <SplashScreen />
    </div>
  );
};
