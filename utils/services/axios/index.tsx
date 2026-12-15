import type { AxiosRequestConfig } from 'axios';
import { client } from './axios';

export const getData = async <T,>(
  endpoint: string,
  config: AxiosRequestConfig = {},
) => (await client.get<T>(endpoint, config)).data;

export const postData = async <T,>(
  endpoint: string,
  payload?: unknown,
  config: AxiosRequestConfig = {},
) => (await client.post<T>(endpoint, payload, config)).data;
