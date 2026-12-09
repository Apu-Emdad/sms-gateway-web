import baseAxios, { isAxiosError } from 'axios';
import type { Result } from './types';

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export const API_KEY_HEADER = 'X-API-Key';

export const axios = baseAxios.create({ baseURL: API_URL });

let getApiKey: () => string = () => '';

/** Called once by the store, so this file doesn't import the store (no import cycle). */
export const configureInterceptor = (next: () => string) => {
  getApiKey = next;
};

/** Every route needs the chosen tenant's API key. */
axios.interceptors.request.use((config) => {
  config.headers.set(API_KEY_HEADER, getApiKey());
  return config;
});

/** The API's `message` for a failed request, or a fallback. */
export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong',
): string => {
  if (isAxiosError<Result>(error)) {
    return error.response?.data?.message ?? 'Could not reach the server';
  }
  return fallback;
};

/**
 * The details of a failed request: the validation errors the API lists in `data`,
 * e.g. "messages.1.to must be an E.164 phone number".
 */
export const getErrorDetails = (error: unknown): string[] => {
  if (isAxiosError<Result>(error)) {
    const data = error.response?.data?.data;
    if (Array.isArray(data)) return data.map(String);
  }
  return [];
};

/** The first validation error, or the API's message: for errors shown in one line. */
export const getFirstError = (error: unknown): string => {
  return getErrorDetails(error)[0] ?? getErrorMessage(error);
};
