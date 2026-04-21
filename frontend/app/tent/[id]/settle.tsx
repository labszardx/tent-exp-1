import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator, Platform, Share } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeContainer } from '../../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../../src/stores/authStore';
import { useUIStore } from '../../../src/stores/uiStore';
import { groupsApi } from '../../../src/api/groups';
import { transactionsApi } from '../../../src/api/transactions';
import { theme, colors, radii, spacing } from '../../../src/theme/tokens';
import { AmountText } from '../../../src/components/shared/AmountText';
import { Avatar } from '../../../src/components/shared/Avatar';
import { SkeletonCard } from '../../../src/components/shared/SkeletonRow';
import { EmptyState } from '../../../src/components/shared/EmptyState';
import { HandshakeIcon, ChevronLeft, SettledFlagIcon } from '../../../src/components/shared/icons';
import { errMsg } from '../../../src/api/client';

export default function SettleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useUIStore((s) => s.showToast);
  const qc = useQueryClient();

  const planQuery = useQuery({
    queryKey: ['settlement', id, user?.id],
    queryFn: () => groupsApi.getUserSettlement(String(id), user!.id),
    enabled: !!id && !!user,
  });
  const groupQuery = useQuery({ queryKey: ['group', id], queryFn: () => groupsApi.getById(String(id)), enabled: !!id });

  const record = useMutation({
    mutationFn: (payment: { otherUserId: string; amount: number; direction: 'out' | 'in' }) => {
      const from = payment.direction === 'out' ? user!.id : payment.otherUserId;
      const to = payment.direction === 'out' ? payment.otherUserId : user!.id;
      return transactionsApi.create({
        groupId: String(id),
        type: 'SETTLEMENT',
        category: 'SETTLEMENT',
        payerId: from,
        totalAmount: payment.amount,
        description: 'Settlement',
        splitDetails: [{ userId: to, amount: payment.amount }],
        createdBy: user!.id,
      } as any);
    },
    onSuccess: () => {
      showToast('All squared away', 'success');
      qc.invalidateQueries({ queryKey: ['settlement', id] });
      qc.invalidateQueries({ queryKey: ['group', id] });
      qc.invalidateQueries({ queryKey: ['transactions', id] });
      qc.invalidateQueries({ queryKey: ['groups', user?.id] });
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const handleShare = async (otherUserId: string, amount: number) => {
    const link = `https://pitch-preview-8.preview.emergentagent.com/settle?groupId=${id}&from=${user?.id}&to=${otherUserId}&amount=${amount}`;
    const message = `Settling ₹${amount.toFixed(2)} on Tent → ${link}`;
    try { await Share.share({ message }); } catch {}
  };

  const plan = planQuery.data;
  const loading = planQuery.isLoading || groupQuery.isLoading;
  const allSettled = plan && plan.suggestedPayments.length === 0 && plan.expectedIncoming.length === 0;

  return (
    <SafeContainer>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} style={{ padding: 6 }} testID="settle-back"><ChevronLeft size={24} color={theme.text} /></Pressable>
        <Text style={styles.title}>Clear the campsite</Text>
        <View style={{ width: 32 }} />
      </View>

      {loading ? (
        <View style={{ padding: 16 }}><SkeletonCard /></View>
      ) : allSettled ? (
        <EmptyState icon={<SettledFlagIcon size={52} color={colors.positive} />} title="Even ground" subtitle="You're all square in this tent." testID="settle-empty" />
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          data={[
            ...(plan?.suggestedPayments ?? []).map((p) => ({ ...p, direction: 'out' as const })),
            ...(plan?.expectedIncoming ?? []).map((p) => ({ ...p, direction: 'in' as const })),
          ]}
          keyExtractor={(_, i) => String(i)}
          ListHeaderComponent={
            <View style={styles.balCard}>
              <Text style={styles.balLabel}>Your balance in {groupQuery.data?.name ?? 'this tent'}</Text>
              <AmountText amount={Math.abs(plan?.currentBalance ?? 0)} size="3xl" bold style={{ color: (plan?.currentBalance ?? 0) < 0 ? colors.negative : colors.positive }} />
            </View>
          }
          renderItem={({ item }) => {
            const you = item.direction === 'out';
            return (
              <View style={styles.payCard} testID={`pay-${item.otherUserId}`}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar name={item.otherUserNickname ?? '?'} size={40} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.payTitle}>{you ? 'You pay' : 'Pays you'}</Text>
                    <Text style={styles.payName}>{item.otherUserNickname ?? 'Tentmate'}</Text>
                  </View>
                  <AmountText amount={item.amount} size="lg" bold style={{ color: you ? colors.negative : colors.positive }} />
                </View>
                <View style={styles.payBtns}>
                  <Pressable testID={`record-${item.otherUserId}`} onPress={() => record.mutate({ otherUserId: item.otherUserId, amount: item.amount, direction: item.direction })} disabled={record.isPending} style={styles.recordBtn}>
                    <HandshakeIcon size={16} color="#fff" />
                    <Text style={styles.recordText}>{record.isPending ? 'Recording…' : 'Record payment'}</Text>
                  </Pressable>
                  <Pressable testID={`share-${item.otherUserId}`} onPress={() => handleShare(item.otherUserId, item.amount)} style={styles.shareBtn}>
                    <Text style={styles.shareText}>Share link</Text>
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeContainer>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  title: { flex: 1, color: theme.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  balCard: { padding: spacing[5], borderRadius: radii.lg, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800, marginBottom: 14 },
  balLabel: { color: theme.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  payCard: { padding: 14, borderRadius: radii.md, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800, marginBottom: 10 },
  payTitle: { color: theme.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  payName: { color: theme.text, fontSize: 15, fontWeight: '700', marginTop: 2 },
  payBtns: { flexDirection: 'row', gap: 8, marginTop: 12 },
  recordBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.primary600, paddingVertical: 10, borderRadius: radii.sm },
  recordText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  shareBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radii.sm, borderWidth: 1, borderColor: colors.gray700 },
  shareText: { color: theme.text, fontWeight: '600', fontSize: 13 },
});
