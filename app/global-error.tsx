'use client';

const GlobalError = () => {
  return (
    <html lang='en'>
      <body className='flex min-h-screen items-center justify-center bg-surface px-4'>
        <div className='flex w-full max-w-lg flex-col items-center gap-6 rounded-lg border border-line bg-white p-10 text-center shadow-sm'>
          <span className='text-7xl font-semibold tracking-tight text-primary'>
            500
          </span>
          <div className='flex flex-col gap-2'>
            <h1 className='text-2xl font-semibold text-ink'>
              Something went wrong
            </h1>
            <p className='text-sm text-muted'>
              The app failed to load. Please reload the page.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className='rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark'
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
};

export default GlobalError;
