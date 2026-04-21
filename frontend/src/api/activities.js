import apiClient from './client';

export const activitiesApi = {
  getByGroup: (groupId, page = 0, size = 20) =>
    apiClient.get(`/activities/group/${groupId}`, { params: { page, size } }).then(r => r.data),

  fetchMultiGroup: (groupIds, page = 0, size = 20) =>
    apiClient.post('/activities/fetch', { groupIds, page, size }).then(r => r.data),
};
