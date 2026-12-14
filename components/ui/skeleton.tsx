import { cn } from '@/utils/helpers/others/cn';

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('animate-pulse rounded-md bg-gray-200', className)} aria-hidden='true' />
);
