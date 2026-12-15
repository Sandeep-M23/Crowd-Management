import { forwardRef, useId } from 'react';
import { cn } from '@/utils/helpers/others/cn';
import type { TTextField } from '@/@types/components/text-field.types';

// Outlined input whose label sits on the top border, as in the design
export const TextField = forwardRef<HTMLInputElement, TTextField>(
  ({ label, error, trailing, className, required, ...props }, ref) => {
    const id = useId();
    const errorId = `${id}-error`;

    return (
      <div className='w-full'>
        <div
          className={cn(
            'relative flex h-11 items-center rounded-[1.5px] border bg-white px-3 focus-within:border-primary has-[input:disabled]:bg-gray-100 has-[input:disabled]:text-gray-500',
            error ? 'border-red-500' : 'border-[#e7e7e7]',
          )}
        >
          <label htmlFor={id} className='absolute -top-2 left-2 bg-white px-1 text-xs text-[#737373]'>
            {label}
            {required && ' *'}
          </label>
          <input
            id={id}
            ref={ref}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn('h-full min-w-0 flex-1 bg-transparent text-sm outline-none', className)}
            {...props}
          />
          {trailing}
        </div>
        {error && (
          <p id={errorId} className='mt-1 text-xs text-red-600'>
            {error}
          </p>
        )}
      </div>
    );
  },
);

TextField.displayName = 'TextField';
