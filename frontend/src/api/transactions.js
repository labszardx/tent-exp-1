import apiClient from './client';

export const transactionsApi = {
  create: (payload) =>
    apiClient.post('/transactions', payload).then(r => r.data),

  getById: (id) =>
    apiClient.get(`/transactions/${id}`).then(r => r.data),

  getByGroup: (groupId) =>
    apiClient.get(`/transactions/group/${groupId}`).then(r => r.data),
};
