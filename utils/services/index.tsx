import axios, { type AxiosError, type AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '@/utils/constants/others/config';
import { COOKIES } from '@/utils/constants/others/cookies';
import { clearCookies } from '@/utils/helpers/others/cookies';
import { ApiError } from './apiError';

type TErrorBody = { errorMessage?: string; message?: string };

// Only 2xx counts as success; anything else is turned into an ApiError below
const checkStatus = (status: number) => status >= 200 && status < 300;

// The analytics calls can be slow, so the timeout is generous
const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  validateStatus: checkStatus,
  timeout: 90_000,
});

// Attach the token only when one exists; it is never logged
client.interceptors.request.use((config) => {
  const token = Cookies.get(COOKIES.AUTH_TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const toApiError = (error: AxiosError<TErrorBody>) => {
  const status = error.response?.status ?? 0;

  // No response at all: the server was unreachable or the request timed out
  if (!status) {
    return new ApiError(
      0,
      error.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again.'
        : 'Could not reach the server. Please try again.',
    );
  }

  // 5xx bodies are server internals, so only 4xx messages are passed through
  if (status >= 500) return new ApiError(status, 'Something went wrong. Please try again.');

  const body = error.response?.data;
  return new ApiError(status, body?.errorMessage ?? body?.message ?? `Request failed (${status})`);
};

client.interceptors.response.use(
  (res) => res,
  (error: AxiosError<TErrorBody>) => {
    // A cancelled request is expected (the query was replaced), so it passes through untouched
    if (axios.isCancel(error)) return Promise.reject(error);

    // An invalid session ends here, except on the login call where 401 just means wrong credentials
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      clearCookies();
    }
    return Promise.reject(toApiError(error));
  },
);

// Both helpers return the response body and throw an ApiError on failure
export const getData = async <T,>(endpoint: string, config: AxiosRequestConfig = {}) =>
  (await client.get<T>(endpoint, config)).data;

export const postData = async <T,>(
  endpoint: string,
  payload?: unknown,
  config: AxiosRequestConfig = {},
) => (await client.post<T>(endpoint, payload, config)).data;
