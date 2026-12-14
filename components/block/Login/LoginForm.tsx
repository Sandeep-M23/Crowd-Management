'use client';

import { TextField } from '@/components/shared/TextField';
import { useAuth } from '@/context/auth';
import { useLoading } from '@/hooks/useLoading';
import { handleUserLogin } from '@/utils/apis/auth';
import { loginDefaults } from '@/utils/forms/defaults';
import { loginSchema, type TLoginForm } from '@/utils/forms/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

export const LoginForm = () => {
  const { signIn } = useAuth();
  const { loading, setLoading } = useLoading();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TLoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaults,
  });

  const onSubmit = async (values: TLoginForm) => {
    setFormError('');
    const result = await handleUserLogin({ payload: values, setLoading });

    if (result?.status === 200 && 'data' in result) {
      const data = result.data as
        | string
        | { token?: string; accessToken?: string };
      const token =
        typeof data === 'string' ? data : (data.token ?? data.accessToken);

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
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className='flex flex-col gap-5 p-6'
    >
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
        placeholder='Enter your password'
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
        <p
          role='alert'
          className='-mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700'
        >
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
  );
};
