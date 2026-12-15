'use client';

import { PATH } from '@/utils/constants/others/paths';
import Link from 'next/link';
import { useEffect } from 'react';
import type { TErrorPage } from '@/@types/pages/error.types';

const ErrorPage = ({ error, reset }: TErrorPage) => {
  // Log the error without showing its details to the user
  useEffect(() => {
    console.error(error.message);
  }, [error]);

  return (
    <div className='flex min-h-screen items-center justify-center bg-surface px-4'>
      <div className='flex w-full max-w-lg flex-col items-center gap-6 rounded-lg border border-line bg-white p-10 text-center shadow-sm'>
        <span className='text-7xl font-semibold tracking-tight text-primary'>
          500
        </span>
        <div className='flex flex-col gap-2'>
          <h1 className='text-2xl font-semibold text-ink'>
            Something went wrong
          </h1>
          <p className='text-sm text-muted'>
            We ran into an unexpected problem. Please try again in a moment.
          </p>
        </div>
        <div className='flex flex-wrap items-center justify-center gap-3'>
          <button
            onClick={reset}
            className='rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark'
          >
            Try again
          </button>
          <Link
            href={PATH.OVERVIEW}
            className='rounded-md border border-line px-5 py-2 text-sm font-medium text-ink hover:bg-surface'
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
