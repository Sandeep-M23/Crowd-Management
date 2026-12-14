'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Logo } from '@/components/shared/Logo';
import { TextField } from '@/components/shared/TextField';
import { useAuth } from '@/context/auth';
import { useLoading } from '@/hooks/useLoading';
import { handleUserLogin } from '@/utils/apis/auth';
import { loginDefaults } from '@/utils/forms/defaults';
import { loginSchema, type TLoginForm } from '@/utils/forms/schemas';

export const Login = () => {
  const { signIn } = useAuth();
  const { loading, setLoading } = useLoading();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TLoginForm>({ resolver: zodResolver(loginSchema), defaultValues: loginDefaults });

  const onSubmit = async (values: TLoginForm) => {
    setFormError('');
    const result = await handleUserLogin({ payload: values, setLoading });

    if (result?.status === 200 && 'data' in result) {
      const data = result.data as string | { token?: string; accessToken?: string };
      const token = typeof data === 'string' ? data : (data.token ?? data.accessToken);

      if (token) return signIn(token);
      return setFormError('Sign in failed. Please try again.');
    }

    setFormError(
      result?.status === 401
        ? 'Invalid login ID or password.'
        : 'Unable to sign in right now. Please try again.',
    );
  };

  return (
    <main className='relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1c2523] px-6'>
      {/* Placeholder backdrop until the office photo is available */}
      <div
        aria-hidden='true'
        className='absolute inset-0 bg-[radial-gradient(ellipse_at_25%_30%,#3b4a47_0%,#1c2523_55%,#0f1514_100%)]'
      />
      <div
        aria-hidden='true'
        className='absolute inset-0 opacity-20 [background-image:linear-gradient(#ffffff14_1px,transparent_1px),linear-gradient(90deg,#ffffff14_1px,transparent_1px)] [background-size:56px_56px]'
      />

      <div className='relative flex w-full max-w-[1100px] items-center justify-between gap-12 max-lg:flex-col max-lg:gap-8'>
        <h1 className='max-w-md text-4xl font-medium leading-tight text-white max-lg:text-center max-lg:text-3xl'>
          Welcome to the
          <br />
          Crowd Management System
        </h1>

        <section className='w-full max-w-[360px] overflow-hidden rounded-lg bg-white shadow-2xl'>
          {/* Card header */}
          <div className='sidebar-bg flex h-[108px] items-center justify-center'>
            <Logo />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className='flex flex-col gap-5 p-6'>
            <TextField
              label='Log In'
              required
              autoComplete='username'
              placeholder='Enter your log in ID'
              error={errors.email?.message}
              {...register('email')}
            />

            <TextField
              label='Password'
              required
              type={showPassword ? 'text' : 'password'}
              autoComplete='current-password'
              error={errors.password?.message}
              trailing={
                <button
                  type='button'
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className='text-gray-700'
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              }
              {...register('password')}
            />

            {formError && (
              <p role='alert' className='-mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700'>
                {formError}
              </p>
            )}

            <button
              type='submit'
              disabled={loading.login}
              className='h-[42px] rounded-md bg-primary text-base text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70'
            >
              {loading.login ? 'Signing in…' : 'Login'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};
