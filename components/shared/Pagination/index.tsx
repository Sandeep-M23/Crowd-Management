import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/helpers/others/cn';
import type { TPagination } from '@/@types/components/pagination.types';

// Shows every page for short lists, otherwise first, last and a window around the current page
const getPages = (page: number, total: number): (number | 'gap')[] => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set([1, total, page - 1, page, page + 1]);
  if (page <= 2) [2, 3].forEach((p) => pages.add(p));
  if (page >= total - 1) [total - 2, total - 1].forEach((p) => pages.add(p));

  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | 'gap')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap');
    out.push(p);
  });
  return out;
};

export const Pagination = ({ page, totalPages, onChange }: TPagination) => {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label='Pagination' className='flex items-center justify-center gap-4 py-0.5 text-sm'>
      <button
        type='button'
        aria-label='Previous page'
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className='disabled:opacity-30'
      >
        <ChevronLeft size={18} />
      </button>

      {getPages(page, totalPages).map((p, i) =>
        p === 'gap' ? (
          <span key={`gap-${i}`} className='rounded border border-ink px-1.5 leading-4' aria-hidden='true'>
            …
          </span>
        ) : (
          <button
            key={p}
            type='button'
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'relative min-w-4 px-0.5 pb-1',
              p === page && 'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary',
            )}
          >
            {p}
          </button>
        ),
      )}

      <button
        type='button'
        aria-label='Next page'
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className='disabled:opacity-30'
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
};
