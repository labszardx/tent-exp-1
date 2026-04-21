import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { format } from 'date-fns';
import { SafeContainer } from '../../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../../src/stores/authStore';
import { groupsApi } from '../../../src/api/groups';
import { transactionsApi } from '../../../src/api/transactions';
import { theme, colors, radii, spacing } from '../../../src/theme/tokens';
import { AmountText } from '../../../src/components/shared/AmountText';
import { Avatar } from '../../../src/components/shared/Avatar';
import { SkeletonCard } from '../../../src/components/shared/SkeletonRow';
import { EmptyState } from '../../../src/components/shared/EmptyState';
import { FAB } from '../../../src/components/shared/FAB';
import { CATEGORY_ICON, ChevronLeft, HandshakeIcon, MembersIcon, TrailIcon, ReceiptScrollIcon } from '../../../src/components/shared/icons';
import { AddExpenseSheet } from '../../../src/components/expense/AddExpenseSheet';
import { VOCAB } from '../../../src/utils/vocabulary';
import type { Transaction } from '../../../src/api/types';

export default function TentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [sheetOpen, setSheetOpen] = useState(false);

  const groupQuery = useQuery({ queryKey: ['group', id], queryFn: () => groupsApi.getById(String(id)), enabled: !!id });
  const txQuery = useQuery({ queryKey: ['transactions', id], queryFn: () => transactionsApi.getByGroup(String(id)), enabled: !!id });

  const bal = user && groupQuery.data ? (groupQuery.data.userStats?.[user.id]?.balance ?? 0) : 0;

  // Group by month
  const months = useMemo(() => {
    const buckets: Record<string, Transaction[]> = {};
    const order: string[] = [];
    for (const t of (txQuery.data ?? []).sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))) {
      const key = t.createdAt ? format(new Date(t.createdAt), 'MMMM yyyy') : 'Other';
      if (!buckets[key]) { buckets[key] = []; order.push(key); }
      buckets[key].push(t);
    }
    const flat: Array<{ type: 'header' | 'item'; key: string; title?: string; tx?: Transaction }> = [];
    order.forEach((k) => {
      flat.push({ type: 'header', key: `h-${k}`, title: k });
      buckets[k].forEach((t) => flat.push({ type: 'item', key: t.id!, tx: t }));
    });
    return flat;
  }, [txQuery.data]);

  const activeMembers = (groupQuery.data?.members ?? []).filter((m) => m.status !== 'LEFT' && m.status !== 'REMOVED');

  return (
    <SafeContainer>
      <View style={styles.topRow}>
        <Pressable onPress={() => router.back()} style={styles.back} testID="tent-back"><ChevronLeft color={theme.text} size={24} /></Pressable>
        <Text style={styles.title} numberOfLines={1}>{groupQuery.data?.name ?? 'Tent'}</Text>
        <View style={{ width: 32 }} />
      </View>

      {groupQuery.isLoading ? (
        <View style={{ padding: 16 }}><SkeletonCard lines={3} /></View>
      ) : (
        <View style={styles.header}>
          <View style={styles.membersRow}>
            {activeMembers.slice(0, 5).map((m, i) => (
              <View key={m.userId} style={[styles.avatar, { marginLeft: i === 0 ? 0 : -8 }]}>
                <Avatar name={m.nickname ?? (m.userId === user?.id ? user.name : m.userId.slice(0, 2))} size={30} />
              </View>
            ))}
            {activeMembers.length > 5 ? <Text style={styles.moreText}>+{activeMembers.length - 5}</Text> : null}
          </View>

          <View style={styles.balancePill}>
            <Text style={styles.balanceLabel}>{Math.abs(bal) < 0.01 ? 'Even ground' : bal > 0 ? 'Camp credit' : 'Camp debt'}</Text>
            <AmountText amount={Math.abs(bal)} size="3xl" bold style={{ color: bal > 0 ? colors.positive : bal < 0 ? colors.negative : theme.text }} />
          </View>

          <View style={styles.quickRow}>
            <QuickAction testID="qa-add" label="Tent it" icon={<CATEGORY_ICON.OTHER size={16} color="#fff" />} primary onPress={() => setSheetOpen(true)} />
            <QuickAction testID="qa-settle" label="Settle" icon={<HandshakeIcon size={16} color={theme.text} />} onPress={() => router.push({ pathname: '/tent/[id]/settle', params: { id: String(id) } })} />
            <QuickAction testID="qa-members" label="Tentmates" icon={<MembersIcon size={16} color={theme.text} />} onPress={() => router.push({ pathname: '/tent/[id]/members', params: { id: String(id) } })} />
            <QuickAction testID="qa-insights" label="Trail map" icon={<TrailIcon size={16} color={theme.text} />} onPress={() => router.push({ pathname: '/tent/[id]/insights', params: { id: String(id) } })} />
          </View>
        </View>
      )}

      {txQuery.isLoading ? (
        <View style={{ paddingHorizontal: 16 }}><SkeletonCard /><SkeletonCard /></View>
      ) : !txQuery.data || txQuery.data.length === 0 ? (
        <EmptyState
          icon={<ReceiptScrollIcon size={48} color={colors.gray500} />}
          title="Nothing spent yet"
          subtitle="First round's on who?"
          ctaLabel="Tent it"
          onCta={() => setSheetOpen(true)}
          testID="tent-empty"
        />
      ) : (
        <FlatList
          testID="tent-tx-list"
          data={months}
          keyExtractor={(it) => it.key}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 180 }}
          refreshControl={<RefreshControl refreshing={txQuery.isFetching && !txQuery.isLoading} onRefresh={() => { txQuery.refetch(); groupQuery.refetch(); }} tintColor={theme.primary} />}
          renderItem={({ item }) => {
            if (item.type === 'header') return <Text style={styles.monthHeader}>{item.title}</Text>;
            const t = item.tx!;
            const Icon = CATEGORY_ICON[(t.category as any) ?? 'OTHER'] ?? CATEGORY_ICON.OTHER;
            const myShare = t.splitDetails?.find((s) => s.userId === user?.id)?.amount ?? 0;
            const isSettlement = t.type === 'SETTLEMENT';
            return (
              <Pressable testID={`tx-${t.id}`} onPress={() => router.push({ pathname: '/expense/[id]', params: { id: t.id! } })} style={styles.txRow}>
                <View style={[styles.txIcon, isSettlement && { backgroundColor: 'rgba(16,185,129,0.15)' }]}>
                  <Icon size={18} color={isSettlement ? colors.positive : colors.gray100} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txDesc} numberOfLines={1}>{t.description || VOCAB.categories[(t.category as any) ?? 'OTHER']}</Text>
                  <Text style={styles.txMeta}>
                    {isSettlement ? 'Settlement' : `Paid by ${t.payerId === user?.id ? 'you' : 'someone'} · ${t.splitDetails?.length ?? 0} ways`}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <AmountText amount={t.totalAmount} size="md" bold />
                  {myShare > 0 && !isSettlement ? (
                    <Text style={styles.txMyShare}>Your share ₹{myShare.toFixed(2)}</Text>
                  ) : null}
                </View>
              </Pressable>
            );
          }}
        />
      )}

      {/* Sticky settle-up hint */}
      {Math.abs(bal) >= 0.01 ? (
        <Pressable
          testID="settle-hint"
          onPress={() => router.push({ pathname: '/tent/[id]/settle', params: { id: String(id) } })}
          style={[styles.settleHint, { backgroundColor: bal < 0 ? colors.negative : colors.positive }]}
        >
          <HandshakeIcon size={18} color="#fff" />
          <Text style={styles.settleHintText}>
            {bal < 0 ? 'You owe the camp. Clear it →' : 'You\'re owed. Collect it →'}
          </Text>
        </Pressable>
      ) : null}

      {groupQuery.data ? (
        <AddExpenseSheet
          visible={sheetOpen}
          onClose={() => setSheetOpen(false)}
          group={groupQuery.data}
          existingTransactions={txQuery.data ?? []}
        />
      ) : null}

      <FAB onPress={() => setSheetOpen(true)} testID="tent-fab" bottom={Math.abs(bal) >= 0.01 ? 150 : 30} />
    </SafeContainer>
  );
}

function QuickAction({ label, icon, primary, onPress, testID }: { label: string; icon: React.ReactNode; primary?: boolean; onPress: () => void; testID?: string }) {
  return (
    <Pressable onPress={onPress} testID={testID} style={[styles.qa, primary && { backgroundColor: colors.primary600 }]}>
      {icon}
      <Text style={[styles.qaText, primary && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  back: { padding: 6 },
  title: { flex: 1, color: theme.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  membersRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {},
  moreText: { color: theme.textMuted, fontSize: 12, marginLeft: 6, fontWeight: '600' },
  balancePill: { marginTop: 14, padding: spacing[4], borderRadius: radii.lg, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800 },
  balanceLabel: { color: theme.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  qa: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 10, borderRadius: radii.md, borderWidth: 1, borderColor: colors.gray800, backgroundColor: colors.surfaceDark2 },
  qaText: { color: theme.text, fontSize: 12, fontWeight: '700' },
  monthHeader: { color: theme.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginTop: 12, marginBottom: 6 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: colors.surfaceDark2, borderRadius: radii.md, marginBottom: 6, borderWidth: 1, borderColor: colors.gray800 },
  txIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceDark3, alignItems: 'center', justifyContent: 'center' },
  txDesc: { color: theme.text, fontSize: 14, fontWeight: '600' },
  txMeta: { color: theme.textMuted, fontSize: 11, marginTop: 2 },
  txMyShare: { color: theme.textMuted, fontSize: 10, marginTop: 2 },
  settleHint: { position: 'absolute', bottom: 78, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: radii.md },
  settleHintText: { color: '#fff', fontWeight: '700', fontSize: 13, flex: 1 },
});
