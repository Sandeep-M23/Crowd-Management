import { cn } from '@/utils/helpers/others/cn';
import type { TSkeleton } from '@/@types/components/ui.types';

export const Skeleton = ({ className }: TSkeleton) => (
  <div className={cn('animate-pulse rounded-md bg-gray-200', className)} aria-hidden='true' />
);
