import axios from 'axios';

const BASE = 'https://tent-backend-569154582043.asia-south1.run.app/api/v1';

const apiClient = axios.create({
  baseURL: BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

/* Request interceptor — attach userId from store if available */
apiClient.interceptors.request.use((config) => {
  // No bearer token per spec — userId passed as query param per endpoint
  return config;
});

/* Response interceptor — normalize errors */
apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    // Retry logic for 5xx (max 2 retries)
    if (error.response?.status >= 500 && !originalRequest._retryCount) {
      originalRequest._retryCount = 0;
    }
    if (error.response?.status >= 500 && originalRequest._retryCount < 2) {
      originalRequest._retryCount += 1;
      const delay = originalRequest._retryCount * 200;
      await new Promise(r => setTimeout(r, delay));
      return apiClient(originalRequest);
    }
    // Normalize error shape
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Something went wrong. Try again.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
