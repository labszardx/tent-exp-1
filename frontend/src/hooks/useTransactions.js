import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi } from '../api/transactions';
import useAuthStore from '../stores/authStore';
import { toast } from 'sonner';
import { COPY } from '../theme/vocabulary';

export const useTransactions = (groupId) =>
  useQuery({
    queryKey: ['transactions', groupId],
    queryFn:  () => transactionsApi.getByGroup(groupId),
    enabled:  !!groupId,
    staleTime: 3 * 60 * 1000,
  });

export const useCreateTransaction = (groupId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => transactionsApi.create(payload),
    onMutate: async (payload) => {
      await qc.cancelQueries({ queryKey: ['transactions', groupId] });
      const prev = qc.getQueryData(['transactions', groupId]);
      qc.setQueryData(['transactions', groupId], (old) => [
        ...(old ?? []),
        { ...payload, id: `optimistic-${Date.now()}`, createdAt: new Date().toISOString() },
      ]);
      return { prev };
    },
    onError: (err, _v, ctx) => {
      qc.setQueryData(['transactions', groupId], ctx.prev);
      toast.error(err.message);
    },
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: ['transactions', groupId] });
      qc.invalidateQueries({ queryKey: ['activities'] });
      qc.invalidateQueries({ queryKey: ['settlement'] });
      const amount = (payload.amount / 100).toFixed(0);
      const n = payload.splits?.length ?? 1;
      toast.success(COPY.expenseAdded(amount, n));
    },
  });
};
