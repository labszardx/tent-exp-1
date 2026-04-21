import { api } from './client';
import type { Activity, Page } from './types';

export const activitiesApi = {
  getByGroup: async (groupId: string, page = 0, size = 20): Promise<Page<Activity>> => {
    const { data } = await api.get<Page<Activity>>(`/activities/group/${groupId}`, {
      params: { page, size },
    });
    return data;
  },
  fetchMultiGroup: async (groupIds: string[], page = 0, size = 20): Promise<Page<Activity>> => {
    const { data } = await api.post<Page<Activity>>(`/activities/fetch`, groupIds, {
      params: { page, size },
    });
    return data;
  },
};
