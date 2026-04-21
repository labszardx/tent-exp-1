import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { SafeContainer } from '../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../src/stores/authStore';
import { groupsApi } from '../../src/api/groups';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { AmountText } from '../../src/components/shared/AmountText';
import { SkeletonCard } from '../../src/components/shared/SkeletonRow';
import { EmptyState } from '../../src/components/shared/EmptyState';
import { CompassIcon, HandshakeIcon, TentIcon, CheckIcon } from '../../src/components/shared/icons';
import { simplifyDebts } from '../../src/utils/splitCalculator';
import { toPaise } from '../../src/utils/currency';

export default function Balances() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const [simplify, setSimplify] = useState(false);

  const groupsQuery = useQuery({
    queryKey: ['groups', user?.id],
    queryFn: () => groupsApi.listByUser(user!.id),
    enabled: !!user,
  });

  const nonZero = useMemo(
    () => (groupsQuery.data ?? []).filter((g) => user && Math.abs(g.userStats?.[user.id]?.balance ?? 0) > 0.005),
    [groupsQuery.data, user]
  );

  const settlementQueries = useQueries({
    queries: nonZero.map((g) => ({
      queryKey: ['settlement', g.id, user?.id],
      queryFn: () => groupsApi.getUserSettlement(g.id, user!.id),
      enabled: !!user,
    })),
  });

  // Simplified (cross-group) version
  const simplified = useMemo(() => {
    if (!simplify) return null;
    const balances: Record<string, number> = {};
    for (const q of settlementQueries) {
      if (!q.data) continue;
      // Their suggestedPayments/expectedIncoming contain "other users" per group.
      // Flatten to cross-group net using "otherUserId" keys.
      for (const p of q.data.suggestedPayments) {
        balances[p.otherUserId] = (balances[p.otherUserId] ?? 0) + toPaise(p.amount);
      }
      for (const p of q.data.expectedIncoming) {
        balances[p.otherUserId] = (balances[p.otherUserId] ?? 0) - toPaise(p.amount);
      }
    }
    // balances map: +ve = you owe them, -ve = they owe you. Flip for simplifyDebts (which expects +ve creditor).
    const inverted: Record<string, number> = {};
    for (const [u, v] of Object.entries(balances)) inverted[u] = -v;
    return simplifyDebts(inverted);
  }, [simplify, settlementQueries]);

  const netBalance = useMemo(
    () => (groupsQuery.data ?? []).reduce((s, g) => s + (user ? (g.userStats?.[user.id]?.balance ?? 0) : 0), 0),
    [groupsQuery.data, user]
  );

  const refreshing = groupsQuery.isFetching && !groupsQuery.isLoading;

  return (
    <SafeContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { groupsQuery.refetch(); settlementQueries.forEach((q) => q.refetch()); }} tintColor={theme.primary} />}
      >
        <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
          <Text style={styles.title}>Balances</Text>
          <Text style={styles.sub}>Who owes whom, across every tent.</Text>
        </View>

        <View style={styles.netCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <CompassIcon size={18} color={theme.textMuted} />
            <Text style={styles.netLabel}>{Math.abs(netBalance) < 0.01 ? 'Even ground' : netBalance > 0 ? 'Camp credit (total)' : 'Camp debt (total)'}</Text>
          </View>
          <AmountText amount={Math.abs(netBalance)} size="3xl" bold style={{ color: netBalance > 0 ? colors.positive : netBalance < 0 ? colors.negative : theme.text }} />
        </View>

        <Pressable testID="simplify-toggle" onPress={() => setSimplify((s) => !s)} style={[styles.toggle, simplify && { borderColor: colors.primary500 }]}>
          <View style={[styles.checkbox, simplify && { backgroundColor: colors.primary600 }]}>
            {simplify ? <CheckIcon color="#fff" size={14} /> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>Simplify debts</Text>
            <Text style={styles.toggleSub}>Reduce payments to the minimum set across all tents.</Text>
          </View>
        </Pressable>

        {groupsQuery.isLoading ? (
          <View style={{ paddingHorizontal: 16 }}>
            <SkeletonCard lines={2} /><SkeletonCard lines={2} />
          </View>
        ) : !simplify ? (
          nonZero.length === 0 ? (
            <EmptyState title="Even ground 🏕️" subtitle="You're all square with everyone." testID="balances-empty" />
          ) : (
            nonZero.map((g, i) => {
              const plan = settlementQueries[i]?.data;
              const bal = user ? (g.userStats?.[user.id]?.balance ?? 0) : 0;
              return (
                <Pressable key={g.id} testID={`balance-group-${g.id}`} onPress={() => router.push({ pathname: '/tent/[id]/settle', params: { id: g.id } })} style={styles.groupCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={styles.groupIcon}><TentIcon size={18} color={colors.primary400} /></View>
                    <Text style={styles.groupName}>{g.name}</Text>
                    <View style={{ flex: 1 }} />
                    <AmountText amount={Math.abs(bal)} size="md" bold style={{ color: bal > 0 ? colors.positive : colors.negative }} />
                  </View>
                  {plan ? (
                    <View style={{ marginTop: 10, gap: 6 }}>
                      {plan.suggestedPayments.map((p, idx) => (
                        <View key={`s-${idx}`} style={styles.payRow}>
                          <Text style={styles.payText}>You owe <Text style={styles.payName}>{p.otherUserNickname ?? 'tentmate'}</Text></Text>
                          <AmountText amount={p.amount} size="sm" bold style={{ color: colors.negative }} />
                        </View>
                      ))}
                      {plan.expectedIncoming.map((p, idx) => (
                        <View key={`e-${idx}`} style={styles.payRow}>
                          <Text style={styles.payText}><Text style={styles.payName}>{p.otherUserNickname ?? 'tentmate'}</Text> owes you</Text>
                          <AmountText amount={p.amount} size="sm" bold style={{ color: colors.positive }} />
                        </View>
                      ))}
                    </View>
                  ) : null}
                </Pressable>
              );
            })
          )
        ) : simplified && simplified.length > 0 ? (
          <View style={{ paddingHorizontal: 16 }}>
            <Text style={styles.sectionHeader}>Minimum payments</Text>
            {simplified.map((p, i) => {
              const youPay = p.from === user?.id;
              return (
                <View key={i} style={styles.simpleRow}>
                  <HandshakeIcon size={18} color={youPay ? colors.negative : colors.positive} />
                  <Text style={styles.simpleText}>
                    {youPay ? 'You pay' : `${p.from.slice(0, 6)}… pays`} {p.to === user?.id ? 'you' : `${p.to.slice(0, 6)}…`}
                  </Text>
                  <AmountText amount={p.amount / 100} size="sm" bold style={{ color: youPay ? colors.negative : colors.positive }} />
                </View>
              );
            })}
          </View>
        ) : (
          <EmptyState title="Nothing to simplify" subtitle="Even ground everywhere." />
        )}
      </ScrollView>
    </SafeContainer>
  );
}

const styles = StyleSheet.create({
  title: { color: theme.text, fontSize: 26, fontWeight: '800' },
  sub: { color: theme.textMuted, fontSize: 13, marginTop: 4 },
  netCard: { marginHorizontal: 16, marginTop: 16, padding: spacing[5], borderRadius: radii.lg, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800, gap: 8 },
  netLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  toggle: { marginHorizontal: 16, marginTop: 16, padding: 14, borderRadius: radii.md, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800, flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: colors.gray600, alignItems: 'center', justifyContent: 'center' },
  toggleTitle: { color: theme.text, fontSize: 14, fontWeight: '700' },
  toggleSub: { color: theme.textMuted, fontSize: 12, marginTop: 2 },
  groupCard: { marginHorizontal: 16, marginTop: 12, padding: 14, borderRadius: radii.md, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800 },
  groupIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary900, alignItems: 'center', justifyContent: 'center' },
  groupName: { color: theme.text, fontSize: 15, fontWeight: '700' },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4, paddingLeft: 42 },
  payText: { color: theme.textMuted, fontSize: 13 },
  payName: { color: theme.text, fontWeight: '600' },
  sectionHeader: { color: theme.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginTop: 12, marginBottom: 8 },
  simpleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: colors.surfaceDark2, borderRadius: radii.md, marginBottom: 8, borderWidth: 1, borderColor: colors.gray800 },
  simpleText: { color: theme.text, fontSize: 14, flex: 1, fontWeight: '600' },
});
