import { useInfiniteQuery } from '@tanstack/react-query';
import { activitiesApi } from '../api/activities';

export const useActivities = (groupIds) =>
  useInfiniteQuery({
    queryKey: ['activities', groupIds],
    queryFn: ({ pageParam = 0 }) =>
      activitiesApi.fetchMultiGroup(groupIds, pageParam, 20),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      // If API returns fewer than page size, no more pages
      const items = lastPage?.content ?? lastPage ?? [];
      if (items.length < 20) return undefined;
      return pages.length;
    },
    enabled: groupIds?.length > 0,
    staleTime: 2 * 60 * 1000,
  });

export const useGroupActivities = (groupId) =>
  useInfiniteQuery({
    queryKey: ['activities', 'group', groupId],
    queryFn: ({ pageParam = 0 }) =>
      activitiesApi.getByGroup(groupId, pageParam, 20),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const items = lastPage?.content ?? lastPage ?? [];
      if (items.length < 20) return undefined;
      return (lastPage?.number ?? 0) + 1;
    },
    enabled: !!groupId,
    staleTime: 2 * 60 * 1000,
  });
