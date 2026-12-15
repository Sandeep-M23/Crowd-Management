import { Logo } from '@/components/shared/Logo';

// Full-screen branded loader shown while a route is loading
export const SplashScreen = () => (
  <div className='sidebar-bg flex h-screen w-full flex-col items-center justify-center gap-6'>
    <Logo className='live-pulse scale-125' />
    <div className='h-1 w-40 overflow-hidden rounded-full bg-white/20'>
      <div className='splash-bar h-full w-1/3 rounded-full bg-white' />
    </div>
  </div>
);
