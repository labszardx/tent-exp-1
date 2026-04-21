import { api } from './client';
import type { User, LoginRequest, RegisterRequest, VerifyOtpRequest, EmailRequest } from './types';

export const authApi = {
  login: async (payload: LoginRequest): Promise<User> => {
    const { data } = await api.post<User>('/auth/login', payload);
    return data;
  },
  register: async (payload: RegisterRequest): Promise<User> => {
    const { data } = await api.post<User>('/auth/register', payload);
    return data;
  },
  verifyOtp: async (payload: VerifyOtpRequest): Promise<User> => {
    const { data } = await api.post<User>('/auth/verify-otp', payload);
    return data;
  },
  resendOtp: async (payload: EmailRequest): Promise<void> => {
    await api.post('/auth/resend-otp', payload);
  },
  validateUser: async (email: string): Promise<User> => {
    const { data } = await api.post<User>('/auth/validateUser', { email });
    return data;
  },
  getUserById: async (userId: string): Promise<User> => {
    const { data } = await api.get<User>('/auth/getUserById', { params: { userId } });
    return data;
  },
  updateUser: async (payload: Partial<User> & { id: string }): Promise<User> => {
    const { data } = await api.put<User>('/auth/updateUser', payload);
    return data;
  },
  updatePassword: async (payload: { email: string; oldPassword: string; newPassword: string }): Promise<void> => {
    await api.put('/auth/updatePassword', payload);
  },
  tempPassword: async (email: string): Promise<void> => {
    await api.put('/auth/temporaryPassword', { email });
  },
};
