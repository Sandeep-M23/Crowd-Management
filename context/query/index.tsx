'use client';

import { shouldRetry } from '@/utils/helpers/others/retry';
import { getErrorMessage, isSessionExpired } from '@/utils/services/axios/error';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';

const makeClient = () =>
  new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        // An expired session is reported by the session handler, which signs the user out
        if (isSessionExpired(error)) return;
        if (query.state.data !== undefined) toast.error(getErrorMessage(error));
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.silent) return;
        toast.error(getErrorMessage(error));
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
  const [client] = useState(makeClient);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
