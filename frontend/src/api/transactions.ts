import { api } from './client';
import type { Transaction } from './types';

export const transactionsApi = {
  create: async (payload: Transaction): Promise<Transaction> => {
    const { data } = await api.post<Transaction>('/transactions', payload);
    return data;
  },
  getById: async (id: string): Promise<Transaction> => {
    const { data } = await api.get<Transaction>(`/transactions/${id}`);
    return data;
  },
  getByGroup: async (groupId: string): Promise<Transaction[]> => {
    const { data } = await api.get<Transaction[]>(`/transactions/group/${groupId}`);
    return data;
  },
};
