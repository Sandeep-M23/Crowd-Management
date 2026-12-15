import type { TErrorBody } from '@/@types/api/error.types';
import { COOKIES } from '@/utils/constants/others/cookies';
import axios, { type AxiosError } from 'axios';
import Cookies from 'js-cookie';
import { isSessionExpired } from './error';
import { notifySessionExpired } from './session';

// Only 2xx counts as success; anything else rejects
const checkStatus = (status: number) => status >= 200 && status < 300;

// The analytics calls can be slow, so the timeout is generous
export const client = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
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

client.interceptors.response.use(
  (res) => res,
  (error: AxiosError<TErrorBody>) => {
    // An expired or invalid token ends the session, except on the login call where 401 just means wrong credentials
    if (isSessionExpired(error) && !error.config?.url?.includes('/auth/login')) {
      notifySessionExpired();
    }
    return Promise.reject(error);
  },
);
