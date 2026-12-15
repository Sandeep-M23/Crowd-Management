import { Logo } from '@/components/shared/Logo';

export const SplashScreen = () => (
  <div className='flex h-screen w-full flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_50%_40%,#0b5d5a_0%,#0a4a48_45%,#14211f_100%)]'>
    <Logo className='live-pulse scale-125' />
    <div className='h-1 w-40 overflow-hidden rounded-full bg-white/20'>
      <div className='splash-bar h-full w-1/3 rounded-full bg-white' />
    </div>
  </div>
);
