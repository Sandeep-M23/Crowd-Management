'use client';

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { isApiError } from '@/utils/services/apiError';

const MAX_RETRIES = 2;

// Retry network failures and server errors; a 4xx will not change on a second try
const shouldRetry = (failures: number, error: unknown) => {
  if (failures >= MAX_RETRIES) return false;
  return !isApiError(error) || error.status === 0 || error.status >= 500;
};

const messageOf = (error: unknown) =>
  isApiError(error) ? error.message : 'Something went wrong. Please try again.';

const makeClient = () =>
  new QueryClient({
    queryCache: new QueryCache({
      // A first-load failure is shown by the component itself; only a failed refresh needs a toast
      onError: (error, query) => {
        if (query.state.data !== undefined) toast.error(messageOf(error));
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.silent) return;
        toast.error(messageOf(error));
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 10 * 60_000,
        retry: shouldRetry,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
        refetchOnWindowFocus: false,
      },
    },
  });

export const QueryProvider = ({ children }: TChildren) => {
  // Created once per browser session, never at module level, so the cache is not shared between users
  const [client] = useState(makeClient);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
