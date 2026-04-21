import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groupsApi } from '../api/groups';
import useAuthStore from '../stores/authStore';
import { toast } from 'sonner';

export const useGroups = () => {
  const userId = useAuthStore(s => s.user?.id);

  return useQuery({
    queryKey: ['groups', userId],
    queryFn:  () => groupsApi.listByUser(userId),
    enabled:  !!userId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useGroup = (groupId) =>
  useQuery({
    queryKey: ['group', groupId],
    queryFn:  () => groupsApi.getById(groupId),
    enabled:  !!groupId,
    staleTime: 5 * 60 * 1000,
  });

export const useCreateGroup = () => {
  const qc = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);
  return useMutation({
    mutationFn: (payload) => groupsApi.create({ ...payload, createdBy: userId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (err) => toast.error(err.message),
  });
};

export const useAddMembers = (groupId) => {
  const qc = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);
  return useMutation({
    mutationFn: (members) => groupsApi.addMembers(groupId, userId, members),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['group', groupId] }),
    onError: (err) => toast.error(err.message),
  });
};

export const useGroupSettlement = (groupId, userId) =>
  useQuery({
    queryKey: ['settlement', groupId, userId],
    queryFn:  () => groupsApi.getUserSettlement(groupId, userId),
    enabled:  !!(groupId && userId),
    staleTime: 2 * 60 * 1000,
  });
