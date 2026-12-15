import { LoginForm } from '@/components/block/Login/LoginForm';
import Image from 'next/image';

const LoginPage = () => {
  return (
    <main className='relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1c2523] px-6'>
      {/* Office photo with a dark overlay so the headline stays readable */}
      <div
        aria-hidden='true'
        className="absolute inset-0 bg-[url('/assets/img/login-wrapper.png')] bg-cover bg-center"
      />
      <div aria-hidden='true' className='absolute inset-0 bg-black/40' />

      <div className='relative flex w-full max-w-[1110px] items-center justify-between gap-12 max-lg:flex-col max-lg:gap-8'>
        <h1 className='max-w-xl bg-[#1a1a1a]/10 text-[34px] font-medium leading-[40px] tracking-[-0.01em] text-white max-lg:text-center max-lg:text-3xl'>
          Welcome to the
          <br />
          Crowd Management System
        </h1>

        <section className='w-full max-w-[360px] overflow-hidden rounded-lg bg-white shadow-2xl'>
          {/* Card header */}
          <div className="flex h-[109px] items-center justify-center bg-[url('/assets/img/login-header.png')] bg-cover bg-center">
            <Image
              src='/assets/logo/logo.png'
              alt='Kloudspot'
              width={331}
              height={95}
              priority
              className='h-auto w-[150px]'
            />
          </div>

          <LoginForm />
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
