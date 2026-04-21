import axios, { AxiosError } from 'axios';

const RAW_BASE =
  process.env.EXPO_PUBLIC_TENT_API_URL ??
  'https://tent-backend-569154582043.asia-south1.run.app/api/v1';

export const api = axios.create({
  baseURL: RAW_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor: normalize backend error envelope
api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<any>) => {
    const data = err.response?.data;
    const message =
      (typeof data === 'object' && (data?.message || data?.error)) ||
      err.message ||
      'Something went wrong';
    const status = err.response?.status ?? 0;
    // Attach normalized message for UI toasts
    (err as any).userMessage = message;
    (err as any).httpStatus = status;
    return Promise.reject(err);
  }
);

// Retry helper: exponential backoff on 5xx up to 2 tries
export async function withRetry<T>(fn: () => Promise<T>, tries = 2): Promise<T> {
  let lastErr: any;
  for (let attempt = 0; attempt <= tries; attempt++) {
    try {
      return await fn();
    } catch (e: any) {
      lastErr = e;
      const status = e?.httpStatus ?? e?.response?.status;
      if (!(status >= 500 && status < 600)) break;
      await new Promise((r) => setTimeout(r, 250 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
}

export function errMsg(e: any): string {
  return e?.userMessage ?? e?.message ?? 'Something went wrong';
}
