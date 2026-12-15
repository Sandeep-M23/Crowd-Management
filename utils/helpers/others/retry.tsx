import { getErrorStatus } from '@/utils/services/axios/error';

// Retry network failures and server errors, at most twice; a 4xx will not change on a second try
export const shouldRetry = (failures: number, error: unknown) => {
  if (failures >= 2) return false;
  const status = getErrorStatus(error);
  return status === undefined || status === 0 || status >= 500;
};
