import { api } from './client';
import type { Group, GroupMember, SettlementPlan } from './types';

export const groupsApi = {
  create: async (payload: Partial<Group> & { name: string; members: GroupMember[] }): Promise<Group> => {
    const { data } = await api.post<Group>('/groups', payload);
    return data;
  },
  getById: async (id: string): Promise<Group> => {
    const { data } = await api.get<Group>(`/groups/${id}`);
    return data;
  },
  listByUser: async (userId: string): Promise<Group[]> => {
    const { data } = await api.get<Group[]>('/groups', { params: { userId } });
    return data;
  },
  update: async (payload: Partial<Group> & { id: string }): Promise<Group> => {
    const { data } = await api.put<Group>('/groups', payload);
    return data;
  },
  addMembers: async (groupId: string, requesterId: string, members: GroupMember[]): Promise<Group> => {
    const { data } = await api.post<Group>(`/groups/${groupId}/members`, members, { params: { requesterId } });
    return data;
  },
  removeMember: async (groupId: string, targetUserId: string, requesterId: string): Promise<Group> => {
    const { data } = await api.delete<Group>(`/groups/${groupId}/members/${targetUserId}`, { params: { requesterId } });
    return data;
  },
  toggleAdmin: async (groupId: string, targetUserId: string, requesterId: string): Promise<Group> => {
    const { data } = await api.patch<Group>(`/groups/${groupId}/members/${targetUserId}/admin`, null, { params: { requesterId } });
    return data;
  },
  updateNickname: async (groupId: string, userId: string, nickname: string, requesterId: string): Promise<Group> => {
    const { data } = await api.patch<Group>(
      `/groups/${groupId}/members/${userId}/nickname`,
      null,
      { params: { nickname, requesterId } }
    );
    return data;
  },
  getSettlements: async (groupId: string): Promise<SettlementPlan[]> => {
    const { data } = await api.get<SettlementPlan[]>(`/groups/${groupId}/settlements`);
    return data;
  },
  getUserSettlement: async (groupId: string, userId: string): Promise<SettlementPlan> => {
    const { data } = await api.get<SettlementPlan>(`/groups/${groupId}/settlements/${userId}`);
    return data;
  },
};
