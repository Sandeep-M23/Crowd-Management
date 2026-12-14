import axios from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '@/utils/constants/others/config';
import { COOKIES } from '@/utils/constants/others/cookies';
import { PATH } from '@/utils/constants/others/paths';

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the token only when one exists; it is never logged
http.interceptors.request.use((config) => {
  const token = Cookies.get(COOKIES.AUTH_TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A gateway timeout on a slow analytics call is retried once, since the server usually has the result ready by then
http.interceptors.response.use(
  (res) => res,
  (error) => {
    const config = error?.config;
    if (error?.response?.status === 504 && config && !config.retried) {
      config.retried = true;
      return http.request(config);
    }
    return Promise.reject(error);
  },
);

// An expired or invalid session clears the cookie and returns to the login page
http.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLogin = error?.config?.url?.includes('/auth/login');
    if (error?.response?.status === 401 && !isLogin && typeof window !== 'undefined') {
      Cookies.remove(COOKIES.AUTH_TOKEN);
      window.location.assign(PATH.LOGIN);
    }
    return Promise.reject(error);
  },
);
