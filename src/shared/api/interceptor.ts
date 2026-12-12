import baseAxios, { isAxiosError } from 'axios';
import type { Result } from './types';

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export const API_KEY_HEADER = 'X-API-Key';

export const axios = baseAxios.create({ baseURL: API_URL });

let getApiKey: () => string = () => '';

export const configureInterceptor = (next: () => string) => {
  getApiKey = next;
};

axios.interceptors.request.use((config) => {
  config.headers.set(API_KEY_HEADER, getApiKey());
  return config;
});

export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong',
): string => {
  if (isAxiosError<Result>(error)) {
    return error.response?.data?.message ?? 'Could not reach the server';
  }
  return fallback;
};

export const getErrorDetails = (error: unknown): string[] => {
  if (isAxiosError<Result>(error)) {
    const data = error.response?.data?.data;
    if (Array.isArray(data)) return data.map(String);
  }
  return [];
};

export const getFirstError = (error: unknown): string => {
  return getErrorDetails(error)[0] ?? getErrorMessage(error);
};
