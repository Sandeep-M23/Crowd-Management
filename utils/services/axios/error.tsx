import type { TErrorBody } from '@/@types/api/error.types';
import axios, { type AxiosError } from 'axios';

// HTTP status of a failed request: 0 when no response came back, undefined for non-request errors
export const getErrorStatus = (error: unknown) =>
  axios.isAxiosError(error) ? (error.response?.status ?? 0) : undefined;

// The server answers 401 when no token is sent, and 403 "Invalid or expired token" when the token is rejected.
// A plain 403 can also mean "not allowed", so that case is only an expired session when the message says so.
export const isSessionExpired = (error: unknown) => {
  if (!axios.isAxiosError<TErrorBody>(error)) return false;

  const status = error.response?.status;
  if (status === 401) return true;

  const body = error.response?.data;
  return status === 403 && /invalid or expired token/i.test(body?.message ?? body?.errorMessage ?? '');
};

// User-facing text for a failed request
export const getErrorMessage = (error: unknown) => {
  const status = getErrorStatus(error);

  // No response at all: the server was unreachable or the request timed out
  if (status === 0) {
    return axios.isAxiosError(error) && error.code === 'ECONNABORTED'
      ? 'The request timed out. Please try again.'
      : 'Could not reach the server. Please try again.';
  }

  // 5xx bodies are server internals, so only 4xx messages are passed through
  if (status === undefined || status >= 500) return 'Something went wrong. Please try again.';

  const body = (error as AxiosError<TErrorBody>).response?.data;
  return body?.errorMessage ?? body?.message ?? `Request failed (${status})`;
};
