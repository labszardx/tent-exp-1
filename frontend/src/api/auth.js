import apiClient from './client';

export const authApi = {
  register: (payload) =>
    apiClient.post('/auth/register', payload).then(r => r.data),

  login: (payload) =>
    apiClient.post('/auth/login', payload).then(r => r.data),

  verifyOtp: (payload) =>
    apiClient.post('/auth/verifyOTP', payload).then(r => r.data),

  resendOtp: (email) =>
    apiClient.post('/auth/resendOTP', { email }).then(r => r.data),

  validateUser: (email) =>
    apiClient.post('/auth/validateUser', { email }).then(r => r.data),

  getUserById: (userId) =>
    apiClient.get(`/auth/user/${userId}`).then(r => r.data),

  updateUser: (userId, payload) =>
    apiClient.put(`/auth/user/${userId}`, payload).then(r => r.data),

  updatePassword: (userId, payload) =>
    apiClient.put('/auth/updatePassword', { userId, ...payload }).then(r => r.data),

  requestTempPassword: (email) =>
    apiClient.put('/auth/temporaryPassword', { email }).then(r => r.data),
};
