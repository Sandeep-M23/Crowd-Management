'use client';

import { TextField } from '@/components/shared/TextField';
import { useAuth } from '@/context/auth';
import { handleUserLogin } from '@/utils/apis/auth';
import { getErrorStatus } from '@/utils/services/axios/error';
import { loginDefaults } from '@/utils/forms/defaults';
import { loginSchema } from '@/utils/forms/schemas';
import type { TLoginForm } from '@/@types/forms/login.types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

export const LoginForm = () => {
  const { signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const login = useMutation({
    mutationFn: handleUserLogin,
    // A failed login is shown inline under the form, so it gets no toast
    meta: { silent: true },
    onSuccess: signIn,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TLoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaults,
  });

  const formError = login.error
    ? getErrorStatus(login.error) === 401
      ? 'Invalid login ID or password.'
      : 'Unable to sign in right now. Please try again.'
    : '';

  return (
    <form
      onSubmit={handleSubmit((values) => login.mutate(values))}
      noValidate
      aria-busy={login.isPending}
      className='flex flex-col gap-[22px] px-6 pb-6 pt-[25px]'
    >
      <TextField
        label='Email'
        required
        type='email'
        inputMode='email'
        autoComplete='username'
        placeholder='Enter your email address'
        disabled={login.isPending}
        error={errors.email?.message}
        {...register('email')}
      />

      <TextField
        label='Password'
        required
        type={showPassword ? 'text' : 'password'}
        autoComplete='current-password'
        placeholder='Enter your password'
        disabled={login.isPending}
        error={errors.password?.message}
        trailing={
          <button
            type='button'
            onClick={() => setShowPassword((v) => !v)}
            disabled={login.isPending}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className='text-gray-700'
          >
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        }
        {...register('password')}
      />

      {formError && (
        <p
          role='alert'
          className='-mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700'
        >
          {formError}
        </p>
      )}

      <button
        type='submit'
        disabled={login.isPending}
        className='-mt-1.5 flex h-[42px] items-center justify-center gap-2 rounded-lg bg-primary text-base text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70'
      >
        {login.isPending ? (
          <>
            <LoaderCircle size={18} className='animate-spin' aria-hidden='true' />
            Signing in…
          </>
        ) : (
          'Login'
        )}
      </button>
    </form>
  );
};
