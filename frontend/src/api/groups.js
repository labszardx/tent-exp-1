import apiClient from './client';

export const groupsApi = {
  create: (payload) =>
    apiClient.post('/groups', payload).then(r => r.data),

  getById: (id) =>
    apiClient.get(`/groups/${id}`).then(r => r.data),

  listByUser: (userId) =>
    apiClient.get('/groups', { params: { userId } }).then(r => r.data),

  update: (payload) =>
    apiClient.put('/groups', payload).then(r => r.data),

  addMembers: (groupId, requesterId, members) =>
    apiClient.post(`/groups/${groupId}/members`, { requesterId, members }).then(r => r.data),

  removeMember: (groupId, targetUserId, requesterId) =>
    apiClient.delete(`/groups/${groupId}/members/${targetUserId}`, {
      params: { requesterId },
    }).then(r => r.data),

  toggleAdmin: (groupId, targetUserId, requesterId, isAdmin) =>
    apiClient.put(`/groups/${groupId}/members/${targetUserId}/admin`, {
      requesterId, isAdmin,
    }).then(r => r.data),

  updateNickname: (groupId, userId, nickname) =>
    apiClient.put(`/groups/${groupId}/members/${userId}/nickname`, { nickname }).then(r => r.data),

  getSettlements: (groupId) =>
    apiClient.get(`/groups/${groupId}/settlements`).then(r => r.data),

  getUserSettlement: (groupId, userId) =>
    apiClient.get(`/groups/${groupId}/settlements/${userId}`).then(r => r.data),
};
