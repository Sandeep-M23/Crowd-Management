import { PATH } from '@/utils/constants/others/paths';
import Link from 'next/link';

const NotFound = () => {
  return (
    <div className='flex min-h-screen items-center justify-center bg-surface px-4'>
      <div className='flex w-full max-w-lg flex-col items-center gap-6 rounded-lg border border-line bg-white p-10 text-center shadow-sm'>
        <span className='text-7xl font-semibold tracking-tight text-primary'>
          404
        </span>
        <div className='flex flex-col gap-2'>
          <h1 className='text-2xl font-semibold text-ink'>
            We can&apos;t find that page
          </h1>
          <p className='text-sm text-muted'>
            It may have been moved or removed. Check the URL or head back to the
            dashboard.
          </p>
        </div>
        <Link
          href={PATH.OVERVIEW}
          className='rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark'
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
