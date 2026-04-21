import axios from 'axios';

const BASE = process.env.REACT_APP_TENT_API_URL;

const apiClient = axios.create({
  baseURL: BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/* Request interceptor — no bearer token per spec; userId is passed as query param per endpoint */
apiClient.interceptors.request.use((config) => config);

/* Response interceptor — retry 5xx (max 2) and normalize errors */
apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config ?? {};
    const status = error.response?.status;
    if (status >= 500) {
      originalRequest._retryCount = originalRequest._retryCount ?? 0;
      if (originalRequest._retryCount < 2) {
        originalRequest._retryCount += 1;
        await new Promise((r) => setTimeout(r, 200 * originalRequest._retryCount));
        return apiClient(originalRequest);
      }
    }
    const data = error.response?.data;
    const message =
      (typeof data === 'string' && data) ||
      data?.message ||
      data?.error ||
      error.message ||
      'Something went wrong. Try again.';
    const err = new Error(message);
    err.status = status;
    return Promise.reject(err);
  }
);

export default apiClient;
